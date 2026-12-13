/**
 * LindaMesh KE — real browser-native cryptography.
 *
 * Everything here runs on `window.crypto.subtle` (Web Crypto API).
 * No mocked hashes, no network calls, no external libraries.
 *
 *  - ECDSA P-256 / SHA-256 : signs youth credentials, anonymous reports, audit receipts
 *  - AES-256-GCM           : tokenises minor PII into vault tokens (tok_aes_...)
 *  - SHA-256               : hash-chains the compliance audit ledger
 */

const enc = new TextEncoder();
const dec = new TextDecoder();

function subtle(): SubtleCrypto {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error(
      "Web Crypto (crypto.subtle) unavailable — serve over https:// or http://localhost",
    );
  }
  return window.crypto.subtle;
}

/* ------------------------------------------------------------------ */
/* Encoding helpers                                                    */
/* ------------------------------------------------------------------ */

export function toHex(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}

export function toBase64Url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64Url(s: string): Uint8Array<ArrayBuffer> {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function randomBytes(n: number): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(n);
  window.crypto.getRandomValues(out);
  return out;
}

/**
 * Deterministic canonical JSON (RFC 8785-style key ordering) so that the
 * bytes that are signed/hashed are reproducible by any third-party verifier.
 */
export function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(obj[k])}`).join(",")}}`;
}

export function utf8(s: string): Uint8Array<ArrayBuffer> {
  return enc.encode(s) as Uint8Array<ArrayBuffer>;
}

export function fromUtf8(b: Uint8Array): string {
  return dec.decode(b);
}

/* ------------------------------------------------------------------ */
/* SHA-256                                                             */
/* ------------------------------------------------------------------ */

export async function sha256Hex(data: string | Uint8Array<ArrayBuffer>): Promise<string> {
  const bytes = typeof data === "string" ? utf8(data) : data;
  return toHex(await subtle().digest("SHA-256", bytes));
}

/* ------------------------------------------------------------------ */
/* ECDSA P-256 / SHA-256                                               */
/* ------------------------------------------------------------------ */

export interface SigningIdentity {
  keyPair: CryptoKeyPair;
  publicJwk: JsonWebKey;
  /** SHA-256 thumbprint of the public JWK (RFC 7638 member ordering). */
  kid: string;
}

export async function generateSigningIdentity(): Promise<SigningIdentity> {
  const keyPair = (await subtle().generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, [
    "sign",
    "verify",
  ])) as CryptoKeyPair;
  const publicJwk = await subtle().exportKey("jwk", keyPair.publicKey);
  const thumb = canonicalize({ crv: publicJwk.crv, kty: publicJwk.kty, x: publicJwk.x, y: publicJwk.y });
  const kid = `lindamesh-ke-${(await sha256Hex(thumb)).slice(0, 16)}`;
  return { keyPair, publicJwk, kid };
}

/** Signs raw bytes; returns a base64url IEEE-P1363 (r||s) 64-byte signature. */
export async function signBytes(privateKey: CryptoKey, bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const sig = await subtle().sign({ name: "ECDSA", hash: "SHA-256" }, privateKey, bytes);
  return toBase64Url(sig);
}

export async function signJson(privateKey: CryptoKey, value: unknown): Promise<string> {
  return signBytes(privateKey, utf8(canonicalize(value)));
}

export async function verifyBytes(
  publicKey: CryptoKey,
  bytes: Uint8Array<ArrayBuffer>,
  signatureB64u: string,
): Promise<boolean> {
  try {
    return await subtle().verify(
      { name: "ECDSA", hash: "SHA-256" },
      publicKey,
      fromBase64Url(signatureB64u),
      bytes,
    );
  } catch {
    return false;
  }
}

/** Independent verification path: imports the public JWK exactly as a third party would. */
export async function importVerifierKey(jwk: JsonWebKey): Promise<CryptoKey> {
  return subtle().importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, true, ["verify"]);
}

/* ------------------------------------------------------------------ */
/* AES-256-GCM PII vault                                               */
/* ------------------------------------------------------------------ */

export async function generateVaultKey(): Promise<CryptoKey> {
  return subtle().generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

export interface VaultToken {
  field: string;
  token: string; // tok_aes_<...>
  ivHex: string; // 96-bit nonce
  ciphertextB64u: string; // ciphertext || 128-bit GCM tag
  aad: string;
}

/**
 * Encrypts one PII field with AES-256-GCM. The field name is bound as
 * Additional Authenticated Data so a token cannot be replayed into another field.
 */
export async function tokenizePII(key: CryptoKey, field: string, plaintext: string): Promise<VaultToken> {
  const iv = randomBytes(12);
  const aad = `lindamesh-ke/vault/v1/${field}`;
  const ct = await subtle().encrypt(
    { name: "AES-GCM", iv, additionalData: utf8(aad), tagLength: 128 },
    key,
    utf8(plaintext),
  );
  const ciphertextB64u = toBase64Url(ct);
  return {
    field,
    token: `tok_aes_${field.slice(0, 4)}_${ciphertextB64u.slice(0, 22)}`,
    ivHex: toHex(iv),
    ciphertextB64u,
    aad,
  };
}

export async function detokenizePII(key: CryptoKey, t: VaultToken): Promise<string> {
  const iv = new Uint8Array(t.ivHex.match(/.{2}/g)!.map((h) => parseInt(h, 16)));
  const pt = await subtle().decrypt(
    { name: "AES-GCM", iv, additionalData: utf8(t.aad), tagLength: 128 },
    key,
    fromBase64Url(t.ciphertextB64u),
  );
  return fromUtf8(new Uint8Array(pt));
}

/* ------------------------------------------------------------------ */
/* Demo helpers                                                        */
/* ------------------------------------------------------------------ */

/** Flips exactly one bit of one byte, returning a new copy and the position. */
export function tamperOneByte(bytes: Uint8Array, position?: number): { bytes: Uint8Array<ArrayBuffer>; position: number } {
  const copy = new Uint8Array(bytes);
  const pos = position ?? Math.floor(copy.length / 2);
  copy[pos] ^= 0x01;
  return { bytes: copy, position: pos };
}

export function shortHash(h: string, n = 10): string {
  return h.length > n * 2 ? `${h.slice(0, n)}…${h.slice(-6)}` : h;
}

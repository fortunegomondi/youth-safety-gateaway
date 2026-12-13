/**
 * SHA-256 hash-chained, ECDSA-signed compliance audit ledger.
 *
 * entryHash = SHA-256( canonical({ index, timestamp, clauseRef, decision, kind, summary, payloadDigest, prevHash }) )
 * ecdsaSignature = ECDSA-P256-SHA256( entryHash )
 */
import { canonicalize, sha256Hex, signBytes, utf8, verifyBytes } from "./crypto";

export type LedgerKind = "GENESIS" | "THREAT_INTERCEPT" | "TEEN_REPORT" | "CREDENTIAL_ISSUED" | "SAFE_MODE";

export interface LedgerEntry {
  index: number;
  timestamp: string;
  clauseRef: string;
  decision: string;
  kind: LedgerKind;
  summary: string;
  payloadDigest: string;
  prevHash: string;
  entryHash: string;
  ecdsaSignature: string;
}

export type LedgerDraft = Pick<LedgerEntry, "clauseRef" | "decision" | "kind" | "summary" | "payloadDigest">;

export const GENESIS_PREV = "0".repeat(64);

export function hashableBody(e: Omit<LedgerEntry, "entryHash" | "ecdsaSignature">) {
  return {
    index: e.index,
    timestamp: e.timestamp,
    clauseRef: e.clauseRef,
    decision: e.decision,
    kind: e.kind,
    summary: e.summary,
    payloadDigest: e.payloadDigest,
    prevHash: e.prevHash,
  };
}

export async function sealEntry(
  privateKey: CryptoKey,
  prev: LedgerEntry | undefined,
  draft: LedgerDraft,
): Promise<LedgerEntry> {
  const base = {
    ...draft,
    index: prev ? prev.index + 1 : 0,
    timestamp: new Date().toISOString(),
    prevHash: prev ? prev.entryHash : GENESIS_PREV,
  };
  const entryHash = await sha256Hex(canonicalize(hashableBody(base)));
  const ecdsaSignature = await signBytes(privateKey, utf8(entryHash));
  return { ...base, entryHash, ecdsaSignature };
}

export interface ChainVerdict {
  ok: boolean;
  checked: number;
  brokenAt: number | null;
  reason: string | null;
  recomputedHash?: string;
  ms: number;
}

export async function verifyChain(publicKey: CryptoKey, entries: LedgerEntry[]): Promise<ChainVerdict> {
  const t0 = performance.now();
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const expectedPrev = i === 0 ? GENESIS_PREV : entries[i - 1].entryHash;
    if (e.prevHash !== expectedPrev) {
      return { ok: false, checked: i + 1, brokenAt: i, reason: "PREV_HASH_LINK_BROKEN", ms: performance.now() - t0 };
    }
    const recomputed = await sha256Hex(canonicalize(hashableBody(e)));
    if (recomputed !== e.entryHash) {
      return {
        ok: false,
        checked: i + 1,
        brokenAt: i,
        reason: "HASH_MISMATCH",
        recomputedHash: recomputed,
        ms: performance.now() - t0,
      };
    }
    if (!(await verifyBytes(publicKey, utf8(e.entryHash), e.ecdsaSignature))) {
      return { ok: false, checked: i + 1, brokenAt: i, reason: "ECDSA_SIGNATURE_INVALID", ms: performance.now() - t0 };
    }
  }
  return { ok: true, checked: entries.length, brokenAt: null, reason: null, ms: performance.now() - t0 };
}

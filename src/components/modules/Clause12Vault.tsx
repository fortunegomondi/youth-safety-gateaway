"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, BadgeCheck, Bomb, Fingerprint, KeyRound, Lock, RotateCcw, ShieldCheck, UserRound, XCircle } from "lucide-react";
import {
  canonicalize,
  detokenizePII,
  fromUtf8,
  importVerifierKey,
  randomBytes,
  sha256Hex,
  signBytes,
  tamperOneByte,
  toHex,
  tokenizePII,
  utf8,
  verifyBytes,
  type VaultToken,
} from "@/lib/crypto";
import { useGateway } from "../GatewayProvider";
import { ArchLens, Btn, Card, cx, DecisionBadge, JsonBlock, Label, ModuleShell, Mono, PolicyLens } from "../ui";

type Tier = "TIER_1_PROTECTED" | "TIER_2_GRADUATED_AUTONOMY";

const tierFor = (age: number): Tier => (age <= 15 ? "TIER_1_PROTECTED" : "TIER_2_GRADUATED_AUTONOMY");

const CAPS: Record<Tier, { label: string; value: string; ok: boolean }[]> = {
  TIER_1_PROTECTED: [
    { label: "Direct messages", value: "Verified peers & schools only", ok: false },
    { label: "M-Pesa / fintech", value: "Send limit KES 0 · no in-app purchases", ok: false },
    { label: "Parental consent", value: "Required: one-time cryptographic grant", ok: false },
    { label: "Learning & coding", value: "Supervised access", ok: true },
  ],
  TIER_2_GRADUATED_AUTONOMY: [
    { label: "Direct messages", value: "Verified peers · adult DMs blocked", ok: true },
    { label: "M-Pesa / fintech", value: "Up to KES 1,000 · guardian notified", ok: true },
    { label: "Parental consent", value: "Lightweight notice", ok: true },
    { label: "Learning, coding, fin-lit", value: "Unlocked · zero-knowledge privacy kept", ok: true },
  ],
};

interface Issued {
  credential: Record<string, unknown>;
  signedText: string;
  signature: string;
  signMs: number;
}

interface PipelineState {
  raw: Record<string, unknown>;
  tokens: VaultToken[];
  scrubbed: Record<string, unknown>;
  aesMs: number;
  roundTripOk: boolean;
  issued: Issued | null;
  blockedReason: string | null;
}

export function Clause12Vault() {
  const { ready, identity, vaultKey, lens, append } = useGateway();
  const [name, setName] = useState("Amina Wanjiku");
  const [nemis, setNemis] = useState("NEMIS-KE-884920");
  const [phone, setPhone] = useState("+254712345678");
  const [age, setAge] = useState(14);
  const [consent, setConsent] = useState(true);
  const [pipe, setPipe] = useState<PipelineState | null>(null);
  const [busy, setBusy] = useState(false);
  const [logged, setLogged] = useState<number | null>(null);

  // verifier
  const [verifyText, setVerifyText] = useState<string | null>(null);
  const [tamperPos, setTamperPos] = useState<number | null>(null);
  const [vResult, setVResult] = useState<{ ok: boolean; ms: number } | null>(null);

  const tier = tierFor(age);
  const runId = useRef(0);

  const run = useCallback(async () => {
    if (!identity || !vaultKey) return;
    const my = ++runId.current;
    setBusy(true);
    const raw = {
      method: "POST",
      path: "/v1/onboarding/minor",
      headers: { "content-type": "application/json", "x-client": "school-app/3.2" },
      body: { full_name: name, nemis_id: nemis, msisdn: phone, age, parental_consent_grant: consent },
    };

    const t0 = performance.now();
    const tokens = await Promise.all([
      tokenizePII(vaultKey, "full_name", name),
      tokenizePII(vaultKey, "nemis_id", nemis),
      tokenizePII(vaultKey, "msisdn", phone),
    ]);
    const aesMs = performance.now() - t0;
    const roundTripOk = (await detokenizePII(vaultKey, tokens[1])) === nemis;
    const scrubbed = {
      ...raw,
      body: {
        full_name: tokens[0].token,
        nemis_id: tokens[1].token,
        msisdn: tokens[2].token,
        age: "[withheld → bracket]",
        parental_consent_grant: consent,
      },
    };

    let issued: Issued | null = null;
    let blockedReason: string | null = null;
    if (tier === "TIER_1_PROTECTED" && !consent) {
      blockedReason = "FAILED_PRECONDITION (gRPC 9): Tier 1 requires a one-time cryptographic parental consent grant.";
    } else {
      const now = new Date();
      const consentCommitment = consent
        ? await sha256Hex(`parental-grant|${toHex(randomBytes(16))}|${tokens[1].token}`)
        : null;
      const credential = {
        "@context": ["https://www.w3.org/ns/credentials/v2", "https://lindamesh.ke/ns/youth/v1"],
        type: ["VerifiableCredential", "KenyaYouthSelectiveDisclosureCredential"],
        issuer: `did:web:gateway.lindamesh.ke#${identity.kid}`,
        validFrom: now.toISOString(),
        validUntil: new Date(now.getTime() + 30 * 864e5).toISOString(),
        credentialSubject: {
          is_minor: true,
          age_bracket: age <= 15 ? "13-15" : "16-17",
          autonomy_tier: tier,
          jurisdiction: "KE",
        },
        evidence: {
          parental_consent: consent ? (tier === "TIER_1_PROTECTED" ? "CRYPTOGRAPHIC_GRANT" : "LIGHTWEIGHT_GRANT") : "LIGHTWEIGHT_NOTICE",
          consent_commitment: consentCommitment,
        },
      };
      const signedText = canonicalize(credential);
      const s0 = performance.now();
      const signature = await signBytes(identity.keyPair.privateKey, utf8(signedText));
      issued = { credential, signedText, signature, signMs: performance.now() - s0 };
    }
    if (my !== runId.current) return; // stale
    setPipe({ raw, tokens, scrubbed, aesMs, roundTripOk, issued, blockedReason });
    setVerifyText(issued?.signedText ?? null);
    setTamperPos(null);
    setVResult(null);
    setLogged(null);
    setBusy(false);
  }, [identity, vaultKey, name, nemis, phone, age, consent, tier]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => void run(), 250);
    return () => clearTimeout(t);
  }, [ready, run]);

  const verify = async () => {
    if (!identity || !pipe?.issued || verifyText === null) return;
    const t0 = performance.now();
    // Independent third-party path: import only the PUBLIC JWK.
    const pub = await importVerifierKey(identity.publicJwk);
    const ok = await verifyBytes(pub, utf8(verifyText), pipe.issued.signature);
    setVResult({ ok, ms: performance.now() - t0 });
  };

  const tamper = async () => {
    if (!pipe?.issued || verifyText === null) return;
    const bytes = utf8(verifyText);
    const anchor = verifyText.indexOf('"autonomy_tier":"') + '"autonomy_tier":"'.length + 2;
    const { bytes: t, position } = tamperOneByte(bytes, anchor);
    const text = fromUtf8(t);
    setVerifyText(text);
    setTamperPos(position);
    if (!identity) return;
    const t0 = performance.now();
    const pub = await importVerifierKey(identity.publicJwk);
    const ok = await verifyBytes(pub, utf8(text), pipe.issued.signature);
    setVResult({ ok, ms: performance.now() - t0 });
  };

  const reset = () => {
    setVerifyText(pipe?.issued?.signedText ?? null);
    setTamperPos(null);
    setVResult(null);
  };

  const logIssuance = async () => {
    if (!pipe?.issued) return;
    const e = await append({
      kind: "CREDENTIAL_ISSUED",
      clauseRef: "OSB-2026 Cl.12",
      decision: "CREDENTIAL_ISSUED",
      summary: `Selective-disclosure credential · ${tier} · bracket ${age <= 15 ? "13-15" : "16-17"} (no PII)`,
      payloadDigest: await sha256Hex(pipe.issued.signedText),
    });
    setLogged(e.index);
  };

  return (
    <ModuleShell
      id="clause-12"
      clause="Clause 12 · Data Protection Act 2019 s.33"
      title="Fair Age Checks & Graduated Parental Consent"
      subtitle="A selective-disclosure vault: platforms learn only that the user is a Kenyan minor and which autonomy tier applies. Name, NEMIS ID and phone never leave the gateway in plaintext."
      icon={<Fingerprint size={20} />}
    >
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        {/* Onboarding form */}
        <Card className="p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
            <UserRound size={16} className="text-cyber" /> Simulated minor onboarding
          </div>
          <div className="space-y-3">
            <Field label="Full Name" value={name} onChange={setName} />
            <Field label="NEMIS Student ID" value={nemis} onChange={setNemis} />
            <Field label="Phone (MSISDN)" value={phone} onChange={setPhone} />
            <div>
              <div className="flex items-center justify-between">
                <Label>Age</Label>
                <input
                  type="number"
                  min={13}
                  max={17}
                  value={age}
                  onChange={(e) => setAge(Math.min(17, Math.max(13, Number(e.target.value) || 13)))}
                  className="w-14 rounded border border-white/10 bg-black/40 px-2 py-0.5 text-right font-mono text-sm text-white"
                />
              </div>
              <input type="range" min={13} max={17} value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full accent-[#10B981]" />
              <div className="flex justify-between font-mono text-[10px] text-slate-500">
                {[13, 14, 15, 16, 17].map((a) => (
                  <span key={a} className={a === age ? "text-emerald" : ""}>{a}</span>
                ))}
              </div>
            </div>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/10 bg-black/30 p-3">
              <button
                type="button"
                role="switch"
                aria-checked={consent}
                onClick={() => setConsent((c) => !c)}
                className={cx("relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition", consent ? "bg-emerald" : "bg-slate-600")}
              >
                <span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white transition", consent ? "left-[18px]" : "left-0.5")} />
              </button>
              <span className="text-xs text-slate-300">
                <b className="text-white">One-Time Cryptographic Parental Consent Grant</b>
                <br />
                Guardian approves once; the gateway stores only a SHA-256 commitment.
              </span>
            </label>

            <div className={cx("rounded-lg border p-3", tier === "TIER_1_PROTECTED" ? "border-amber-400/30 bg-amber-400/[0.06]" : "border-cyber/30 bg-cyber/[0.06]")}>
              <Label>Graduated Autonomy Tier (auto-assigned)</Label>
              <div className={cx("font-mono text-sm font-bold", tier === "TIER_1_PROTECTED" ? "text-amber-300" : "text-cyber")}>{tier}</div>
              <ul className="mt-2 space-y-1">
                {CAPS[tier].map((c) => (
                  <li key={c.label} className="flex justify-between gap-2 text-[11px]">
                    <span className="text-slate-400">{c.label}</span>
                    <span className={c.ok ? "text-emerald" : "text-amber-200"}>{c.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        {/* Pipeline */}
        <div className="space-y-4">
          <PolicyLens citation="OSB 2026 Cl.12 · DPA 2019 s.33 (children's data) · s.25 (data minimisation)">
            A 13-year-old and a 17-year-old are not treated the same. Ages 13–15 get the strongest protection and need a parent&apos;s one-time
            approval. Ages 16–17 get more freedom for learning, coding and money-skills tools. In both cases the app learns{" "}
            <b>only</b> that the user is a minor in Kenya and which tier applies. It never learns the child&apos;s name, school ID or phone number.
          </PolicyLens>

          <div className="grid gap-3 xl:grid-cols-[1fr_auto_1fr_auto_1fr]">
            <PipeCol step="01" title="Raw Incoming Payload" tone="rose" icon={<UserRound size={14} />}>
              {pipe ? (
                lens === "architect" ? (
                  <JsonBlock value={pipe.raw} maxH="max-h-64" />
                ) : (
                  <KV rows={[["Full name", name], ["NEMIS ID", nemis], ["Phone", phone], ["Age", String(age)]]} danger />
                )
              ) : (
                <Skeleton />
              )}
            </PipeCol>
            <Arrow />
            <PipeCol step="02" title="AES-256-GCM PII Scrubber" tone="amber" icon={<Lock size={14} />}>
              {pipe ? (
                <div className="space-y-2">
                  {pipe.tokens.map((t) => (
                    <div key={t.field} className="rounded border border-white/5 bg-black/30 p-2">
                      <div className="font-mono text-[10px] uppercase text-slate-500">{t.field}</div>
                      <Mono className="text-amber-200">{t.token}</Mono>
                      {lens === "architect" && (
                        <div className="mt-1 space-y-0.5 text-[10px] text-slate-500">
                          <div>
                            IV(96b): <Mono className="text-cyber">{t.ivHex}</Mono>
                          </div>
                          <div>AAD: {t.aad}</div>
                          <div>
                            ct‖tag: <Mono>{t.ciphertextB64u}</Mono>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="font-mono text-[10px] text-slate-500">
                    {lens === "architect" ? `3× AES-GCM encrypt in ${pipe.aesMs.toFixed(2)} ms · ` : ""}
                    vault round-trip {pipe.roundTripOk ? <span className="text-emerald">✓ decrypts</span> : <span className="text-rose-400">✗</span>}
                  </div>
                </div>
              ) : (
                <Skeleton />
              )}
            </PipeCol>
            <Arrow />
            <PipeCol step="03" title="ECDSA-Signed Selective-Disclosure Credential" tone="emerald" icon={<BadgeCheck size={14} />}>
              {!pipe ? (
                <Skeleton />
              ) : pipe.blockedReason ? (
                <div className="rounded border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <XCircle size={14} className="mb-1" />
                  Credential withheld. {pipe.blockedReason}
                </div>
              ) : pipe.issued ? (
                lens === "architect" ? (
                  <div className="space-y-2">
                    <JsonBlock value={{ ...pipe.issued.credential, proof: { type: "JsonWebSignature2020", alg: "ES256", kid: identity?.kid, signatureValue: pipe.issued.signature } }} maxH="max-h-64" />
                    <div className="font-mono text-[10px] text-slate-500">ECDSA sign {pipe.issued.signMs.toFixed(2)} ms · gRPC 0 OK</div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <KV
                      rows={Object.entries(pipe.issued.credential.credentialSubject as Record<string, unknown>).map(([k, v]) => [k, String(v)])}
                    />
                    <div className="text-[11px] text-emerald/80">Only these 4 facts are disclosed. The signature proves LindaMesh vouched for them.</div>
                  </div>
                )
              ) : null}
            </PipeCol>
          </div>

          {/* Verifier */}
          <Card className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <ShieldCheck size={16} className="text-cyber" /> Live Third-Party Verifier
                <span className="font-mono text-[10px] font-normal text-slate-500">imports PUBLIC JWK only · ES256</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Btn variant="cyan" onClick={verify} disabled={!pipe?.issued || busy}>
                  <KeyRound size={14} /> Verify Signature
                </Btn>
                <Btn variant="danger" onClick={tamper} disabled={!pipe?.issued || busy || tamperPos !== null}>
                  <Bomb size={14} /> Tamper 1 Byte
                </Btn>
                <Btn variant="ghost" onClick={reset} disabled={!pipe?.issued}>
                  <RotateCcw size={14} /> Reset
                </Btn>
                <Btn variant="primary" onClick={logIssuance} disabled={!pipe?.issued || logged !== null}>
                  {logged !== null ? `Logged · block #${logged}` : "Record issuance to ledger"}
                </Btn>
              </div>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-[1fr_260px]">
              <div className="overflow-auto rounded-md border border-white/5 bg-black/40 p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                {verifyText === null ? (
                  <span className="text-slate-500">No credential issued.</span>
                ) : tamperPos === null ? (
                  verifyText
                ) : (
                  <TamperedText text={verifyText} pos={tamperPos} />
                )}
              </div>
              <div
                className={cx(
                  "flex flex-col justify-center rounded-lg border p-3 text-center transition",
                  !vResult && "border-white/10 bg-black/30 text-slate-400",
                  vResult?.ok && "border-emerald/50 bg-emerald/10 text-emerald",
                  vResult && !vResult.ok && "animate-[pulse_1s_ease-in-out_2] border-rose-500/60 bg-rose-500/15 text-rose-300",
                )}
              >
                {!vResult ? (
                  <span className="text-xs">Awaiting verification…</span>
                ) : vResult.ok ? (
                  <>
                    <div className="font-mono text-lg font-bold">✓ SIGNATURE VALID</div>
                    <div className="text-xs">Mathematically verified with ECDSA P-256</div>
                  </>
                ) : (
                  <>
                    <div className="font-mono text-lg font-bold">✗ VERIFICATION FAILED</div>
                    <div className="text-xs">One flipped bit invalidates the credential</div>
                  </>
                )}
                {vResult && lens === "architect" && (
                  <div className="mt-1 font-mono text-[10px] opacity-80">
                    crypto.subtle.verify → {String(vResult.ok)} · {vResult.ms.toFixed(2)} ms
                    {tamperPos !== null && ` · byte[${tamperPos}] ^= 0x01`}
                  </div>
                )}
              </div>
            </div>
            <ArchLens title="Verifier public key (JWK)">
              {identity && <JsonBlock value={{ ...identity.publicJwk, kid: identity.kid, alg: "ES256", use: "sig" }} maxH="max-h-40" />}
            </ArchLens>
            {pipe && <div className="mt-2 flex items-center gap-2"><DecisionBadge decision={pipe.issued ? "CREDENTIAL_ISSUED" : "QUARANTINE"} /><span className="text-xs text-slate-500">{pipe.issued ? "Credential issued for this onboarding." : "Onboarding paused until consent is granted."}</span></div>}
          </Card>
        </div>
      </div>
    </ModuleShell>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyber/60"
      />
    </label>
  );
}

function PipeCol({
  step,
  title,
  tone,
  icon,
  children,
}: {
  step: string;
  title: string;
  tone: "rose" | "amber" | "emerald";
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = { rose: "text-rose-300 border-rose-500/30", amber: "text-amber-300 border-amber-400/30", emerald: "text-emerald border-emerald/30" }[tone];
  return (
    <Card className="min-w-0 p-3">
      <div className={cx("mb-2 flex items-center gap-2 border-b pb-2 font-mono text-[11px] font-semibold uppercase tracking-wider", t)}>
        {icon}
        <span className="opacity-60">{step}</span> {title}
      </div>
      {children}
    </Card>
  );
}

function Arrow() {
  return (
    <div className="hidden items-center justify-center text-cyber/60 xl:flex">
      <ArrowRight size={18} className="animate-pulse" />
    </div>
  );
}

function KV({ rows, danger }: { rows: [string, string][]; danger?: boolean }) {
  return (
    <dl className="space-y-1.5">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-2 rounded border border-white/5 bg-black/30 px-2 py-1.5">
          <dt className="font-mono text-[10px] uppercase text-slate-500">{k}</dt>
          <dd className={cx("font-mono text-xs", danger ? "text-rose-200" : "text-emerald")}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Skeleton() {
  return <div className="h-24 animate-pulse rounded bg-white/5" />;
}

function TamperedText({ text, pos }: { text: string; pos: number }) {
  // pos is a byte offset; the credential is ASCII so byte offset == char offset
  return (
    <>
      {text.slice(0, pos)}
      <mark className="rounded bg-rose-500 px-0.5 text-white">{text[pos]}</mark>
      {text.slice(pos + 1)}
    </>
  );
}

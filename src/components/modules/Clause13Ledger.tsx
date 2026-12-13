"use client";

import { useState } from "react";
import { AlertOctagon, Download, FileSignature, Link2, Megaphone, RotateCcw, ShieldCheck, Skull, Send, UserX } from "lucide-react";
import { canonicalize, randomBytes, sha256Hex, shortHash, signJson, toHex } from "@/lib/crypto";
import type { LedgerEntry } from "@/lib/ledger";
import { useGateway } from "../GatewayProvider";
import { ArchLens, Btn, Card, cx, DecisionBadge, JsonBlock, Label, ModuleShell, Mono, PolicyLens } from "../ui";

const CATEGORIES = [
  "Adult contact / grooming",
  "M-Pesa or betting scam",
  "Harmful post (self-harm, dieting)",
  "Cyberbullying / harassment",
  "Non-consensual image sharing",
];
const REGULATORS = ["ODPC (Office of the Data Protection Commissioner)", "CA (Communications Authority of Kenya)"];

interface Receipt {
  receipt: Record<string, unknown>;
  signature: string;
  stripped: Record<string, string>;
}

export function Clause13Ledger() {
  const { ready, identity, lens, ledger, append, verdict, reverify, tampered, simulateMaliciousEdit, restoreChain } = useGateway();
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [regulator, setRegulator] = useState(REGULATORS[0]);
  const [target, setTarget] = useState("@sponsor_ke_254 (DM thread)");
  const [details, setDetails] = useState("Adult account keeps asking me to send photos and offered KES 2,000 via M-Pesa.");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);

  const submit = async () => {
    if (!identity) return;
    setSending(true);
    const pseudonym = `anon_${(await sha256Hex(toHex(randomBytes(32)))).slice(0, 20)}`; // unlinkable, single-use
    const report = {
      report_id: `rpt_${toHex(randomBytes(6))}`,
      category,
      flagged_reference: target,
      details,
      routed_to: regulator.split(" ")[0],
      reporter: { pseudonym, autonomy_tier: "ATTESTED_VIA_CREDENTIAL" },
    };
    const reportDigest = await sha256Hex(canonicalize(report));
    const entry = await append({
      kind: "TEEN_REPORT",
      clauseRef: "OSB-2026 Cl.13–16",
      decision: "RECEIPT_ISSUED",
      summary: `Anonymous teen report · ${category} → ${report.routed_to}`,
      payloadDigest: reportDigest,
    });
    const r = {
      type: "LindaMeshWatchdogReceipt",
      receipt_id: `wdr_${entry.entryHash.slice(0, 16)}`,
      report_digest_sha256: reportDigest,
      routed_to: report.routed_to,
      delivered_independently_of_platform: true,
      reporter: pseudonym,
      ledger: { index: entry.index, prevHash: entry.prevHash, entryHash: entry.entryHash },
      issued_at: entry.timestamp,
      issuer_kid: identity.kid,
    };
    const signature = await signJson(identity.keyPair.privateKey, r);
    setReceipt({
      receipt: r,
      signature,
      stripped: { full_name: "[REMOVED]", device_id: "[REMOVED]", ip_address: "[REMOVED]", msisdn: "[REMOVED]", platform_user_id: "[REMOVED]" },
    });
    setSending(false);
  };

  const exportBundle = async () => {
    if (!identity) return;
    const v = await reverify();
    const body = {
      bundle: "ODPC Compliance Bundle",
      gateway: "LindaMesh KE",
      instrument: ["Kenya Online Safety Bill 2026", "Kenya Data Protection Act 2019"],
      generated_at: new Date().toISOString(),
      signer: { kid: identity.kid, alg: "ES256", publicJwk: identity.publicJwk },
      chain_verification: v,
      entries: ledger,
    };
    const bundleSignature = await signJson(identity.keyPair.privateKey, body);
    const blob = new Blob([JSON.stringify({ ...body, bundleSignature }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `odpc-compliance-bundle-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const compromised = verdict && !verdict.ok;

  return (
    <ModuleShell
      id="clause-13"
      clause="Clauses 13–16 · Reporting, transparency & independent oversight"
      title="Trustworthy Anonymous Youth Reporting & Tamper-Evident Ledger"
      subtitle="Teens do not trust apps to police themselves. Reports go straight to an independent regulator with a cryptographic receipt, and every decision is sealed into a hash chain that no insider can quietly rewrite."
      icon={<Megaphone size={20} />}
    >
      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        {/* Report form */}
        <div className="space-y-4">
          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <UserX size={16} className="text-emerald" /> Submit Anonymous Teen Safety Report
            </div>
            <div className="space-y-3">
              <label className="block">
                <Label>What happened?</Label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white">
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <Label>Post / account being reported</Label>
                <input value={target} onChange={(e) => setTarget(e.target.value)} className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 font-mono text-sm text-white" />
              </label>
              <label className="block">
                <Label>Details (optional)</Label>
                <textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={3} className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white" />
              </label>
              <label className="block">
                <Label>Send directly to independent regulator</Label>
                <select value={regulator} onChange={(e) => setRegulator(e.target.value)} className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white">
                  {REGULATORS.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
              <div className="rounded-md border border-emerald/20 bg-emerald/5 p-2 text-[11px] text-emerald-100/80">
                Your name, phone, device ID and IP address are <b>stripped</b> before sending. The platform never sees who reported.
              </div>
              <Btn variant="primary" className="w-full" onClick={submit} disabled={!ready || sending}>
                <Send size={14} /> {sending ? "Signing…" : "Submit Anonymous Report"}
              </Btn>
            </div>
          </Card>

          {receipt && (
            <Card className="border-emerald/30 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald">
                <FileSignature size={16} /> Watchdog Receipt
              </div>
              <PolicyLens citation="OSB 2026 Cl.13–16">
                Your report reached <b>{String(receipt.receipt.routed_to)}</b> directly, not the app. This signed receipt proves it was received and
                logged at block #{String((receipt.receipt.ledger as { index: number }).index)}. Nobody, including the platform, can delete it without
                breaking the chain.
              </PolicyLens>
              {lens === "architect" ? (
                <div className="space-y-2">
                  <JsonBlock value={{ ...receipt.receipt, ecdsaSignature: receipt.signature }} maxH="max-h-60" />
                  <Label>Stripped before transmission</Label>
                  <JsonBlock value={receipt.stripped} maxH="max-h-28" />
                </div>
              ) : (
                <dl className="mt-2 space-y-1 text-xs">
                  <Row k="Receipt" v={String(receipt.receipt.receipt_id)} />
                  <Row k="Reporter" v={String(receipt.receipt.reporter)} />
                  <Row k="Signature" v={shortHash(receipt.signature, 14)} />
                </dl>
              )}
            </Card>
          )}
        </div>

        {/* Ledger */}
        <Card className={cx("p-4 transition", compromised && "border-rose-500/60 shadow-[0_0_40px_-10px_rgba(244,63,94,0.6)]")}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Link2 size={16} className="text-cyber" /> Hash-Chained Compliance Ledger
              <span className="font-mono text-[10px] font-normal text-slate-500">{ledger.length} blocks · SHA-256 · ES256</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Btn
                variant="cyan"
                disabled={checking}
                onClick={async () => {
                  setChecking(true);
                  await reverify();
                  setChecking(false);
                }}
              >
                <ShieldCheck size={14} /> Verify Chain
              </Btn>
              <Btn variant="danger" onClick={simulateMaliciousEdit} disabled={ledger.length < 2 || !!tampered}>
                <Skull size={14} /> Simulate Malicious Log Edit
              </Btn>
              <Btn variant="primary" onClick={restoreChain}>
                <RotateCcw size={14} /> Restore &amp; Re-Verify Chain
              </Btn>
              <Btn variant="ghost" onClick={exportBundle} disabled={!ready}>
                <Download size={14} /> Export ODPC Compliance Bundle (.json)
              </Btn>
            </div>
          </div>

          {compromised ? (
            <div className="mt-3 animate-pulse rounded-lg border-2 border-rose-500 bg-rose-500/15 p-4 text-center">
              <AlertOctagon className="mx-auto mb-1 text-rose-400" size={28} />
              <div className="font-mono text-lg font-black tracking-wider text-rose-300">CHAIN INTEGRITY COMPROMISED: HASH MISMATCH</div>
              <div className="mt-1 text-xs text-rose-200/90">
                Block #{verdict.brokenAt} was altered after it was sealed
                {tampered && (
                  <>
                    {" "}
                    (<code>{tampered.field}</code>: <b>{tampered.original}</b> → <b>forged</b>)
                  </>
                )}
                . Reason: <code>{verdict.reason}</code>.
              </div>
              {lens === "architect" && verdict.recomputedHash && (
                <div className="mt-2 font-mono text-[10px] text-rose-200">
                  stored entryHash: {ledger[verdict.brokenAt!]?.entryHash}
                  <br />
                  recomputed SHA-256: {verdict.recomputedHash}
                </div>
              )}
            </div>
          ) : (
            verdict && (
              <div className="mt-3 rounded-lg border border-emerald/30 bg-emerald/[0.07] px-3 py-2 font-mono text-xs text-emerald">
                ✓ CHAIN INTEGRITY VERIFIED: {verdict.checked} blocks · every hash link + ECDSA signature valid
                {lens === "architect" && ` · ${verdict.ms.toFixed(2)} ms`}
              </div>
            )
          )}

          <PolicyLens citation="OSB 2026 Cl.15 transparency · DPA 2019 s.41">
            Each block records a decision about a child&apos;s safety. Each block also contains a fingerprint of the block before it, so changing any
            old record (for example, hiding a missed grooming case) immediately breaks every fingerprint after it. Regulators can check this
            themselves using the exported bundle.
          </PolicyLens>

          <div className="mt-3 max-h-[560px] space-y-2 overflow-y-auto pr-1">
            {[...ledger].reverse().map((e) => (
              <Block key={e.index} e={e} broken={compromised ? verdict!.brokenAt === e.index : false} after={compromised ? e.index > verdict!.brokenAt! : false} />
            ))}
          </div>
          <ArchLens title="Hash construction">
            <code className="block font-mono text-[11px] text-slate-400">
              entryHash = SHA-256(canonical&#123;index,timestamp,clauseRef,decision,kind,summary,payloadDigest,prevHash&#125;)
              <br />
              ecdsaSignature = ES256(entryHash) · prevHash(0) = 0×64
            </code>
          </ArchLens>
        </Card>
      </div>
    </ModuleShell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-slate-500">{k}</dt>
      <dd className="font-mono text-slate-200">{v}</dd>
    </div>
  );
}

function Block({ e, broken, after }: { e: LedgerEntry; broken: boolean; after: boolean }) {
  const { lens } = useGateway();
  return (
    <div
      className={cx(
        "rounded-lg border p-3 font-mono text-[11px] transition",
        broken ? "border-rose-500 bg-rose-500/10" : after ? "border-rose-500/30 bg-rose-500/[0.03]" : "border-white/10 bg-black/30",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className={cx("rounded px-1.5 py-0.5 font-bold", broken ? "bg-rose-500 text-white" : "bg-cyber/15 text-cyber")}>#{e.index}</span>
        <DecisionBadge decision={e.decision} />
        <span className="text-slate-400">{e.clauseRef}</span>
        <span className="ml-auto text-slate-500">{e.timestamp.replace("T", " ").slice(0, 23)}Z</span>
      </div>
      <div className="mt-1.5 font-sans text-xs text-slate-300">{e.summary}</div>
      <div className="mt-1.5 grid gap-0.5 text-[10px] text-slate-500 md:grid-cols-2">
        <div>
          prevHash: <Mono className="text-slate-400">{lens === "architect" ? e.prevHash : shortHash(e.prevHash)}</Mono>
        </div>
        <div>
          entryHash: <Mono className={broken ? "text-rose-300" : "text-emerald"}>{lens === "architect" ? e.entryHash : shortHash(e.entryHash)}</Mono>
        </div>
        {lens === "architect" && (
          <>
            <div className="md:col-span-2">
              ecdsaSignature: <Mono className="text-cyber/80">{e.ecdsaSignature}</Mono>
            </div>
            <div className="md:col-span-2">
              payloadDigest: <Mono>{e.payloadDigest}</Mono>
            </div>
          </>
        )}
      </div>
      {broken && <div className="mt-1 font-bold text-rose-300">⚠ HASH MISMATCH: record edited after sealing</div>}
    </div>
  );
}

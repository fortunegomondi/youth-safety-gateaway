"use client";

import { useState } from "react";
import { Ban, Clock, Code2, Download, FileJson, Gavel, Power, ShieldAlert, ShieldCheck, Snowflake, Zap } from "lucide-react";
import { canonicalize, sha256Hex } from "@/lib/crypto";
import { inspect, type GatewayRequest, type InspectionResult } from "@/lib/inspector";
import { MANIFEST, SDK_SNIPPET } from "@/lib/manifest";
import { useGateway } from "../GatewayProvider";
import { ArchLens, Btn, Card, CopyButton, cx, DecisionBadge, JsonBlock, ModuleShell, PolicyLens } from "../ui";

const FROZEN = [
  { k: "Adult → minor direct messages", d: "Unverified and verified adult DMs to minors are held" },
  { k: "Risky recommendation algorithms", d: "Engagement-ranked feeds and autoplay replaced by chronological, curfew-aware feeds" },
  { k: "Youth money transfers", d: "M-Pesa STK pushes, Fuliza offers and in-app purchases for minors are paused" },
  { k: "Learning & peer chat", d: "Stays ON: children are not punished for the platform's failure", keep: true },
];

const PROBES: GatewayRequest[] = [
  {
    id: "probe_tutor_dm",
    label: "Verified adult tutor DM",
    method: "POST",
    endpoint: "/v1/messages/direct",
    channel: "DIRECT_MESSAGE",
    sender: { verified: true, ageClass: "ADULT", accountAgeDays: 400 },
    recipient: { tier: "TIER_2_GRADUATED_AUTONOMY" },
    content: "Reminder: maths tuition moved to 4pm.",
  },
  {
    id: "probe_transfer",
    label: "KES 150 transfer to classmate",
    method: "POST",
    endpoint: "/v1/payments/mpesa/send",
    channel: "PAYMENT",
    sender: { verified: true, ageClass: "MINOR", accountAgeDays: 300 },
    recipient: { tier: "TIER_2_GRADUATED_AUTONOMY" },
    content: "Lunch money split for the trip.",
  },
  {
    id: "probe_feed",
    label: "Algorithmic feed (16:00)",
    method: "GET",
    endpoint: "/v1/feed/for-you",
    channel: "FEED",
    sender: { verified: true, ageClass: "INSTITUTION", accountAgeDays: 800 },
    recipient: { tier: "TIER_1_PROTECTED" },
    content: "Trending sketches and music.",
    signals: { localTime: "16:00", autoplay: false, sessionMinutes: 20 },
  },
  {
    id: "probe_learning",
    label: "KICD coding lesson",
    method: "GET",
    endpoint: "/v1/learning/stream/scratch",
    channel: "LEARNING",
    sender: { verified: true, ageClass: "INSTITUTION", accountAgeDays: 1500 },
    recipient: { tier: "TIER_1_PROTECTED" },
    content: "Build your first game in Scratch.",
    signals: { localTime: "16:00", publisherAccredited: true },
  },
];

export function Clause18SafeMode() {
  const { ready, lens, safeMode, setSafeMode, append } = useGateway();
  const [engagedMs, setEngagedMs] = useState<number | null>(null);
  const [probes, setProbes] = useState<InspectionResult[]>([]);
  const [manifestHash, setManifestHash] = useState<string | null>(null);

  const toggle = async () => {
    const next = !safeMode;
    const t0 = performance.now();
    setSafeMode(next);
    const ms = performance.now() - t0;
    setEngagedMs(next ? ms : null);
    setProbes([]);
    await append({
      kind: "SAFE_MODE",
      clauseRef: "OSB-2026 Cl.18",
      decision: next ? "SAFE_MODE_ENGAGED" : "SAFE_MODE_LIFTED",
      summary: next
        ? "Platform violation verified → Mandatory Safe-Mode Quarantine: adult DMs, risky algorithms, youth transfers frozen"
        : "Regulator-attested remediation → Safe-Mode lifted",
      payloadDigest: await sha256Hex(canonicalize(MANIFEST.controls["clause-18"])),
    });
  };

  const probe = async () => {
    const out: InspectionResult[] = [];
    for (const p of PROBES) out.push(await inspect(p, { safeMode }));
    setProbes(out);
  };

  const downloadManifest = async () => {
    const text = JSON.stringify(MANIFEST, null, 2);
    setManifestHash(await sha256Hex(canonicalize(MANIFEST)));
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "kenya-online-safety-bill-2026-manifest.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ModuleShell
      id="clause-18"
      clause="Clause 18 · Enforcement"
      title="Beyond Big Fines: Prevention & Mandatory Safe-Mode SDK"
      subtitle="A fine arriving months later does nothing for a child harmed today. When a platform breaks the rules, LindaMesh immediately freezes the dangerous surfaces until the platform fixes them."
      icon={<Gavel size={20} />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className={cx("p-4 transition", safeMode && "border-rose-500/60 shadow-[0_0_40px_-12px_rgba(244,63,94,0.7)]")}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Compliance Enforcement Toggle</div>
              <div className={cx("mt-1 flex items-center gap-2 text-lg font-bold", safeMode ? "text-rose-300" : "text-emerald")}>
                {safeMode ? <ShieldAlert size={20} /> : <ShieldCheck size={20} />}
                {safeMode ? "MANDATORY SAFE-MODE QUARANTINE" : "PLATFORM COMPLIANT"}
              </div>
            </div>
            <Btn variant={safeMode ? "primary" : "danger"} onClick={toggle} disabled={!ready}>
              <Power size={14} /> {safeMode ? "Attest Remediation & Lift" : "Simulate Platform Violation"}
            </Btn>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-white/10 bg-black/30 p-3">
              <div className="flex items-center gap-1 font-mono text-[10px] uppercase text-slate-500">
                <Clock size={11} /> Traditional penalty path
              </div>
              <div className="mt-1 text-sm font-semibold text-amber-200">6–18 months</div>
              <div className="text-[11px] text-slate-400">Investigation → hearing → fine → appeal. The harm continues meanwhile.</div>
            </div>
            <div className="rounded-lg border border-emerald/30 bg-emerald/[0.06] p-3">
              <div className="flex items-center gap-1 font-mono text-[10px] uppercase text-emerald">
                <Zap size={11} /> LindaMesh Safe-Mode
              </div>
              <div className="mt-1 text-sm font-semibold text-emerald">{engagedMs !== null ? `${engagedMs.toFixed(2)} ms` : "< 1 second"}</div>
              <div className="text-[11px] text-slate-400">Dangerous surfaces frozen at the gateway, enforced on every request.</div>
            </div>
          </div>

          <ul className="mt-4 space-y-2">
            {FROZEN.map((f) => {
              const frozen = safeMode && !f.keep;
              return (
                <li
                  key={f.k}
                  className={cx(
                    "flex items-start gap-3 rounded-lg border p-2.5 transition",
                    frozen ? "border-rose-500/40 bg-rose-500/10" : "border-white/10 bg-black/20",
                  )}
                >
                  {frozen ? <Snowflake size={16} className="mt-0.5 text-rose-300" /> : f.keep ? <ShieldCheck size={16} className="mt-0.5 text-emerald" /> : <Ban size={16} className="mt-0.5 text-slate-600" />}
                  <div>
                    <div className={cx("text-sm font-medium", frozen ? "text-rose-200" : "text-slate-200")}>
                      {f.k} {frozen && <span className="ml-1 font-mono text-[10px] text-rose-300">FROZEN</span>}
                      {f.keep && safeMode && <span className="ml-1 font-mono text-[10px] text-emerald">PROTECTED-ON</span>}
                    </div>
                    <div className="text-[11px] text-slate-400">{f.d}</div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500">Probe live traffic through the gateway under the current mode:</span>
            <Btn variant="cyan" onClick={probe} disabled={!ready}>
              Run Enforcement Probe
            </Btn>
          </div>
          {probes.length > 0 && (
            <div className="mt-2 space-y-1">
              {probes.map((p) => (
                <div key={p.requestId} className="flex items-center justify-between gap-2 rounded border border-white/5 bg-black/30 px-2 py-1.5 text-xs">
                  <span className="text-slate-300">{p.label}</span>
                  <span className="flex items-center gap-2">
                    {lens === "architect" && <span className="font-mono text-[10px] text-slate-500">grpc {p.grpcStatus.code} · {p.totalMs.toFixed(2)}ms</span>}
                    <DecisionBadge decision={p.decision} />
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-3">
            <PolicyLens citation="OSB 2026 Cl.18 · proportionate, preventive enforcement">
              Safe-Mode protects children <b>first</b> and argues about penalties later. Learning tools stay on, so children are never cut off
              because a company failed. The freeze lifts only when the regulator confirms the fix, and both events are permanently recorded in the
              ledger.
            </PolicyLens>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Code2 size={16} className="text-cyber" /> Drop-in SDK · 6 lines
              </div>
              <CopyButton text={SDK_SNIPPET} />
            </div>
            <pre className="overflow-x-auto rounded-md border border-white/5 bg-black/50 p-3 font-mono text-[11.5px] leading-relaxed">
              {SDK_SNIPPET.split("\n").map((line, i) => (
                <div key={i} className="flex">
                  <span className="mr-3 w-4 select-none text-right text-slate-600">{i + 1}</span>
                  <SyntaxLine line={line} />
                </div>
              ))}
            </pre>
            <PolicyLens>Any Kenyan platform can become compliant with a few lines of code. Compliance is enforced in software, not just promised on paper.</PolicyLens>
          </Card>

          <Card className="p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <FileJson size={16} className="text-emerald" /> kenya-online-safety-bill-2026-manifest.json
              </div>
              <Btn variant="ghost" onClick={downloadManifest}>
                <Download size={14} /> Download
              </Btn>
            </div>
            {manifestHash && (
              <div className="mb-2 font-mono text-[10px] text-slate-500">
                sha256: <span className="text-emerald">{manifestHash}</span>
              </div>
            )}
            <JsonBlock value={MANIFEST} maxH={lens === "architect" ? "max-h-[520px]" : "max-h-72"} />
            <ArchLens title="Manifest semantics">
              <p className="text-xs text-slate-400">
                The SDK loads this manifest at init. Tier limits, latency budgets, stripped fields and Safe-Mode freezes are declarative, so a regulator
                can audit policy as data. <code className="text-cyber">network.externalCalls = 0</code>: the gateway runs fully offline.
              </p>
            </ArchLens>
          </Card>
        </div>
      </div>
    </ModuleShell>
  );
}

function SyntaxLine({ line }: { line: string }) {
  const [code, comment] = line.split(/(?=\/\/)/);
  const hl = code
    .split(/(\b(?:import|from|const|await)\b|"[^"]*")/)
    .map((t, i) =>
      /^(import|from|const|await)$/.test(t) ? (
        <span key={i} className="text-fuchsia-300">{t}</span>
      ) : t.startsWith('"') ? (
        <span key={i} className="text-emerald">{t}</span>
      ) : (
        <span key={i} className="text-slate-200">{t}</span>
      ),
    );
  return (
    <span className="whitespace-pre">
      {hl}
      {comment && <span className="text-slate-500">{comment}</span>}
    </span>
  );
}

"use client";

import { useState } from "react";
import { Activity, ChevronRight, EyeOff, Gauge, MessageSquareWarning, PlayCircle, ScanSearch, Scale, Siren, Zap } from "lucide-react";
import { buildBurst, inspect, PRESETS, type GatewayRequest, type InspectionResult } from "@/lib/inspector";
import { useGateway } from "../GatewayProvider";
import { ArchLens, Btn, Card, cx, DecisionBadge, JsonBlock, Label, ModuleShell, PolicyLens } from "../ui";

const STAGE_ICONS = [EyeOff, MessageSquareWarning, PlayCircle, Scale];
const STAGE_NAMES = ["PII Leak Guard", "Adult Contact & M-Pesa Scam Shield", "Feed & Autoplay Risk Engine", "Decision Engine"];

export function Clause10Inspector() {
  const { ready, lens, safeMode, append } = useGateway();
  const [active, setActive] = useState<GatewayRequest | null>(null);
  const [result, setResult] = useState<InspectionResult | null>(null);
  const [burst, setBurst] = useState<InspectionResult[]>([]);
  const [bursting, setBursting] = useState(false);
  const [lit, setLit] = useState(0);

  const log = async (r: InspectionResult) => {
    if (r.decision === "ALLOW") return;
    await append({
      kind: "THREAT_INTERCEPT",
      clauseRef: r.safeModeApplied ? "OSB-2026 Cl.18" : "OSB-2026 Cl.10",
      decision: r.decision,
      summary: `${r.label} · ${r.reasons[0]}`,
      payloadDigest: r.payloadDigest,
    });
  };

  const runOne = async (req: GatewayRequest) => {
    setActive(req);
    setResult(null);
    setLit(0);
    const r = await inspect(req, { safeMode });
    // Visual stage-by-stage reveal (the inspection itself is already complete; see totalMs).
    for (let i = 1; i <= 4; i++) {
      setLit(i);
      await new Promise((res) => setTimeout(res, 110));
    }
    setResult(r);
    void log(r);
  };

  const fireBurst = async () => {
    setBursting(true);
    setBurst([]);
    const out: InspectionResult[] = [];
    for (const req of buildBurst()) {
      const r = await inspect(req, { safeMode });
      out.push(r);
      setBurst([...out]);
      void log(r);
      await new Promise((res) => setTimeout(res, 40));
    }
    setBursting(false);
  };

  const stats = burst.length
    ? {
        max: Math.max(...burst.map((b) => b.totalMs)),
        avg: burst.reduce((a, b) => a + b.totalMs, 0) / burst.length,
        q: burst.filter((b) => b.decision === "QUARANTINE").length,
        r: burst.filter((b) => b.decision === "REDACT_AND_PASS").length,
        a: burst.filter((b) => b.decision === "ALLOW").length,
      }
    : null;

  return (
    <ModuleShell
      id="clause-10"
      clause="Clause 10 · Continuous duty of care"
      title="Continuous Real-Time Safety Check"
      subtitle="Instead of a slow once-a-year paper audit, every single API interaction (DMs, feeds, autoplay, payments) is inspected inline in under 15 ms before it reaches a child."
      icon={<ScanSearch size={20} />}
    >
      <div className="space-y-4">
        <PolicyLens citation="OSB 2026 Cl.10 · duty to assess and mitigate risk to children">
          A yearly compliance report says nothing about the stranger messaging a 14-year-old tonight. LindaMesh checks <b>every</b>{" "}
          message, feed item and payment as it happens, faster than a blink (under 15 milliseconds). Harmful contact is held back before
          the child ever sees it.
        </PolicyLens>

        {/* Pipeline visual */}
        <Card className="p-4">
          <div className="grid gap-2 md:grid-cols-4">
            {STAGE_NAMES.map((n, i) => {
              const Icon = STAGE_ICONS[i];
              const st = result?.stages[i];
              const on = active && lit > i;
              return (
                <div
                  key={n}
                  className={cx(
                    "relative rounded-lg border p-3 transition-all duration-200",
                    !on && "border-white/10 bg-black/20",
                    on && !st && "border-cyber/50 bg-cyber/10",
                    st?.status === "PASS" && "border-emerald/40 bg-emerald/[0.08]",
                    st?.status === "FLAG" && "border-amber-400/40 bg-amber-400/[0.08]",
                    st?.status === "BLOCK" && "border-rose-500/50 bg-rose-500/[0.1]",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Icon size={16} className={st ? (st.status === "PASS" ? "text-emerald" : st.status === "FLAG" ? "text-amber-300" : "text-rose-400") : "text-slate-400"} />
                    <span className="font-mono text-[11px] font-semibold text-white">
                      {i + 1}. {n}
                    </span>
                  </div>
                  {st ? (
                    <ul className="mt-2 space-y-0.5 text-[11px] text-slate-300">
                      {st.findings.map((f) => (
                        <li key={f}>› {f}</li>
                      ))}
                    </ul>
                  ) : (
                    <div className="mt-2 font-mono text-[10px] text-slate-600">{on ? "inspecting…" : "idle"}</div>
                  )}
                  {st && lens === "architect" && (
                    <div className="mt-2 font-mono text-[10px] text-cyber">
                      {st.status} · {st.ms.toFixed(3)} ms
                    </div>
                  )}
                  {i < 3 && <ChevronRight className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-cyber/60 md:block" size={16} />}
                </div>
              );
            })}
          </div>

          {/* Presets */}
          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                disabled={!ready || bursting}
                onClick={() => void runOne(p.request)}
                className={cx(
                  "group rounded-lg border p-3 text-left transition disabled:opacity-40",
                  active?.id === p.request.id ? "border-cyber/60 bg-cyber/10" : "border-white/10 bg-black/30 hover:border-white/25",
                )}
              >
                <div className="text-xs font-semibold text-white">{p.title}</div>
                <div className="mt-1 flex items-center gap-1 font-mono text-[10px] text-slate-500">
                  expected → <DecisionBadge decision={p.expected} className="!text-[9px]" />
                </div>
              </button>
            ))}
          </div>

          {/* Result */}
          {result && active && (
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-black/30 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <DecisionBadge decision={result.decision} className="text-sm" />
                  <span className={cx("font-mono text-xs", result.totalMs < 15 ? "text-emerald" : "text-amber-300")}>
                    <Gauge size={12} className="mr-1 inline" />
                    {result.totalMs.toFixed(2)} ms {result.totalMs < 15 ? "< 15 ms SLA ✓" : ""}
                  </span>
                  {lens === "architect" && (
                    <span className="font-mono text-[11px] text-slate-400">
                      grpc-status: {result.grpcStatus.code} {result.grpcStatus.name} · risk={result.riskScore}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-300">{result.policyOutcome}</p>
                <ul className="mt-2 space-y-0.5 text-xs text-slate-400">
                  {result.reasons.map((r) => (
                    <li key={r}>• {r}</li>
                  ))}
                </ul>
                {result.decision === "REDACT_AND_PASS" && (
                  <div className="mt-2 rounded border border-amber-400/20 bg-amber-400/5 p-2 font-mono text-[11px] text-amber-100">
                    Delivered: {result.redactedContent}
                  </div>
                )}
              </div>
              <div>
                {lens === "architect" ? (
                  <JsonBlock
                    value={{
                      request: active,
                      response: {
                        "grpc-status": result.grpcStatus.code,
                        "grpc-message": result.grpcStatus.name,
                        "x-lindamesh-decision": result.decision,
                        "x-lindamesh-payload-sha256": result.payloadDigest,
                        "x-lindamesh-latency-ms": Number(result.totalMs.toFixed(3)),
                        stages: result.stages.map((s) => ({ stage: s.name, status: s.status, ms: Number(s.ms.toFixed(3)) })),
                      },
                    }}
                    maxH="max-h-72"
                  />
                ) : (
                  <div className="h-full rounded-lg border border-white/10 bg-black/30 p-3 text-sm">
                    <Label>Original message (as intercepted)</Label>
                    <p className="italic text-slate-300">&ldquo;{active.content}&rdquo;</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>

        {/* Burst */}
        <Card className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Siren size={16} className="text-rose-400" /> Red-Team Burst
              </div>
              <div className="text-xs text-slate-500">12 mixed Kenyan attack and benign requests fired back-to-back through all four stages.</div>
            </div>
            <Btn variant="danger" onClick={fireBurst} disabled={!ready || bursting}>
              <Zap size={14} /> {bursting ? "Firing…" : "Fire 12-Request Red-Team Burst"}
            </Btn>
          </div>
          {stats && (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              <Stat k="requests" v={`${burst.length}/12`} />
              <Stat k="max latency" v={`${stats.max.toFixed(2)} ms`} good={stats.max < 15} />
              <Stat k="avg latency" v={`${stats.avg.toFixed(2)} ms`} good />
              <Stat k="quarantined" v={String(stats.q)} />
              <Stat k="redacted / allowed" v={`${stats.r} / ${stats.a}`} />
            </div>
          )}
          {burst.length > 0 && (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-1.5">#</th>
                    <th>Request</th>
                    <th>Decision</th>
                    <th>Latency</th>
                    {lens === "architect" ? <th>gRPC</th> : <th>Why</th>}
                  </tr>
                </thead>
                <tbody>
                  {burst.map((b, i) => (
                    <tr key={b.requestId} className="border-t border-white/5">
                      <td className="py-1.5 font-mono text-slate-500">{String(i + 1).padStart(2, "0")}</td>
                      <td className="text-slate-200">{b.label}</td>
                      <td>
                        <DecisionBadge decision={b.decision} />
                      </td>
                      <td className={cx("font-mono", b.totalMs < 15 ? "text-emerald" : "text-amber-300")}>
                        <Activity size={11} className="mr-1 inline" />
                        {b.totalMs.toFixed(2)} ms
                      </td>
                      {lens === "architect" ? (
                        <td className="font-mono text-slate-400">
                          {b.grpcStatus.code} {b.grpcStatus.name}
                        </td>
                      ) : (
                        <td className="text-slate-400">{b.reasons[0]}</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ArchLens title="Latency methodology">
            <p className="text-xs text-slate-400">
              Timed with <code className="text-cyber">performance.now()</code> around the full inspection, including a real{" "}
              <code className="text-cyber">crypto.subtle.digest(&quot;SHA-256&quot;)</code> of the canonical wire payload. Non-ALLOW verdicts are
              ECDSA-signed into the hash-chained ledger asynchronously, off the request path.
            </p>
          </ArchLens>
        </Card>
      </div>
    </ModuleShell>
  );
}

function Stat({ k, v, good }: { k: string; v: string; good?: boolean }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/30 p-2">
      <div className="font-mono text-[10px] uppercase text-slate-500">{k}</div>
      <div className={cx("font-mono text-sm font-semibold", good ? "text-emerald" : "text-white")}>{v}</div>
    </div>
  );
}

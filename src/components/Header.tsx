"use client";

import { useEffect, useState } from "react";
import { Cpu, Lock, Scale, ShieldCheck, ShieldAlert } from "lucide-react";
import { useGateway, type Lens } from "./GatewayProvider";
import { cx } from "./ui";

const NAV = [
  { href: "#clause-12", label: "Cl.12 Age & Consent" },
  { href: "#clause-10", label: "Cl.10 Real-Time Check" },
  { href: "#clause-13", label: "Cl.13–16 Reports & Ledger" },
  { href: "#clause-18", label: "Cl.18 Safe-Mode" },
];

function EatClock() {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Nairobi",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date());
    const first = setTimeout(() => setT(fmt()), 0);
    const id = setInterval(() => setT(fmt()), 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return <span suppressHydrationWarning>{t ?? "--:--:--"} EAT</span>;
}

export function Header() {
  const { lens, setLens, ready, identity, ledger, verdict, safeMode, error } = useGateway();
  const chainOk = verdict?.ok ?? true;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-obsidian/90 backdrop-blur">
      {/* Live status bar */}
      <div className="border-b border-white/[0.05] bg-black/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-1.5 font-mono text-[10.5px] tracking-wide text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className={cx("h-1.5 w-1.5 rounded-full", ready ? "animate-pulse bg-emerald" : "bg-amber-400")} />
            MESH: <b className="text-emerald">{ready ? "ZERO-TRUST ACTIVE" : error ? "CRYPTO ERROR" : "BOOTING…"}</b>
          </span>
          <span className="text-slate-600">|</span>
          <span>
            CRYPTO: <b className="text-cyber">ECDSA-P256 / AES-256-GCM</b>
          </span>
          <span className="text-slate-600">|</span>
          <span>
            JURISDICTION: <b className="text-white">REPUBLIC OF KENYA</b>
          </span>
          <span className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className={chainOk ? "text-emerald" : "animate-pulse text-rose-400"}>
              LEDGER: {ledger.length} blk · {chainOk ? "INTACT" : "COMPROMISED"}
            </span>
            <span className={safeMode ? "animate-pulse text-rose-400" : "text-slate-400"}>
              SAFE-MODE: {safeMode ? "ENFORCED" : "STANDBY"}
            </span>
            <span className="hidden lg:inline">KID: {identity ? identity.kid : "…"}</span>
            <span className="text-slate-300">
              <EatClock />
            </span>
          </span>
        </div>
      </div>

      {/* Brand + lens toggle */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative grid h-10 w-10 place-items-center rounded-xl border border-emerald/40 bg-gradient-to-br from-emerald/20 to-cyber/20">
            {safeMode ? <ShieldAlert className="text-rose-400" size={22} /> : <ShieldCheck className="text-emerald" size={22} />}
          </div>
          <div>
            <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-white">
              LindaMesh <span className="rounded bg-emerald/15 px-1.5 py-0.5 font-mono text-xs text-emerald">KE</span>
            </div>
            <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-slate-500">
              Zero-Trust Youth Safety Enforcement Gateway · OSB 2026
            </div>
          </div>
        </div>

        <nav className="hidden items-center gap-1 2xl:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="rounded-md px-2.5 py-1.5 font-mono text-[11px] text-slate-400 hover:bg-white/5 hover:text-white">
              {n.label}
            </a>
          ))}
        </nav>

        <div role="radiogroup" aria-label="Dual-lens view" className="flex rounded-lg border border-white/10 bg-black/40 p-1">
          {(
            [
              { k: "policy", label: "Policy & Regulator View", icon: <Scale size={14} />, on: "bg-emerald/20 text-emerald border-emerald/40" },
              { k: "architect", label: "Systems Architect View", icon: <Cpu size={14} />, on: "bg-cyber/20 text-cyber border-cyber/40" },
            ] as { k: Lens; label: string; icon: React.ReactNode; on: string }[]
          ).map((o) => (
            <button
              key={o.k}
              role="radio"
              aria-checked={lens === o.k}
              onClick={() => setLens(o.k)}
              className={cx(
                "flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-[11px] transition",
                lens === o.k ? o.on : "border-transparent text-slate-400 hover:text-white",
              )}
            >
              {o.icon}[{o.label}]
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-rose-500/15 px-4 py-2 font-mono text-xs text-rose-300">
          <Lock size={14} /> {error}
        </div>
      )}
      <div className="sr-only" aria-live="polite">
        Lens: {lens}
      </div>
    </header>
  );
}

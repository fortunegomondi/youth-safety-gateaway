"use client";

import { Fingerprint, Gavel, Megaphone, ScanSearch, WifiOff } from "lucide-react";
import { GatewayProvider, useGateway } from "./GatewayProvider";
import { Header } from "./Header";
import { Clause12Vault } from "./modules/Clause12Vault";
import { Clause10Inspector } from "./modules/Clause10Inspector";
import { Clause13Ledger } from "./modules/Clause13Ledger";
import { Clause18SafeMode } from "./modules/Clause18SafeMode";
import { ArchLens, Card, PolicyLens } from "./ui";

export function Dashboard() {
  return (
    <GatewayProvider>
      <Header />
      <main className="mx-auto max-w-7xl space-y-14 px-4 py-8">
        <Hero />
        <Clause12Vault />
        <Clause10Inspector />
        <Clause13Ledger />
        <Clause18SafeMode />
      </main>
      <footer className="border-t border-white/5 py-6 text-center font-mono text-[11px] text-slate-500">
        LindaMesh KE · open-source reference gateway · aligned with Kenya Online Safety Bill 2026 (Cl. 10, 12, 13–16, 18) &amp; Data Protection Act 2019
        <br />
        Runs 100% in your browser · zero API keys · zero network calls · prototype for demonstration, not legal advice
      </footer>
    </GatewayProvider>
  );
}

function Hero() {
  const { identity, bootMs } = useGateway();
  const tiles = [
    { href: "#clause-12", icon: Fingerprint, c: "Clause 12", t: "Fair Age Checks", d: "Selective-disclosure credentials and graduated consent" },
    { href: "#clause-10", icon: ScanSearch, c: "Clause 10", t: "Real-Time Safety Check", d: "4-stage inspection in under 15 ms" },
    { href: "#clause-13", icon: Megaphone, c: "Clauses 13–16", t: "Anonymous Reporting", d: "Regulator receipts and a tamper-evident ledger" },
    { href: "#clause-18", icon: Gavel, c: "Clause 18", t: "Mandatory Safe-Mode", d: "Prevention over penalties" },
  ];
  return (
    <section className="space-y-5">
      <div className="max-w-4xl">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald/30 bg-emerald/10 px-3 py-1 font-mono text-[10.5px] uppercase tracking-widest text-emerald">
          <WifiOff size={12} /> Offline-first · Web Crypto native
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
          Protecting Kenya&apos;s 13–17 year-olds <span className="bg-gradient-to-r from-emerald to-cyber bg-clip-text text-transparent">at the API layer.</span>
        </h1>
        <p className="mt-3 text-slate-400">
          LindaMesh KE sits between platforms and young users. It proves age without exposing identity, inspects every interaction in real time,
          gives teens a channel to report straight to the regulator, and freezes harmful features the moment a platform breaks the rules.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(({ href, icon: Icon, c, t, d }) => (
          <a key={href} href={href} className="group">
            <Card className="h-full p-4 transition group-hover:border-cyber/40">
              <Icon size={18} className="text-cyber" />
              <div className="mt-2 font-mono text-[10px] uppercase tracking-widest text-emerald">{c}</div>
              <div className="font-semibold text-white">{t}</div>
              <div className="text-xs text-slate-400">{d}</div>
            </Card>
          </a>
        ))}
      </div>
      <PolicyLens citation="Policy & Regulator View active">
        You are seeing plain-English outcomes, child-protection safeguards and statutory citations. Switch to <b>Systems Architect View</b> in
        the header to inspect raw wire payloads, signatures, IVs, latencies and gRPC codes.
      </PolicyLens>
      <ArchLens title="Runtime">
        <div className="grid gap-1 font-mono text-[11px] text-slate-400 md:grid-cols-3">
          <div>
            signer kid: <span className="text-cyber">{identity?.kid ?? "…"}</span>
          </div>
          <div>
            keygen (ECDSA P-256 + AES-256): <span className="text-emerald">{bootMs !== null ? `${bootMs.toFixed(2)} ms` : "…"}</span>
          </div>
          <div>
            keys: <span className="text-emerald">in-memory, non-extractable private key</span>
          </div>
        </div>
      </ArchLens>
    </section>
  );
}

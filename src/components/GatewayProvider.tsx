"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { generateSigningIdentity, generateVaultKey, sha256Hex, type SigningIdentity } from "@/lib/crypto";
import { sealEntry, verifyChain, type ChainVerdict, type LedgerDraft, type LedgerEntry } from "@/lib/ledger";

export type Lens = "policy" | "architect";

interface GatewayState {
  ready: boolean;
  error: string | null;
  lens: Lens;
  setLens: (l: Lens) => void;
  identity: SigningIdentity | null;
  vaultKey: CryptoKey | null;
  bootMs: number | null;
  ledger: LedgerEntry[];
  append: (draft: LedgerDraft) => Promise<LedgerEntry>;
  verdict: ChainVerdict | null;
  reverify: () => Promise<ChainVerdict | null>;
  tampered: { index: number; field: string; original: string } | null;
  simulateMaliciousEdit: () => Promise<void>;
  restoreChain: () => Promise<void>;
  safeMode: boolean;
  setSafeMode: (on: boolean) => void;
}

const Ctx = createContext<GatewayState | null>(null);

export function useGateway(): GatewayState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useGateway must be used inside <GatewayProvider>");
  return v;
}

export function GatewayProvider({ children }: { children: React.ReactNode }) {
  const [lens, setLens] = useState<Lens>("policy");
  const [identity, setIdentity] = useState<SigningIdentity | null>(null);
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);
  const [bootMs, setBootMs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [verdict, setVerdict] = useState<ChainVerdict | null>(null);
  const [tampered, setTampered] = useState<GatewayState["tampered"]>(null);
  const [safeMode, setSafeMode] = useState(false);

  const ledgerRef = useRef<LedgerEntry[]>([]);
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  const identityRef = useRef<SigningIdentity | null>(null);

  const commit = useCallback((next: LedgerEntry[]) => {
    ledgerRef.current = next;
    setLedger(next);
  }, []);

  const reverify = useCallback(async () => {
    const id = identityRef.current;
    if (!id) return null;
    const v = await verifyChain(id.keyPair.publicKey, ledgerRef.current);
    setVerdict(v);
    return v;
  }, []);

  const append = useCallback(
    (draft: LedgerDraft) => {
      // Serialise appends so concurrent bursts still produce a strict hash chain.
      const job = queueRef.current.then(async () => {
        const id = identityRef.current;
        if (!id) throw new Error("signing identity not ready");
        const prev = ledgerRef.current[ledgerRef.current.length - 1];
        const entry = await sealEntry(id.keyPair.privateKey, prev, draft);
        commit([...ledgerRef.current, entry]);
        return entry;
      });
      queueRef.current = job.catch(() => undefined);
      return job;
    },
    [commit],
  );

  // Boot: generate keys in memory, then write the genesis block.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const t0 = performance.now();
        const [id, vk] = await Promise.all([generateSigningIdentity(), generateVaultKey()]);
        if (cancelled) return;
        identityRef.current = id;
        setIdentity(id);
        setVaultKey(vk);
        setBootMs(performance.now() - t0);
        await append({
          kind: "GENESIS",
          clauseRef: "OSB-2026 · GENESIS",
          decision: "MESH_ONLINE",
          summary: `LindaMesh KE gateway online · signer ${id.kid}`,
          payloadDigest: await sha256Hex(JSON.stringify(id.publicJwk)),
        });
        if (!cancelled) await reverify();
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [append, reverify]);

  // Re-verify whenever the chain grows.
  useEffect(() => {
    if (ledger.length) void reverify();
  }, [ledger, reverify]);

  const simulateMaliciousEdit = useCallback(async () => {
    await queueRef.current;
    const entries = ledgerRef.current;
    if (entries.length < 2 || tampered) return;
    // Prefer the oldest real intercept: the "inconvenient" record an insider would erase.
    const target = entries.find((e) => e.kind !== "GENESIS" && e.decision !== "ALLOW") ?? entries[1];
    const original = target.decision;
    const forged = original === "QUARANTINE" ? "ALLOW" : original === "RECEIPT_ISSUED" ? "DISMISSED" : "ALLOW";
    const edited = entries.map((e) => (e.index === target.index ? { ...e, decision: forged } : e));
    setTampered({ index: target.index, field: "decision", original });
    commit(edited);
  }, [commit, tampered]);

  const restoreChain = useCallback(async () => {
    if (!tampered) {
      await reverify();
      return;
    }
    const restored = ledgerRef.current.map((e) =>
      e.index === tampered.index ? { ...e, [tampered.field]: tampered.original } : e,
    );
    setTampered(null);
    commit(restored);
  }, [commit, reverify, tampered]);

  const value = useMemo<GatewayState>(
    () => ({
      ready: !!identity && !!vaultKey,
      error,
      lens,
      setLens,
      identity,
      vaultKey,
      bootMs,
      ledger,
      append,
      verdict,
      reverify,
      tampered,
      simulateMaliciousEdit,
      restoreChain,
      safeMode,
      setSafeMode,
    }),
    [identity, vaultKey, error, lens, bootMs, ledger, append, verdict, reverify, tampered, simulateMaliciousEdit, restoreChain, safeMode],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

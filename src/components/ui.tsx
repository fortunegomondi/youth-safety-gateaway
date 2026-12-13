"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy, Cpu, Scale } from "lucide-react";
import { useGateway } from "./GatewayProvider";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx("rounded-xl border border-white/[0.07] bg-slate-card shadow-[0_0_0_1px_rgba(6,182,212,0.03)]", className)}>
      {children}
    </div>
  );
}

export function ModuleShell({
  id,
  clause,
  title,
  subtitle,
  icon,
  children,
}: {
  id: string;
  clause: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-1 grid h-10 w-10 place-items-center rounded-lg border border-cyber/30 bg-cyber/10 text-cyber">{icon}</div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald">{clause}</div>
            <h2 className="text-xl font-semibold text-white md:text-2xl">{title}</h2>
            <p className="mt-1 max-w-3xl text-sm text-slate-400">{subtitle}</p>
          </div>
        </div>
      </div>
      {children}
    </section>
  );
}

/** Rendered only in the Policy & Regulator lens. */
export function PolicyLens({ children, citation }: { children: ReactNode; citation?: string }) {
  const { lens } = useGateway();
  if (lens !== "policy") return null;
  return (
    <div className="rounded-lg border border-emerald/25 bg-emerald/[0.06] p-3 text-sm text-emerald-100/90">
      <div className="mb-1 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-emerald">
        <Scale size={12} /> Policy &amp; Regulator Lens{citation && <span className="text-emerald/70">· {citation}</span>}
      </div>
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}

/** Rendered only in the Systems Architect lens. */
export function ArchLens({ children, title }: { children: ReactNode; title?: string }) {
  const { lens } = useGateway();
  if (lens !== "architect") return null;
  return (
    <div className="rounded-lg border border-cyber/25 bg-cyber/[0.05] p-3">
      <div className="mb-1 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-cyber">
        <Cpu size={12} /> Systems Architect Lens{title && <span className="text-cyber/70">· {title}</span>}
      </div>
      {children}
    </div>
  );
}

export function JsonBlock({ value, className, maxH = "max-h-80" }: { value: unknown; className?: string; maxH?: string }) {
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  return (
    <div className={cx("relative", className)}>
      <CopyButton text={text} className="absolute right-2 top-2" />
      <pre className={cx("overflow-auto rounded-md border border-white/5 bg-black/40 p-3 pr-10 font-mono text-[11px] leading-relaxed text-slate-300", maxH)}>
        {text}
      </pre>
    </div>
  );
}

export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      aria-label="Copy to clipboard"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1200);
        } catch {
          /* clipboard unavailable offline in some browsers */
        }
      }}
      className={cx("rounded border border-white/10 bg-white/5 p-1 text-slate-400 hover:text-white", className)}
    >
      {ok ? <Check size={12} /> : <Copy size={12} />}
    </button>
  );
}

const DECISION_STYLE: Record<string, string> = {
  ALLOW: "border-emerald/40 bg-emerald/15 text-emerald",
  REDACT_AND_PASS: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  QUARANTINE: "border-rose-500/50 bg-rose-500/15 text-rose-300",
  RECEIPT_ISSUED: "border-cyber/40 bg-cyber/10 text-cyber",
  CREDENTIAL_ISSUED: "border-cyber/40 bg-cyber/10 text-cyber",
  SAFE_MODE_ENGAGED: "border-rose-500/50 bg-rose-500/15 text-rose-300",
  SAFE_MODE_LIFTED: "border-emerald/40 bg-emerald/15 text-emerald",
  MESH_ONLINE: "border-emerald/40 bg-emerald/15 text-emerald",
};

export function DecisionBadge({ decision, className }: { decision: string; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide",
        DECISION_STYLE[decision] ?? "border-fuchsia-500/50 bg-fuchsia-500/15 text-fuchsia-300",
        className,
      )}
    >
      {decision}
    </span>
  );
}

export function Btn({
  children,
  onClick,
  variant = "primary",
  disabled,
  className,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "cyan" | "ghost" | "danger";
  disabled?: boolean;
  className?: string;
  title?: string;
}) {
  const v = {
    primary: "border-emerald/40 bg-emerald/15 text-emerald hover:bg-emerald/25",
    cyan: "border-cyber/40 bg-cyber/10 text-cyber hover:bg-cyber/20",
    ghost: "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]",
    danger: "border-rose-500/50 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
  }[variant];
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40",
        v,
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <div className="mb-1 font-mono text-[10px] uppercase tracking-widest text-slate-500">{children}</div>;
}

export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("break-all font-mono text-[11px]", className)}>{children}</span>;
}

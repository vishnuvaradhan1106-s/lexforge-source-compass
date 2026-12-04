import type { ReactNode } from "react";
import type { Evidence } from "@/lib/engine";

export const fieldCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring";

export function PageHeader({ title, desc, children }: { title: string; desc: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-border bg-card p-4 sm:p-5 ${className}`}>
      {title && <h2 className="mb-3 font-display text-base font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

const oblCls: Record<string, string> = {
  mandatory: "bg-primary/15 text-primary",
  prohibition: "bg-destructive/15 text-destructive",
  permission: "bg-success/15 text-success",
  informational: "bg-muted text-muted-foreground",
};

export function Tag({ children, tone = "informational" }: { children: ReactNode; tone?: string }) {
  return (
    <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${oblCls[tone] ?? oblCls["informational"]}`}>
      {children}
    </span>
  );
}

export function DemoTag() {
  return <span className="rounded bg-warning/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-warning">Demo data</span>;
}

export function EvidenceQuote({ e }: { e: Evidence }) {
  return (
    <figure className="rounded-lg border border-border bg-background/60 p-3">
      <blockquote className="border-l-2 border-primary pl-3 text-sm italic">“{e.excerpt}”</blockquote>
      <figcaption className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{e.regTitle}</span>
        <span>· {e.section}</span>
        <span>· {e.country}</span>
        <span>· {e.framework}</span>
        <Tag tone={e.obligation}>{e.obligation}</Tag>
      </figcaption>
    </figure>
  );
}

export function NoEvidence({ text = "Insufficient source evidence" }: { text?: string }) {
  return (
    <div className="rounded-lg border border-dashed border-warning/50 bg-warning/5 p-3 text-sm text-warning">
      {text} — no matching clause exists in your Regulatory Library. Add the source text to analyse this.
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">{children}</p>;
}

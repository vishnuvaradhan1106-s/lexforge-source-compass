import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Library, PackageSearch, GitCompare, ShieldAlert, FilePen, AlertTriangle } from "lucide-react";
import { useMemo } from "react";
import { allConflicts } from "@/lib/engine";
import { pageHead } from "@/lib/head";
import { demoRegulations, evidenceCount, update, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Empty, PageHeader, Panel } from "@/components/ui-bits";

export const Route = createFileRoute("/")({
  head: pageHead("Dashboard", "Regulation, analysis and conflict statistics from your own source texts."),
  component: Dashboard,
});

function Stat({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Library }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs uppercase tracking-wide">{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
    </div>
  );
}

function Dashboard() {
  const s = useStore();
  const conflicts = useMemo(() => allConflicts(s.regulations), [s.regulations]);
  const sev = (l: string) => conflicts.filter((c) => c.severity === l).length;
  const unsupported = s.analyses.reduce((n, a) => n + a.results.filter((r) => r.evidence.length === 0).length, 0);
  const hasDemo = s.regulations.some((r) => r.demo);

  return (
    <>
      <PageHeader title="Dashboard" desc="Live counts from the regulations and analyses saved in this browser.">
        {!hasDemo && (
          <Button
            variant="outline"
            onClick={() => {
              update((st) => ({ ...st, regulations: [...st.regulations, ...demoRegulations()] }));
              toast.success("Demo regulations added (fictional, clearly labelled)");
            }}
          >
            Load demo data
          </Button>
        )}
      </PageHeader>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Stat label="Regulations" value={s.regulations.length} icon={Library} />
        <Stat label="Analyses" value={s.analyses.length} icon={PackageSearch} />
        <Stat label="Conflicts" value={conflicts.length} icon={GitCompare} />
        <Stat label="High severity" value={sev("High")} icon={ShieldAlert} />
        <Stat label="Amendments" value={s.amendments.length} icon={FilePen} />
        <Stat label="No evidence" value={unsupported} icon={AlertTriangle} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title="Conflict severity">
          {conflicts.length === 0 ? (
            <Empty>No conflicts detected between saved regulations.</Empty>
          ) : (
            (["High", "Medium", "Low"] as const).map((l) => (
              <div key={l} className="mb-3">
                <div className="mb-1 flex justify-between text-sm"><span>{l}</span><span>{sev(l)}</span></div>
                <div className="h-2 rounded bg-muted">
                  <div
                    className={`h-2 rounded ${l === "High" ? "bg-destructive" : l === "Medium" ? "bg-warning" : "bg-success"}`}
                    style={{ width: `${(sev(l) / conflicts.length) * 100}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </Panel>
        <Panel title="Recent analyses">
          {s.analyses.length === 0 ? (
            <Empty>No analyses yet. <Link to="/analyzer" className="text-primary underline">Analyse a product</Link>.</Empty>
          ) : (
            <ul className="divide-y divide-border">
              {s.analyses.slice(0, 5).map((a) => (
                <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-2 text-sm">
                  <span className="truncate">{a.productName}</span>
                  <span className={a.stale ? "text-warning" : "text-muted-foreground"}>
                    {a.stale ? "Needs re-evaluation" : `${evidenceCount(a)} cited clauses`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <Panel title="How LexForge works" className="mt-4">
        <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Paste real regulatory text with its exact section into the Regulatory Library.</li>
          <li>Analyse product features — only sentences from your sources are cited.</li>
          <li>Review conflicts and engineering workarounds that keep every mandatory right.</li>
        </ol>
      </Panel>
    </>
  );
}

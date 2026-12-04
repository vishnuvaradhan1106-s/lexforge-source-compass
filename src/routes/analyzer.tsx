import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { pageHead } from "@/lib/head";
import { now, runAnalysis, uid, update, useStore, type Analysis } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Empty, EvidenceQuote, Field, NoEvidence, PageHeader, Panel, fieldCls } from "@/components/ui-bits";

export const Route = createFileRoute("/analyzer")({
  head: pageHead("Product Analyzer", "Match product features to exact clauses from your regulatory library."),
  component: AnalyzerPage,
});

function AnalysisView({ a }: { a: Analysis }) {
  return (
    <div className="space-y-4">
      {a.results.map((r) => (
        <div key={r.feature}>
          <h4 className="mb-2 text-sm font-semibold">Feature: <span className="text-primary">{r.feature}</span></h4>
          {r.evidence.length === 0 ? <NoEvidence /> : <div className="space-y-2">{r.evidence.map((e, i) => <EvidenceQuote key={i} e={e} />)}</div>}
        </div>
      ))}
    </div>
  );
}

function AnalyzerPage() {
  const s = useStore();
  const [name, setName] = useState("");
  const [features, setFeatures] = useState("");
  const [countries, setCountries] = useState("");
  const [sector, setSector] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const known = [...new Set(s.regulations.map((r) => r.country))];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const fs = features.split("\n").map((x) => x.trim()).filter(Boolean);
    if (!name.trim() || fs.length === 0) { toast.error("Add a product name and at least one feature"); return; }
    const a = runAnalysis(
      { id: uid(), productName: name.trim(), features: fs, countries: countries.split(",").map((c) => c.trim()).filter(Boolean), sector, createdAt: now() },
      s.regulations,
    );
    update((st) => ({ ...st, analyses: [a, ...st.analyses] }));
    setOpenId(a.id);
    toast.success("Analysis complete");
  };

  return (
    <>
      <PageHeader title="Product Analyzer" desc="Each feature is matched only against sentences in your library. Unmatched features show “Insufficient source evidence”." />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Panel title="New analysis">
          <form onSubmit={submit} className="space-y-3">
            <Field label="Product name *"><input className={fieldCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Features (one per line) *">
              <textarea className={`${fieldCls} min-h-28`} value={features} onChange={(e) => setFeatures(e.target.value)} placeholder={"Store customer location records\nRetain transaction records"} />
            </Field>
            <Field label="Countries (comma-separated, blank = all)">
              <input className={fieldCls} value={countries} onChange={(e) => setCountries(e.target.value)} />
            </Field>
            {known.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {known.map((c) => (
                  <button type="button" key={c} className="rounded bg-secondary px-2 py-0.5 text-xs hover:bg-accent"
                    onClick={() => setCountries((v) => (v ? `${v}, ${c}` : c))}>+ {c}</button>
                ))}
              </div>
            )}
            <Field label="Business sector"><input className={fieldCls} value={sector} onChange={(e) => setSector(e.target.value)} placeholder="e.g. Fintech" /></Field>
            <Button type="submit" className="w-full">Analyse against library</Button>
          </form>
        </Panel>
        <Panel title={`Analyses (${s.analyses.length})`}>
          {s.analyses.length === 0 ? <Empty>No analyses yet.</Empty> : (
            <ul className="space-y-3">
              {s.analyses.map((a) => (
                <li key={a.id} className="rounded-lg border border-border bg-background/50 p-3">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                    <button className="min-w-0 text-left" onClick={() => setOpenId(openId === a.id ? null : a.id)}>
                      <h3 className="truncate font-medium">{a.productName}</h3>
                      <p className="text-xs text-muted-foreground">
                        {a.countries.join(", ") || "All countries"} · {a.sector || "Any sector"} · {new Date(a.evaluatedAt).toLocaleString()}
                        {a.stale && <span className="ml-2 text-warning">Stale — re-evaluate in Amendment Simulator</span>}
                      </p>
                    </button>
                    <Button variant="ghost" size="icon" aria-label="Delete analysis"
                      onClick={() => update((st) => ({ ...st, analyses: st.analyses.filter((x) => x.id !== a.id) }))}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  {openId === a.id && <div className="mt-3"><AnalysisView a={a} /></div>}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

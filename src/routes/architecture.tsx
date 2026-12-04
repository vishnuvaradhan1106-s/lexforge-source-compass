import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { ShieldCheck } from "lucide-react";
import { allConflicts, keywords, mandatoryRights, topicFor, type Evidence } from "@/lib/engine";
import { pageHead } from "@/lib/head";
import { useStore } from "@/lib/store";
import { Empty, EvidenceQuote, NoEvidence, PageHeader, Panel } from "@/components/ui-bits";

export const Route = createFileRoute("/architecture")({
  head: pageHead("Compliance Architecture", "Technical workaround drafts that keep every mandatory statutory right."),
  component: ArchitecturePage,
});

function ArchitecturePage() {
  const s = useStore();
  const { patterns, rights } = useMemo(() => {
    const map = new Map<string, { solution: string; evidence: Evidence[] }>();
    const add = (words: string[], e: Evidence[]) => {
      const t = topicFor(words);
      if (!t) return;
      const cur = map.get(t.pattern) ?? { solution: t.solution, evidence: [] };
      for (const x of e) if (!cur.evidence.some((y) => y.excerpt === x.excerpt)) cur.evidence.push(x);
      map.set(t.pattern, cur);
    };
    for (const c of allConflicts(s.regulations)) add(c.shared, [c.a, c.b]);
    for (const a of s.analyses) for (const r of a.results) for (const e of r.evidence) add(keywords(e.excerpt), [e]);
    return { patterns: [...map.entries()], rights: mandatoryRights(s.regulations) };
  }, [s.regulations, s.analyses]);

  return (
    <>
      <PageHeader title="Compliance Architecture" desc="Patterns are suggested only where quoted clauses support them. No workaround may remove a mandatory right." />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-4">
          {patterns.length === 0 ? <NoEvidence /> : patterns.map(([name, p]) => (
            <Panel key={name} title={name}>
              <p className="mb-3 text-sm text-muted-foreground">{p.solution}</p>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Grounded in</p>
              <div className="space-y-2">{p.evidence.slice(0, 4).map((e, i) => <EvidenceQuote key={i} e={e} />)}</div>
            </Panel>
          ))}
        </div>
        <Panel title="Mandatory rights to preserve">
          <p className="mb-3 flex items-start gap-2 text-xs text-success"><ShieldCheck className="h-4 w-4 shrink-0" /> Every design must keep these rights fully available to users.</p>
          {rights.length === 0 ? <Empty>No rights-granting sentences found in your library.</Empty> : (
            <div className="space-y-2">{rights.map((e, i) => <EvidenceQuote key={i} e={e} />)}</div>
          )}
        </Panel>
      </div>
    </>
  );
}

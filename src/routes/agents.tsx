import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Search, GitCompare, Network, Activity } from "lucide-react";
import { allConflicts, keywords, mandatoryRights, sentences, topicFor } from "@/lib/engine";
import { pageHead } from "@/lib/head";
import { now, uid, update, useStore, type State } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Empty, PageHeader, Panel } from "@/components/ui-bits";

export const Route = createFileRoute("/agents")({
  head: pageHead("Multi-Agent System", "Simulated rule-based agents that process only your library."),
  component: AgentsPage,
});

const AGENTS: { name: string; icon: typeof Search; desc: string; run: (s: State) => string[] }[] = [
  {
    name: "Research Agent", icon: Search, desc: "Indexes sentences and obligations in your library.",
    run: (s) => {
      if (!s.regulations.length) return ["Library empty — insufficient source evidence."];
      return s.regulations.map((r) => `${r.title} (${r.section}): ${sentences(r.text).length} sentences, ${keywords(r.text).length} indexed terms.`);
    },
  },
  {
    name: "Conflict Agent", icon: GitCompare, desc: "Compares every pair of saved regulations.",
    run: (s) => {
      const c = allConflicts(s.regulations);
      return c.length ? c.map((x) => `${x.severity}: ${x.type} — ${x.a.regTitle} ${x.a.section} vs ${x.b.regTitle} ${x.b.section}`) : ["No conflicts found in source text."];
    },
  },
  {
    name: "Architecture Agent", icon: Network, desc: "Maps conflicts to engineering patterns.",
    run: (s) => {
      const out = allConflicts(s.regulations).map((c) => `${c.a.section} ↔ ${c.b.section}: ${topicFor(c.shared)?.pattern ?? "Refer to counsel (no pattern matched)"}`);
      out.push(`${mandatoryRights(s.regulations).length} mandatory rights flagged for preservation.`);
      return out;
    },
  },
  {
    name: "Monitoring Agent", icon: Activity, desc: "Checks analyses against amendments.",
    run: (s) => {
      const stale = s.analyses.filter((a) => a.stale);
      return [`${s.amendments.length} amendments recorded.`, `${stale.length} of ${s.analyses.length} analyses need re-evaluation.`, ...stale.map((a) => `Stale: ${a.productName}`)];
    },
  },
];

function AgentsPage() {
  const s = useStore();
  const run = (names: string[]) => {
    const runs = AGENTS.filter((a) => names.includes(a.name)).map((a) => ({ id: uid(), agent: a.name, at: now(), log: a.run(s) }));
    update((st) => ({ ...st, agentRuns: [...runs, ...st.agentRuns].slice(0, 30) }));
    toast.success(`${runs.length} agent run${runs.length > 1 ? "s" : ""} complete`);
  };
  return (
    <>
      <PageHeader title="Multi-Agent System" desc="Simulated agents: deterministic rules over your library, not autonomous AI or external legal research.">
        <Button onClick={() => run(AGENTS.map((a) => a.name))}>Run all agents</Button>
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {AGENTS.map((a) => (
          <Panel key={a.name}>
            <a.icon className="h-6 w-6 text-primary" />
            <h3 className="mt-2 font-display font-semibold">{a.name}</h3>
            <p className="mb-3 text-xs text-muted-foreground">{a.desc}</p>
            <Button size="sm" variant="outline" onClick={() => run([a.name])}>Run</Button>
          </Panel>
        ))}
      </div>
      <Panel title="Run log" className="mt-4">
        {s.agentRuns.length === 0 ? <Empty>No runs yet.</Empty> : (
          <div className="flex justify-end"><Button size="sm" variant="ghost" onClick={() => update((st) => ({ ...st, agentRuns: [] }))}>Clear log</Button></div>
        )}
        <ul className="space-y-3">
          {s.agentRuns.map((r) => (
            <li key={r.id} className="rounded-lg border border-border bg-background/60 p-3 font-mono text-xs">
              <p className="mb-1 text-primary">[{new Date(r.at).toLocaleTimeString()}] {r.agent}</p>
              {r.log.map((l, i) => <p key={i} className="text-muted-foreground">› {l}</p>)}
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

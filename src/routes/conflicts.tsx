import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { allConflicts, findConflicts } from "@/lib/engine";
import { pageHead } from "@/lib/head";
import { useStore } from "@/lib/store";
import { Empty, EvidenceQuote, Field, NoEvidence, PageHeader, Panel, fieldCls } from "@/components/ui-bits";

export const Route = createFileRoute("/conflicts")({
  head: pageHead("Conflict Matrix", "Compare exact legal clauses side by side, with severity and engineering solutions."),
  component: ConflictsPage,
});

const sevCls = { High: "bg-destructive/15 text-destructive", Medium: "bg-warning/15 text-warning", Low: "bg-success/15 text-success" };

function ConflictsPage() {
  const s = useStore();
  const [a, setA] = useState("all");
  const [b, setB] = useState("");
  const regs = s.regulations;
  const ra = regs.find((r) => r.id === a);
  const rb = regs.find((r) => r.id === b);
  const conflicts = useMemo(
    () => (a === "all" ? allConflicts(regs) : ra && rb && ra.id !== rb.id ? findConflicts(ra, rb) : []),
    [a, regs, ra, rb],
  );

  return (
    <>
      <PageHeader title="Conflict Matrix" desc="Rule-based comparison of sentences that share topic words: obligation vs. prohibition, or differing time periods." />
      {regs.length < 2 ? <Empty>Add at least two regulations to the library to compare clauses.</Empty> : (
        <>
          <Panel className="mb-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Regulation A">
                <select className={fieldCls} value={a} onChange={(e) => setA(e.target.value)}>
                  <option value="all">All pairs in library</option>
                  {regs.map((r) => <option key={r.id} value={r.id}>{r.title} ({r.section})</option>)}
                </select>
              </Field>
              {a !== "all" && (
                <Field label="Regulation B">
                  <select className={fieldCls} value={b} onChange={(e) => setB(e.target.value)}>
                    <option value="">Choose…</option>
                    {regs.filter((r) => r.id !== a).map((r) => <option key={r.id} value={r.id}>{r.title} ({r.section})</option>)}
                  </select>
                </Field>
              )}
            </div>
          </Panel>
          {conflicts.length === 0 ? (
            <NoEvidence text="No conflict found in the source text" />
          ) : (
            <div className="space-y-4">
              {conflicts.map((c) => (
                <Panel key={c.id}>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className={`rounded px-2 py-0.5 text-xs font-bold ${sevCls[c.severity]}`}>{c.severity}</span>
                    <span className="text-sm font-medium">{c.type}</span>
                    <span className="text-xs text-muted-foreground">Shared terms: {c.shared.join(", ")}</span>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <EvidenceQuote e={c.a} />
                    <EvidenceQuote e={c.b} />
                  </div>
                  <p className="mt-3 rounded-lg bg-primary/10 p-3 text-sm"><strong className="text-primary">Engineering draft:</strong> {c.solution}</p>
                </Panel>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

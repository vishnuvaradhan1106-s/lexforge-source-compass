import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { pageHead } from "@/lib/head";
import { evidenceCount, now, runAnalysis, uid, update, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Empty, Field, PageHeader, Panel, fieldCls } from "@/components/ui-bits";

export const Route = createFileRoute("/amendments")({
  head: pageHead("Amendment Simulator", "Simulate amendments to source text and re-evaluate earlier analyses."),
  component: AmendmentsPage,
});

function AmendmentsPage() {
  const s = useStore();
  const [regId, setRegId] = useState("");
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");
  const reg = s.regulations.find((r) => r.id === regId);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reg || !text.trim()) { toast.error("Choose a regulation and enter the amended text"); return; }
    update((st) => ({
      ...st,
      regulations: st.regulations.map((r) =>
        r.id === reg.id
          ? { ...r, text, version: r.version + 1, updatedAt: now(), history: [...r.history, { version: r.version + 1, text, date: now(), note: `SIMULATED: ${note || "amendment"}` }] }
          : r,
      ),
      amendments: [{ id: uid(), regId: reg.id, regTitle: reg.title, text, note, effectiveDate: date, createdAt: now() }, ...st.amendments],
      analyses: st.analyses.map((a) => ({ ...a, stale: true })),
    }));
    setText(""); setNote(""); setDate("");
    toast.success("Simulated amendment applied — analyses marked stale");
  };

  const reevaluate = () => {
    update((st) => ({
      ...st,
      analyses: st.analyses.map((a) => ({ ...runAnalysis(a, st.regulations), previousEvidenceCount: evidenceCount(a) })),
    }));
    toast.success("All analyses re-evaluated");
  };

  const stale = s.analyses.filter((a) => a.stale).length;

  return (
    <>
      <PageHeader title="Amendment Simulator" desc="Amendments here are hypothetical drafts and are labelled SIMULATED in each regulation's history." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Simulate an amendment">
          {s.regulations.length === 0 ? <Empty>Add a regulation first.</Empty> : (
            <form onSubmit={submit} className="space-y-3">
              <Field label="Regulation *">
                <select className={fieldCls} value={regId} onChange={(e) => { setRegId(e.target.value); setText(s.regulations.find((r) => r.id === e.target.value)?.text ?? ""); }}>
                  <option value="">Choose…</option>
                  {s.regulations.map((r) => <option key={r.id} value={r.id}>{r.title} ({r.section}) v{r.version}</option>)}
                </select>
              </Field>
              <Field label="Amended text *"><textarea className={`${fieldCls} min-h-36`} value={text} onChange={(e) => setText(e.target.value)} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Note"><input className={fieldCls} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
                <Field label="Effective date"><input type="date" className={fieldCls} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
              </div>
              <Button type="submit" className="w-full">Apply simulated amendment</Button>
            </form>
          )}
        </Panel>
        <Panel title="Re-evaluate analyses">
          <p className="mb-3 text-sm text-muted-foreground">{stale} of {s.analyses.length} analyses are stale.</p>
          <Button onClick={reevaluate} disabled={s.analyses.length === 0}>Re-evaluate all</Button>
          <ul className="mt-4 divide-y divide-border">
            {s.analyses.map((a) => (
              <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-2 text-sm">
                <span className="truncate">{a.productName}</span>
                <span className={a.stale ? "text-warning" : "text-muted-foreground"}>
                  {a.stale ? "Stale" : a.previousEvidenceCount !== undefined ? `${a.previousEvidenceCount} → ${evidenceCount(a)} clauses` : `${evidenceCount(a)} clauses`}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Panel title="Amendment history" className="mt-4">
        {s.amendments.length === 0 ? <Empty>No simulated amendments yet.</Empty> : (
          <ul className="space-y-2">
            {s.amendments.map((m) => (
              <li key={m.id} className="rounded-lg border border-border bg-background/50 p-3 text-sm">
                <p className="font-medium"><span className="mr-2 rounded bg-warning/20 px-1.5 text-[10px] font-bold text-warning">SIMULATED</span>{m.regTitle}</p>
                <p className="text-xs text-muted-foreground">{m.note || "No note"} · effective {m.effectiveDate || "unspecified"} · {new Date(m.createdAt).toLocaleString()}</p>
                <p className="mt-1 line-clamp-2 text-muted-foreground">{m.text}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

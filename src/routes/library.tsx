import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { pageHead } from "@/lib/head";
import { now, uid, update, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { DemoTag, Empty, Field, PageHeader, Panel, fieldCls } from "@/components/ui-bits";

export const Route = createFileRoute("/library")({
  head: pageHead("Regulatory Library", "Store exact regulatory source text with country, framework and section."),
  component: LibraryPage,
});

const blank = { title: "", country: "", framework: "", section: "", sector: "", text: "" };

function LibraryPage() {
  const s = useStore();
  const [f, setF] = useState(blank);
  const [q, setQ] = useState("");
  const set = (k: keyof typeof blank) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim() || !f.country.trim() || !f.section.trim() || !f.text.trim()) {
      toast.error("Title, country, section and source text are required");
      return;
    }
    update((st) => ({
      ...st,
      regulations: [
        { ...f, id: uid(), version: 1, history: [{ version: 1, text: f.text, date: now(), note: "Original" }], updatedAt: now() },
        ...st.regulations,
      ],
    }));
    setF(blank);
    toast.success("Regulation saved");
  };

  const list = s.regulations.filter((r) => `${r.title} ${r.country} ${r.framework} ${r.text}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Regulatory Library" desc="Only text you paste here is ever cited. Copy it verbatim from the official source." />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Panel title="Add regulatory text">
          <form onSubmit={submit} className="space-y-3">
            <Field label="Title *"><input className={fieldCls} value={f.title} onChange={set("title")} placeholder="e.g. Data Protection Act" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Country *"><input className={fieldCls} value={f.country} onChange={set("country")} /></Field>
              <Field label="Statute section *"><input className={fieldCls} value={f.section} onChange={set("section")} placeholder="e.g. §12(3)" /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Framework"><input className={fieldCls} value={f.framework} onChange={set("framework")} /></Field>
              <Field label="Sector (blank = all)"><input className={fieldCls} value={f.sector} onChange={set("sector")} /></Field>
            </div>
            <Field label="Exact source text *"><textarea className={`${fieldCls} min-h-40`} value={f.text} onChange={set("text")} /></Field>
            <Button type="submit" className="w-full">Save regulation</Button>
          </form>
        </Panel>
        <Panel title={`Saved regulations (${s.regulations.length})`}>
          <input className={`${fieldCls} mb-3`} placeholder="Search library…" value={q} onChange={(e) => setQ(e.target.value)} />
          {list.length === 0 ? <Empty>No regulations yet.</Empty> : (
            <ul className="space-y-3">
              {list.map((r) => (
                <li key={r.id} className="rounded-lg border border-border bg-background/50 p-3">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate font-medium">{r.title}</h3>
                        {r.demo && <DemoTag />}
                        <span className="text-xs text-muted-foreground">v{r.version}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{r.section} · {r.country}{r.framework && ` · ${r.framework}`}{r.sector && ` · ${r.sector}`}</p>
                    </div>
                    <Button
                      variant="ghost" size="icon" aria-label={`Delete ${r.title}`}
                      onClick={() => { update((st) => ({ ...st, regulations: st.regulations.filter((x) => x.id !== r.id) })); toast("Regulation deleted"); }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{r.text}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

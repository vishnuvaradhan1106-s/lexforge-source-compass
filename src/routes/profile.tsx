import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LogOut, Upload } from "lucide-react";
import { pageHead } from "@/lib/head";
import { update, useStore, type Profile } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Field, PageHeader, Panel, fieldCls } from "@/components/ui-bits";

export const Route = createFileRoute("/profile")({
  head: pageHead("My Profile", "Edit your LexForge AI profile."),
  component: ProfilePage,
});

const FIELDS: [keyof Profile, string, string][] = [
  ["name", "Name", "text"], ["email", "Email", "email"], ["organization", "Organization", "text"], ["country", "Country", "text"], ["role", "Role", "text"],
];

function ProfilePage() {
  const s = useStore();
  const [p, setP] = useState<Profile>(s.profile);
  useEffect(() => setP(s.profile), [s.profile]);

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_000_000) { toast.error("Image must be under 1 MB"); return; }
    const r = new FileReader();
    r.onload = () => setP((x) => ({ ...x, avatar: String(r.result) }));
    r.readAsDataURL(file);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (p.email && !/^\S+@\S+\.\S+$/.test(p.email)) { toast.error("Enter a valid email"); return; }
    update((st) => ({ ...st, profile: p }));
    toast.success("Profile saved");
  };

  const initials = (p.name || "?").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <>
      <PageHeader title="My Profile" desc="Stored only in this browser." />
      <Panel className="max-w-2xl">
        <form onSubmit={save} className="space-y-4">
          <div className="flex items-center gap-4">
            {p.avatar ? <img src={p.avatar} alt="Avatar" className="h-20 w-20 rounded-full object-cover ring-2 ring-primary" /> : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 font-display text-2xl text-primary ring-2 ring-primary">{initials}</div>
            )}
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input px-3 py-2 text-sm hover:bg-accent">
                <Upload className="h-4 w-4" /> Change avatar
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
              </label>
              {p.avatar && <Button type="button" variant="ghost" onClick={() => setP({ ...p, avatar: "" })}>Remove</Button>}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {FIELDS.map(([k, label, type]) => (
              <Field key={k} label={label}><input type={type} className={fieldCls} value={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.value })} /></Field>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit">Save profile</Button>
            <Button type="button" variant="outline" onClick={() => { update((st) => ({ ...st, loggedIn: false })); toast("Logged out (demo)"); }}>
              <LogOut className="mr-2 h-4 w-4" /> Log out (demo)
            </Button>
          </div>
        </form>
      </Panel>
    </>
  );
}

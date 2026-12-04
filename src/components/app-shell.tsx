import { Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import {
  LayoutDashboard, PackageSearch, Library, Bot, GitCompare, Network, FilePen, User, Menu, X, Scale, LogIn,
} from "lucide-react";
import { update, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/analyzer", label: "Product Analyzer", icon: PackageSearch },
  { to: "/library", label: "Regulatory Library", icon: Library },
  { to: "/agents", label: "Multi-Agent System", icon: Bot },
  { to: "/conflicts", label: "Conflict Matrix", icon: GitCompare },
  { to: "/architecture", label: "Compliance Architecture", icon: Network },
  { to: "/amendments", label: "Amendment Simulator", icon: FilePen },
  { to: "/profile", label: "My Profile", icon: User },
] as const;

export function AppShell() {
  const s = useStore();
  const [open, setOpen] = useState(false);

  if (!s.loggedIn)
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="max-w-sm rounded-xl border border-border bg-card p-8 text-center">
          <Scale className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-3 font-display text-xl font-semibold">You are logged out</h1>
          <p className="mt-2 text-sm text-muted-foreground">Demo logout — your saved data stays in this browser.</p>
          <Button className="mt-5" onClick={() => update((st) => ({ ...st, loggedIn: true }))}>
            <LogIn className="mr-2 h-4 w-4" /> Log back in
          </Button>
        </div>
      </div>
    );

  const nav = (
    <nav className="space-y-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          activeOptions={{ exact: to === "/" }}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground shadow-glow" }}
        >
          <Icon className="h-4 w-4 shrink-0 text-primary" />
          {label}
        </Link>
      ))}
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-glow">
        <Scale className="h-4 w-4" />
      </div>
      <span className="font-display text-lg font-semibold">LexForge AI</span>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col gap-6 border-r border-sidebar-border bg-sidebar p-4 lg:flex">
        {brand}
        {nav}
        <p className="mt-auto text-xs text-muted-foreground">Compliance-engineering drafts, not formal legal advice.</p>
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-3 lg:hidden">
        {brand}
        <Button variant="ghost" size="icon" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </Button>
      </header>
      {open && <div className="border-b border-sidebar-border bg-sidebar p-3 lg:hidden">{nav}</div>}
      <div className="min-w-0">
        <div className="border-b border-warning/30 bg-warning/10 px-4 py-2 text-center text-xs font-medium text-warning">
          ⚖ Compliance-engineering drafts, not formal legal advice. All findings quote only the source text you provide.
        </div>
        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

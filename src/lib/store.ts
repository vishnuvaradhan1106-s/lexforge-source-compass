import { useSyncExternalStore } from "react";
import { analyze, scopeRegs, type FeatureResult, type Regulation } from "./engine";

export interface Analysis {
  id: string;
  productName: string;
  features: string[];
  countries: string[];
  sector: string;
  createdAt: string;
  evaluatedAt: string;
  results: FeatureResult[];
  stale: boolean;
  previousEvidenceCount?: number;
}
export interface Amendment {
  id: string;
  regId: string;
  regTitle: string;
  text: string;
  note: string;
  effectiveDate: string;
  createdAt: string;
}
export interface AgentRun {
  id: string;
  agent: string;
  at: string;
  log: string[];
}
export interface Profile {
  avatar: string;
  name: string;
  email: string;
  organization: string;
  country: string;
  role: string;
}
export interface State {
  regulations: Regulation[];
  analyses: Analysis[];
  amendments: Amendment[];
  agentRuns: AgentRun[];
  profile: Profile;
  loggedIn: boolean;
}

const KEY = "lexforge-ai-v1";
export const defaultState: State = {
  regulations: [],
  analyses: [],
  amendments: [],
  agentRuns: [],
  profile: { avatar: "", name: "", email: "", organization: "", country: "", role: "" },
  loggedIn: true,
};

let state = defaultState;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...defaultState, ...(JSON.parse(raw) as Partial<State>) };
  } catch {
    /* corrupted storage: start fresh */
  }
}

export function update(fn: (s: State) => State) {
  load();
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* quota exceeded */
  }
  listeners.forEach((l) => l());
}

export function useStore(): State {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => {
      load();
      return state;
    },
    () => defaultState,
  );
}

export const uid = () => crypto.randomUUID();
export const now = () => new Date().toISOString();

export function runAnalysis(a: Omit<Analysis, "results" | "evaluatedAt" | "stale">, regs: Regulation[]): Analysis {
  return { ...a, results: analyze(a.features, scopeRegs(regs, a.countries, a.sector)), evaluatedAt: now(), stale: false };
}

export const evidenceCount = (a: Analysis) => a.results.reduce((n, r) => n + r.evidence.length, 0);

const DEMO_NOTE = "DEMO — fictional sample text, not real law.";
export function demoRegulations(): Regulation[] {
  const mk = (title: string, country: string, framework: string, section: string, text: string): Regulation => ({
    id: uid(),
    title,
    country,
    framework,
    section,
    sector: "All",
    text,
    demo: true,
    version: 1,
    history: [{ version: 1, text, date: now(), note: DEMO_NOTE }],
    updatedAt: now(),
  });
  return [
    mk(
      "[DEMO] Northland Data Act",
      "Northland",
      "Demo Privacy Framework",
      "Demo §1",
      "Personal records of residents must be stored on servers located within Northland. Providers shall retain transaction records for 5 years. Every resident has the right to request deletion of personal records. Providers must obtain explicit consent before processing location records.",
    ),
    mk(
      "[DEMO] Southmere Privacy Code",
      "Southmere",
      "Demo Consumer Code",
      "Demo Art. 4",
      "Personal records of residents must not be stored on servers located outside Southmere. Providers shall retain transaction records for 2 years and then delete them. Every consumer has the right to access personal records within 30 days. Location records may be processed for fraud detection.",
    ),
  ];
}

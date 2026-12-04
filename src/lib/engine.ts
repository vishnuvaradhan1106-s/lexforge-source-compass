// Rule-based, source-grounded analysis. Every claim returned here quotes user-provided text.
export type Obligation = "mandatory" | "prohibition" | "permission" | "informational";

export interface Regulation {
  id: string;
  title: string;
  country: string;
  framework: string;
  section: string;
  sector: string;
  text: string;
  demo?: boolean;
  version: number;
  history: { version: number; text: string; date: string; note: string }[];
  updatedAt: string;
}

export interface Evidence {
  regId: string;
  regTitle: string;
  country: string;
  framework: string;
  section: string;
  excerpt: string;
  obligation: Obligation;
  matched: string[];
}

export interface FeatureResult {
  feature: string;
  evidence: Evidence[];
}

export interface Conflict {
  id: string;
  a: Evidence;
  b: Evidence;
  type: string;
  severity: "High" | "Medium" | "Low";
  shared: string[];
  solution: string;
}

const STOP = new Set(
  "the and for with that this from into such any all are was were has have had will shall must may not but its their them they which when where what who whom whose been being also other than then only each every more most some can could would should our your user users data system".split(
    " ",
  ),
);

export function stem(w: string): string {
  let s = w.toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const suf of ["ing", "ed", "es", "s"]) {
    if (s.length > 5 && s.endsWith(suf)) {
      s = s.slice(0, -suf.length);
      break;
    }
  }
  return s;
}

export function keywords(text: string): string[] {
  const out = new Set<string>();
  for (const raw of text.split(/\s+/)) {
    const s = stem(raw);
    if (s.length >= 4 && !STOP.has(s)) out.add(s);
  }
  return [...out];
}

export function sentences(text: string): string[] {
  return text
    .split(/(?<=[.;:!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);
}

export function classify(sentence: string): Obligation {
  const t = sentence.toLowerCase();
  if (/\b(shall not|must not|may not|prohibited|forbidden|not permitted|is not allowed)\b/.test(t))
    return "prohibition";
  if (/\b(shall|must|required|is obliged|obligation|is entitled|has the right)\b/.test(t))
    return "mandatory";
  if (/\bmay\b/.test(t)) return "permission";
  return "informational";
}

function toEvidence(r: Regulation, excerpt: string, matched: string[]): Evidence {
  return {
    regId: r.id,
    regTitle: r.title,
    country: r.country,
    framework: r.framework,
    section: r.section,
    excerpt,
    obligation: classify(excerpt),
    matched,
  };
}

/** Finds exact sentences in the library that share keywords with a feature. */
export function findEvidence(feature: string, regs: Regulation[]): Evidence[] {
  const kw = keywords(feature);
  if (kw.length === 0) return [];
  const out: Evidence[] = [];
  for (const r of regs) {
    for (const s of sentences(r.text)) {
      const sk = new Set(keywords(s));
      const matched = kw.filter((k) => sk.has(k));
      if (matched.length > 0) out.push(toEvidence(r, s, matched));
    }
  }
  return out.sort((x, y) => y.matched.length - x.matched.length).slice(0, 8);
}

export function scopeRegs(regs: Regulation[], countries: string[], sector: string): Regulation[] {
  const cs = countries.map((c) => c.trim().toLowerCase()).filter(Boolean);
  const sec = sector.trim().toLowerCase();
  return regs.filter(
    (r) =>
      (cs.length === 0 || cs.includes(r.country.trim().toLowerCase())) &&
      (!sec || !r.sector.trim() || r.sector.trim().toLowerCase() === sec || r.sector.toLowerCase() === "all"),
  );
}

export function analyze(features: string[], regs: Regulation[]): FeatureResult[] {
  return features
    .map((f) => f.trim())
    .filter(Boolean)
    .map((feature) => ({ feature, evidence: findEvidence(feature, regs) }));
}

const PERIOD = /(\d+)\s*(hours?|days?|months?|years?)/i;

const TOPICS: { match: string[]; pattern: string; solution: string }[] = [
  {
    match: ["stor", "local", "server", "territor", "transfer", "resid", "locat"],
    pattern: "Jurisdiction-partitioned storage",
    solution:
      "Pin each jurisdiction's records to a region-specific data store and route cross-border flows through a transfer gateway that only moves data where the quoted source text permits it.",
  },
  {
    match: ["retain", "retention", "delet", "eras", "period", "keep"],
    pattern: "Per-jurisdiction retention policy engine",
    solution:
      "Tag records with jurisdiction and apply the longest mandatory retention as a legal hold, while honouring each erasure obligation by isolating, restricting access to, or deleting data per the quoted clauses.",
  },
  {
    match: ["consent", "agree", "opt"],
    pattern: "Granular jurisdiction-aware consent",
    solution:
      "Present consent prompts per jurisdiction, store consent receipts with timestamps, and gate processing on the stricter quoted requirement.",
  },
  {
    match: ["minor", "child", "age"],
    pattern: "Age-gating layer",
    solution: "Add age assurance before the feature and apply the stricter quoted rule to affected users.",
  },
  {
    match: ["encrypt", "secur", "breach", "access"],
    pattern: "Security controls baseline",
    solution: "Apply the strongest quoted security control across all jurisdictions as the baseline.",
  },
  {
    match: ["notif", "inform", "disclos", "report"],
    pattern: "Notification & disclosure service",
    solution: "Centralise notices so each jurisdiction's quoted notice deadline and content is met.",
  },
];

export function topicFor(words: string[]) {
  return TOPICS.find((t) => words.some((w) => t.match.some((m) => w.startsWith(m))));
}

export const DEFAULT_SOLUTION =
  "No engineering pattern matched. Isolate the feature behind a per-jurisdiction flag and refer the quoted clauses to qualified counsel.";

/** Compares exact sentences of two regulations. */
export function findConflicts(a: Regulation, b: Regulation): Conflict[] {
  const out: Conflict[] = [];
  const sa = sentences(a.text);
  const sb = sentences(b.text);
  for (const x of sa) {
    const kx = keywords(x);
    const cx = classify(x);
    for (const y of sb) {
      const ky = new Set(keywords(y));
      const shared = kx.filter((k) => ky.has(k));
      if (shared.length < 2) continue;
      const cy = classify(y);
      let type = "";
      let severity: Conflict["severity"] = "Low";
      if ((cx === "mandatory" && cy === "prohibition") || (cx === "prohibition" && cy === "mandatory")) {
        type = "Obligation vs. prohibition";
        severity = "High";
      } else {
        const px = x.match(PERIOD);
        const py = y.match(PERIOD);
        if (px && py && cx !== "informational" && cy !== "informational" && px[0].toLowerCase() !== py[0].toLowerCase()) {
          type = "Divergent time requirement";
          severity = "Medium";
        } else if (cx === "permission" && cy === "prohibition") {
          type = "Permission vs. prohibition";
          severity = "Low";
        } else if (cx === "prohibition" && cy === "permission") {
          type = "Prohibition vs. permission";
          severity = "Low";
        }
      }
      if (!type) continue;
      const topic = topicFor(shared);
      out.push({
        id: `${a.id}:${b.id}:${out.length}`,
        a: toEvidence(a, x, shared),
        b: toEvidence(b, y, shared),
        type,
        severity,
        shared,
        solution: (topic?.solution ?? DEFAULT_SOLUTION) + " Both mandatory obligations remain in force.",
      });
    }
  }
  return out;
}

export function allConflicts(regs: Regulation[]): Conflict[] {
  const out: Conflict[] = [];
  for (let i = 0; i < regs.length; i++)
    for (let j = i + 1; j < regs.length; j++) out.push(...findConflicts(regs[i]!, regs[j]!));
  return out;
}

/** Sentences granting rights that any workaround must preserve. */
export function mandatoryRights(regs: Regulation[]): Evidence[] {
  const out: Evidence[] = [];
  for (const r of regs)
    for (const s of sentences(r.text))
      if (/\bright(s)?\b|\bentitled\b/i.test(s) && classify(s) !== "informational") out.push(toEvidence(r, s, []));
  return out;
}

import { describe, expect, it } from "vitest";
import { analyze, findConflicts, type Regulation } from "@/lib/engine";

const reg = (id: string, text: string): Regulation => ({
  id, title: id, country: id, framework: "F", section: "S1", sector: "", text, version: 1, history: [], updatedAt: "",
});

describe("source-grounded engine", () => {
  it("returns no evidence when the library has no matching text", () => {
    const r = analyze(["biometric face scanning"], [reg("A", "Providers shall publish annual reports.")]);
    expect(r[0]?.evidence).toHaveLength(0);
  });
  it("quotes the exact sentence and section as evidence", () => {
    const r = analyze(["store payment records"], [reg("A", "Payment records must be stored locally. Other text here.")]);
    expect(r[0]?.evidence[0]?.excerpt).toBe("Payment records must be stored locally.");
    expect(r[0]?.evidence[0]?.section).toBe("S1");
  });
  it("flags obligation vs prohibition as High severity", () => {
    const c = findConflicts(
      reg("A", "Personal records must be stored on servers abroad."),
      reg("B", "Personal records must not be stored on servers abroad."),
    );
    expect(c[0]?.severity).toBe("High");
  });
  it("flags differing retention periods as Medium", () => {
    const c = findConflicts(
      reg("A", "Providers shall retain transaction records for 5 years."),
      reg("B", "Providers shall retain transaction records for 2 years."),
    );
    expect(c[0]?.severity).toBe("Medium");
  });
});

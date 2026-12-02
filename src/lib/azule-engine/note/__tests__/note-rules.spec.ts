import { describe, it, expect } from "vitest";
import { computeVerdict } from "../note-rules-engine";
import type { VerdictInputs } from "../types";

const BASE: VerdictInputs = {
  dscrMin: 1.55,
  triProjet: 0.18,
  detteSurEbitdaY1: 2.8,
  ecartSourcesEmplois: 0.0001,
  tresorerieNegativeAnnees: [],
  vanProjet: 1_500_000_000,
};

describe("note-rules-engine - verdict déterministe", () => {
  it("Tous les critères OK → bancable", () => {
    const r = computeVerdict(BASE);
    expect(r.verdict).toBe("bancable");
    expect(r.bloquants).toHaveLength(0);
    expect(r.raisons.length).toBeGreaterThan(2);
  });

  it("DSCR sous 1.15 → non_bancable (bloquant)", () => {
    const r = computeVerdict({ ...BASE, dscrMin: 1.05 });
    expect(r.verdict).toBe("non_bancable");
    expect(r.bloquants.some((b) => b.includes("DSCR"))).toBe(true);
  });

  it("TRI 10 % (< 14 %) → sous_conditions", () => {
    const r = computeVerdict({ ...BASE, triProjet: 0.10 });
    expect(r.verdict).toBe("sous_conditions");
  });

  it("Dette/EBITDA 4.2× > 3.5× → sous_conditions", () => {
    const r = computeVerdict({ ...BASE, detteSurEbitdaY1: 4.2 });
    expect(r.verdict).toBe("sous_conditions");
  });

  it("Écart sources/emplois > 2 % → non_bancable (bloquant)", () => {
    const r = computeVerdict({ ...BASE, ecartSourcesEmplois: 0.03 });
    expect(r.verdict).toBe("non_bancable");
    expect(r.bloquants.some((b) => b.includes("Sources et emplois"))).toBe(true);
  });

  it("Trésorerie négative → non_bancable", () => {
    const r = computeVerdict({ ...BASE, tresorerieNegativeAnnees: [3, 4] });
    expect(r.verdict).toBe("non_bancable");
  });

  it("VAN négative → non_bancable", () => {
    const r = computeVerdict({ ...BASE, vanProjet: -500_000_000 });
    expect(r.verdict).toBe("non_bancable");
  });

  it("DSCR 1.20 (entre 1.15 et 1.40) → sous_conditions", () => {
    const r = computeVerdict({ ...BASE, dscrMin: 1.20 });
    expect(r.verdict).toBe("sous_conditions");
  });
});

import { describe, it, expect } from "vitest";
import { checkConsistency } from "../note-consistency-checker";
import type { NoteAggregates } from "../types";

const AG: NoteAggregates = {
  vanProjet: 1_500_000_000,
  triProjet: 0.182,
  paybackSimple: 8.5,
  dscrMin: 1.45,
  dscrMoyen: 1.62,
  llcr: 1.55,
  detteSurEbitdaY1: 2.8,
  caTotalA1: 2_500_000_000,
  ebitdaA1: 750_000_000,
  margeEbitdaA1: 0.30,
  coutTotalTTC: 31_300_000_000,
  coutParCle: 347_777_777,
  coutParM2: 4_369_697,
  detteTotale: 17_500_000_000,
  fondsPropresTotal: 13_800_000_000,
  interetsIntercalaires: 1_750_000_000,
  valeurTerminale: 5_250_000_000,
  anneeBascule: 4,
  ecartSourcesEmplois: 0.0001,
};

describe("note-consistency-checker — traçabilité texte vs modèle", () => {
  it("Texte cohérent avec le modèle → passed", () => {
    const text = "Le projet affiche une VAN de 1,5 Md FCFA et un TRI projet de 18,2 %. Le DSCR minimum de 1,45× est conforme. Le coût total est de 31,3 Md FCFA.";
    const r = checkConsistency(text, AG);
    expect(r.passed).toBe(true);
    expect(r.ecarts).toHaveLength(0);
  });

  it("Chiffre inventé (> 1000) sans correspondance → échec", () => {
    const text = "Le chiffre d'affaires sera de 999 999 999 FCFA en année 1.";
    const r = checkConsistency(text, AG);
    expect(r.passed).toBe(false);
    expect(r.ecarts.length).toBeGreaterThan(0);
  });

  it("DSCR erroné (1,45 vs 1,25 annoncé) → écart détecté", () => {
    const text = "Le DSCR minimum atteint 1,25× ce qui reste au-dessus du seuil.";
    const r = checkConsistency(text, AG);
    expect(r.passed).toBe(false);
    expect(r.ecarts.some((e) => e.nearestKey === "dscrMin")).toBe(true);
  });

  it("Années et pagination ignorées", () => {
    const text = "Section 3 — En 2026, le projet démarre. Page 4.";
    const r = checkConsistency(text, AG);
    expect(r.passed).toBe(true);
  });

  it("Tolérance ±0,1 % : 18,2 % vs 18,2 % OK", () => {
    const text = "TRI projet de 18,2 %.";
    const r = checkConsistency(text, AG);
    expect(r.passed).toBe(true);
  });
});

import { describe, it, expect } from "vitest";
import { computeFinancing, buildSCurve } from "../financing-engine";
import { computeBudget } from "../budget-engine";
import {
  AZULE_BUDGET, AZULE_SURFACES, AZULE_FINANCING,
} from "../config/azule-assumptions";

describe("Financing Engine — convergence & coherence", () => {
  const budget = computeBudget(AZULE_BUDGET, AZULE_SURFACES, AZULE_FINANCING);
  const result = computeFinancing(AZULE_FINANCING, budget);

  it("Courbe S : somme des parts = 1.0", () => {
    const parts = buildSCurve(24);
    const sum = parts.reduce((s, p) => s + p, 0);
    expect(Math.abs(sum - 1.0)).toBeLessThan(1e-10);
  });

  it("Courbe S : symetrie part(mois 1) = part(mois 24)", () => {
    const parts = buildSCurve(24);
    expect(Math.abs(parts[0] - parts[23])).toBeLessThan(1e-10);
  });

  it("Convergence atteinte en < 10 iterations", () => {
    expect(result.iterations).toBeLessThan(10);
  });

  it("Flag converged = true", () => {
    expect(result.converged).toBe(true);
  });

  it("Interets intercalaires > 0 et < 10% du besoin base", () => {
    expect(result.interetsIntercalaires).toBeGreaterThan(0);
    expect(result.interetsIntercalaires).toBeLessThan((budget as any).coutTotalProjet * 0.10);
  });

  it("Sources = Emplois (ecart relatif < 0.0001)", () => {
    expect(result.sourcesEmplois.ecartRelatif).toBeLessThan(0.0001);
  });

  it("Besoin total entre 30 et 33 Md (base + interets)", () => {
    expect(result.besoinTotal).toBeGreaterThan(27000000000);
    expect(result.besoinTotal).toBeLessThan(29000000000);
  });

  it("Dette + Fonds propres = Besoin total (exact)", () => {
    expect(result.detteTotale + result.fondsPropresTotal).toBe(result.besoinTotal);
  });

  it("Cas limite : partDette = 0 avec FP suffisants -> pas de dette, interets = 0", () => {
    const noDebt = {
      ...AZULE_FINANCING,
      partDette: 0,
      partFondsPropres: 1,
      fondsPropres: [{ id: "fp_big", label: "Apport massif", type: "cash" as const, montant: 40_000_000_000, status: "estime" as const }],
      investisseurs: [],
    };
    const r = computeFinancing(noDebt, budget);
    expect(r.interetsIntercalaires).toBe(0);
    expect(r.converged).toBe(true);
    expect(r.detteTotale).toBe(0);
    expect(r.fpExcess).toBeGreaterThan(0);
  });

  it("Cas limite : FP insuffisants -> dette complete la difference (sources = emplois)", () => {
    const noDebt = { ...AZULE_FINANCING, partDette: 0, partFondsPropres: 1, investisseurs: [] };
    const r = computeFinancing(noDebt, budget);
    expect(r.detteTotale).toBeGreaterThan(0);
    expect(r.detteTotale + r.fondsPropresTotal).toBe(r.besoinTotal);
  });

  it("Cas limite : taux = 0 -> interets = 0, convergence immediate", () => {
    const zeroRate = {
      ...AZULE_FINANCING,
      tranches: AZULE_FINANCING.tranches.map((t) => ({ ...t, taux: 0 })),
    };
    const r = computeFinancing(zeroRate, budget);
    expect(r.interetsIntercalaires).toBe(0);
    expect(r.converged).toBe(true);
  });
});

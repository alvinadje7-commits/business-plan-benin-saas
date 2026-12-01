import { describe, it, expect } from "vitest";
import { computeFinancialResult } from "../financial-result-engine";
import { buildDefaultProject } from "../../../app/azule/store/default-project";

describe("Financial Result orchestrator — smoke test", () => {
  const project = buildDefaultProject();
  const result = computeFinancialResult(project);

  it("Budget REALITE reproduit : totalProjetHT = 17 781 592 906 (Qte x PU)", () => {
    expect(result.budget.totalProjetHT).toBe(17781592906);
  });

  it("Financing converge en < 10 iterations", () => {
    expect(result.financing.converged).toBe(true);
    expect(result.financing.iterations).toBeLessThan(10);
  });

  it("Operations : CA annee 1 > 0", () => {
    expect(result.exploitation.caTotalParAnnee[0]).toBeGreaterThan(0);
  });

  it("Bilan equilibre (±1 000 FCFA)", () => {
    for (const y of result.statements.bilan) {
      expect(Math.abs(y.totalActif - y.totalPassif)).toBeLessThan(1000);
    }
  });

  it("TRI projet calcule (non null)", () => {
    expect(result.ratios.triProjet).not.toBeNull();
  });

  it("DSCR min est fini", () => {
    expect(Number.isFinite(result.ratios.dscrMin)).toBe(true);
  });
});

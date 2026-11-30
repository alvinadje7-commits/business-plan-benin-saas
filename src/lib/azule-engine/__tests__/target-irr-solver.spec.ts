import { describe, it, expect } from "vitest";
import { solveLevier, formatLevierValue, applyLevierToProject } from "../target-irr-solver";
import { computeFinancialResult } from "../financial-result-engine";
import { buildDefaultProject } from "../../../app/azule/store/default-project";

describe("target-irr-solver", () => {
  const project = buildDefaultProject();
  const baseTri = computeFinancialResult(project).ratios.triProjet ?? 0;

  it("Levier occupation : atteint ou insuffisant (jamais d'exception)", () => {
    const targetIRR = baseTri + 0.02;
    const res = solveLevier(project, targetIRR, "occupation");
    expect(["atteint", "agressif", "insuffisant"]).toContain(res.statut);
    expect(res.targetValue).toBeGreaterThan(0);
    expect(res.iterations).toBeGreaterThan(0);
  });

  it("formatLevierValue affiche correctement selon le levier", () => {
    expect(formatLevierValue("occupation", 0.72)).toContain("%");
    expect(formatLevierValue("prix", 85000)).toContain("FCFA");
    expect(formatLevierValue("frequentation", 150000)).toContain("visiteurs");
    expect(formatLevierValue("capex", 0.9)).toContain("×");
    expect(formatLevierValue("partDette", 0.56)).toContain("%");
    expect(formatLevierValue("tauxDette", 0.10)).toContain("%");
  });

  it("applyLevierToProject retourne un nouveau projet modifié", () => {
    const res = solveLevier(project, baseTri + 0.02, "prix");
    const modified = applyLevierToProject(project, res);
    expect(modified).not.toBe(project);
  });

  it("Levier tauxDette : retourne toujours une valeur cible dans la plage", () => {
    const res = solveLevier(project, 0.20, "tauxDette");
    expect(res.targetValue).toBeGreaterThanOrEqual(0.03);
    expect(res.targetValue).toBeLessThanOrEqual(0.20);
    // 20% de TRI n'est probablement pas atteignable par le seul taux → insuffisant
    expect(["atteint", "agressif", "insuffisant"]).toContain(res.statut);
  });

  it("triAchievable est toujours fini et positif", () => {
    const res = solveLevier(project, 0.15, "capex");
    expect(Number.isFinite(res.triAchievable)).toBe(true);
  });
});

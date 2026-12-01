import { describe, it, expect } from "vitest";
import { computeDebtCapacity } from "../debt-capacity-engine";
import { buildDefaultProject } from "../../../app/azule/store/default-project";

describe("debt-capacity-engine — M9 DSCR min 1.30", () => {
  const project = buildDefaultProject();

  it("dscrMin = 1.30 par défaut", () => {
    const r = computeDebtCapacity(project);
    expect(r.dscrMin).toBe(1.30);
  });

  it("ne renvoie JAMAIS 'non atteignable' ni 'même sans dette'", () => {
    const r = computeDebtCapacity(project, 1.30);
    expect(r.message).not.toMatch(/non atteignable/i);
    expect(r.message).not.toMatch(/même sans dette/i);
    expect(r.message.length).toBeGreaterThan(0);
  });

  it("message est chiffré même si detteMax = 0", () => {
    const r = computeDebtCapacity(project, 99);
    expect(r.message).toMatch(/FCFA/);
    expect(r.message).not.toMatch(/non atteignable/i);
  });

  it("statut cohérent avec detteMax", () => {
    const r = computeDebtCapacity(project, 1.30);
    if (r.detteMax > 0) {
      expect(r.atteignable).toBe(true);
      expect(["capacite_positive", "plafond_atteint"]).toContain(r.statut);
    } else {
      expect(r.atteignable).toBe(false);
      expect(r.statut).not.toBe("capacite_positive");
    }
  });

  it("DSCR 1.50 ≤ dette max de DSCR 1.30", () => {
    const r130 = computeDebtCapacity(project, 1.30);
    const r150 = computeDebtCapacity(project, 1.50);
    expect(r150.detteMax).toBeLessThanOrEqual(r130.detteMax + 1);
    expect(r150.dscrMin).toBe(1.50);
  });

  it("plafond respecté", () => {
    const plafond = 1_000_000_000;
    const r = computeDebtCapacity(project, { dscrMin: 1.30, dettePlafond: plafond });
    expect(r.detteMax).toBeLessThanOrEqual(plafond + 1);
  });

  it("gapFinancement calculé si detteNecessaire > detteMax", () => {
    const detteNecessaire = 100_000_000_000;
    const r = computeDebtCapacity(project, { dscrMin: 1.30, detteNecessaire });
    expect(r.gapFinancement).not.toBeNull();
    if (r.detteMax < detteNecessaire) {
      expect(r.gapFinancement!).toBeGreaterThan(0);
    } else {
      expect(r.gapFinancement).toBe(0);
    }
  });

  it("DSCR min atteint respecte la contrainte", () => {
    const r = computeDebtCapacity(project, 1.30);
    if (r.detteMax > 0 && Number.isFinite(r.dscrAtteint)) {
      expect(r.dscrAtteint).toBeGreaterThanOrEqual(1.298);
    }
  });
});

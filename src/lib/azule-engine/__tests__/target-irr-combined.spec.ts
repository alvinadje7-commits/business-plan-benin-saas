import { describe, it, expect } from "vitest";
import { solveCombinedLeviers, DEFAULT_COMBINED_LEVIERS, applyLevier, LEVIERS } from "../target-irr-solver";
import { computeFinancialResult } from "../financial-result-engine";
import { buildDefaultProject } from "../../../app/azule/store/default-project";

describe("solveCombinedLeviers - M10 plan combiné", () => {
  const project = buildDefaultProject();
  const baseTRI = computeFinancialResult(project).ratios.triProjet ?? 0;

  it("retourne immédiatement si TRI cible = TRI actuel", () => {
    const r = solveCombinedLeviers(project, baseTRI);
    expect(r.converged).toBe(true);
    expect(r.iterations).toBe(0);
    expect(r.finalTRI).toBeCloseTo(baseTRI, 6);
    expect(r.plan.every((p) => Math.abs(p.multiplier - 1) < 1e-9)).toBe(true);
  });

  it("le plan contient tous les leviers par défaut", () => {
    const r = solveCombinedLeviers(project, baseTRI + 0.02);
    expect(r.plan.length).toBe(DEFAULT_COMBINED_LEVIERS.length);
    expect(r.plan.map((p) => p.levier).sort()).toEqual([...DEFAULT_COMBINED_LEVIERS].sort());
  });

  it("message ne contient JAMAIS 'non atteignable' / 'impossible'", () => {
    const r = solveCombinedLeviers(project, baseTRI + 0.02);
    expect(r.message).not.toMatch(/non atteignable/i);
    expect(r.message).not.toMatch(/impossible/i);
    expect(r.message.length).toBeGreaterThan(0);
  });

  it("multipliers respectent les plages LEVIERS", () => {
    const r = solveCombinedLeviers(project, baseTRI + 0.02, { realisticFraction: 1.0 });
    for (const item of r.plan) {
      expect(item.multiplier).toBeGreaterThanOrEqual(0.30 - 0.01);
      expect(item.multiplier).toBeLessThanOrEqual(3.50 + 0.01);
    }
  });

  it("le projet retourné a un TRI proche du TRI final annoncé", () => {
    const r = solveCombinedLeviers(project, baseTRI + 0.02);
    const triOfReturned = computeFinancialResult(r.project).ratios.triProjet ?? 0;
    expect(Math.abs(triOfReturned - r.finalTRI)).toBeLessThan(0.001);
  });

  it("realisticFraction 1.0 permet d'aller au moins aussi loin que 0.3", () => {
    const r03 = solveCombinedLeviers(project, baseTRI + 0.05, { realisticFraction: 0.3 });
    const r10 = solveCombinedLeviers(project, baseTRI + 0.05, { realisticFraction: 1.0 });
    expect(r10.finalTRI).toBeGreaterThanOrEqual(r03.finalTRI - 1e-6);
  });

  it("TRI cible irréaliste → message clair, jamais 'non atteignable'", () => {
    const r = solveCombinedLeviers(project, baseTRI + 0.30);
    expect(r.message).not.toMatch(/non atteignable/i);
    expect(r.message).not.toMatch(/impossible/i);
    expect(r.message.length).toBeGreaterThan(30);
  });

  it("réalisme contraint → message chiffré et actionnable", () => {
    const r = solveCombinedLeviers(project, baseTRI + 0.10, { realisticFraction: 0.1 });
    if (!r.converged && r.finalTRI < r.targetIRR) {
      expect(r.message).toMatch(/TRI/);
      expect(r.message).toMatch(/écart/);
      expect(r.message).toMatch(/réalisme contraint|réaliste/);
    }
  });
});


describe("M11 - leviers étendus (charges, événementiel, restauration)", () => {
  const project = buildDefaultProject();
  const baseTRI = computeFinancialResult(project).ratios.triProjet ?? 0;

  it("DEFAULT_COMBINED_LEVIERS contient 7 leviers dont les 3 nouveaux", () => {
    expect(DEFAULT_COMBINED_LEVIERS).toContain("charges");
    expect(DEFAULT_COMBINED_LEVIERS).toContain("evenementiel");
    expect(DEFAULT_COMBINED_LEVIERS).toContain("restauration");
    expect(DEFAULT_COMBINED_LEVIERS.length).toBe(7);
  });

  it("levier charges : augmenter les charges fait baisser le TRI", () => {
    const highCharges = computeFinancialResult(applyLevier(project, "charges", 1.15)).ratios.triProjet ?? 0;
    expect(highCharges).toBeLessThan(baseTRI);
  });

  it("levier charges : baisser les charges fait monter le TRI", () => {
    const lowCharges = computeFinancialResult(applyLevier(project, "charges", 0.85)).ratios.triProjet ?? 0;
    expect(lowCharges).toBeGreaterThan(baseTRI);
  });

  it("leviers evenementiel et restauration : augmenter fait monter le TRI", () => {
    const ev = computeFinancialResult(applyLevier(project, "evenementiel", 1.30)).ratios.triProjet ?? 0;
    const resto = computeFinancialResult(applyLevier(project, "restauration", 1.30)).ratios.triProjet ?? 0;
    expect(ev).toBeGreaterThan(baseTRI);
    expect(resto).toBeGreaterThan(baseTRI);
  });

  it("tous les leviers respectent leurs bornes LEVIERS (realisticFraction 1.0)", () => {
    const r = solveCombinedLeviers(project, baseTRI + 0.02, { realisticFraction: 1.0 });
    for (const item of r.plan) {
      const cfg = LEVIERS.find((l) => l.id === item.levier)!;
      expect(item.multiplier).toBeGreaterThanOrEqual(cfg.plage.min - 0.01);
      expect(item.multiplier).toBeLessThanOrEqual(cfg.plage.max + 0.01);
    }
  });
});

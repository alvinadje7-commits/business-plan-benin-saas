import { describe, it, expect } from "vitest";
import {
  computeIRR, computeNPV, computePayback, computeDSCR,
  computeLLCR, computeAnneeBascule, computePaybackActualise,
} from "../ratios-engine";

describe("Ratios Engine — TRI / VAN / Payback / DSCR", () => {
  it("NPV : cashflows constants -> formule fermee", () => {
    const cf = [-1000, ...Array(10).fill(100)];
    const npv = computeNPV(cf, 0.10);
    const expected = -1000 + 100 * (1 - Math.pow(1.10, -10)) / 0.10;
    expect(Math.abs(npv - expected)).toBeLessThan(1e-6);
  });

  it("IRR : projet simple avec retour -> TRI > 0", () => {
    const cf = [-1000, 200, 300, 400, 500, 600];
    const irr = computeIRR(cf);
    expect(irr).not.toBeNull();
    expect(irr!).toBeGreaterThan(0);
    expect(Math.abs(computeNPV(cf, irr!))).toBeLessThan(1);
  });

  it("IRR : tous cashflows negatifs -> null", () => {
    expect(computeIRR([-1000, -100, -100, -100])).toBeNull();
  });

  it("IRR : pas de changement de signe -> null", () => {
    expect(computeIRR([100, 200, 300, 400])).toBeNull();
  });

  it("Payback : CF constants -> 4 ans", () => {
    const cf = [-1000, 250, 250, 250, 250, 250];
    expect(computePayback(cf)).toBeCloseTo(4.0, 2);
  });

  it("Payback : jamais payback -> Infinity", () => {
    expect(computePayback([-1000, 50, 50, 50])).toBe(Infinity);
  });

  it("Payback actualise : > payback simple (taux positif)", () => {
    const cf = [-1000, 300, 300, 300, 300, 300];
    const simple = computePayback(cf);
    const act = computePaybackActualise(cf, 0.10);
    expect(act).toBeGreaterThan(simple);
  });

  it("DSCR : EBITDA / service = 2.0 constant", () => {
    const dscr = computeDSCR([1000, 1200, 1400], [500, 600, 700]);
    expect(dscr[0]).toBe(2.0);
    expect(dscr[1]).toBe(2.0);
    expect(dscr[2]).toBe(2.0);
  });

  it("DSCR : service = 0 -> Infinity", () => {
    expect(computeDSCR([1000], [0])[0]).toBe(Infinity);
  });

  it("LLCR : 10 000 dette, CFADS 2000/an sur 10 ans a 10% -> ~1.229", () => {
    const cfads = [0, ...Array(10).fill(2000)];
    const llcr = computeLLCR(cfads, 10000, 0.10, 10);
    expect(llcr).toBeCloseTo(1.229, 2);
  });

  it("Annee bascule : 3 (premiere annee positive apres annee negative)", () => {
    const rn = [-100, -50, 10, 20, 30];
    expect(computeAnneeBascule(rn)).toBe(3);
  });

  it("Annee bascule : annee 1 si positive des le depart", () => {
    expect(computeAnneeBascule([100, 200, 300])).toBe(1);
  });

  it("Annee bascule : 0 si jamais positif", () => {
    expect(computeAnneeBascule([-100, -50, -10])).toBe(0);
  });
});

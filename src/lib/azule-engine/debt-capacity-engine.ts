import type { AzuleProject } from "../../app/azule/types";
import { computeFinancialResult } from "./financial-result-engine";

export interface DebtCapacityResult {
  partDetteMax: number;
  detteMax: number;
  dscrAtteint: number;
  iterations: number;
  atteignable: boolean;
}

/**
 * Dette maximale compatible avec un DSCR cible — bisection sur partDette.
 * Retourne partDette (0..1) et montant de dette correspondant.
 */
export function computeDebtCapacity(project: AzuleProject, dscrCible: number): DebtCapacityResult {
  let lo = 0;
  let hi = 0.95;
  let best = 0;
  let dscrAtBest = Infinity;
  let partDetteAtBest = 0;

  // Verifier que DSCR(cible) est atteignable avec peu de dette
  const testLow = structuredClone(project);
  testLow.financing.partDette = 0.01;
  testLow.financing.partFondsPropres = 0.99;
  let lowOk = false;
  try {
    const rLow = computeFinancialResult(testLow);
    if (Number.isFinite(rLow.ratios.dscrMin) && rLow.ratios.dscrMin >= dscrCible) lowOk = true;
  } catch { lowOk = false; }

  if (!lowOk) {
    return { partDetteMax: 0, detteMax: 0, dscrAtteint: 0, iterations: 0, atteignable: false };
  }

  for (let i = 0; i < 15; i++) {
    const mid = (lo + hi) / 2;
    const test = structuredClone(project);
    test.financing.partDette = mid;
    test.financing.partFondsPropres = 1 - mid;
    try {
      const r = computeFinancialResult(test);
      if (Number.isFinite(r.ratios.dscrMin) && r.ratios.dscrMin >= dscrCible) {
        best = r.financing.detteTotale;
        dscrAtBest = r.ratios.dscrMin;
        partDetteAtBest = mid;
        lo = mid;
      } else {
        hi = mid;
      }
    } catch { hi = mid; }
  }

  return {
    partDetteMax: partDetteAtBest,
    detteMax: best,
    dscrAtteint: dscrAtBest,
    iterations: 15,
    atteignable: true,
  };
}

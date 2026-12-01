import type { AzuleProject } from "../types";
import {
  AZULE_META, AZULE_SURFACES, AZULE_BUDGET, AZULE_FINANCING, AZULE_FINANCEMENT_HYPOTHESES,
  AZULE_EXPLOITATION, AZULE_FISCAL, AZULE_RATIOS,
} from "../../../lib/azule-engine/config/azule-assumptions";

export function buildDefaultProject(): AzuleProject {
  return {
    meta: { ...AZULE_META, dateCreation: new Date().toISOString(), dateDerniereModification: new Date().toISOString() },
    surfaces: structuredClone(AZULE_SURFACES),
    budget: structuredClone(AZULE_BUDGET),
    financing: structuredClone(AZULE_FINANCEMENT_HYPOTHESES.hypotheses.H1.config),
    financementHypotheses: structuredClone(AZULE_FINANCEMENT_HYPOTHESES),
    exploitation: structuredClone(AZULE_EXPLOITATION),
    fiscal: structuredClone(AZULE_FISCAL),
    ratios: { ...AZULE_RATIOS },
    assumptionMetas: {},
  };
}

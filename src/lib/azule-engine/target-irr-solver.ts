import type { AzuleProject } from "../../app/azule/types";
import { computeFinancialResult } from "./financial-result-engine";

export type Levier = "occupation" | "prix" | "frequentation" | "capex" | "partDette" | "tauxDette" | "charges" | "evenementiel" | "restauration";

export interface LevierConfig {
  id: Levier;
  label: string;
  description: string;
  plage: { min: number; max: number };
  impactAttendu: string;
}

export const LEVIERS: LevierConfig[] = [
  { id: "occupation",    label: "Taux d'occupation hôtel",       description: "Multiplier toutes les occupations par un facteur",        plage: { min: 0.40, max: 1.60 }, impactAttendu: "Fort (±5-8 pts)" },
  { id: "prix",          label: "Prix moyen chambre (ADR)",      description: "Multiplier tous les prix par un facteur",                 plage: { min: 0.60, max: 1.80 }, impactAttendu: "Fort (±4-6 pts)" },
  { id: "frequentation", label: "Fréquentation parc aquatique",  description: "Multiplier toutes les fréquentations par un facteur",      plage: { min: 0.30, max: 3.50 }, impactAttendu: "Moyen (±3-5 pts)" },
  { id: "capex",         label: "Coût travaux (CAPEX)",          description: "Multiplier tous les montants travaux par un facteur",     plage: { min: 0.60, max: 1.40 }, impactAttendu: "Fort inversé" },
  { id: "partDette",     label: "Part de dette",                 description: "Modifier partDette (15-85 %)",                            plage: { min: 0.15, max: 0.85 }, impactAttendu: "Fort sur TRI FP" },
  { id: "tauxDette",     label: "Taux d'intérêt moyen",          description: "Modifier le taux de toutes les tranches",                 plage: { min: 0.03, max: 0.20 }, impactAttendu: "Faible sur TRI projet" },
  { id: "charges",       label: "Charges d'exploitation",        description: "Multiplier les charges fixes hors % CA (masse salariale, énergie, eau, traitement parc)", plage: { min: 0.80, max: 1.20 }, impactAttendu: "Fort inversé (baisse → TRI ↑)" },
  { id: "evenementiel",  label: "CA Événementiel",               description: "Multiplier le nombre d'événements par an (Nef + salles + traiteur)", plage: { min: 0.50, max: 2.00 }, impactAttendu: "Moyen (±2-4 pts)" },
  { id: "restauration",  label: "CA Restauration (resto+deck+food court)", description: "Multiplier le volume de couverts (hors kiosques)", plage: { min: 0.70, max: 1.50 }, impactAttendu: "Moyen (±2-3 pts)" },
];

export type LevierStatut = "atteint" | "agressif" | "insuffisant";

export interface LevierResult {
  levier: Levier;
  label: string;
  description: string;
  impactAttendu: string;
  currentValue: number;
  targetValue: number;
  deltaPct: number;
  statut: LevierStatut;
  triAtTarget: number;
  triAchievable: number;
  reachesTarget: boolean;
  iterations: number;
}

export function applyLevier(project: AzuleProject, levier: Levier, value: number): AzuleProject {
  const p = structuredClone(project);
  if (levier === "occupation") {
    p.exploitation.hotel.occupationParAnnee = p.exploitation.hotel.occupationParAnnee.map((o) => Math.min(0.95, o * value));
  } else if (levier === "prix") {
    p.exploitation.hotel.roomTypes = p.exploitation.hotel.roomTypes.map((rt) => ({ ...rt, prixMoyenNuit: rt.prixMoyenNuit * value }));
  } else if (levier === "frequentation") {
    p.exploitation.parc.frequentationParAnnee = p.exploitation.parc.frequentationParAnnee.map((f) => f * value);
  } else if (levier === "capex") {
    p.budget.lignes = p.budget.lignes.map((l) => ({ ...l, montantHT: Math.round(l.montantHT * value) }));
  } else if (levier === "partDette") {
    p.financing.partDette = value;
    p.financing.partFondsPropres = 1 - value;
  } else if (levier === "tauxDette") {
    p.financing.tranches = p.financing.tranches.map((t) => ({ ...t, taux: value }));
  } else if (levier === "charges") {
    p.exploitation.charges.masseSalariale = p.exploitation.charges.masseSalariale.map((m) => ({ ...m, salaireAnnuelBrut: m.salaireAnnuelBrut * value }));
    p.exploitation.charges.energieAnnuelle = p.exploitation.charges.energieAnnuelle * value;
    p.exploitation.charges.eauAnnuelle = p.exploitation.charges.eauAnnuelle * value;
    p.exploitation.charges.produitsTraitementParcAnnee = p.exploitation.charges.produitsTraitementParcAnnee * value;
  } else if (levier === "evenementiel") {
    p.exploitation.evenementiel.nbEvenementsAn = p.exploitation.evenementiel.nbEvenementsAn * value;
  } else if (levier === "restauration") {
    p.exploitation.restauration.couvertsJourRestaurant = p.exploitation.restauration.couvertsJourRestaurant * value;
    p.exploitation.restauration.couvertsJourDeck = p.exploitation.restauration.couvertsJourDeck * value;
    p.exploitation.restauration.couvertsJourFoodCourt = p.exploitation.restauration.couvertsJourFoodCourt * value;
  }
  return p;
}

export function getCurrentValue(project: AzuleProject, levier: Levier): number {
  if (levier === "occupation") return project.exploitation.hotel.occupationParAnnee[4] ?? 0.72;
  if (levier === "prix") return project.exploitation.hotel.roomTypes[0]?.prixMoyenNuit ?? 85000;
  if (levier === "frequentation") return project.exploitation.parc.frequentationParAnnee[4] ?? 150000;
  if (levier === "capex") return 1;
  if (levier === "partDette") return project.financing.partDette;
  if (levier === "tauxDette") return project.financing.tranches[0]?.taux ?? 0.10;
  if (levier === "charges") return 1;
  if (levier === "evenementiel") return 1;
  if (levier === "restauration") return 1;
  return 0;
}

export function solveLevier(project: AzuleProject, targetIRR: number, levier: Levier, maxIter = 14): LevierResult {
  const config = LEVIERS.find((l) => l.id === levier)!;
  const { min, max } = config.plage;
  const current = getCurrentValue(project, levier);

  const compute = (v: number): number | null => {
    try {
      const res = computeFinancialResult(applyLevier(project, levier, v));
      return res.ratios.triProjet;
    } catch {
      return null;
    }
  };

  // Échantillonnage pour trouver l'extrême qui maximise le TRI
  const samples = 10;
  let bestValue = min;
  let bestTri = -Infinity;
  let worstTri = Infinity;
  for (let i = 0; i <= samples; i++) {
    const v = min + (max - min) * (i / samples);
    const tri = compute(v);
    if (tri !== null && tri > bestTri) { bestTri = tri; bestValue = v; }
    if (tri !== null && tri < worstTri) worstTri = tri;
  }

  // Si la cible est atteignable dans [min, max], on fait la bisection
  const triMin = compute(min);
  const triMax = compute(max);
  const lo = Math.min(triMin ?? 0, triMax ?? 0);
  const hi = Math.max(triMin ?? 0, triMax ?? 0);
  const targetInRange = targetIRR >= lo && targetIRR <= hi;

  let targetValue = bestValue;
  let targetTri = bestTri;
  let reachesTarget = false;
  let iterations = 0;

  if (targetInRange) {
    const increaseWithValue = (triMax ?? 0) > (triMin ?? 0);
    let a = min, b = max, best = min, bestErr = Infinity;
    for (iterations = 0; iterations < maxIter; iterations++) {
      const mid = (a + b) / 2;
      const tri = compute(mid);
      if (tri === null) break;
      const err = Math.abs(tri - targetIRR);
      if (err < bestErr) { best = mid; bestErr = err; }
      if (err < 0.002) break;
      if ((tri < targetIRR) === increaseWithValue) a = mid;
      else b = mid;
    }
    if (bestErr < 0.01) {
      targetValue = best;
      const triAtBest = compute(best);
      if (triAtBest !== null) { targetTri = triAtBest; reachesTarget = true; }
    }
  }

  const delta = current !== 0 ? (targetValue - current) / current : 0;
  let statut: LevierStatut;
  if (reachesTarget && Math.abs(delta) < 0.25) statut = "atteint";
  else if (reachesTarget) statut = "agressif";
  else statut = "insuffisant";

  return {
    levier,
    label: config.label,
    description: config.description,
    impactAttendu: config.impactAttendu,
    currentValue: current,
    targetValue,
    deltaPct: delta,
    statut,
    triAtTarget: targetTri,
    triAchievable: bestTri,
    reachesTarget,
    iterations: iterations + 1,
  };
}

export async function solveAllLeviers(
  project: AzuleProject,
  targetIRR: number,
  onProgress?: (done: number, total: number, current: Levier) => void,
): Promise<LevierResult[]> {
  const results: LevierResult[] = [];
  for (let i = 0; i < LEVIERS.length; i++) {
    if (onProgress) {
      onProgress(i, LEVIERS.length, LEVIERS[i].id);
      await new Promise((r) => setTimeout(r, 20));
    }
    results.push(solveLevier(project, targetIRR, LEVIERS[i].id));
  }
  if (onProgress) onProgress(LEVIERS.length, LEVIERS.length, "occupation");
  return results;
}

export function applyLevierToProject(project: AzuleProject, result: LevierResult): AzuleProject {
  return applyLevier(project, result.levier, result.targetValue);
}

export function formatLevierValue(levier: Levier, value: number): string {
  if (levier === "occupation") return (value * 100).toFixed(1) + " %";
  if (levier === "prix") return Math.round(value).toLocaleString("fr-FR") + " FCFA";
  if (levier === "frequentation") return Math.round(value).toLocaleString("fr-FR") + " visiteurs";
  if (levier === "capex") return "× " + value.toFixed(3);
  if (levier === "partDette") return (value * 100).toFixed(1) + " %";
  if (levier === "tauxDette") return (value * 100).toFixed(2) + " %";
  if (levier === "charges") return "× " + value.toFixed(3);
  if (levier === "evenementiel") return "× " + value.toFixed(3);
  if (levier === "restauration") return "× " + value.toFixed(3);
  return String(value);
}


// ============================================================
// M10 - Solveur combiné : atteindre un TRI cible en combinant
// 4 leviers opérationnels, de façon réaliste et bornée.
// ============================================================

export const DEFAULT_COMBINED_LEVIERS: Levier[] = ["occupation", "prix", "frequentation", "capex", "charges", "evenementiel", "restauration"];

export interface CombinedLeviersOptions {
  leviers?: Levier[];
  maxIterations?: number;
  tolerance?: number;
  realisticFraction?: number;
}

export interface CombinedLeviersPlanItem {
  levier: Levier;
  label: string;
  currentValue: number;
  targetValue: number;
  deltaPct: number;
  multiplier: number;
}

export interface CombinedLeviersResult {
  targetIRR: number;
  baseTRI: number;
  finalTRI: number;
  plan: CombinedLeviersPlanItem[];
  converged: boolean;
  iterations: number;
  message: string;
  project: AzuleProject;
  realisticFraction: number;
}

function applyCombined(
  base: AzuleProject,
  leviers: Levier[],
  multipliers: Record<string, number>,
): AzuleProject {
  let p = structuredClone(base);
  for (const lv of leviers) {
    const m = multipliers[lv] ?? 1.0;
    if (Math.abs(m - 1) < 1e-9) continue;
    p = applyLevier(p, lv, m);
  }
  return p;
}

export function solveCombinedLeviers(
  project: AzuleProject,
  targetIRR: number,
  options?: CombinedLeviersOptions,
): CombinedLeviersResult {
  const leviers = options?.leviers ?? DEFAULT_COMBINED_LEVIERS;
  const maxIter = options?.maxIterations ?? 6;
  const tolerance = options?.tolerance ?? 0.003;
  const realisticFraction = options?.realisticFraction ?? 0.5;

  const baseResult = computeFinancialResult(project);
  const baseTRINullable = baseResult.ratios.triProjet;

  const multipliers: Record<string, number> = {};
  for (const lv of leviers) multipliers[lv] = 1.0;

  const bounds: Record<string, { min: number; max: number }> = {};
  for (const lv of leviers) {
    const cfg = LEVIERS.find((l) => l.id === lv);
    if (!cfg) continue;
    bounds[lv] = { min: cfg.plage.min, max: cfg.plage.max };
  }

  const buildPlan = (mults: Record<string, number>): CombinedLeviersPlanItem[] => {
    return leviers.map((lv) => {
      const cfg = LEVIERS.find((l) => l.id === lv)!;
      const refValue = getCurrentValue(project, lv);
      const m = mults[lv] ?? 1.0;
      const isCapex = lv === "capex";
      return {
        levier: lv,
        label: cfg.label,
        currentValue: isCapex ? 1 : refValue,
        targetValue: isCapex ? m : refValue * m,
        deltaPct: m - 1,
        multiplier: m,
      };
    });
  };

  if (baseTRINullable === null) {
    return {
      targetIRR, baseTRI: 0, finalTRI: 0,
      plan: buildPlan(multipliers),
      converged: false, iterations: 0,
      message: "TRI de base non calculable (flux non déterminés). Vérifie les hypothèses du projet.",
      project, realisticFraction,
    };
  }
  const baseTRI = baseTRINullable;

  if (Math.abs(baseTRI - targetIRR) < tolerance) {
    return {
      targetIRR, baseTRI, finalTRI: baseTRI,
      plan: buildPlan(multipliers),
      converged: true, iterations: 0,
      message: `TRI actuel (${(baseTRI * 100).toFixed(2)} %) déjà à la cible ±${(tolerance * 100).toFixed(2)} pts. Aucun levier à appliquer.`,
      project, realisticFraction,
    };
  }

  if (baseTRI > targetIRR + tolerance) {
    return {
      targetIRR, baseTRI, finalTRI: baseTRI,
      plan: buildPlan(multipliers),
      converged: false, iterations: 0,
      message: `TRI de base (${(baseTRI * 100).toFixed(2)} %) déjà supérieur à la cible (${(targetIRR * 100).toFixed(2)} %). Le plan combiné ne peut qu'AUGMENTER le TRI. Choisis une cible >= ${(baseTRI * 100).toFixed(2)} %.`,
      project, realisticFraction,
    };
  }

  let iterations = 0;
  let finalTRI = baseTRI;
  let finalProject: AzuleProject = project;

  for (let iter = 1; iter <= maxIter; iter++) {
    iterations = iter;
    finalProject = applyCombined(project, leviers, multipliers);
    finalTRI = computeFinancialResult(finalProject).ratios.triProjet ?? 0;
    const gap = targetIRR - finalTRI;
    if (Math.abs(gap) < tolerance) break;

    const sens: Record<string, number> = {};
    const rooms: Record<string, number> = {};
    const eps = 0.005;

    for (const lv of leviers) {
      const probe = multipliers[lv] + eps;
      if (probe > bounds[lv].max) { sens[lv] = 0; rooms[lv] = 0; continue; }
      const probeProj = applyCombined(project, leviers, { ...multipliers, [lv]: probe });
      const probeTRI = computeFinancialResult(probeProj).ratios.triProjet ?? 0;
      const s = (probeTRI - finalTRI) / eps;
      sens[lv] = s;
      if (s > 1e-9) rooms[lv] = Math.max(0, bounds[lv].max - multipliers[lv]) * realisticFraction;
      else if (s < -1e-9) rooms[lv] = Math.max(0, multipliers[lv] - bounds[lv].min) * realisticFraction;
      else rooms[lv] = 0;
    }

    let denom = 0;
    for (const lv of leviers) denom += sens[lv] * sens[lv] * rooms[lv];
    if (denom < 1e-12) break;

    for (const lv of leviers) {
      if (rooms[lv] < 1e-9) continue;
      const deltaMult = (gap * sens[lv] * rooms[lv]) / denom;
      const nv = multipliers[lv] + deltaMult;
      multipliers[lv] = Math.max(bounds[lv].min, Math.min(bounds[lv].max, nv));
    }
  }

  finalProject = applyCombined(project, leviers, multipliers);
  finalTRI = computeFinancialResult(finalProject).ratios.triProjet ?? 0;

  const plan = buildPlan(multipliers);
  const diff = finalTRI - targetIRR;
  let message: string;

  if (Math.abs(diff) < tolerance * 2) {
    message = `TRI cible ${(targetIRR * 100).toFixed(2)} % atteint : ${(finalTRI * 100).toFixed(2)} % (écart ${(diff * 100).toFixed(2)} pts, ${iterations} itération(s), ${leviers.length} leviers combinés).`;
  } else if (diff < 0) {
    message = `TRI cible ${(targetIRR * 100).toFixed(2)} % non atteint à réalisme contraint : ${(finalTRI * 100).toFixed(2)} % (écart ${(diff * 100).toFixed(2)} pts). Les ${leviers.length} leviers ont été poussés à ${(realisticFraction * 100).toFixed(0)} % de leur marge. Augmente realisticFraction (actuel ${realisticFraction.toFixed(2)}) ou élargis les plages LEVIERS.`;
  } else {
    message = `TRI final (${(finalTRI * 100).toFixed(2)} %) dépasse la cible (${(targetIRR * 100).toFixed(2)} %) de ${(diff * 100).toFixed(2)} pts. Réduis realisticFraction (actuel ${realisticFraction.toFixed(2)}) pour un plan plus serré.`;
  }

  return {
    targetIRR, baseTRI, finalTRI,
    plan, converged: Math.abs(diff) < tolerance * 2,
    iterations, message, project: finalProject, realisticFraction,
  };
}

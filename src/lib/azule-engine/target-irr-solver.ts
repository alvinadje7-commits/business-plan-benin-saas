import type { AzuleProject } from "../../app/azule/types";
import { computeFinancialResult } from "./financial-result-engine";

export type Levier = "occupation" | "prix" | "frequentation" | "capex" | "partDette" | "tauxDette";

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

function applyLevier(project: AzuleProject, levier: Levier, value: number): AzuleProject {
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
  }
  return p;
}

function getCurrentValue(project: AzuleProject, levier: Levier): number {
  if (levier === "occupation") return project.exploitation.hotel.occupationParAnnee[4] ?? 0.72;
  if (levier === "prix") return project.exploitation.hotel.roomTypes[0]?.prixMoyenNuit ?? 85000;
  if (levier === "frequentation") return project.exploitation.parc.frequentationParAnnee[4] ?? 150000;
  if (levier === "capex") return 1;
  if (levier === "partDette") return project.financing.partDette;
  if (levier === "tauxDette") return project.financing.tranches[0]?.taux ?? 0.10;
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
  return String(value);
}

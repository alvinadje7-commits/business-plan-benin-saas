import type { VerdictInputs, VerdictResult, VerdictThresholds } from "./types";
import { DEFAULT_THRESHOLDS } from "./types";

/**
 * Calcule le verdict de bancabilité par règles déterministes.
 * L'IA ne peut PAS modifier ce verdict.
 * Ordre de priorité : bloquants → bancable → sous_conditions.
 */
export function computeVerdict(
  inputs: VerdictInputs,
  thresholds: VerdictThresholds = DEFAULT_THRESHOLDS,
): VerdictResult {
  const bloquants: string[] = [];
  const raisons: string[] = [];

  // ─── Règle 1 — Bloquants ───
  if (inputs.ecartSourcesEmplois > thresholds.bloqueEcartMax) {
    bloquants.push("Sources et emplois deséquilibrés de " + (inputs.ecartSourcesEmplois * 100).toFixed(2) + " % (seuil 2 %)");
  }
  if (Number.isFinite(inputs.dscrMin) && inputs.dscrMin < thresholds.sousConditionsDscrMin) {
    bloquants.push("DSCR minimum de " + inputs.dscrMin.toFixed(2) + " sous le seuil de " + thresholds.sousConditionsDscrMin.toFixed(2));
  }
  if (inputs.tresorerieNegativeAnnees.length > 0) {
    bloquants.push("Trésorerie négative en année(s) : " + inputs.tresorerieNegativeAnnees.join(", "));
  }
  if (inputs.vanProjet < 0) {
    bloquants.push("VAN projet négative : " + Math.round(inputs.vanProjet).toLocaleString("fr-FR") + " FCFA");
  }

  if (bloquants.length > 0) {
    return { verdict: "non_bancable", raisons: bloquants, bloquants };
  }

  // ─── Règle 2 — Bancable plein ───
  const dscrOK = Number.isFinite(inputs.dscrMin) && inputs.dscrMin >= thresholds.bancableDscrMin;
  const triOK = (inputs.triProjet ?? 0) >= thresholds.bancableTriMin;
  const detteOK = Number.isFinite(inputs.detteSurEbitdaY1) && inputs.detteSurEbitdaY1 < thresholds.bancableDetteEbitdaMax;
  const ecartOK = inputs.ecartSourcesEmplois < thresholds.bancableEcartMax;

  if (Number.isFinite(inputs.dscrMin)) {
    raisons.push("DSCR minimum de " + inputs.dscrMin.toFixed(2) + (dscrOK ? " (≥ " + thresholds.bancableDscrMin + ")" : " (entre " + thresholds.sousConditionsDscrMin + " et " + thresholds.bancableDscrMin + ")"));
  }
  if (inputs.triProjet !== null) {
    raisons.push("TRI projet de " + (inputs.triProjet * 100).toFixed(2) + " %" + (triOK ? " (≥ " + (thresholds.bancableTriMin * 100) + " %)" : ""));
  }
  if (Number.isFinite(inputs.detteSurEbitdaY1)) {
    raisons.push("Dette / EBITDA an 1 de " + inputs.detteSurEbitdaY1.toFixed(2) + "×" + (detteOK ? " (< " + thresholds.bancableDetteEbitdaMax + "×)" : ""));
  }
  raisons.push("Écart sources/emplois : " + (inputs.ecartSourcesEmplois * 100).toFixed(3) + " %");

  if (dscrOK && triOK && detteOK && ecartOK) {
    return { verdict: "bancable", raisons, bloquants: [] };
  }

  // ─── Règle 3 — Sous conditions ───
  return { verdict: "sous_conditions", raisons, bloquants: [] };
}

import type { FinancingConfig, DebtTranche } from "../../app/azule/types";
import type { BudgetResult } from "./budget-engine";

export interface EcheancierLigne {
  mois: number;
  trancheId: string;
  tirage: number;
  interet: number;
  principal: number;
  solde: number;
}

export interface FinancingResult {
  besoinTotal: number;
  interetsIntercalaires: number;
  detteTotale: number;
  fondsPropresTotal: number;
  tranches: Array<{
    id: string;
    montant: number;
    echeancier: EcheancierLigne[];
    totalInterets: number;
    totalPrincipal: number;
  }>;
  sourcesEmplois: { sources: number; emplois: number; ecart: number; ecartRelatif: number };
  iterations: number;
  converged: boolean;
  alertes: Array<{ code: string; severite: "info" | "warning" | "bloquant"; message: string }>;
}

const MOIS_PAR_AN = 12;
const HORIZON_CONSTRUCTION = 24;

export function computeFinancing(
  financing: FinancingConfig,
  budget: BudgetResult,
): FinancingResult {
  const seuil = financing.convergence.seuilEcartPct;
  const maxIter = financing.convergence.maxIterations;
  const detteInitiale = financing.tranches.filter((t) => t.included).reduce((s, t) => s + t.montant, 0);

  let interetsPrev = 0;
  let iteration = 0;
  let converged = false;
  let detteTotale = 0;
  let echeanciersParTranche: Record<string, EcheancierLigne[]> = {};
  let besoinTotal = budget.besoinBase;

  while (iteration < maxIter) {
    iteration++;
    besoinTotal = budget.besoinBase + interetsPrev;
    detteTotale = Math.round(besoinTotal * financing.partDette);

    if (detteTotale === 0) {
      converged = true;
      interetsPrev = 0;
      echeanciersParTranche = {};
      break;
    }

    const scale = detteTotale / detteInitiale;
    const parts = buildSCurve(HORIZON_CONSTRUCTION);

    const newEcheanciers: Record<string, EcheancierLigne[]> = {};
    let interetsNew = 0;

    for (const t of financing.tranches.filter((x) => x.included)) {
      const montantScaled = t.montant * scale;
      const tirages: Array<{ mois: number; montant: number }> = [];
      for (let m = 1; m <= HORIZON_CONSTRUCTION; m++) {
        tirages.push({ mois: m, montant: Math.round(montantScaled * parts[m - 1]) });
      }
      const ech = buildEcheancier(t, tirages, HORIZON_CONSTRUCTION);
      newEcheanciers[t.id] = ech;
      for (const l of ech) {
        if (l.mois <= HORIZON_CONSTRUCTION) interetsNew += l.interet;
      }
    }

    // Convergence
    if (interetsPrev === 0 && interetsNew === 0) {
      converged = true;
      interetsPrev = 0;
      echeanciersParTranche = newEcheanciers;
      break;
    }
    if (interetsPrev === 0) {
      interetsPrev = interetsNew;
      echeanciersParTranche = newEcheanciers;
      continue;
    }
    const relDiff = Math.abs(interetsNew - interetsPrev) / Math.abs(interetsPrev);
    if (relDiff < seuil) {
      converged = true;
      interetsPrev = interetsNew;
      echeanciersParTranche = newEcheanciers;
      break;
    }
    interetsPrev = interetsNew;
    echeanciersParTranche = newEcheanciers;
  }

  // Agregation finale
  const tranches = financing.tranches
    .filter((t) => t.included)
    .map((t) => {
      const ech = echeanciersParTranche[t.id] ?? [];
      return {
        id: t.id,
        montant: t.montant,
        echeancier: ech,
        totalInterets: ech.reduce((s, l) => s + l.interet, 0),
        totalPrincipal: ech.reduce((s, l) => s + l.principal, 0),
      };
    });

  const fondsPropresTotal = besoinTotal - detteTotale;
  const sources = detteTotale + fondsPropresTotal;
  const ecart = sources - besoinTotal;
  const ecartRelatif = besoinTotal > 0 ? Math.abs(ecart) / besoinTotal : 0;

  const alertes: FinancingResult["alertes"] = [];
  if (!converged) {
    alertes.push({ code: "NON_CONVERGENCE", severite: "warning", message: "Convergence non atteinte en " + maxIter + " iterations" });
  }
  if (ecartRelatif > 0.02) {
    alertes.push({ code: "SOURCES_EMPLOIS_DESEQUILIBRE", severite: "bloquant", message: "Ecart sources/emplois > 2 pourcent" });
  }

  return {
    besoinTotal,
    interetsIntercalaires: interetsPrev,
    detteTotale,
    fondsPropresTotal,
    tranches,
    sourcesEmplois: { sources, emplois: besoinTotal, ecart, ecartRelatif },
    iterations: iteration,
    converged,
    alertes,
  };
}

export function buildSCurve(horizonMois: number): number[] {
  const parts: number[] = [];
  let prev = 0;
  for (let m = 1; m <= horizonMois; m++) {
    const t = m / horizonMois;
    const cumul = 0.5 * (1 - Math.cos(Math.PI * t));
    parts.push(cumul - prev);
    prev = cumul;
  }
  return parts;
}

export function buildEcheancier(
  tranche: DebtTranche,
  tirages: Array<{ mois: number; montant: number }>,
  horizonConstruction: number,
): EcheancierLigne[] {
  const dureeMois = Math.round(tranche.dureeAnnees * MOIS_PAR_AN);
  const differeMois = Math.round(tranche.differeAnnees * MOIS_PAR_AN);
  const debutPrincipal = Math.max(differeMois, horizonConstruction) + 1;
  const amortMois = dureeMois - debutPrincipal + 1;
  const tauxMensuel = tranche.taux / MOIS_PAR_AN;

  const lignes: EcheancierLigne[] = [];
  let solde = 0;
  let detteApresConstruction = 0;

  for (let m = 1; m <= dureeMois; m++) {
    const tirage = tirages.find((t) => t.mois === m)?.montant ?? 0;
    solde += tirage;
    if (m === horizonConstruction) detteApresConstruction = solde;

    const interet = Math.round(solde * tauxMensuel);
    let principal = 0;
    if (m >= debutPrincipal && amortMois > 0) {
      if (tranche.profil === "in_fine") {
        principal = m === dureeMois ? solde : 0;
      } else if (tranche.profil === "degressif") {
        principal = Math.round(solde * (2 / amortMois));
      } else {
        principal = Math.round(detteApresConstruction / amortMois);
      }
      solde = Math.max(0, solde - principal);
    }

    lignes.push({ mois: m, trancheId: tranche.id, tirage, interet, principal, solde });
  }
  return lignes;
}

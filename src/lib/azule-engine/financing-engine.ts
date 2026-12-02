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
  fpPromoteurEngage: number;
  fpPromoteurUsed: number;
  fpInvestisseursEngage: number;
  fpInvestisseursUsed: number;
  fpExcess: number;
  tranches: Array<{ id: string; montant: number; echeancier: EcheancierLigne[]; totalInterets: number; totalPrincipal: number }>;
  sourcesEmplois: { sources: number; emplois: number; ecart: number; ecartRelatif: number };
  iterations: number;
  converged: boolean;
  alertes: Array<{ code: string; severite: "info" | "warning" | "bloquant"; message: string }>;
}

const MOIS_PAR_AN = 12;
const HORIZON_CONSTRUCTION = 24;

export function computeFinancing(financing: FinancingConfig, budget: BudgetResult): FinancingResult {
  const seuil = financing.convergence.seuilEcartPct;
  const maxIter = financing.convergence.maxIterations;

  // Fonds propres disponibles (avec décote sur apport nature terrain)
  const fpPromEngage = financing.fondsPropres.reduce(
    (s, fp) => s + (fp.type === "nature_terrain" ? fp.montant * (1 - (fp.decote ?? 0)) : fp.montant),
    0,
  );
  const fpInvEngage = (financing.investisseurs ?? []).reduce(
    (s, fp) => s + (fp.type === "nature_terrain" ? fp.montant * (1 - (fp.decote ?? 0)) : fp.montant),
    0,
  );
  const fpDispo = fpPromEngage + fpInvEngage;

  const tranchesActives = financing.tranches.filter((t) => t.included);
  const detteCible = tranchesActives.reduce((s, t) => s + t.montant, 0);

  let interetsPrev = 0;
  let iteration = 0;
  let converged = false;
  let detteTotale = 0;
  let fpUsed = 0;
  let fpPromUsed = 0;
  let fpInvUsed = 0;
  let echeanciersParTranche: Record<string, EcheancierLigne[]> = {};
  // Besoin à financer = Coût total du projet (Budget) - identique pour H1 / H2 / H3
  let besoinTotal = (budget as any).coutTotalProjet ?? budget.besoinBase;

  while (iteration < maxIter) {
    iteration++;
    // Fixe : on ne rajoute plus Autres ni intérêts intercalaires au besoin
    besoinTotal = (budget as any).coutTotalProjet ?? budget.besoinBase;

    // Répartition dette / FP selon la règle
    if (financing.regleFinancement === "fonds_propres_d_abord") {
      fpUsed = Math.min(fpDispo, besoinTotal);
      detteTotale = Math.max(0, besoinTotal - fpUsed);
    } else {
      // pro_rata : dette = besoin × partDette, FP = besoin - dette, cap at dispo
      const detteCibleProRata = Math.round(besoinTotal * financing.partDette);
      const fpNeeded = besoinTotal - detteCibleProRata;
      fpUsed = Math.min(fpDispo, fpNeeded);
      detteTotale = besoinTotal - fpUsed;
    }

    // Split promoteur / investisseurs (promoteur en premier)
    fpPromUsed = Math.min(fpPromEngage, fpUsed);
    fpInvUsed = fpUsed - fpPromUsed;

    if (detteTotale === 0 || detteCible === 0) {
      converged = true;
      interetsPrev = 0;
      echeanciersParTranche = {};
      break;
    }

    const scale = detteTotale / detteCible;
    const parts = buildSCurve(HORIZON_CONSTRUCTION);
    const newEcheanciers: Record<string, EcheancierLigne[]> = {};
    let interetsNew = 0;

    for (const t of tranchesActives) {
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

  const tranches = tranchesActives.map((t) => {
    const ech = echeanciersParTranche[t.id] ?? [];
    return {
      id: t.id,
      montant: t.montant,
      echeancier: ech,
      totalInterets: ech.reduce((s, l) => s + l.interet, 0),
      totalPrincipal: ech.reduce((s, l) => s + l.principal, 0),
    };
  });

  const sources = detteTotale + fpUsed;
  const ecart = sources - besoinTotal;
  const ecartRelatif = besoinTotal > 0 ? Math.abs(ecart) / besoinTotal : 0;
  const fpExcess = Math.max(0, fpDispo - fpUsed);

  const alertes: FinancingResult["alertes"] = [];
  if (!converged) {
    alertes.push({ code: "NON_CONVERGENCE", severite: "warning", message: "Convergence non atteinte en " + maxIter + " iterations" });
  }
  if (ecartRelatif > 0.02) {
    alertes.push({ code: "SOURCES_EMPLOIS_DESEQUILIBRE", severite: "bloquant", message: "Ecart sources/emplois > 2 pourcent" });
  }
  if (financing.regleFinancement === "pro_rata" && fpDispo < Math.round(besoinTotal * (1 - financing.partDette))) {
    alertes.push({ code: "FP_INSUFFISANTS", severite: "warning", message: "FP disponibles (" + Math.round(fpDispo / 1_000_000) + " M) < besoin pro-rata - dette augmentee" });
  }

  return {
    besoinTotal,
    interetsIntercalaires: interetsPrev,
    detteTotale,
    fondsPropresTotal: fpUsed,
    fpPromoteurEngage: fpPromEngage,
    fpPromoteurUsed: fpPromUsed,
    fpInvestisseursEngage: fpInvEngage,
    fpInvestisseursUsed: fpInvUsed,
    fpExcess,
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
      if (tranche.profil === "in_fine") principal = m === dureeMois ? solde : 0;
      else if (tranche.profil === "degressif") principal = Math.round(solde * (2 / amortMois));
      else principal = Math.round(detteApresConstruction / amortMois);
      solde = Math.max(0, solde - principal);
    }

    lignes.push({ mois: m, trancheId: tranche.id, tirage, interet, principal, solde });
  }
  return lignes;
}

import type {
  BudgetConfig, HonorairesLine, AdditionalCostLine,
  SurfaceConfig, FinancingConfig,
} from '../../app/azule/types';

export interface BudgetResult {
  travauxHT: number;
  honorairesHT: number;
  totalProjetHT: number;
  tvaProjet: number;
  totalProjetTTC: number;
  provisionFinancementTTC: number;
  totalGeneralTTC: number;
  foncierHT: number;
  fraisAcquisitionHT: number;
  fraisAcquisitionTVA: number;
  foncierTotalTTC: number;
  aleasHT: number;
  aleasTVA: number;
  aleasTTC: number;
  bfrInitial: number;
  preOuvertureHT: number;
  preOuvertureTVA: number;
  preOuvertureTTC: number;
  marketingTTC: number;
  structurationTTC: number;
  juridiqueTTC: number;
  etudesTTC: number;
  fraisBancaires: number;
  besoinBase: number;
  totalAdditionnels: number;
  coutTotalProjet: number;
  coutParCle: number;
  coutParM2: number;
  coutParM2Travaux: number;
  detailsHonoraires: Array<{ id: string; montant: number }>;
}

const TVA_RATE = 0.18;
const NB_CLES = 90;
const SURFACE_BATIE = 7164;

/**
 * Reproduit exactement V7 (Koffi & Diabate, nov. 2026).
 * Tests bloquants (REALITE Qte x PU) :
 *   travauxHT        === 14 092 718 018
 *   honorairesHT     === 3 688 874 888 (somme reelle des 10 lignes)
 *   totalProjetHT    === 17 781 592 906
 *   tvaProjet        === 3 200 686 723
 *   totalProjetTTC   === 20 982 279 629
 * Note : PDF affiche 14 092 719 929 / 3 688 875 381 / 17 781 595 310 car ses PU sont arrondis. En realite Qte x PU = 14 092 718 018 / 3 688 874 888 / 17 781 592 906.
 */
export function computeBudget(
  budget: BudgetConfig,
  surfaces: SurfaceConfig,
  financing: FinancingConfig,
): BudgetResult {
  const coef = getSurfaceCoef(surfaces);

  // Travaux HT - REALITE : Montant = Qte x PU (montantHT est derive, pas saisi)
  let travauxHT = 0;
  for (const l of budget.lignes) {
    if (!l.included) continue;
    const montantLigne = l.puHT != null ? Math.round((l.quantite ?? 1) * l.puHT) : l.montantHT;
    travauxHT += l.dependsOnSurfaceScenario
      ? Math.round(montantLigne * coef)
      : montantLigne;
  }

  // Honoraires (calcul ligne par ligne)
  const detailsHonoraires: Array<{ id: string; montant: number }> = [];
  let honorairesHT = 0;
  for (const h of budget.honoraires) {
    if (!h.included) continue;
    const m = computeHonoraire(h, travauxHT, budget.honoraires);
    detailsHonoraires.push({ id: h.id, montant: m });
    honorairesHT += m;
  }

  // Totaux projet
  const totalProjetHT = travauxHT + honorairesHT;
  const tvaProjet = Math.round(totalProjetHT * TVA_RATE);
  const totalProjetTTC = totalProjetHT + tvaProjet;
  const provisionFinancementTTC = budget.provisionFinancementTTC;
  const totalGeneralTTC = totalProjetTTC + provisionFinancementTTC;

  // Foncier
  const foncierHT = Math.round(budget.foncier.surfaceParcelleM2 * budget.foncier.prixAuM2);
  const fraisAcquisitionHT = Math.round(foncierHT * budget.foncier.fraisAcquisitionPct);
  const fraisAcquisitionTVA = budget.foncier.fraisAcquisitionTvaApplicable
    ? Math.round(fraisAcquisitionHT * TVA_RATE)
    : 0;
  const foncierTotalTTC = foncierHT + fraisAcquisitionHT + fraisAcquisitionTVA;

  // Aleas
  const aleasLine = findAddition(budget, "aleas");
  const aleasPct = aleasLine?.valeur ?? 0.07;
  const aleasHT = Math.round(travauxHT * aleasPct);
  const aleasTVA = aleasLine?.tvaApplicable !== false ? Math.round(aleasHT * TVA_RATE) : 0;
  const aleasTTC = aleasHT + aleasTVA;

  // Pre-ouverture ventilee
  const preOuvLine = findAddition(budget, "pre_ouverture");
  const bfrInitial = preOuvLine?.subLines?.find((s) => s.label.indexOf("BFR") >= 0)?.montantHT ?? 400000000;
  const preOuvertureHT = preOuvLine?.subLines?.find((s) => s.label.indexOf("BFR") < 0)?.montantHT ?? 200000000;
  const preOuvertureTVA = preOuvLine?.tvaApplicable !== false ? Math.round(preOuvertureHT * TVA_RATE) : 0;
  const preOuvertureTTC = preOuvertureHT + preOuvertureTVA;

  // Postes avec TVA
  const marketingHT = findAddition(budget, "marketing")?.valeur ?? 250000000;
  const marketingTTC = applyTVA(marketingHT, true);

  const structHT_base = findAddition(budget, "structuration")?.valeur ?? 200000000;
  const detteTotale = financing.tranches.filter((t) => t.included).reduce((s, t) => s + t.montant, 0);
  const successFeePct = financing.structurationSuccessFeePct ?? 0;
  const structHT = structHT_base + Math.round(detteTotale * successFeePct);
  const structurationTTC = applyTVA(structHT, true);

  const juridiqueHT = findAddition(budget, "juridique")?.valeur ?? 80000000;
  const juridiqueTTC = applyTVA(juridiqueHT, true);

  const etudesHT = findAddition(budget, "etudes")?.valeur ?? 100000000;
  const etudesTTC = applyTVA(etudesHT, true);

  // Frais bancaires
  const fraisBancaires = financing.tranches
    .filter((t) => t.included)
    .reduce((s, t) => s + Math.round(t.montant * (t.fraisDossierPct + t.commissionEngagementPct)), 0);

  // Besoin base
  const totalAdditionnels =
    foncierTotalTTC + aleasTTC + bfrInitial + preOuvertureTTC +
    marketingTTC + structurationTTC + juridiqueTTC + etudesTTC + fraisBancaires;
  const besoinBase = totalGeneralTTC + totalAdditionnels;
  // Coût total du projet (Budget) = référence unique pour le financement
  const coutTotalProjet = totalGeneralTTC + aleasTTC + foncierTotalTTC;

  return {
    travauxHT, honorairesHT, totalProjetHT, tvaProjet, totalProjetTTC,
    provisionFinancementTTC, totalGeneralTTC,
    foncierHT, fraisAcquisitionHT, fraisAcquisitionTVA, foncierTotalTTC,
    aleasHT, aleasTVA, aleasTTC,
    bfrInitial, preOuvertureHT, preOuvertureTVA, preOuvertureTTC,
    marketingTTC, structurationTTC, juridiqueTTC, etudesTTC,
    fraisBancaires, besoinBase, totalAdditionnels, coutTotalProjet,
    coutParCle: Math.round(totalGeneralTTC / NB_CLES),
    coutParM2: Math.round(totalGeneralTTC / SURFACE_BATIE),
    coutParM2Travaux: Math.round((travauxHT + honorairesHT) / SURFACE_BATIE),
    detailsHonoraires,
  };
}

function computeHonoraire(h: HonorairesLine, travauxHT: number, allH: HonorairesLine[]): number {
  if (h.base === "forfait") return h.montantForfait ?? 0;
  if (h.base === "travaux") return Math.round(travauxHT * (h.taux ?? 0));
  if (h.base === "honoraires_archi") {
    const archi = allH.find((x) => x.id === "architecte");
    const base = archi ? Math.round(travauxHT * (archi.taux ?? 0.08)) : Math.round(travauxHT * 0.08);
    return Math.round(base * (h.taux ?? 0.20));
  }
  return 0;
}

function getSurfaceCoef(surfaces: SurfaceConfig): number {
  const { mode, coefficientPrudent, customTotalM2 } = surfaces.scenario;
  if (mode === "reference") return 1;
  if (mode === "prudent") return coefficientPrudent;
  const refTotal = surfaces.batiments.reduce((s, l) => s + l.surfaceM2, 0);
  return (customTotalM2 ?? refTotal) / refTotal;
}

function findAddition(budget: BudgetConfig, id: string): AdditionalCostLine | undefined {
  return budget.additions.find((a) => a.id === id);
}

function applyTVA(ht: number, withTVA: boolean): number {
  return withTVA ? ht + Math.round(ht * TVA_RATE) : ht;
}

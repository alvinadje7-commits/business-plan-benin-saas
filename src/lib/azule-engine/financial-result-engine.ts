import type { AzuleProject, AzuleFinancialResult } from "../../app/azule/types";
import { computeBudget } from "./budget-engine";
import { computeFinancing } from "./financing-engine";
import { computeOperations } from "./operations-engine";
import { computeStatements } from "./statements-engine";
import { computeIRR, computeNPV, computePayback, computePaybackActualise, computeLLCR, computeAnneeBascule } from "./ratios-engine";

export function computeFinancialResult(project: AzuleProject): AzuleFinancialResult {
  const budget = computeBudget(project.budget, project.surfaces, project.financing);
  const financing = computeFinancing(project.financing, budget);
  const ops = computeOperations(project.exploitation, project.meta.horizonExploitationAnnees);
  const statements = computeStatements(budget, financing, ops, project.fiscal, project.meta.horizonExploitationAnnees);

  const n = project.meta.horizonExploitationAnnees;
  const capexInitial = budget.totalGeneralTTC + budget.foncierTotalTTC + budget.aleasTTC;
  const maintenanceCapex = project.exploitation.charges.maintenancePctValeur * capexInitial;

  const ebitdaArr = ops.ebitdaParAnnee;
  const impotArr = statements.compteResultat.map((cr) => cr.impot);
  const varBfrArr = statements.flux.map((f) => f.variationBfr);
  const valeurTerminale = ebitdaArr[n - 1] * project.ratios.valeurTerminaleMultiple;

  const fcfProjet: number[] = [-capexInitial];
  for (let y = 0; y < n; y++) {
    let fcf = ebitdaArr[y] - impotArr[y] - varBfrArr[y] - maintenanceCapex;
    if (y === n - 1) fcf += valeurTerminale;
    fcfProjet.push(fcf);
  }

  const triProjet = computeIRR(fcfProjet);
  const vanProjet = computeNPV(fcfProjet, project.ratios.vanTauxActualisation);
  const paybackSimple = computePayback(fcfProjet);
  const paybackActualise = computePaybackActualise(fcfProjet, project.ratios.vanTauxActualisation);

  // Service dette + DSCR
  const serviceDette: number[] = [];
  const cfadsArr: number[] = [];
  for (let y = 0; y < n; y++) {
    let svc = 0;
    const mD = y * 12 + 1, mF = (y + 1) * 12;
    for (const t of financing.tranches) for (const l of t.echeancier) if (l.mois >= mD && l.mois <= mF) svc += l.interet + l.principal;
    serviceDette.push(svc);
    cfadsArr.push(ebitdaArr[y] - impotArr[y] - varBfrArr[y] - maintenanceCapex);
  }
  const dscrParAnnee = cfadsArr.map((c, y) => serviceDette[y] > 0 ? c / serviceDette[y] : Infinity);
  const dscrValides = dscrParAnnee.filter((d) => Number.isFinite(d));
  const dscrMin = dscrValides.length > 0 ? Math.min(...dscrValides) : Infinity;
  const dscrMoyen = dscrValides.length > 0 ? dscrValides.reduce((s, v) => s + v, 0) / dscrValides.length : Infinity;

  // LLCR
  const detteInitiale = financing.detteTotale;
  const detteMontant = project.financing.tranches.filter((t) => t.included).reduce((s, t) => s + t.montant, 0);
  const tauxDetteMoyen = detteMontant > 0 ? project.financing.tranches.filter((t) => t.included).reduce((s, t) => s + t.taux * t.montant, 0) / detteMontant : 0.10;
  const dureeDette = Math.max(...project.financing.tranches.filter((t) => t.included).map((t) => t.dureeAnnees), 1);
  const llcr = computeLLCR([0, ...cfadsArr], detteInitiale, tauxDetteMoyen, Math.round(dureeDette));

  // Dette / EBITDA
  const detteSurEbitda: number[] = [];
  let detteRestante = financing.detteTotale;
  for (let y = 0; y < n; y++) {
    detteSurEbitda.push(ebitdaArr[y] > 0 ? detteRestante / ebitdaArr[y] : Infinity);
    let principalY = 0;
    const mD = y * 12 + 1, mF = (y + 1) * 12;
    for (const t of financing.tranches) for (const l of t.echeancier) if (l.mois >= mD && l.mois <= mF) principalY += l.principal;
    detteRestante = Math.max(0, detteRestante - principalY);
  }

  const anneeBascule = computeAnneeBascule(statements.compteResultat.map((cr) => cr.resultatNet));

  // ─── TRI FP (Free Cash Flow to Equity) ───
  const fpTotalUsed = financing.fpPromoteurUsed + financing.fpInvestisseursUsed;
  let triFondsPropres: number | null = null;
  let multipleSortie = 0;
  if (fpTotalUsed > 0) {
    const fcfE: number[] = [-fpTotalUsed];
    let detteRestE = financing.detteTotale;
    for (let y = 0; y < n; y++) {
      const cr = statements.compteResultat[y];
      const flux = statements.flux[y];
      let principalY = 0;
      const mD = y * 12 + 1, mF = (y + 1) * 12;
      for (const t of financing.tranches) for (const l of t.echeancier) if (l.mois >= mD && l.mois <= mF) principalY += l.principal;
      detteRestE = Math.max(0, detteRestE - principalY);
      let fcf = cr.resultatNet + cr.amortissements - flux.variationBfr - maintenanceCapex - principalY;
      if (y === n - 1) fcf += valeurTerminale - detteRestE;
      fcfE.push(fcf);
    }
    triFondsPropres = computeIRR(fcfE);
    const totalFCFE = fcfE.slice(1).reduce((s, cf) => s + cf, 0);
    multipleSortie = totalFCFE / fpTotalUsed;
  }

  const alertes: AzuleFinancialResult["alertes"] = [...financing.alertes];
  if (Number.isFinite(dscrMin) && dscrMin < project.ratios.dscrAlerte) {
    alertes.push({ code: "DSCR_SOUS_SEUIL", severite: "warning", message: "DSCR min = " + dscrMin.toFixed(2) + " < seuil " + project.ratios.dscrAlerte });
  }
  for (const t of statements.tresorerie) {
    if (t.tresorerieFin < 0) alertes.push({ code: "TRESORERIE_NEGATIVE", severite: "bloquant", message: "Tresorerie negative annee " + t.annee, annee: t.annee });
  }

  return {
    budget, financing, exploitation: ops, statements,
    ratios: {
      vanProjet, vanFondsPropres: NaN,
      triProjet, triFondsPropres,
      paybackSimple, paybackActualise,
      dscrParAnnee, dscrMin, dscrMoyen, llcr, detteSurEbitda,
      valeurTerminale, anneeBascule, multipleSortie,
    },
    alertes,
  };
}

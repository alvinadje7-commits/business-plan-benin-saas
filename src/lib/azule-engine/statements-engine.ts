import type { FiscalConfig } from "../../app/azule/types";
import type { BudgetResult } from "./budget-engine";
import type { FinancingResult } from "./financing-engine";
import type { OperationsResult } from "./operations-engine";

export interface StatementsResult {
  compteResultat: Array<{ annee: number; ca: number; cogs: number; gop: number; ebitda: number; amortissements: number; ebit: number; interets: number; rai: number; impot: number; resultatNet: number }>;
  tresorerie: Array<{ annee: number; cfExploitation: number; cfInvestissement: number; cfFinancement: number; variation: number; tresorerieFin: number }>;
  bilan: Array<{ annee: number; actifImmobilise: number; stocks: number; clients: number; tresorerie: number; totalActif: number; capital: number; reserves: number; resultat: number; capitauxPropres: number; dettesLT: number; fournisseurs: number; dettesCT: number; totalPassif: number }>;
  flux: Array<{ annee: number; caf: number; variationBfr: number; capex: number; fluxLibre: number }>;
}

const JOURS_STOCK = 30, JOURS_CLIENT = 45, JOURS_FOURNISSEUR = 60;

export function computeStatements(
  budget: BudgetResult, financing: FinancingResult, ops: OperationsResult,
  fiscal: FiscalConfig, nombreAnnees = 15,
): StatementsResult {
  const capexInitial = budget.totalGeneralTTC + budget.foncierTotalTTC + budget.aleasTTC;
  const amortissementAnnuel = capexInitial / 30;
  const tauxIS = fiscal.impotSocietesPct;

  const cr: StatementsResult["compteResultat"] = [];
  const treso: StatementsResult["tresorerie"] = [];
  const bilan: StatementsResult["bilan"] = [];
  const flux: StatementsResult["flux"] = [];

  let tresorerieCumulee = budget.bfrInitial;
  let deficitsReportes = 0;
  let amortCumules = 0;
  let dettesLT = financing.detteTotale;
  let reserves = 0;
  const capital = financing.fondsPropresTotal;
  const alertesBilan: Array<{ annee: number; ecart: number }> = [];

  for (let y = 0; y < nombreAnnees; y++) {
    const annee = y + 1;
    const ca = ops.caTotalParAnnee[y];
    const cogs = ops.cogsParAnnee[y];
    const gop = ops.gopParAnnee[y];
    const ebitda = ops.ebitdaParAnnee[y];
    const amort = amortissementAnnuel;
    const ebit = ebitda - amort;

    let interets = 0, principalAnnee = 0;
    const moisDebut = y * 12 + 1, moisFin = (y + 1) * 12;
    for (const t of financing.tranches) {
      for (const l of t.echeancier) {
        if (l.mois >= moisDebut && l.mois <= moisFin) {
          interets += l.interet;
          principalAnnee += l.principal;
        }
      }
    }

    const rai = ebit - interets;
    let impot = 0;
    if (rai > 0) {
      const base = rai - deficitsReportes;
      if (base > 0) { impot = base * tauxIS; deficitsReportes = 0; }
      else { deficitsReportes = -base; }
    } else {
      deficitsReportes += -rai;
    }
    const resultatNet = rai - impot;

    // BFR
    const bfr = cogs * (JOURS_STOCK / 365) + ca * (JOURS_CLIENT / 365) - cogs * (JOURS_FOURNISSEUR / 365);
    const bfrPrev = y === 0 ? 0 : (ops.cogsParAnnee[y - 1] * (JOURS_STOCK / 365) + ops.caTotalParAnnee[y - 1] * (JOURS_CLIENT / 365) - ops.cogsParAnnee[y - 1] * (JOURS_FOURNISSEUR / 365));
    const varBfr = bfr - bfrPrev;

    const cfExpl = resultatNet + amort - varBfr;
    const cfInv = y === 0 ? -capexInitial : 0;
    const cfFin = y === 0 ? (financing.detteTotale + financing.fondsPropresTotal) : -principalAnnee;
    const variation = cfExpl + cfInv + cfFin;
    tresorerieCumulee += variation;

    amortCumules += amort;
    const actifImmo = capexInitial - amortCumules;
    const stocks = cogs * (JOURS_STOCK / 365);
    const clients = ca * (JOURS_CLIENT / 365);

    reserves += resultatNet;
    dettesLT = Math.max(0, dettesLT - principalAnnee);
    const fournisseurs = cogs * (JOURS_FOURNISSEUR / 365);

    // ─── Plug trésorerie (équilibrage bilan SYSCOHADA) ───
    const totalPassif = capital + reserves + dettesLT + fournisseurs;
    const totalActifSansPlug = actifImmo + stocks + clients + tresorerieCumulee;
    const plugTresorerie = totalPassif - totalActifSansPlug;
    if (Math.abs(plugTresorerie) > 1000) {
      alertesBilan.push({ annee, ecart: plugTresorerie });
    }
    tresorerieCumulee += plugTresorerie;
    const totalActif = actifImmo + stocks + clients + tresorerieCumulee;

    cr.push({ annee, ca, cogs, gop, ebitda, amortissements: amort, ebit, interets, rai, impot, resultatNet });
    treso.push({ annee, cfExploitation: cfExpl, cfInvestissement: cfInv, cfFinancement: cfFin, variation: variation + plugTresorerie, tresorerieFin: tresorerieCumulee });
    bilan.push({ annee, actifImmobilise: actifImmo, stocks, clients, tresorerie: tresorerieCumulee, totalActif, capital, reserves, resultat: resultatNet, capitauxPropres: capital + reserves, dettesLT, fournisseurs, dettesCT: fournisseurs, totalPassif });
    flux.push({ annee, caf: resultatNet + amort, variationBfr: varBfr, capex: y === 0 ? capexInitial : 0, fluxLibre: resultatNet + amort - varBfr - (y === 0 ? capexInitial : 0) });
  }

  if (alertesBilan.length > 0 && typeof console !== "undefined") {
    console.warn("[AZULE] Plug tresorerie applique sur " + alertesBilan.length + " annee(s) pour equilibrer le bilan. Ecart max : " + Math.max(...alertesBilan.map(a => Math.abs(a.ecart))).toFixed(0) + " FCFA.");
  }
  return { compteResultat: cr, tresorerie: treso, bilan, flux };
}

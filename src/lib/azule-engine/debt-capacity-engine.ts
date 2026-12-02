import type { AzuleProject } from "../../app/azule/types";
import { computeFinancialResult } from "./financial-result-engine";

// ============================================================
// M9 - Capacité d'endettement sous DSCR min (défaut 1.30)
// Ne renvoie JAMAIS "non atteignable" : toujours un diagnostic
// chiffré, même quand detteMax = 0.
// Compatible avec l'ancienne signature (project, dscrCible: number).
// ============================================================

export type DebtCapacityStatut =
  | "capacite_positive"
  | "capacite_nulle_cfads_negatif"
  | "capacite_nulle_dscr_faible"
  | "plafond_atteint";

export interface DebtCapacityOptions {
  dscrMin?: number;
  dscrCible?: number;
  dettePlafond?: number;
  detteNecessaire?: number;
}

export interface DebtCapacityDiagnostic {
  annee: number;
  dscr: number | null;
  statut: "ok" | "contrainte" | "cfads_negatif" | "hors_remboursement";
}

export interface DebtCapacityResult {
  // Champs legacy (compat ScenariosView.tsx)
  partDetteMax: number;
  detteMax: number;
  dscrAtteint: number; // 0 si non applicable (au lieu de null pour compat)
  iterations: number;
  atteignable: boolean; // true ssi detteMax > 0

  // Nouveaux champs M9
  dscrMin: number;
  statut: DebtCapacityStatut;
  message: string;
  anneesLimitantes: number[];
  anneesCfadsNegatif: number[];
  detteNecessaire: number | null;
  gapFinancement: number | null;
  diagnostic: DebtCapacityDiagnostic[];
}

function resolveOptions(
  arg: number | DebtCapacityOptions | undefined,
): { dscrMin: number; dettePlafond: number; detteNecessaire: number | null } {
  if (typeof arg === "number") {
    return { dscrMin: arg, dettePlafond: Number.POSITIVE_INFINITY, detteNecessaire: null };
  }
  const opt = arg ?? {};
  return {
    dscrMin: opt.dscrMin ?? opt.dscrCible ?? 1.30,
    dettePlafond: opt.dettePlafond ?? Number.POSITIVE_INFINITY,
    detteNecessaire: opt.detteNecessaire ?? null,
  };
}

function buildDiagnostic(
  r: ReturnType<typeof computeFinancialResult>,
  dscrMin: number,
): DebtCapacityDiagnostic[] {
  const arr: unknown[] = (r.ratios as unknown as { dscrParAnnee?: unknown[] }).dscrParAnnee ?? [];
  return arr.map((raw, i) => {
    const annee = i + 1;
    const dscr = typeof raw === "number" ? raw : null;
    if (dscr === null || !Number.isFinite(dscr)) {
      return { annee, dscr: null, statut: "hors_remboursement" as const };
    }
    if (dscr < 0) return { annee, dscr, statut: "cfads_negatif" as const };
    if (dscr < dscrMin - 0.001) return { annee, dscr, statut: "contrainte" as const };
    return { annee, dscr, statut: "ok" as const };
  });
}

function fmtFCFA(n: number): string {
  return n.toLocaleString("fr-FR", { maximumFractionDigits: 0 });
}

function nullResult(
  dscrMin: number,
  detteNecessaire: number | null,
  statut: DebtCapacityStatut,
  message: string,
  anneesCfadsNegatif: number[],
  anneesLimitantes: number[],
  diagnostic: DebtCapacityDiagnostic[],
): DebtCapacityResult {
  return {
    partDetteMax: 0,
    detteMax: 0,
    dscrAtteint: 0,
    iterations: 0,
    atteignable: false,
    dscrMin,
    statut,
    message,
    anneesLimitantes,
    anneesCfadsNegatif,
    detteNecessaire,
    gapFinancement: detteNecessaire,
    diagnostic,
  };
}

export function computeDebtCapacity(
  project: AzuleProject,
  arg?: number | DebtCapacityOptions,
): DebtCapacityResult {
  const { dscrMin, dettePlafond, detteNecessaire } = resolveOptions(arg);

  // --- Sonde à dette minimale (1 %) pour détecter les cas impossibles
  const probe = structuredClone(project);
  probe.financing.partDette = 0.01;
  probe.financing.partFondsPropres = 0.99;

  let probeResult: ReturnType<typeof computeFinancialResult>;
  try {
    probeResult = computeFinancialResult(probe);
  } catch {
    return nullResult(dscrMin, detteNecessaire, "capacite_nulle_dscr_faible",
      "Impossible d'évaluer la capacité d'endettement (erreur de calcul). Vérifier les hypothèses du projet.",
      [], [], []);
  }

  const probeDscr = probeResult.ratios.dscrMin;
  const probeDiag = buildDiagnostic(probeResult, dscrMin);
  const anneesCfadsNegatif = probeDiag.filter(d => d.statut === "cfads_negatif").map(d => d.annee);

  if (anneesCfadsNegatif.length > 0) {
    return nullResult(dscrMin, detteNecessaire, "capacite_nulle_cfads_negatif",
      `Dette maximale = 0 FCFA. CFADS négatif en année(s) ${anneesCfadsNegatif.join(", ")} : aucune dette ne peut être servie sous DSCR >= ${dscrMin.toFixed(2)}. ` +
      `Pistes : différé plus long, apport en fonds propres, subvention d'exploitation, ou revoir le business plan.`,
      anneesCfadsNegatif, [], probeDiag);
  }

  if (!Number.isFinite(probeDscr) || probeDscr < dscrMin) {
    const anneesLimitantes = probeDiag.filter(d => d.statut === "contrainte").map(d => d.annee);
    return nullResult(dscrMin, detteNecessaire, "capacite_nulle_dscr_faible",
      `Dette maximale = 0 FCFA. Même à dette minimale (1 % du besoin), le DSCR min atteint est ` +
      `${Number.isFinite(probeDscr) ? probeDscr.toFixed(2) : "non calculable"}, inférieur à la cible ${dscrMin.toFixed(2)}` +
      (anneesLimitantes.length > 0 ? ` (année(s) limitante(s) : ${anneesLimitantes.join(", ")})` : "") +
      `. Pistes : allonger le différé, réduire la maturité, augmenter le CFADS (revenus), réduire le besoin de financement.`,
      [], anneesLimitantes, probeDiag);
  }

  // --- Bisection : recherche de partDette maximale qui respecte DSCR
  let lo = 0;
  let hi = 0.95;
  let bestDette = probeResult.financing.detteTotale;
  let bestDscr = probeDscr;
  let bestPartDette = 0.01;
  let bestDiag = probeDiag;
  let iterations = 0;

  for (let i = 0; i < 20; i++) {
    iterations = i + 1;
    const mid = (lo + hi) / 2;
    const test = structuredClone(project);
    test.financing.partDette = mid;
    test.financing.partFondsPropres = 1 - mid;
    try {
      const r = computeFinancialResult(test);
      if (Number.isFinite(r.ratios.dscrMin) && r.ratios.dscrMin >= dscrMin) {
        bestDette = r.financing.detteTotale;
        bestDscr = r.ratios.dscrMin;
        bestPartDette = mid;
        bestDiag = buildDiagnostic(r, dscrMin);
        lo = mid;
      } else {
        hi = mid;
      }
    } catch {
      hi = mid;
    }
  }

  const anneesLimitantes = bestDiag.filter(d => d.statut === "contrainte").map(d => d.annee);
  const gap = detteNecessaire !== null ? Math.max(0, detteNecessaire - bestDette) : null;

  if (bestDette > dettePlafond) {
    return {
      partDetteMax: bestPartDette,
      detteMax: dettePlafond,
      dscrAtteint: bestDscr,
      iterations,
      atteignable: true,
      dscrMin,
      statut: "plafond_atteint",
      message: `Dette maximale plafonnée à ${fmtFCFA(dettePlafond)} FCFA (plafond imposé). DSCR min au niveau dette = ${bestDscr.toFixed(2)}.`,
      anneesLimitantes,
      anneesCfadsNegatif: [],
      detteNecessaire,
      gapFinancement: detteNecessaire !== null ? Math.max(0, detteNecessaire - dettePlafond) : null,
      diagnostic: bestDiag,
    };
  }

  return {
    partDetteMax: bestPartDette,
    detteMax: bestDette,
    dscrAtteint: bestDscr,
    iterations,
    atteignable: true,
    dscrMin,
    statut: "capacite_positive",
    message:
      `Dette maximale sous DSCR >= ${dscrMin.toFixed(2)} : ${fmtFCFA(bestDette)} FCFA. ` +
      `DSCR min atteint = ${bestDscr.toFixed(2)}` +
      (anneesLimitantes.length > 0 ? ` (année(s) limitante(s) : ${anneesLimitantes.join(", ")})` : "") +
      `.`,
    anneesLimitantes,
    anneesCfadsNegatif: [],
    detteNecessaire,
    gapFinancement: gap,
    diagnostic: bestDiag,
  };
}

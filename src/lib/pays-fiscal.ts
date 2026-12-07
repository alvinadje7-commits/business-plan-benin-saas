// Référentiel Pays -> Fiscalité, charges sociales, sources benchmarks
// Toutes les valeurs hors Bénin / Côte d'Ivoire / Sénégal / Togo sont marquées HYPOTHÈSE À VALIDER
export interface PaysFiscal {
  isTaux: number;
  tvaTaux: number;
  chargesLabel: string; // ex : 【entity-CNSS¦canonical_name=CNSS】, CNPS, IPRES
  chargesTaux: number; // % masse salariale - part employeur
  devise: string;
  droit: string;
  sourceBenchmark: string;
}
export const PAYS_FISCAL: Record<string, PaysFiscal> = {
  'Bénin': { isTaux: 30, tvaTaux: 18, chargesLabel: '【entity-CNSS¦canonical_name=CNSS】', chargesTaux: 20, devise: 'XOF', droit: 'Droit OHADA', sourceBenchmark: 'BAfD, BCEAO, Observatoire PME Bénin (2024-2025)' },
  "Côte d'Ivoire": { isTaux: 25, tvaTaux: 18, chargesLabel: 'CNPS', chargesTaux: 18, devise: 'XOF', droit: 'Droit OHADA', sourceBenchmark: 'BAfD, BCEAO, Observatoire PME Côte d\'Ivoire (2024-2025) - HYPOTHÈSE À VALIDER' },
  'Sénégal': { isTaux: 30, tvaTaux: 18, chargesLabel: 'IPRES + CSS', chargesTaux: 20, devise: 'XOF', droit: 'Droit OHADA', sourceBenchmark: 'BAfD, BCEAO, ANSD Sénégal (2024-2025) - HYPOTHÈSE À VALIDER' },
  'Togo': { isTaux: 27, tvaTaux: 18, chargesLabel: '【entity-CNSS¦canonical_name=CNSS】', chargesTaux: 20, devise: 'XOF', droit: 'Droit OHADA', sourceBenchmark: 'BAfD, BCEAO, INSEED Togo (2024-2025) - HYPOTHÈSE À VALIDER' },
  'Mali': { isTaux: 30, tvaTaux: 18, chargesLabel: 'INPS', chargesTaux: 20, devise: 'XOF', droit: 'Droit OHADA', sourceBenchmark: 'BAfD, BCEAO - HYPOTHÈSE À VALIDER' },
  'Burkina Faso': { isTaux: 27.5, tvaTaux: 18, chargesLabel: 'CNSS', chargesTaux: 20, devise: 'XOF', droit: 'Droit OHADA', sourceBenchmark: 'BAfD, BCEAO - HYPOTHÈSE À VALIDER' },
  'Niger': { isTaux: 30, tvaTaux: 19, chargesLabel: 'CNSS', chargesTaux: 20, devise: 'XOF', droit: 'Droit OHADA', sourceBenchmark: 'BAfD, BCEAO - HYPOTHÈSE À VALIDER' },
  'Guinée': { isTaux: 25, tvaTaux: 18, chargesLabel: 'CNSS', chargesTaux: 18, devise: 'GNF', droit: 'Droit OHADA', sourceBenchmark: 'BAfD - HYPOTHÈSE À VALIDER' },
  'Cameroun': { isTaux: 33, tvaTaux: 19.25, chargesLabel: 'CNPS', chargesTaux: 18, devise: 'XAF', droit: 'Droit OHADA', sourceBenchmark: 'BAfD, BEAC - HYPOTHÈSE À VALIDER' },
  'France': { isTaux: 25, tvaTaux: 20, chargesLabel: 'URSSAF', chargesTaux: 42, devise: 'EUR', droit: 'Droit français', sourceBenchmark: 'INSEE, Banque de France - HYPOTHÈSE À VALIDER' },
};
export function getPaysFiscal(pays: string): PaysFiscal {
  return PAYS_FISCAL[pays] ?? { isTaux: 30, tvaTaux: 18, chargesLabel: 'Charges sociales', chargesTaux: 20, devise: 'XOF', droit: 'Droit OHADA', sourceBenchmark: `BAfD, BCEAO - ${pays} - HYPOTHÈSE À VALIDER` };
}
export function getFiscaliteTexte(pays: string): string {
  const f = getPaysFiscal(pays);
  return `IS ${f.isTaux}%, TVA ${f.tvaTaux}%, ${f.chargesLabel} ${f.chargesTaux}%, ${f.droit}, ${f.devise}`;
}

// src/types/project.ts
// Types et constantes pour la Carte 1 - Infos générales

export type LegalForm = 'SARL' | 'SA' | 'SAS' | 'SNC' | 'Entreprise individuelle';

export interface Shareholder {
  id: string;
  name: string;
  parts: number;      // nombre de parts
  percent: number;    // % du capital
  amount: number;     // montant en FCFA
}

export interface GeneralInfo {
  // 1. Identité du projet
  projectName: string;
  sectorCode: string;
  startDate: string;       // ISO yyyy-mm-dd
  location: string;
  pays: string;
  summary: string;

  // 2. Porteur / Promoteur
  promoterName: string;
  birthDate: string;
  email: string;
  phone: string;
  currentRole: string;
  experience: string;

  // 3. Forme juridique (OHADA)
  legalForm: LegalForm;
  capital: number;
  shareholders: Shareholder[];

  // 4. Identifiants officiels (Bénin)
  rccm: string;
  ifu: string;
  address: string;

  // 5. Fiche societe pour Note - Terrain
  terrainAdresse: string;
  terrainSurface: string;
  terrainStatut: string;
  terrainPrix: string;
  terrainPaye: string;
  terrainViabilisation: string;

  // 6. Programme
  programmeType: string;
  programmeLogements: string;
  programmeCommerces: string;
  programmeBureaux: string;
  programmeParking: string;
  programmeSurfaceBatie: string;
  programmeStanding: string;

  // 7. Avancement
  permisStatut: string;
  permisDate: string;
  etudesStatut: string;
  travauxDebut: string;
  travauxDuree: string;
  livraisonPrevue: string;
  avancementPct: string;

  // 8. Marche
  clientsCibles: string;
  prixVenteLocation: string;
  preCommercialisation: string;
  concurrents: string;
  avantageDistinctif: string;

  // 9. Partenaires
  architecteBet: string;
  entrepriseConstruction: string;
  commercialisateur: string;
  banquePartenaire: string;

  // 10. Exploitation
  revenusParPole: string;
  tauxOccupation: string;
  chargesPrincipales: string;

  // 11. Financement et garanties
  apportDetail: string;
  autresFinancements: string;
  garantiesProposees: string;
  suretesEnPlace: string;

  // 12. Documents et societe
  documentsDisponibles: string;
  companyCreationDate: string;
  companyActivity: string;
}

export const LEGAL_FORMS: { value: LegalForm; label: string; minCapital: number; note: string }[] = [
  { value: 'SARL', label: 'SARL', minCapital: 100_000, note: 'Capital min. 100 000 FCFA' },
  { value: 'SA', label: 'SA', minCapital: 10_000_000, note: 'Capital min. 10 000 000 FCFA' },
  { value: 'SAS', label: 'SAS', minCapital: 100_000, note: 'Capital libre' },
  { value: 'SNC', label: 'SNC', minCapital: 0, note: 'Responsabilité illimitée' },
  { value: 'Entreprise individuelle', label: 'Entreprise individuelle', minCapital: 0, note: 'Pas de capital social' },
];

export const BENIN_CITIES = [
  'Cotonou, Littoral',
  'Porto-Novo, Ouémé',
  'Parakou, Borgou',
  'Abomey-Calavi, Atlantique',
  'Natitingou, Atacora',
  'Djougou, Donga',
  'Bohicon, Zou',
  'Lokossa, Mono',
  'Kandi, Alibori',
  'Ouidah, Atlantique',
];

export const CONTEXT_FISCAL = {
  currency: 'XOF (FCFA)',
  taxRate: 30,
  vatRate: 18,
  socialRate: 20,
} as const;

// Valeurs par défaut (alignées sur l'app actuelle)
export const DEFAULT_GENERAL_INFO: GeneralInfo = {
  projectName: '',
  sectorCode: 'aviculture',
  startDate: new Date().toISOString().slice(0, 10),
  location: 'Cotonou',
  pays: 'Bénin',
  summary: '',
  promoterName: '',
  birthDate: '',
  email: '',
  phone: '',
  currentRole: 'Gérant',
  experience: '',
  legalForm: 'SARL',
  capital: 100_000,
  shareholders: [],
  rccm: '',
  ifu: '',
  address: 'Quartier Zongo, Parakou, Borgou',
  terrainAdresse: '',
  terrainSurface: '',
  terrainStatut: '',
  terrainPrix: '',
  terrainPaye: '',
  terrainViabilisation: '',
  programmeType: '',
  programmeLogements: '',
  programmeCommerces: '',
  programmeBureaux: '',
  programmeParking: '',
  programmeSurfaceBatie: '',
  programmeStanding: '',
  permisStatut: '',
  permisDate: '',
  etudesStatut: '',
  travauxDebut: '',
  travauxDuree: '',
  livraisonPrevue: '',
  avancementPct: '',
  clientsCibles: '',
  prixVenteLocation: '',
  preCommercialisation: '',
  concurrents: '',
  avantageDistinctif: '',
  architecteBet: '',
  entrepriseConstruction: '',
  commercialisateur: '',
  banquePartenaire: '',
  revenusParPole: '',
  tauxOccupation: '',
  chargesPrincipales: '',
  apportDetail: '',
  autresFinancements: '',
  garantiesProposees: '',
  suretesEnPlace: '',
  documentsDisponibles: '',
  companyCreationDate: '',
  companyActivity: '',
};

// ========== CARTE 2 - SECTEUR ==========
export interface SectorSynthesis {
  ca: number;      // CA annuel prévisionnel
  marge: number;   // marge brute %
  bfr: number;     // BFR initial (FCFA)
  jobs: number;    // emplois directs
}

// ========== CARTE 3 - HYPOTHÈSES ==========
export interface Hypotheses {
  // 1. CA
  caMensuel: number;
  croissanceA2: number;  // %
  croissanceA3: number;  // %
  saisonnalite: number[]; // 12 coefficients (moy = 1.0)

  // 2. Charges
  pctAchats: number;      // % du CA
  pctChargesExt: number;  // % du CA
  masseSalariale: number; // FCFA/an
  chargesFinancieres: number; // FCFA/an (calculé depuis Carte 5, valeur par défaut ici)

  // 3. BFR
  joursStockage: number;
  joursClients: number;
  joursFournisseurs: number;
}

export interface SIG {
  ca: number;
  achats: number;
  marge: number;
  chargesExt: number;
  valeurAjoutee: number;
  personnel: number;
  ebe: number;
  amortissements: number;
  resultatExpl: number;
  resultatFin: number;
  resultatAvantImpot: number;
  impot: number;
  resultatNet: number;
}

export interface BFRDetail {
  stocks: number;
  clients: number;
  fournisseurs: number;
  bfr: number;
}

export const DEFAULT_HYPOTHESES: Hypotheses = {
  caMensuel: 13_750_000,
  croissanceA2: 20,
  croissanceA3: 20,
  saisonnalite: [0.7, 0.8, 0.9, 1.0, 1.0, 1.0, 1.1, 1.1, 1.2, 1.1, 1.1, 1.2],
  pctAchats: 40,
  pctChargesExt: 12,
  masseSalariale: 24_000_000,
  chargesFinancieres: 2_400_000,
  joursStockage: 30,
  joursClients: 45,
  joursFournisseurs: 30,
};

export const DEFAULT_DOTATIONS_AMORT = 7_500_000; // récupéré depuis Carte 4

// ========== CARTE 4 - INVESTISSEMENTS ==========
export type InvestmentCategory = 'Incorporel' | 'Corporel' | 'Financier';
export type AmortizationMode = 'Linéaire' | 'Dégressif';

export interface Investment {
  id: string;
  label: string;
  category: InvestmentCategory;
  cost: number;
  startDate: string;
  duration: number;
  mode: AmortizationMode;
}

export interface AmortizationLine {
  inv: Investment;
  dotations: number[];
  totalDotations: number;
  vnc: number;
}

export const DEFAULT_INVESTMENTS: Investment[] = [
  { id: 'inv1', label: 'Poulailler 5000 sujets (bâtiment)', category: 'Corporel', cost: 15_000_000, startDate: '2026-01-01', duration: 15, mode: 'Linéaire' },
  { id: 'inv2', label: 'Équipements élevage', category: 'Corporel', cost: 5_000_000, startDate: '2026-01-01', duration: 5, mode: 'Linéaire' },
  { id: 'inv3', label: 'Véhicule utilitaire', category: 'Corporel', cost: 8_000_000, startDate: '2026-01-01', duration: 5, mode: 'Linéaire' },
  { id: 'inv4', label: 'Matériel d\'élevage', category: 'Corporel', cost: 2_500_000, startDate: '2026-01-01', duration: 3, mode: 'Linéaire' },
  { id: 'inv5', label: 'Logiciel de gestion', category: 'Incorporel', cost: 1_500_000, startDate: '2026-01-01', duration: 3, mode: 'Linéaire' },
];

// ========== CARTE 5 - FINANCEMENT ==========
export interface Financement {
  capitalSocial: number;
  apportCompteCourant: number;
  subventions: number;

  empruntMontant: number;
  empruntBanque: string;
  empruntTaux: number;     // % annuel
  empruntDuree: number;    // années
  empruntDiffere: number;  // mois
}


export interface MontageFinancement {
  id: string;
  label: string;
  description: string;
  apportCompteCourant: number;
  subventions: number;
  empruntMontant: number;
  empruntTaux: number;
  empruntDuree: number;
  empruntDiffere: number;
  triCible?: number;
}

export const DEFAULT_MONTAGES_GBOGUHE: MontageFinancement[] = [
  { id: 'm1', label: 'Montage 1 - Fonds propres phasage', description: '100% fonds propres, tranche par tranche, levee initiale 200 M', apportCompteCourant: 800000000, subventions: 0, empruntMontant: 0, empruntTaux: 0, empruntDuree: 0, empruntDiffere: 0, triCible: 15 },
  { id: 'm2', label: 'Montage 2 - Fonds propres + Dette + Subvention', description: '50% fonds propres, 40% dette, 10% subvention climat', apportCompteCourant: 400000000, subventions: 80000000, empruntMontant: 320000000, empruntTaux: 9, empruntDuree: 14, empruntDiffere: 12, triCible: 15 },
  { id: 'm3', label: 'Montage 3 - Institutionnels long terme', description: 'Sponsor 20% minimum + institutionnels, quasi-fonds propres', apportCompteCourant: 800000000, subventions: 0, empruntMontant: 0, empruntTaux: 6, empruntDuree: 20, empruntDiffere: 12 },
];


// Montages standard par projet - pas uniquement Gboguhé
// Si investissementTotal <= 0, on utilise 800 M comme fallback Gboguhé
export function buildDefaultMontages(investissementTotal: number, sectorCode?: string, sectorVariant?: string): MontageFinancement[] {
  const total = investissementTotal > 0 ? investissementTotal : 800000000;
  const isGboguhé = sectorCode === 'immobilier' && (sectorVariant === 'logement-social-bot' || sectorVariant === 'logement-social');
  if (isGboguhé) return DEFAULT_MONTAGES_GBOGUHE.map((m) => ({ ...m }));
  const isDistribution = sectorCode === 'distribution-supermarche';
  if (isDistribution) {
    return [
      { id: 'm1', label: 'Montage 1 - Fonds propres', description: '100% fonds propres, ouverture progressive magasin par magasin', apportCompteCourant: total, subventions: 0, empruntMontant: 0, empruntTaux: 0, empruntDuree: 0, empruntDiffere: 0, triCible: 15 },
      { id: 'm2', label: 'Montage 2 - Mixte Dette + Subvention', description: '50% fonds propres, 40% dette, 10% subvention', apportCompteCourant: Math.round(total * 0.5), subventions: Math.round(total * 0.1), empruntMontant: Math.round(total * 0.4), empruntTaux: 9, empruntDuree: 7, empruntDiffere: 6, triCible: 15 },
      { id: 'm3', label: 'Montage 3 - Dette long terme', description: '20% fonds propres + 80% dette long terme', apportCompteCourant: Math.round(total * 0.2), subventions: 0, empruntMontant: Math.round(total * 0.8), empruntTaux: 7.5, empruntDuree: 10, empruntDiffere: 12, triCible: 15 },
    ];
  }
  return [
    { id: 'm1', label: 'Montage 1 - Fonds propres', description: '100% fonds propres, sans dette', apportCompteCourant: total, subventions: 0, empruntMontant: 0, empruntTaux: 0, empruntDuree: 0, empruntDiffere: 0, triCible: 15 },
    { id: 'm2', label: 'Montage 2 - Mixte', description: '50% fonds propres, 40% dette, 10% subvention', apportCompteCourant: Math.round(total * 0.5), subventions: Math.round(total * 0.1), empruntMontant: Math.round(total * 0.4), empruntTaux: 9, empruntDuree: 10, empruntDiffere: 12, triCible: 15 },
    { id: 'm3', label: 'Montage 3 - Institutionnels long terme', description: '20% fonds propres + 80% dette / institutionnels', apportCompteCourant: Math.round(total * 0.2), subventions: 0, empruntMontant: Math.round(total * 0.8), empruntTaux: 6, empruntDuree: 15, empruntDiffere: 12, triCible: 15 },
  ];
}

export interface LoanYear {
  annee: number;
  capitalDebut: number;
  interets: number;
  amortissement: number;
  annuite: number;
  capitalFin: number;
}

export const BANQUES_BENIN = [
  'BOA Bénin',
  'SGB Bénin',
  'PADME',
  'Ecobank Bénin',
  'BSIC Bénin',
  'UBA Bénin',
  'Orabank',
  'Autre',
];

export const DEFAULT_FINANCEMENT: Financement = {
  capitalSocial: 5_000_000,
  apportCompteCourant: 2_000_000,
  subventions: 1_000_000,
  empruntMontant: 30_000_000,
  empruntBanque: 'BOA Bénin',
  empruntTaux: 9,
  empruntDuree: 5,
  empruntDiffere: 12,
};

// ========== CARTE 6 - RÉSULTATS ==========
export interface YearFinancials {
  annee: number;
  ca: number;
  achats: number;
  marge: number;
  chargesExt: number;
  va: number;
  personnel: number;
  ebe: number;
  dotations: number;
  re: number;
  chargesFin: number;
  rai: number;
  is: number;
  rn: number;
  caf: number;
  // Flux mensuels saisonnalisés (12 valeurs / année) - utilisés par la trésorerie
  monthlyRevenue?: number[];
  monthlyCV?: number[];
}

export interface BilanYear {
  annee: number;
  immobBrut: number;
  amortCumules: number;
  immobNettes: number;
  stocks: number;
  clients: number;
  tresorerie: number;
  totalActif: number;
  capital: number;
  apportCC: number;
  subventions: number;
  reserves: number;
  rn: number;
  emprunt: number;
  fournisseurs: number;
  dettesFiscales: number;
  totalPassif: number;
  equilibre: boolean;
}

export interface TafireYear {
  annee: number;
  investissements: number;
  variationBFR: number;
  remboursement: number;
  totalEmplois: number;
  caf: number;
  apports: number;
  subventions: number;
  nouveauxEmprunts: number;
  totalRessources: number;
  variationTresorerie: number;
}

export interface TresorerieMois {
  mois: string;
  encaissements: number;
  decaissements: number;
  soldeMensuel: number;
  soldeCumule: number;
}

export interface KPIs {
  van: number;
  tri: number;
  delaiRecupMois: number;
  dscr: number;
  margeNette: number;
  seuilRentabilite: number;

  // --- Détails de calcul (transparence) ---
  tauxActualisation: number;
  horizonAnnees: number;
  investInit: number;
  vnci: number;
  cfadsA1: number;
  annuiteA1: number;
  tauxISApplique: number;

  // --- Séries annuelles (index 0 = année 1) ---
  ebe: number[];
  is: number[];
  deltaBfr: number[];
  vnciYear: number[];
  fcf: number[];
  fcfActualises: number[];
  fcfCumules: number[];
  fcfActCumules: number[];
}

export interface FinancialResult {
  cr: YearFinancials[];
  bilan: BilanYear[];
  tafire: TafireYear[];
  tresorerie: TresorerieMois[];
  kpis: KPIs;
}

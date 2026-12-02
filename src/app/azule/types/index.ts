// ════════════════════════════════════════════════════════════════════
// TYPES AZULÉ - 100 % isolés du SaaS Bénin
// ════════════════════════════════════════════════════════════════════

// ─── Enums ──────────────────────────────────────────────────────────
export type Pole =
  | 'hebergement' | 'accueil' | 'parc_aquatique' | 'evenementiel'
  | 'restauration' | 'maintenance' | 'paysage_site'
  | 'stationnement_acces' | 'loisirs' | 'complexe_sportif'
  | 'acces_paysage_ba1';

export type Phase = 1 | 2;
export type AssumptionStatus = 'confirme' | 'estime' | 'a_valider';
export type DebtType = 'dfi_boad' | 'banque_locale' | 'relais_tva' | 'credit_bail';
export type AmortizationProfile = 'constant' | 'degressif' | 'in_fine';
export type KioskMode = 'location' | 'exploitation';
export type ScenarioLabel = 'prudent' | 'base' | 'optimiste';
export type NoteRecipient = 'comite_credit' | 'investisseur' | 'promoteur';
export type NoteLength = 'courte' | 'complete';
export type NoteVerdict = 'bancable' | 'sous_conditions' | 'non_bancable';
export type TrafficLight = 'vert' | 'orange' | 'rouge';

// ─── Surfaces ───────────────────────────────────────────────────────
export interface SurfaceScenarioConfig {
  mode: 'reference' | 'prudent' | 'custom';
  customTotalM2?: number;
  coefficientPrudent: number;
}

export interface SurfaceLine {
  id: string;
  pole: Pole;
  designation: string;
  surfaceM2: number;
  surfaceUnit: 'm2' | 'ml' | 'ens' | 'u';
  lot: 'BA1' | 'BA2' | 'EXT' | 'CLOTURE';
  phase: Phase;
  dependsOnSurfaceScenario: boolean;
  status: AssumptionStatus;
  source: string;
}

export interface SurfaceConfig {
  scenario: SurfaceScenarioConfig;
  batiments: SurfaceLine[];
  exterieurs: SurfaceLine[];
  clotures: SurfaceLine[];
  parcelleTotale: number;
  parcelleModifiable: boolean;
}

// ─── Budget ─────────────────────────────────────────────────────────
export interface BudgetLine {
  id: string;
  numero: number;
  designation: string;
  consistance?: string;
  quantite: number;
  unite: string;
  puHT: number | null;
  montantHT: number;
  phase: Phase;
  included: boolean;
  dependsOnSurfaceScenario: boolean;
  status: AssumptionStatus;
  source: string;
  category: 'travaux' | 'equipement' | 'sport';
}

export interface HonorairesLine {
  id: string;
  designation: string;
  base: 'travaux' | 'honoraires_archi' | 'total_ht' | 'forfait';
  taux: number | null;
  montantForfait?: number;
  montantHT: number;
  phase: Phase;
  included: boolean;
  status: AssumptionStatus;
}

export interface AdditionalCostLine {
  id: string;
  designation: string;
  type: 'percent_travaux' | 'percent_foncier' | 'percent_dette' | 'forfait' | 'ventile_bfr_preouverture';
  valeur: number;
  subLines?: { label: string; montantHT: number; tvaApplicable: boolean }[];
  tvaApplicable: boolean;
  calculéPar: 'budget_engine' | 'financing_engine' | 'user_input';
  status: AssumptionStatus;
}

export interface FoncierConfig {
  surfaceParcelleM2: number;
  prixAuM2: number;
  fraisAcquisitionPct: number;
  fraisAcquisitionTvaApplicable: boolean;
  status: AssumptionStatus;
}

export interface BudgetConfig {
  lignes: BudgetLine[];
  honoraires: HonorairesLine[];
  additions: AdditionalCostLine[];
  foncier: FoncierConfig;
  tvaRate: number;
  provisionFinancementTTC: number;
}

// ─── Financement ────────────────────────────────────────────────────
export interface DebtTranche {
  id: string;
  type: DebtType;
  label: string;
  montant: number;
  taux: number;
  dureeAnnees: number;
  differeAnnees: number;
  profil: AmortizationProfile;
  commissionEngagementPct: number;
  fraisDossierPct: number;
  included: boolean;
  status: AssumptionStatus;
}

export interface CreditBailLine {
  id: string;
  label: string;
  montant: number;
  taux: number;
  dureeAnnees: number;
  valeurResiduelle: number;
  included: boolean;
  status: AssumptionStatus;
}

export interface EquityLine {
  id: string;
  label: string;
  type: 'cash' | 'nature_terrain' | 'compte_courant';
  montant: number;
  decote?: number;
  status: AssumptionStatus;
}

export interface FinancingConfig {
  partDette: number;
  partFondsPropres: number;
  tranches: DebtTranche[];
  creditBails: CreditBailLine[];
  relaisTVA?: DebtTranche;
  fondsPropres: EquityLine[];
  investisseurs: EquityLine[];
  regleFinancement: 'fonds_propres_d_abord' | 'pro_rata';
  convergence: {
    seuilEcartPct: number;
    maxIterations: number;
    comportementNonConvergence: 'warning' | 'erreur';
  };
  interetsIntercalairesCapitalises: boolean;
  structurationSuccessFeePct?: number;
  status: AssumptionStatus;
}

// ─── Financement - 3 hypotheses (H1 / H2 / H3) ────────────────────────
export type HypotheseFinancementId = 'H1' | 'H2' | 'H3';
export interface HypotheseFinancement {
  id: HypotheseFinancementId;
  label: string;
  description: string;
  config: FinancingConfig;
  investisseurTriCible?: number;
  investisseurPctCapital?: number;
  investisseurHorizonAnnees?: number;
  investisseurMode?: 'dividendes' | 'sortie' | 'mixte';
}
export interface FinancementHypotheses {
  active: HypotheseFinancementId;
  hypotheses: Record<HypotheseFinancementId, HypotheseFinancement>;
}

// ─── Exploitation ───────────────────────────────────────────────────
export interface HotelRoomType {
  id: string;
  label: string;
  nombre: number;
  surfaceM2: number;
  prixMoyenNuit: number;
  status: AssumptionStatus;
}

export interface HotelAssumptions {
  roomTypes: HotelRoomType[];
  occupationParAnnee: number[];
  saisonnaliteMensuelle: number[];
  petitDejeunerPct: number;
  petitDejeunerPrix: number;
  extrasPct: number;
  extrasPrix: number;
  commissionsIntermediairesPct: number;
  inflationPrixPct: number;
  cogsPct: number;
  status: AssumptionStatus;
}

export interface ParcAquatiqueAssumptions {
  joursOuvertureAn: number;
  frequentationParAnnee: number[];
  saisonnaliteMensuelle: number[];
  tarifAdulte: number;
  tarifEnfant: number;
  tarifGroupe: number;
  mixAdultesPct: number;
  mixGroupesPct: number;
  depenseAnnexeParVisiteur: number;
  cogsPct: number;
  formulesHotelParcPct: number;
  status: AssumptionStatus;
}

export interface EvenementielAssumptions {
  nbEvenementsAn: number;
  tarifNef: number;
  tauxRemplissageNef: number;
  tarifSalleReunion: number;
  tarifSalleFormation: number;
  tauxRemplissageSalles: number;
  couvertsTraiteurPct: number;
  ticketMoyenTraiteur: number;
  nbCouvertsMoyenParEvenement: number;
  cogsPct: number;
  status: AssumptionStatus;
}

export interface KiosqueConfig {
  id: string;
  label: string;
  mode: KioskMode;
  loyerMensuel?: number;
  caMensuelEstime?: number;
  margeExploitationPct?: number;
}

export interface RestaurantAssumptions {
  couvertsJourRestaurant: number;
  couvertsJourDeck: number;
  couvertsJourFoodCourt: number;
  ticketMoyenRestaurant: number;
  ticketMoyenDeck: number;
  ticketMoyenFoodCourt: number;
  joursOuvertureAn: number;
  cogsPct: number;
  kiosques: KiosqueConfig[];
  status: AssumptionStatus;
}

export interface ChargesAssumptions {
  masseSalariale: Array<{ poste: string; effectif: number; salaireAnnuelBrut: number; chargesPct: number }>;
  energieAnnuelle: number;
  eauAnnuelle: number;
  produitsTraitementParcAnnee: number;
  maintenancePctValeur: number;
  assurancesPctCA: number;
  taxesPctCA: number;
  marketingPctCA: number;
  redevanceGestionPctCA: number;
  ffeReservePctCA: number;
  inflationChargesPct: number;
  status: AssumptionStatus;
}

export interface ExploitationConfig {
  hotel: HotelAssumptions;
  parc: ParcAquatiqueAssumptions;
  evenementiel: EvenementielAssumptions;
  restauration: RestaurantAssumptions;
  charges: ChargesAssumptions;
}

// ─── Fiscal ─────────────────────────────────────────────────────────
export interface FiscalConfig {
  impotSocietesPct: number;
  tvaPct: number;
  deficitsReportables: boolean;
  reportDeficitaireMaxAnnees: number;
  amortissements: Array<{
    categorie: string;
    dureeAnnees: number;
    methode: 'lineaire' | 'degressif';
    baseAmortissable: string;
  }>;
  status: AssumptionStatus;
}

// ─── Ratios ─────────────────────────────────────────────────────────
export interface RatiosThresholds {
  dscrCible: number;
  dscrAlerte: number;
  detteSurEbitdaCible: number;
  vanTauxActualisation: number;
  valeurTerminaleMethode: 'multiple_ebitda' | 'taux_capitalisation';
  valeurTerminaleMultiple: number;
  valeurTerminaleTauxCap: number;
  status: AssumptionStatus;
}

// ─── Scénarios ──────────────────────────────────────────────────────
export interface ScenarioSnapshot {
  id: string;
  label: ScenarioLabel;
  savedAt: string;
  assumptionsOverrides: Record<string, unknown>;
}

// ─── Projet ─────────────────────────────────────────────────────────
export interface AzuleProjectMeta {
  name: string;
  location: string;
  currency: 'XOF';
  deviseLabel: 'FCFA';
  horizonConstructionMois: number;
  horizonExploitationAnnees: number;
  dateCreation: string;
  dateDerniereModification: string;
  version: number;
}

export interface AzuleAssumptionMeta {
  fieldPath: string;
  status: AssumptionStatus;
  source: string;
  lastModifiedAt?: string;
}

export interface AzuleProject {
  meta: AzuleProjectMeta;
  surfaces: SurfaceConfig;
  budget: BudgetConfig;
  financing: FinancingConfig;
  financementHypotheses?: FinancementHypotheses;
  exploitation: ExploitationConfig;
  fiscal: FiscalConfig;
  ratios: RatiosThresholds;
  assumptionMetas: Record<string, AzuleAssumptionMeta>;
  ficheCollecte?: Record<string, string>;
}

// ─── Résultat financier (sortie du moteur) ──────────────────────────
export interface AzuleFinancialResult {
  budget: {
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
    coutParCle: number;
    coutParM2: number;
    coutParM2Travaux: number;
    detailsHonoraires: Array<{ id: string; montant: number }>;
  };
  financing: {
    besoinTotal: number;
    interetsIntercalaires: number;
    detteTotale: number;
    fondsPropresTotal: number;
    fpPromoteurEngage: number;
    fpPromoteurUsed: number;
    fpInvestisseursEngage: number;
    fpInvestisseursUsed: number;
    fpExcess: number;
    tranches: Array<{
      id: string;
      montant: number;
      echeancier: Array<{ mois: number; trancheId: string; tirage: number; interet: number; principal: number; solde: number }>;
      totalInterets: number;
      totalPrincipal: number;
    }>;
    sourcesEmplois: { sources: number; emplois: number; ecart: number; ecartRelatif: number };
    iterations: number;
    converged: boolean;
    alertes: Array<{ code: string; severite: 'info' | 'warning' | 'bloquant'; message: string }>;
  };
  exploitation: {
    caParPoleParAnnee: Record<'hotel' | 'parc' | 'evenementiel' | 'restauration', number[]>;
    caTotalParAnnee: number[];
    cogsParAnnee: number[];
    chargesNonRepartiesParAnnee: number[];
    gopParAnnee: number[];
    ebitdaParAnnee: number[];
    ffeReserveParAnnee: number[];
    margeGopParAnnee: number[];
    margeEbitdaParAnnee: number[];
  };
  statements: {
    compteResultat: Array<{ annee: number; ca: number; cogs: number; gop: number; ebitda: number; amortissements: number; ebit: number; interets: number; rai: number; impot: number; resultatNet: number }>;
    tresorerie: Array<{ annee: number; cfExploitation: number; cfInvestissement: number; cfFinancement: number; variation: number; tresorerieFin: number }>;
    bilan: Array<{ annee: number; actifImmobilise: number; stocks: number; clients: number; tresorerie: number; totalActif: number; capital: number; reserves: number; resultat: number; capitauxPropres: number; dettesLT: number; fournisseurs: number; dettesCT: number; totalPassif: number }>;
    flux: Array<{ annee: number; caf: number; variationBfr: number; capex: number; fluxLibre: number }>;
  };
  ratios: {
    vanProjet: number;
    vanFondsPropres: number;
    triProjet: number | null;
    triFondsPropres: number | null;
    paybackSimple: number;
    paybackActualise: number;
    dscrParAnnee: number[];
    dscrMin: number;
    dscrMoyen: number;
    llcr: number;
    detteSurEbitda: number[];
    valeurTerminale: number;
    anneeBascule: number;
    multipleSortie: number;
  };
  alertes: Array<{ code: string; severite: 'info' | 'warning' | 'bloquant'; message: string; annee?: number }>;
}

// ─── Note de bancabilité ────────────────────────────────────────────
export interface NoteConfig {
  scenario: ScenarioLabel;
  destinataire: NoteRecipient;
  longueur: NoteLength;
  regenerateOnChange: boolean;
}

export interface NoteSection {
  numero: number;
  titre: string;
  contenu: string;
  pageNumber: number;
  messageCle?: string;
}

export interface NoteDraft {
  id: string;
  projectId: string;
  scenario: ScenarioLabel;
  destinataire: NoteRecipient;
  longueur: NoteLength;
  verdict: NoteVerdict;
  verdictRaisons: string[];
  sections: NoteSection[];
  agregats: Record<string, number>;
  generatedAt: string;
  model: string;
  tokensIn: number;
  tokensOut: number;
  consistencyCheck: {
    passed: boolean;
    ecarts: Array<{ aggregate: string; modele: number; texte: number | null; ligne: number }>;
  };
}

export interface NoteLogEntry {
  id: string;
  projectId: string;
  scenarioId?: string;
  generatedAt: string;
  model: string;
  verdict: NoteVerdict;
  contentHash: string;
  tokensIn: number;
  tokensOut: number;
}

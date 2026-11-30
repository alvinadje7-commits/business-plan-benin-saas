const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
function write(rel, content) {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log('  ✓ ' + rel + ' (' + content.split('\n').length + ' lignes)');
}

console.log('=== Création M1 (types) + M2 (hypothèses) ===\n');

// ────────────────────────────────────────────────────────────────────
// 1. vitest.config.ts
// ────────────────────────────────────────────────────────────────────
write('vitest.config.ts', `import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/lib/azule-engine/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/lib/azule-engine/**/*.ts'],
      exclude: ['**/*.spec.ts', '**/__tests__/**'],
    },
  },
});
`);

// ────────────────────────────────────────────────────────────────────
// 2. src/shared/format.ts (helper générique FCFA)
// ────────────────────────────────────────────────────────────────────
write('src/shared/format.ts', `/**
 * Formatage FCFA — partagé entre SaaS Bénin et AZULÉ.
 * 1 234 567 FCFA → "1 234 567 FCFA"
 * 1 234 567 890 FCFA → "1,23 Md FCFA"
 */
export function formatFCFA(n: number, opts: { compact?: boolean; signed?: boolean } = {}): string {
  if (!Number.isFinite(n)) return '—';
  const sign = n < 0 ? '-' : opts.signed ? '+' : '';
  const abs = Math.abs(n);
  if (opts.compact) {
    if (abs >= 1_000_000_000) return sign + (abs / 1_000_000_000).toFixed(2).replace('.', ',') + ' Md FCFA';
    if (abs >= 1_000_000)     return sign + (abs / 1_000_000).toFixed(2).replace('.', ',') + ' M FCFA';
    if (abs >= 1_000)         return sign + (abs / 1_000).toFixed(1).replace('.', ',') + ' k FCFA';
  }
  return sign + Math.round(abs).toLocaleString('fr-FR').replace(/\u202f/g, ' ') + ' FCFA';
}

export function formatPct(n: number, decimals = 2): string {
  return (n * 100).toFixed(decimals).replace('.', ',') + ' %';
}

export function formatRatio(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return '—';
  return n.toFixed(decimals).replace('.', ',') + '×';
}
`);

// ────────────────────────────────────────────────────────────────────
// 3. src/app/azule/types/index.ts (TOUS les types AZULÉ)
// ────────────────────────────────────────────────────────────────────
write('src/app/azule/types/index.ts', `// ════════════════════════════════════════════════════════════════════
// TYPES AZULÉ — 100 % isolés du SaaS Bénin
// ════════════════════════════════════════════════════════════════════

// ─── Enums ──────────────────────────────────────────────────────────
export type Pole =
  | 'hebergement' | 'accueil' | 'parc_aquatique' | 'evenementiel'
  | 'restauration' | 'maintenance' | 'paysage_site'
  | 'stationnement_acces' | 'loisirs' | 'complexe_sportif';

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
  depenseAnnexeParVisiteur: number;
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
  exploitation: ExploitationConfig;
  fiscal: FiscalConfig;
  ratios: RatiosThresholds;
  assumptionMetas: Record<string, AzuleAssumptionMeta>;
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
    detailsHonoraires: Array<{ id: string; montant: number }>;
  };
  financing: {
    besoinTotal: number;
    interetsIntercalaires: number;
    detteTotale: number;
    fondsPropresTotal: number;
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
`);

// ────────────────────────────────────────────────────────────────────
// 4. src/lib/azule-engine/config/azule-assumptions.ts
// ────────────────────────────────────────────────────────────────────
write('src/lib/azule-engine/config/azule-assumptions.ts', `/**
 * AZULÉ — Configuration d'hypothèses (defaults / min / max / statuts).
 * Reproduit exactement V7 (Koffi & Diabaté, nov. 2026).
 * Toutes les valeurs sont modifiables en UI.
 */
import type {
  BudgetConfig, SurfaceConfig, FinancingConfig, ExploitationConfig,
  FiscalConfig, RatiosThresholds, AzuleProjectMeta,
} from '@/app/azule/types';

// ─── MÉTA ───────────────────────────────────────────────────────────
export const AZULE_META: AzuleProjectMeta = {
  name: 'AZULÉ Assinie-Mafia',
  location: "Route d'Assinie-Mafia, Côte d'Ivoire",
  currency: 'XOF',
  deviseLabel: 'FCFA',
  horizonConstructionMois: 24,
  horizonExploitationAnnees: 15,
  dateCreation: new Date().toISOString(),
  dateDerniereModification: new Date().toISOString(),
  version: 1,
};

// ─── SURFACES ───────────────────────────────────────────────────────
const S = (id: string, pole: any, designation: string, m2: number, lot: any, unit: 'm2'|'ml' = 'm2') => ({
  id, pole, designation, surfaceM2: m2, surfaceUnit: unit, lot,
  phase: 1 as const, dependsOnSurfaceScenario: true,
  status: 'confirme' as const, source: 'Koffi & Diabaté V4, nov. 2026',
});

export const AZULE_SURFACES: SurfaceConfig = {
  scenario: { mode: 'reference', coefficientPrudent: 1.127 },
  parcelleTotale: 68_832,
  parcelleModifiable: true,
  batiments: [
    S('h_chambres', 'hebergement', 'Chambres standard 4×8 m', 2_420, 'BA1'),
    S('h_suites', 'hebergement', 'Suites familiales avec jardin', 509, 'BA1'),
    S('h_lobby', 'hebergement', 'Lobby, salon, conciergerie', 160, 'BA1'),
    S('h_backoffice', 'hebergement', 'Back-office hôtel', 130, 'BA1'),
    S('h_personnel', 'hebergement', 'Locaux personnel (vestiaires)', 40, 'BA1'),
    S('h_refectoire', 'hebergement', 'Réfectoire personnel', 30, 'BA1'),
    S('h_circulations', 'hebergement', 'Passages, escaliers, paliers', 504, 'BA1'),
    S('h_office', 'hebergement', 'Office étage et ménage', 29, 'BA1'),
    S('a_accueil', 'accueil', 'Accueil, billetterie, boutique', 150, 'BA2'),
    S('a_admin', 'accueil', 'Administration et PC sécurité', 60, 'BA2'),
    S('a_guerites', 'accueil', 'Guérites entrée', 24, 'BA2'),
    S('p_sanitaire', 'parc_aquatique', 'Bloc sanitaire parc', 40, 'BA2'),
    S('p_vestiaires', 'parc_aquatique', 'Vestiaires et infirmerie', 307, 'BA2'),
    S('p_filtration', 'parc_aquatique', 'Filtration et locaux techniques', 167, 'BA2'),
    S('p_soufflerie', 'parc_aquatique', 'Local soufflerie piscine vagues', 33, 'BA2'),
    S('e_nef', 'evenementiel', 'Grande salle polyvalente', 600, 'BA2'),
    S('e_foyer', 'evenementiel', 'Foyer et accueil événementiel', 160, 'BA2'),
    S('e_office', 'evenementiel', 'Office traiteur, stockage', 200, 'BA2'),
    S('e_reunion', 'evenementiel', 'Salles de réunion 50 m²', 200, 'BA2'),
    S('e_formation', 'evenementiel', 'Salles de formation 60 m²', 0, 'BA2'),
    S('e_pause', 'evenementiel', 'Foyer pause, office café', 100, 'BA2'),
    S('r_resto', 'restauration', 'Restaurant 150 places', 300, 'BA2'),
    S('r_cuisine', 'restauration', 'Cuisine restaurant et traiteur', 150, 'BA2'),
    S('r_reserves', 'restauration', 'Réserves, plonge, sanitaires', 100, 'BA2'),
    S('r_foodcourt', 'restauration', 'Food court 200 places', 400, 'BA2'),
    S('r_kiosques', 'restauration', 'Kiosques 25 m² × 8', 200, 'BA2'),
    S('r_sanitaires', 'restauration', 'Sanitaires food court', 50, 'BA2'),
    S('m_maintenance', 'maintenance', 'Maintenance et déchets', 100, 'BA2'),
  ],
  exterieurs: [
    S('ex_parking_h', 'stationnement_acces', 'Parking hôtel 60 places', 1_652, 'EXT'),
    S('ex_allee_h', 'stationnement_acces', 'Allée hôtelière, voies est/nord', 2_961, 'EXT'),
    S('ex_promenade', 'paysage_site', 'Promenade cocotiers', 1_401, 'EXT'),
    S('ex_jardins', 'paysage_site', 'Jardins soignés', 4_783, 'EXT'),
    S('ex_jardins_suites', 'paysage_site', 'Jardins privés suites', 309, 'EXT'),
    S('ex_lisieres', 'paysage_site', 'Lisières, noues', 7_586, 'EXT'),
    S('ex_prairie', 'paysage_site', 'Prairie naturelle', 5_674, 'EXT'),
    S('ex_porte', 'accueil', 'Porte AZULÉ galerie d\\'arcs', 120, 'EXT'),
    S('ex_passerelles', 'accueil', 'Passerelles bois', 35, 'EXT'),
    S('ex_bassin_vagues', 'parc_aquatique', 'Bassin à vagues', 600, 'EXT'),
    S('ex_riviere', 'parc_aquatique', 'Rivière paresseuse', 550, 'EXT'),
    S('ex_bassin_jeux', 'parc_aquatique', 'Bassin jeux enfants', 250, 'EXT'),
    S('ex_bassin_arrivee', 'parc_aquatique', 'Bassin arrivée toboggans', 150, 'EXT'),
    S('ex_tour_toboggans', 'parc_aquatique', 'Tour des toboggans', 36, 'EXT'),
    S('ex_reserve_turbo', 'parc_aquatique', 'Réserve Turbo Lance (P2)', 216, 'EXT'),
    S('ex_jeux_eau', 'parc_aquatique', 'Jeux d\\'eau enfants', 200, 'EXT'),
    S('ex_plages', 'parc_aquatique', 'Plages, solarium, circulations', 2_082, 'EXT'),
    S('ex_terrain_sport', 'loisirs', 'Réserve terrain multisport (P2)', 800, 'EXT'),
    S('ex_aire_jeux', 'loisirs', 'Aire de jeux enfants', 300, 'EXT'),
    S('ex_jeux_couvert', 'loisirs', 'Réserve jeux couvert (P2)', 240, 'EXT'),
    S('ex_deck', 'restauration', 'Deck sur rivière 60 places', 240, 'EXT'),
    S('ex_parking_v', 'stationnement_acces', 'Parkings visiteurs 240 places', 6_372, 'EXT'),
    S('ex_parking_debord', 'stationnement_acces', 'Débord 56 places', 1_409, 'EXT'),
    S('ex_allee_centrale', 'stationnement_acces', 'Allée centrale, giratoire', 2_978, 'EXT'),
    S('ex_livraison', 'stationnement_acces', 'Aire livraison et service', 902, 'EXT'),
    S('ex_parvis', 'stationnement_acces', 'Parvis, esplanades', 1_383, 'EXT'),
    S('ex_cheminements', 'stationnement_acces', 'Cheminements piétons', 2_837, 'EXT'),
    S('ex_jardins2', 'paysage_site', 'Jardins, place familles', 4_165, 'EXT'),
    S('ex_lisieres2', 'paysage_site', 'Lisières, bosquets', 7_834, 'EXT'),
    S('ex_prairie2', 'paysage_site', 'Prairie naturelle (solde)', 3_604, 'EXT'),
  ],
  clotures: [
    S('cl_facade', 'paysage_site', 'Mur façade route + grilles', 235, 'CLOTURE', 'ml'),
    S('cl_peripherique', 'paysage_site', 'Clôture périphérique', 858, 'CLOTURE', 'ml'),
    S('cl_enceinte', 'paysage_site', 'Clôture enceinte parc', 517, 'CLOTURE', 'ml'),
  ],
};

// ─── BUDGET ─────────────────────────────────────────────────────────
const B = (id: string, num: number, des: string, montant: number, cat: 'travaux'|'equipement'|'sport' = 'travaux', surf = true) => ({
  id, numero: num, designation: des, quantite: 1, unite: 'Ens',
  puHT: null, montantHT: montant, phase: 1 as const, included: true,
  dependsOnSurfaceScenario: surf, status: 'confirme' as const,
  source: 'V7 Koffi & Diabaté, nov. 2026', category: cat,
});

export const AZULE_BUDGET: BudgetConfig = {
  lignes: [
    B('L1', 1, 'Hébergement', 3_016_120_000),
    B('L2', 2, 'Accès et paysage hôtel', 734_041_879, 'travaux', false),
    B('L3', 3, 'Accueil', 255_533_900),
    B('L4', 4, 'Parc aquatique', 1_960_172_200),
    B('L5', 5, 'Loisirs', 31_740_000, 'travaux', false),
    B('L6', 6, 'Événementiel', 1_091_300_000),
    B('L7', 7, 'Restauration', 905_825_000),
    B('L8', 8, 'Stationnement et accès', 1_051_114_500, 'travaux', false),
    B('L9', 9, 'Paysage et site', 436_112_450, 'travaux', false),
    B('L10', 10, 'Terrain multisport', 91_200_000, 'sport', false),
    B('L11', 11, 'Espace jeux couvert', 106_560_000, 'sport', false),
    B('L12', 12, 'Équipements techniques', 2_246_000_000, 'equipement', false),
    B('L13', 13, 'Mobilier et équipements', 1_537_000_000, 'equipement', false),
    B('L14', 14, 'Provisions spécifiques', 630_000_000, 'equipement', false),
  ],
  honoraires: [
    { id: 'architecte', designation: 'Architecte', base: 'travaux', taux: 0.08, montantHT: 1_127_417_594, phase: 1, included: true, status: 'confirme' },
    { id: 'bet_structure', designation: 'BET structure/fluides/VRD', base: 'travaux', taux: 0.04, montantHT: 563_708_797, phase: 1, included: true, status: 'confirme' },
    { id: 'bet_specialises', designation: 'BET spécialisés', base: 'travaux', taux: 0.05, montantHT: 704_635_996, phase: 1, included: true, status: 'confirme' },
    { id: 'bim', designation: 'BIM', base: 'honoraires_archi', taux: 0.20, montantHT: 225_483_519, phase: 1, included: true, status: 'confirme' },
    { id: 'mod', designation: 'MOD', base: 'travaux', taux: 0.018, montantHT: 253_668_959, phase: 1, included: true, status: 'confirme' },
    { id: 'geotechnique', designation: 'Études géotechniques', base: 'travaux', taux: 0.008, montantHT: 112_741_759, phase: 1, included: true, status: 'confirme' },
    { id: 'opc', designation: 'Mission OPC', base: 'travaux', taux: 0.02, montantHT: 281_854_399, phase: 1, included: true, status: 'confirme' },
    { id: 'geometre', designation: 'Géomètre', base: 'forfait', taux: null, montantForfait: 60_000_000, montantHT: 60_000_000, phase: 1, included: true, status: 'confirme' },
    { id: 'assurances_trc', designation: 'Assurances TRC/DO', base: 'travaux', taux: 0.012, montantHT: 169_112_639, phase: 1, included: true, status: 'confirme' },
    { id: 'controle_technique', designation: 'Contrôle technique', base: 'travaux', taux: 0.0135, montantHT: 190_251_719, phase: 1, included: true, status: 'confirme' },
  ],
  additions: [
    { id: 'aleas', designation: 'Aléas et révision', type: 'percent_travaux', valeur: 0.07, tvaApplicable: true, calculéPar: 'budget_engine', status: 'estime' },
    { id: 'pre_ouverture', designation: 'Pré-ouverture', type: 'ventile_bfr_preouverture', valeur: 0,
      subLines: [
        { label: 'BFR initial', montantHT: 400_000_000, tvaApplicable: false },
        { label: 'Frais pré-ouverture', montantHT: 200_000_000, tvaApplicable: true },
      ], tvaApplicable: true, calculéPar: 'budget_engine', status: 'a_valider' },
    { id: 'marketing', designation: 'Marketing lancement', type: 'forfait', valeur: 250_000_000, tvaApplicable: true, calculéPar: 'budget_engine', status: 'a_valider' },
    { id: 'structuration', designation: 'Structuration', type: 'forfait', valeur: 200_000_000, tvaApplicable: true, calculéPar: 'budget_engine', status: 'a_valider' },
    { id: 'juridique', designation: 'Juridique', type: 'forfait', valeur: 80_000_000, tvaApplicable: true, calculéPar: 'budget_engine', status: 'estime' },
    { id: 'etudes', designation: 'Études et audit', type: 'forfait', valeur: 100_000_000, tvaApplicable: true, calculéPar: 'budget_engine', status: 'estime' },
  ],
  foncier: {
    surfaceParcelleM2: 68_832,
    prixAuM2: 75_000,
    fraisAcquisitionPct: 0.08,
    fraisAcquisitionTvaApplicable: true,
    status: 'a_valider',
  },
  tvaRate: 0.18,
  provisionFinancementTTC: 200_000_000,
};

// ─── FINANCEMENT ────────────────────────────────────────────────────
export const AZULE_FINANCING: FinancingConfig = {
  partDette: 0.56,
  partFondsPropres: 0.44,
  tranches: [
    { id: 'dfi_boad', type: 'dfi_boad', label: 'DFI / BOAD', montant: 9_500_000_000, taux: 0.10, dureeAnnees: 11, differeAnnees: 2.5, profil: 'constant', commissionEngagementPct: 0.005, fraisDossierPct: 0.015, included: true, status: 'estime' },
    { id: 'banques_locales', type: 'banque_locale', label: 'Banques locales', montant: 8_000_000_000, taux: 0.105, dureeAnnees: 7.5, differeAnnees: 1, profil: 'constant', commissionEngagementPct: 0, fraisDossierPct: 0.015, included: true, status: 'estime' },
  ],
  creditBails: [],
  relaisTVA: { id: 'relais_tva', type: 'relais_tva', label: 'Relais TVA', montant: 3_500_000_000, taux: 0.06, dureeAnnees: 1, differeAnnees: 0, profil: 'constant', commissionEngagementPct: 0, fraisDossierPct: 0.01, included: false, status: 'estime' },
  fondsPropres: [
    { id: 'fp_cash', label: 'Apport cash', type: 'cash', montant: 8_000_000_000, status: 'a_valider' },
  ],
  regleFinancement: 'fonds_propres_d_abord',
  convergence: { seuilEcartPct: 0.0001, maxIterations: 20, comportementNonConvergence: 'warning' },
  interetsIntercalairesCapitalises: true,
  structurationSuccessFeePct: 0,
  status: 'estime',
};

// ─── EXPLOITATION ───────────────────────────────────────────────────
export const AZULE_EXPLOITATION: ExploitationConfig = {
  hotel: {
    roomTypes: [
      { id: 'std', label: 'Chambre standard', nombre: 83, surfaceM2: 29, prixMoyenNuit: 85_000, status: 'a_valider' },
      { id: 'suite', label: 'Suite familiale', nombre: 7, surfaceM2: 73, prixMoyenNuit: 180_000, status: 'a_valider' },
    ],
    occupationParAnnee: [0.45, 0.55, 0.65, 0.70, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72],
    saisonnaliteMensuelle: [1.20, 1.10, 1.05, 1.00, 0.85, 0.80, 1.15, 1.25, 0.80, 0.85, 0.85, 1.10],
    petitDejeunerPct: 0.85, petitDejeunerPrix: 8_000,
    extrasPct: 0.30, extrasPrix: 15_000,
    commissionsIntermediairesPct: 0.12,
    inflationPrixPct: 0.025,
    status: 'a_valider',
  },
  parc: {
    joursOuvertureAn: 340,
    frequentationParAnnee: [80_000, 110_000, 130_000, 145_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000],
    saisonnaliteMensuelle: [0.80, 0.80, 0.85, 0.90, 0.95, 1.00, 1.30, 1.40, 1.05, 1.00, 0.95, 1.00],
    tarifAdulte: 7_500, tarifEnfant: 4_500, tarifGroupe: 6_000,
    mixAdultesPct: 0.45,
    depenseAnnexeParVisiteur: 3_500,
    formulesHotelParcPct: 0.25,
    status: 'a_valider',
  },
  evenementiel: {
    nbEvenementsAn: 60,
    tarifNef: 2_500_000,
    tauxRemplissageNef: 0.55,
    tarifSalleReunion: 250_000, tarifSalleFormation: 350_000,
    tauxRemplissageSalles: 0.50,
    couvertsTraiteurPct: 0.70,
    ticketMoyenTraiteur: 15_000,
    status: 'a_valider',
  },
  restauration: {
    couvertsJourRestaurant: 120, ticketMoyenRestaurant: 12_000,
    couvertsJourDeck: 60, ticketMoyenDeck: 8_000,
    couvertsJourFoodCourt: 300, ticketMoyenFoodCourt: 4_500,
    kiosques: Array.from({ length: 8 }, (_, i) => ({
      id: 'k' + (i + 1), label: 'Kiosque ' + (i + 1),
      mode: 'location' as const, loyerMensuel: 500_000,
    })),
    status: 'a_valider',
  },
  charges: {
    masseSalariale: [
      { poste: 'Direction', effectif: 5, salaireAnnuelBrut: 15_000_000, chargesPct: 0.20 },
      { poste: 'Cadres / managers', effectif: 10, salaireAnnuelBrut: 8_000_000, chargesPct: 0.20 },
      { poste: 'Staff qualifié', effectif: 30, salaireAnnuelBrut: 4_000_000, chargesPct: 0.20 },
      { poste: 'Staff non qualifié', effectif: 75, salaireAnnuelBrut: 2_500_000, chargesPct: 0.20 },
    ],
    energieAnnuelle: 150_000_000,
    eauAnnuelle: 60_000_000,
    produitsTraitementParcAnnee: 40_000_000,
    maintenancePctValeur: 0.015,
    assurancesPctCA: 0.01,
    taxesPctCA: 0.02,
    marketingPctCA: 0.03,
    redevanceGestionPctCA: 0,
    ffeReservePctCA: 0.04,
    inflationChargesPct: 0.025,
    status: 'a_valider',
  },
};

// ─── FISCAL ─────────────────────────────────────────────────────────
export const AZULE_FISCAL: FiscalConfig = {
  impotSocietesPct: 0.25,
  tvaPct: 0.18,
  deficitsReportables: true,
  reportDeficitaireMaxAnnees: 5,
  amortissements: [
    { categorie: 'batiments', dureeAnnees: 30, methode: 'lineaire', baseAmortissable: 'travaux' },
    { categorie: 'amenagements', dureeAnnees: 15, methode: 'lineaire', baseAmortissable: 'travaux' },
    { categorie: 'equipements_techniques', dureeAnnees: 10, methode: 'lineaire', baseAmortissable: 'equipements' },
    { categorie: 'mobilier', dureeAnnees: 5, methode: 'lineaire', baseAmortissable: 'mobilier' },
    { categorie: 'parc_structures', dureeAnnees: 15, methode: 'lineaire', baseAmortissable: 'parc' },
    { categorie: 'parc_equipements', dureeAnnees: 10, methode: 'lineaire', baseAmortissable: 'parc' },
  ],
  status: 'estime',
};

// ─── RATIOS ─────────────────────────────────────────────────────────
export const AZULE_RATIOS: RatiosThresholds = {
  dscrCible: 1.30,
  dscrAlerte: 1.15,
  detteSurEbitdaCible: 3.50,
  vanTauxActualisation: 0.11,
  valeurTerminaleMethode: 'multiple_ebitda',
  valeurTerminaleMultiple: 7.0,
  valeurTerminaleTauxCap: 0.10,
  status: 'estime',
};
`);

console.log('\n=== Terminé ===');
console.log('4 fichiers créés.');

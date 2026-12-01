/**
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
    S('h_chambres', 'hebergement', 'Chambres standard, 4,00 × 8,00 m (dont chambres communicantes)', 2_420, 'BA1'),
    S('h_suites', 'hebergement', 'Suites familiales (2 chambres) avec jardin privatif', 509, 'BA1'),
    S('h_lobby', 'hebergement', 'Lobby, salon, conciergerie et point de vente', 160, 'BA1'),
    S('h_backoffice', 'hebergement', 'Back-office hôtel : lingerie, housekeeping, bagagerie', 130, 'BA1'),
    S('h_personnel', 'hebergement', 'Locaux du personnel : vestiaires, douches et sanitaires', 40, 'BA1'),
    S('h_refectoire', 'hebergement', 'Réfectoire et salle de repos du personnel de l’hôtel', 30, 'BA1'),
    S('h_circulations', 'hebergement', 'Passages ouverts, escaliers et paliers des bâtiments de chambres', 504, 'BA1'),
    S('h_office', 'hebergement', 'Office d’étage et local ménage', 29, 'BA1'),
    S('a_accueil', 'accueil', 'Accueil, billetterie et boutique souvenirs', 150, 'BA2'),
    S('a_admin', 'accueil', 'Administration et PC sécurité', 60, 'BA2'),
    S('a_guerites', 'accueil', 'Guérites d’entrée (principale et livraisons)', 24, 'BA2'),
    S('p_sanitaire', 'parc_aquatique', 'Bloc sanitaire du parc', 40, 'BA2'),
    S('p_vestiaires', 'parc_aquatique', 'Vestiaires femmes et hommes, casiers et infirmerie', 307, 'BA2'),
    S('p_filtration', 'parc_aquatique', 'Filtration et locaux techniques', 167, 'BA2'),
    S('p_soufflerie', 'parc_aquatique', 'Local soufflerie de la piscine à vagues', 33, 'BA2'),
    S('e_nef', 'evenementiel', 'Grande salle polyvalente divisible (mariages, conférences)', 600, 'BA2'),
    S('e_foyer', 'evenementiel', 'Foyer et accueil événementiel', 160, 'BA2'),
    S('e_office', 'evenementiel', 'Office traiteur, stockage mobilier et sanitaires', 200, 'BA2'),
    S('e_reunion', 'evenementiel', 'Salles de réunion de 50 m²', 200, 'BA2'),
    S('e_formation', 'evenementiel', 'Salles de formation de 60 m²', 0, 'BA2'),
    S('e_pause', 'evenementiel', 'Foyer pause, office café et sanitaires séminaires', 100, 'BA2'),
    S('r_resto', 'restauration', 'Restaurant « au fil de l’eau » 150 places', 300, 'BA2'),
    S('r_cuisine', 'restauration', 'Cuisine restaurant et traiteur', 150, 'BA2'),
    S('r_reserves', 'restauration', 'Réserves, plonge, personnel et sanitaires clients', 100, 'BA2'),
    S('r_foodcourt', 'restauration', 'Food court — salle circulaire sous l’arbre-parasol, 200 places', 400, 'BA2'),
    S('r_kiosques', 'restauration', 'Kiosques de 25 m² avec réserve intégrée, en croissant', 200, 'BA2'),
    S('r_sanitaires', 'restauration', 'Sanitaires food court', 50, 'BA2'),
    S('m_maintenance', 'maintenance', 'Maintenance et déchets du site', 100, 'BA2'),
  ],
  exterieurs: [
    S('ex_parking_h', 'acces_paysage_ba1', 'Parking hôtel ombragé, places enherbées — 60 places', 1_652, 'BA1'),
    S('ex_allee_h', 'acces_paysage_ba1', 'Allée hôtelière en arc, voie est et voie nord (part BA1)', 2_961, 'BA1'),
    S('ex_promenade', 'acces_paysage_ba1', 'Promenade des cocotiers et liaisons vers les pavillons', 1_401, 'BA1'),
    S('ex_jardins', 'acces_paysage_ba1', 'Jardins soignés, abords des pavillons et jardins des suites', 4_783, 'BA1'),
    S('ex_jardins_suites', 'acces_paysage_ba1', 'Jardins privatifs des suites (murets à métrer)', 309, 'BA1'),
    S('ex_lisieres', 'acces_paysage_ba1', 'Lisières boisées, rangées d’arbres et noues', 7_586, 'BA1'),
    S('ex_prairie', 'acces_paysage_ba1', 'Prairie naturelle et noues (solde du lot)', 5_674, 'BA1'),
    S('ex_porte', 'accueil', 'Porte AZULÉ : galerie d’arcs en bois entre accueil et vestiaires', 120, 'BA2'),
    S('ex_passerelles', 'accueil', 'Passerelles bois sur la rivière paresseuse', 35, 'BA2'),
    S('ex_bassin_vagues', 'parc_aquatique', 'Bassin à vagues en goutte', 600, 'BA2'),
    S('ex_riviere', 'parc_aquatique', 'Rivière paresseuse en anneau', 550, 'BA2'),
    S('ex_bassin_jeux', 'parc_aquatique', 'Bassin de jeux enfants, dimensionné pour l’Aquatower', 250, 'BA2'),
    S('ex_bassin_arrivee', 'parc_aquatique', 'Bassin d’arrivée des toboggans', 150, 'BA2'),
    S('ex_tour_toboggans', 'parc_aquatique', 'Tour des toboggans — massifs', 36, 'BA2'),
    S('ex_reserve_turbo', 'parc_aquatique', 'Réserve de la Turbo Lance (phase 2), prairie fauchée', 216, 'BA2'),
    S('ex_jeux_eau', 'parc_aquatique', 'Jeux d’eau enfants sans profondeur', 200, 'BA2'),
    S('ex_plages', 'parc_aquatique', 'Plages, solarium et circulations baigneurs', 2_082, 'BA2'),
    S('ex_terrain_sport', 'loisirs', 'Réserve du terrain multisport (phase 2), prairie fauchée', 800, 'BA2'),
    S('ex_aire_jeux', 'loisirs', 'Aire de jeux enfants', 300, 'BA2'),
    S('ex_jeux_couvert', 'loisirs', 'Réserve de l’espace de jeux couvert (phase 2), prairie fauchée', 240, 'BA2'),
    S('ex_deck', 'restauration', 'Deck sur la rivière paresseuse — 60 places', 240, 'BA2'),
    S('ex_parking_v', 'stationnement_acces', 'Parkings visiteurs ombragés, places enherbées — 240 places dont 12 PMR', 6_372, 'BA2'),
    S('ex_parking_debord', 'stationnement_acces', 'Débord de stationnement sur prairie stabilisée — 56 places', 1_409, 'BA2'),
    S('ex_allee_centrale', 'stationnement_acces', 'Allée centrale, giratoire, voie sud et voie est (part BA2)', 2_978, 'BA2'),
    S('ex_livraison', 'stationnement_acces', 'Aire de livraison et de service', 902, 'BA2'),
    S('ex_parvis', 'stationnement_acces', 'Parvis, place des familles et esplanades minérales', 1_383, 'BA2'),
    S('ex_cheminements', 'stationnement_acces', 'Allée des rencontres et cheminements piétons', 2_837, 'BA2'),
    S('ex_jardins2', 'paysage_site', 'Jardins soignés, place des familles et îlot de la rivière', 4_165, 'BA2'),
    S('ex_lisieres2', 'paysage_site', 'Lisières boisées, bosquets et noues', 7_834, 'BA2'),
    S('ex_prairie2', 'paysage_site', 'Prairie naturelle et noues (solde du lot)', 3_604, 'BA2'),
  ],
  clotures: [
    S('cl_facade', 'paysage_site', 'Mur de façade sur la route d’Assinie-Mafia, grille et portails', 235, 'CLOTURE', 'ml'),
    S('cl_peripherique', 'paysage_site', 'Clôture périphérique grillagée et haie vive (rues et voisins)', 858, 'CLOTURE', 'ml'),
    S('cl_enceinte', 'paysage_site', 'Clôture de l’enceinte contrôlée du parc aquatique', 517, 'CLOTURE', 'ml'),
  ],
};

// ─── BUDGET ─────────────────────────────────────────────────────────
const B = (id: string, num: number, des: string, quantite: number, unite: 'm2'|'Ens', puHT: number, cat: 'travaux'|'equipement'|'sport' = 'travaux', surf = true) => ({
  id, numero: num, designation: des, quantite, unite,
  puHT, montantHT: Math.round(quantite * puHT), phase: 1 as const, included: true,
  dependsOnSurfaceScenario: surf, status: 'confirme' as const,
  source: 'V7 Koffi & Diabaté, nov. 2026 — Qté x PU = Montant', category: cat,
});

export const AZULE_BUDGET: BudgetConfig = {
  lignes: [
    B('L1', 1, 'Hébergement', 3822.41, 'm2', 789_062),
    B('L2', 2, 'Accès et paysage hôtel', 1, 'Ens', 734_041_879, 'travaux', false),
    B('L3', 3, 'Accueil', 234, 'm2', 1_092_025),
    B('L4', 4, 'Parc aquatique', 1, 'Ens', 1_960_172_200),
    B('L5', 5, 'Loisirs', 1, 'Ens', 31_740_000, 'travaux', false),
    B('L6', 6, 'Événementiel', 1_260, 'm2', 866_111),
    B('L7', 7, 'Restauration', 1_200, 'm2', 754_854),
    B('L8', 8, 'Stationnement et accès', 1, 'Ens', 1_051_114_500, 'travaux', false),
    B('L9', 9, 'Paysage et site', 1, 'Ens', 436_112_450, 'travaux', false),
    B('L10', 10, 'Terrain multisport', 1, 'Ens', 91_200_000, 'sport', false),
    B('L11', 11, 'Espace jeux couvert', 1, 'Ens', 106_560_000, 'sport', false),
    B('L12', 12, 'Équipements techniques', 1, 'Ens', 2_246_000_000, 'equipement', false),
    B('L13', 13, 'Mobilier et équipements', 1, 'Ens', 1_537_000_000, 'equipement', false),
    B('L14', 14, 'Provisions spécifiques', 1, 'Ens', 630_000_000, 'equipement', false),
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
  investisseurs: [
    { id: 'inv_1', label: 'Investisseurs', type: 'cash', montant: 6_000_000_000, status: 'a_valider' },
  ],
  regleFinancement: "pro_rata",
  convergence: { seuilEcartPct: 0.0001, maxIterations: 20, comportementNonConvergence: 'warning' },
  interetsIntercalairesCapitalises: true,
  structurationSuccessFeePct: 0,
  status: 'estime',
};

// ─── FINANCEMENT — 3 HYPOTHESES ───────────────────────────────────────
// H1 : Apport + Dette (70% dette) | H2 : Apport + Investisseur (0% dette) | H3 : Apport + Dette + Investisseur (45% dette)
// Les montants ci-dessous sont les montants ENGAGES (plafonds). Le moteur calcule les montants UTILISES
// avec partDette + regle pro_rata. H2 doit couvrir tout le besoin sans dette, d'ou 12 + 20 Md engages.
export const AZULE_FINANCEMENT_HYPOTHESES: import('@/app/azule/types').FinancementHypotheses = {
  active: 'H1',
  hypotheses: {
    H1: {
      id: 'H1',
      label: 'H1 — Apport + Dette bancaire',
      description: 'Apport personnel + dette bancaire',
      config: {
        ...AZULE_FINANCING,
        partDette: 0.70,
        partFondsPropres: 0.30,
        tranches: structuredClone(AZULE_FINANCING.tranches),
        fondsPropres: [{ id: 'fp_cash', label: 'Apport personnel', type: 'cash', montant: 12_000_000_000, status: 'a_valider' }],
        investisseurs: [],
      },
    },
    H2: {
      id: 'H2',
      label: 'H2 — Apport + Investisseur',
      description: 'Apport personnel + investisseur (sans dette)',
      config: {
        ...AZULE_FINANCING,
        partDette: 0,
        partFondsPropres: 1,
        tranches: AZULE_FINANCING.tranches.map((tr) => ({ ...tr, included: false })),
        fondsPropres: [{ id: 'fp_cash', label: 'Apport personnel', type: 'cash', montant: 12_000_000_000, status: 'a_valider' }],
        investisseurs: [{ id: 'inv_1', label: 'Investisseur', type: 'cash', montant: 20_000_000_000, status: 'a_valider' }],
      },
      investisseurTriCible: 0.18,
      investisseurPctCapital: 0.60,
      investisseurHorizonAnnees: 7,
      investisseurMode: 'dividendes',
    },
    H3: {
      id: 'H3',
      label: 'H3 — Apport + Dette + Investisseur',
      description: 'Apport personnel + dette bancaire + investisseur',
      config: {
        ...AZULE_FINANCING,
        partDette: 0.45,
        partFondsPropres: 0.55,
        tranches: structuredClone(AZULE_FINANCING.tranches),
        fondsPropres: [{ id: 'fp_cash', label: 'Apport personnel', type: 'cash', montant: 8_000_000_000, status: 'a_valider' }],
        investisseurs: [{ id: 'inv_1', label: 'Investisseur', type: 'cash', montant: 10_000_000_000, status: 'a_valider' }],
      },
      investisseurTriCible: 0.18,
      investisseurPctCapital: 0.35,
      investisseurHorizonAnnees: 7,
      investisseurMode: 'mixte',
    },
  },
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
    cogsPct: 0.12,
    status: 'a_valider',
  },
  parc: {
    joursOuvertureAn: 340,
    frequentationParAnnee: [80_000, 110_000, 130_000, 145_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000, 150_000],
    saisonnaliteMensuelle: [0.80, 0.80, 0.85, 0.90, 0.95, 1.00, 1.30, 1.40, 1.05, 1.00, 0.95, 1.00],
    tarifAdulte: 7_500, tarifEnfant: 4_500, tarifGroupe: 6_000,
    mixAdultesPct: 0.45,
    mixGroupesPct: 0.15,
    cogsPct: 0.15,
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
    nbCouvertsMoyenParEvenement: 200,
    cogsPct: 0.30,
    status: 'a_valider',
  },
  restauration: {
    couvertsJourRestaurant: 120, ticketMoyenRestaurant: 12_000,
    couvertsJourDeck: 60, ticketMoyenDeck: 8_000,
    couvertsJourFoodCourt: 300, ticketMoyenFoodCourt: 4_500,
    joursOuvertureAn: 340,
    cogsPct: 0.32,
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

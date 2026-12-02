import { useEffect, useMemo, useState } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";

type Row = { id: string; q: string; p: string };
type Block = { title: string; rows: Row[] };
type Section = { id: string; title: string; subtitle: string; blocks: Block[] };

const SECTIONS: Section[] = [
  { id: "guide", title: "Guide de remplissage", subtitle: "Document de collecte prealable a l'analyse et a la structuration du financement", blocks: [] },
  { id: "promoteur", title: "01 | Promoteur et societe porteuse", subtitle: "Identification de la societe, de ses actionnaires, de ses dirigeants et de l'experience du promoteur.", blocks: [
    { title: "A. Societe porteuse", rows: [
      { id: "prom-a1", q: "Denomination sociale", p: "Nom juridique exact de la societe porteuse du projet." },
      { id: "prom-a2", q: "Forme juridique", p: "SA, SARL, SAS, SCI ou autre." },
      { id: "prom-a3", q: "Date de creation / immatriculation", p: "Date figurant au RCCM." },
      { id: "prom-a4", q: "Numero RCCM", p: "Joindre l'extrait RCCM a jour." },
      { id: "prom-a5", q: "Identifiant fiscal", p: "Numero de compte contribuable / identifiant fiscal." },
      { id: "prom-a6", q: "Siege social", p: "Adresse complete." },
      { id: "prom-a7", q: "Capital social actuel", p: "Montant souscrit et libere, en FCFA." },
      { id: "prom-a8", q: "Activite principale declaree", p: "Activite figurant dans les statuts." },
      { id: "prom-a9", q: "Dirigeant / representant legal", p: "Nom, prenom et fonction." },
      { id: "prom-a10", q: "Coordonnees du contact projet", p: "Telephone et adresse electronique." },
    ]},
    { title: "B. Actionnariat et beneficiaires effectifs", rows: [
      { id: "prom-b1", q: "Actionnaires", p: "Pour chaque actionnaire : nom ou raison sociale, pays, activite et coordonnees." },
      { id: "prom-b2", q: "Repartition du capital", p: "Pourcentage detenu par chaque actionnaire et montant correspondant." },
      { id: "prom-b3", q: "Beneficiaires effectifs", p: "Personnes physiques detenant ou controlant ultimement la societe." },
      { id: "prom-b4", q: "Evolution envisagee du capital", p: "Augmentation de capital, entree d'investisseur ou reorganisation envisagee." },
    ]},
    { title: "C. Experience et situation du promoteur", rows: [
      { id: "prom-c1", q: "Presentation du promoteur", p: "Historique, activites principales et experience professionnelle des dirigeants." },
      { id: "prom-c2", q: "References de projets realises", p: "Projets immobiliers, hoteliers, touristiques ou autres : localisation, cout, role et etat d'avancement." },
      { id: "prom-c3", q: "Participations dans d'autres societes", p: "Societes liees et nature des participations." },
      { id: "prom-c4", q: "Partenaires habituels", p: "Partenaires techniques, financiers, commerciaux ou institutionnels." },
      { id: "prom-c5", q: "Autres engagements significatifs", p: "Engagements financiers ou operationnels susceptibles d'affecter le projet." },
    ]},
  ]},
  { id: "foncier", title: "02 | Foncier et situation juridique", subtitle: "Verifier la maitrise fonciere, la propriete et la possibilite de constituer des suretes.", blocks: [
    { title: "A. Identification du site", rows: [
      { id: "fon-a1", q: "Localisation precise du terrain", p: "Adresse, village/localite, coordonnees GPS si disponibles." },
      { id: "fon-a2", q: "Superficie totale", p: "Superficie figurant sur le titre ou le document cadastral, en m2." },
      { id: "fon-a3", q: "References cadastrales / foncieres", p: "Numero de titre foncier, lot, ilot, parcelle et references cadastrales." },
      { id: "fon-a4", q: "Proprietaire juridique actuel", p: "Personne physique ou morale inscrite comme proprietaire." },
      { id: "fon-a5", q: "Societe detentrice du foncier", p: "Preciser si le terrain est detenu par la societe de projet ou une autre entite." },
      { id: "fon-a6", q: "Date et mode d'acquisition", p: "Achat, apport, bail emphyteotique, concession ou autre." },
      { id: "fon-a7", q: "Prix d'acquisition et paiements", p: "Prix convenu, montant paye et solde eventuel." },
    ]},
    { title: "B. Securisation juridique", rows: [
      { id: "fon-b1", q: "Nature du droit foncier", p: "Titre foncier, ACD, bail, concession, attestation ou autre document." },
      { id: "fon-b2", q: "Etat de la procedure fonciere", p: "Document definitif, procedure en cours, formalites restantes." },
      { id: "fon-b3", q: "Occupation du terrain", p: "Terrain libre, occupe, loue ou faisant l'objet d'une convention." },
      { id: "fon-b4", q: "Litiges ou revendications", p: "Preciser toute contestation, opposition ou procedure en cours." },
      { id: "fon-b5", q: "Charges et inscriptions", p: "Hypotheques, prenotations, saisies, servitudes ou autres inscriptions." },
      { id: "fon-b6", q: "Servitudes et contraintes", p: "Acces, emprises, recul, zone protegee, domaine public ou contraintes particulieres." },
      { id: "fon-b7", q: "Possibilite de transfert a la societe de projet", p: "Modalites et calendrier si le foncier est detenu par un tiers." },
    ]},
    { title: "C. Valeur et mobilisation du foncier", rows: [
      { id: "fon-c1", q: "Valeur estimee du terrain", p: "Valeur revendiquee ou estimee par le promoteur, en precisant la methode." },
      { id: "fon-c2", q: "Evaluation independante", p: "Nom de l'expert, date et valeur retenue, si disponible." },
      { id: "fon-c3", q: "Apport du terrain au projet", p: "Apport en capital, mise a disposition, vente a la societe ou autre." },
      { id: "fon-c4", q: "Mobilisation en garantie", p: "Accord de principe du proprietaire pour une hypotheque ou autre surete, sous reserve de validation juridique." },
    ]},
  ]},
  { id: "technique", title: "03 | Avancement technique et autorisations", subtitle: "Etat des etudes, autorisations, contrats, travaux et organisation de la maitrise d'ouvrage.", blocks: [
    { title: "A. Etudes et autorisations", rows: [
      { id: "tec-a1", q: "Programme architectural", p: "Version/date des plans valides et modifications depuis l'estimation V7." },
      { id: "tec-a2", q: "Permis de construire", p: "Numero, date de delivrance, autorite et duree de validite." },
      { id: "tec-a3", q: "Autorisation d'amenagement", p: "Reference et etat d'obtention." },
      { id: "tec-a4", q: "Etude d'impact environnemental et social", p: "Realisee, en cours ou non engagee ; joindre rapport et validation." },
      { id: "tec-a5", q: "Etude geotechnique", p: "Date, bureau d'etudes et principales conclusions." },
      { id: "tec-a6", q: "Etude topographique", p: "Date et prestataire." },
      { id: "tec-a7", q: "Autorisations touristiques et d'exploitation", p: "Autorisations requises/obtenues pour l'hotel et les activites de loisirs." },
      { id: "tec-a8", q: "Autorisations specifiques du parc aquatique", p: "Autorisations techniques, sanitaires, securite et exploitation applicables." },
      { id: "tec-a9", q: "Raccordements aux reseaux", p: "Eau, electricite, telecommunications, assainissement : demandes et reponses des concessionnaires." },
      { id: "tec-a10", q: "Securite incendie et accessibilite", p: "Etudes, avis et autorisations disponibles." },
    ]},
    { title: "B. Intervenants et contrats", rows: [
      { id: "tec-b1", q: "Architecte", p: "Nom, mission, contrat et montant des honoraires." },
      { id: "tec-b2", q: "Bureaux d'etudes techniques", p: "Disciplines couvertes, prestataires et contrats." },
      { id: "tec-b3", q: "Maitre d'oeuvre / MOD / AMO", p: "Nom, role, contrat et honoraires." },
      { id: "tec-b4", q: "Entreprises de construction", p: "Noms, lots attribues, montants contractuels et statut des marches." },
      { id: "tec-b5", q: "Bureau de controle technique", p: "Nom, mission et contrat." },
      { id: "tec-b6", q: "Coordonnateur securite / environnement", p: "Nom et mission, si designe." },
      { id: "tec-b7", q: "Exploitant hotelier pressenti", p: "Nom, statut des discussions et projet de contrat." },
      { id: "tec-b8", q: "Fournisseurs d'equipements majeurs", p: "Equipements, fournisseurs, devis et delais annonces." },
    ]},
    { title: "C. Avancement et calendrier", rows: [
      { id: "tec-c1", q: "Demarrage effectif des travaux", p: "Date reelle ou date envisagee." },
      { id: "tec-c2", q: "Taux d'avancement physique", p: "Pourcentage communique par le maitre d'oeuvre, avec date de reference." },
      { id: "tec-c3", q: "Travaux realises", p: "Description des travaux executes et receptionnes." },
      { id: "tec-c4", q: "Depenses deja engagees", p: "Montants payes et restant dus, par nature." },
      { id: "tec-c5", q: "Calendrier actualise", p: "Dates prevues pour travaux, equipements, essais et ouverture." },
      { id: "tec-c6", q: "Principales contraintes", p: "Retards, dependances, difficultes techniques ou administratives." },
    ]},
    { title: "D. Phasage du programme", rows: [
      { id: "tec-d1", q: "Phasage retenu", p: "Une seule phase ou plusieurs phases ; decrire les lots concernes." },
      { id: "tec-d2", q: "Composantes de la phase 1", p: "Equipements et batiments indispensables a l'ouverture initiale." },
      { id: "tec-d3", q: "Composantes de la phase 2", p: "Equipements reportes, notamment ceux identifies comme phase 2 dans les documents." },
      { id: "tec-d4", q: "Cout estimatif par phase", p: "Montant communique par les concepteurs ou entreprises, sans calculer de rentabilite." },
      { id: "tec-d5", q: "Autonomie de la phase 1", p: "Preciser si elle peut fonctionner commercialement sans la phase 2." },
    ]},
  ]},
  { id: "budget", title: "04 | Budget d'investissement et depenses engagees", subtitle: "Le promoteur renseigne les montants issus des devis, contrats et estimations. Ne pas completer les postes par des projections.", blocks: [
    { title: "A. Validation du budget existant", rows: [
      { id: "bud-a1", q: "Budget de reference", p: "Confirmer ou corriger le budget de 21 182 282 466 FCFA TTC issu de l'estimation V7." },
      { id: "bud-a2", q: "Version et date du budget actualise", p: "Reference du document, date et auteur." },
      { id: "bud-a3", q: "Base fiscale des montants", p: "Preciser HT, TTC, TVA recuperable ou non recuperable selon le cas." },
      { id: "bud-a4", q: "Ecarts par rapport a l'estimation V7", p: "Decrire les postes modifies, supprimes ou ajoutes." },
      { id: "bud-a5", q: "Devis et marches signes", p: "Lister les contrats signes et leur montant." },
    ]},
    { title: "B. Postes complementaires a documenter", rows: [
      { id: "bud-b1", q: "Foncier et frais d'acquisition", p: "Prix d'achat, frais d'acte, droits, bornage et formalites." },
      { id: "bud-b2", q: "Etudes et autorisations non incluses", p: "Etudes complementaires, permis, audits et frais administratifs." },
      { id: "bud-b3", q: "Aleas et imprevus", p: "Provision prevue par le promoteur ou les concepteurs et justification." },
      { id: "bud-b4", q: "Frais financiers de construction", p: "Frais bancaires, commissions et interets deja estimes par les preteurs, le cas echeant." },
      { id: "bud-b5", q: "Preouverture et lancement", p: "Recrutement, formation, communication, marketing, tests et ouverture." },
      { id: "bud-b6", q: "Fonds de roulement initial", p: "Estimation documentee des besoins de tresorerie au demarrage." },
      { id: "bud-b7", q: "Autres depenses omises", p: "Tout poste necessaire a l'achevement et a la mise en exploitation." },
    ]},
    { title: "C. Depenses et engagements deja realises", rows: [
      { id: "bud-c1", q: "Depenses deja payees", p: "Montant, date, nature et justificatif." },
      { id: "bud-c2", q: "Avances versees", p: "Beneficiaire, montant, objet et solde a executer." },
      { id: "bud-c3", q: "Factures a payer", p: "Fournisseur, montant, echeance et nature." },
      { id: "bud-c4", q: "Engagements contractuels restant a payer", p: "Contrat, montant initial, paye et solde." },
      { id: "bud-c5", q: "Financement des depenses deja engagees", p: "Fonds propres, emprunts, avances d'actionnaires ou autres." },
    ]},
  ]},
  { id: "commercial", title: "05 | Donnees commerciales et d'exploitation", subtitle: "Collecte des hypotheses operationnelles communiquees par le promoteur. Le cabinet les analysera et les traduira ensuite.", blocks: [
    { title: "A. Positionnement et marche", rows: [
      { id: "com-a1", q: "Positionnement hotelier vise", p: "Categorie, niveau de gamme, experience client et clientele ciblee." },
      { id: "com-a2", q: "Clienteles cibles", p: "Tourisme local, clientele ivoirienne, regionale, internationale, entreprises, familles, groupes." },
      { id: "com-a3", q: "Etude de marche disponible", p: "Auteur, date, perimetre et principales conclusions ; joindre le rapport." },
      { id: "com-a4", q: "Concurrents identifies", p: "Etablissements comparables, localisation, categorie et elements de differenciation." },
      { id: "com-a5", q: "Saisonnalite connue ou anticipee", p: "Periodes de haute/basse saison, vacances, week-ends et evenements." },
      { id: "com-a6", q: "Strategie commerciale", p: "Canaux de distribution, agences, plateformes, partenariats et ventes directes." },
    ]},
    { title: "B. Hebergement hotelier", rows: [
      { id: "com-b1", q: "Nombre de chambres et suites", p: "Confirmer 83 chambres et 7 suites ou preciser le programme actualise." },
      { id: "com-b2", q: "Classement ou categorie visee", p: "Classement hotelier recherche ou niveau de service vise." },
      { id: "com-b3", q: "Tarifs envisages par categorie", p: "Prix public ou prix moyen envisage par type de chambre, en FCFA et en precisant les taxes." },
      { id: "com-b4", q: "Taux d'occupation envisage", p: "Hypotheses du promoteur par periode ou par annee, avec source ou justification." },
      { id: "com-b5", q: "Duree moyenne de sejour", p: "Duree envisagee et clientele concernee." },
      { id: "com-b6", q: "Date d'ouverture envisagee", p: "Date cible et eventuelle montee en puissance progressive." },
      { id: "com-b7", q: "Mode de gestion", p: "Gestion directe, contrat de management, franchise, bail ou autre." },
      { id: "com-b8", q: "Enseigne / operateur", p: "Nom de l'enseigne ou de l'operateur, si identifie, et etat des discussions." },
    ]},
    { title: "C. Parc aquatique et loisirs", rows: [
      { id: "com-c1", q: "Capacite d'accueil", p: "Capacite maximale journaliere et capacite autorisee, si connue." },
      { id: "com-c2", q: "Tarifs d'acces envisages", p: "Tarifs adultes, enfants, groupes, abonnements et clients de l'hotel." },
      { id: "com-c3", q: "Frequentation envisagee", p: "Nombre de visiteurs estime par jour ou periode, et methode/source de l'estimation." },
      { id: "com-c4", q: "Calendrier d'ouverture", p: "Jours et periodes d'exploitation envisages." },
      { id: "com-c5", q: "Mode d'exploitation", p: "Gestion directe, concession, operateur specialise ou autre." },
      { id: "com-c6", q: "Offres commerciales", p: "Pass journee, forfaits hotel + parc, abonnements, evenements et groupes." },
    ]},
    { title: "D. Restauration, seminaires et autres activites", rows: [
      { id: "com-d1", q: "Restaurants et points de vente", p: "Nombre, capacite, concept et mode de gestion de chaque point de vente." },
      { id: "com-d2", q: "Tarifs et ticket moyen envisages", p: "Prix ou panier moyen envisage par activite, avec base de calcul." },
      { id: "com-d3", q: "Seminaires et evenements", p: "Capacite des salles, types d'evenements, tarifs de location envisages." },
      { id: "com-d4", q: "Location / concession d'espaces", p: "Espaces concernes, loyers ou redevances envisages et statut des negociations." },
      { id: "com-d5", q: "Autres recettes envisagees", p: "Activites sportives, evenements, boutiques, services ou autres." },
      { id: "com-d6", q: "Partenariats commerciaux", p: "Agences, entreprises, organisateurs d'evenements, tour-operateurs et conventions envisagees." },
    ]},
    { title: "E. Charges operationnelles connues", rows: [
      { id: "com-e1", q: "Effectif cible", p: "Effectif envisage par service et statut permanent/saisonnier." },
      { id: "com-e2", q: "Politique de sous-traitance", p: "Securite, nettoyage, maintenance, restauration, espaces verts et autres." },
      { id: "com-e3", q: "Contrats d'approvisionnement", p: "Fournisseurs ou contrats deja identifies pour les achats importants." },
      { id: "com-e4", q: "Maintenance des equipements", p: "Contrats de maintenance, garanties et pieces de rechange prevues." },
      { id: "com-e5", q: "Eau et energie", p: "Besoins estimes, sources d'approvisionnement, solutions de secours et couts connus." },
      { id: "com-e6", q: "Assurances d'exploitation", p: "Polices envisagees ou devis disponibles." },
      { id: "com-e7", q: "Autres contraintes d'exploitation", p: "Licences, redevances, taxes, normes et obligations identifiees." },
    ]},
  ]},
  { id: "financement", title: "06 | Ressources, apports et financements envisages", subtitle: "Recueillir les ressources reellement disponibles, les engagements des actionnaires et les demarches deja entreprises.", blocks: [
    { title: "A. Apports du promoteur et des actionnaires", rows: [
      { id: "fin-a1", q: "Apports en numeraire deja verses", p: "Montants, dates, comptes beneficiaires et justificatifs." },
      { id: "fin-a2", q: "Apports en nature", p: "Foncier, etudes, equipements ou autres actifs ; preciser la valeur et le mode de valorisation." },
      { id: "fin-a3", q: "Apports complementaires envisages", p: "Montants, actionnaires concernes et calendrier de mise a disposition." },
      { id: "fin-a4", q: "Justificatifs de disponibilite", p: "Releves, attestations bancaires, decisions d'assemblee ou autres preuves." },
      { id: "fin-a5", q: "Engagement formel des actionnaires", p: "Decisions signees, lettres d'engagement ou proces-verbaux." },
    ]},
    { title: "B. Financements externes", rows: [
      { id: "fin-b1", q: "Banques deja approchees", p: "Nom de l'etablissement, interlocuteur, date et objet des echanges." },
      { id: "fin-b2", q: "Demandes de financement deposees", p: "Montant, instrument, duree demandee, date de depot et statut." },
      { id: "fin-b3", q: "Offres ou accords recus", p: "Montant, conditions, duree, differe, garanties et date de validite." },
      { id: "fin-b4", q: "Investisseurs ou fonds approches", p: "Nom, type d'investisseur, montant discute et statut des echanges." },
      { id: "fin-b5", q: "Partenaires strategiques", p: "Operateurs, partenaires industriels ou investisseurs potentiels." },
      { id: "fin-b6", q: "Subventions ou dispositifs publics", p: "Organisme, programme, montant sollicite/accorde et conditions." },
    ]},
    { title: "C. Preferences et contraintes de financement", rows: [
      { id: "fin-c1", q: "Montant de financement recherche par le promoteur", p: "Montant souhaite et postes que ce financement devrait couvrir." },
      { id: "fin-c2", q: "Instrument envisage", p: "Dette bancaire, prise de participation, quasi-fonds propres, credit-bail, financement mixte ou autre." },
      { id: "fin-c3", q: "Duree souhaitee", p: "Duree ou echeance souhaitee, si le promoteur a une preference." },
      { id: "fin-c4", q: "Differe souhaite", p: "Periode de differe souhaitee et justification operationnelle." },
      { id: "fin-c5", q: "Ouverture du capital", p: "Part du capital que le promoteur serait dispose a ceder, le cas echeant." },
      { id: "fin-c6", q: "Contraintes particulieres", p: "Exigences des actionnaires, limites de dilution, devise, calendrier ou autres." },
    ]},
    { title: "D. Suretes et garanties potentiellement mobilisables", rows: [
      { id: "fin-d1", q: "Foncier et actifs immobiliers", p: "Actifs disponibles, proprietaire, valeur estimee et charges existantes." },
      { id: "fin-d2", q: "Autres actifs mobilisables", p: "Equipements, depots, titres ou autres actifs." },
      { id: "fin-d3", q: "Garanties personnelles ou institutionnelles", p: "Cautions ou garanties envisagees, sans presumer de leur disponibilite." },
      { id: "fin-d4", q: "Recettes et contrats", p: "Contrats ou flux pouvant eventuellement faire l'objet d'une domiciliation ou delegation." },
      { id: "fin-d5", q: "Suretes deja consenties", p: "Nature, beneficiaire, montant garanti et actif concerne." },
    ]},
  ]},
  { id: "organisation", title: "07 | Gouvernance, ressources humaines et risques", subtitle: "Organisation du projet, futur fonctionnement et risques identifies par le promoteur.", blocks: [
    { title: "A. Gouvernance et organisation", rows: [
      { id: "org-a1", q: "Organisation de la societe de projet", p: "Organigramme actuel et responsabilites des dirigeants." },
      { id: "org-a2", q: "Comite de pilotage du projet", p: "Membres, frequence des reunions et modalites de decision." },
      { id: "org-a3", q: "Responsable de realisation", p: "Nom, experience et responsabilites." },
      { id: "org-a4", q: "Responsable de l'exploitation future", p: "Nom ou profil recherche, si identifie." },
      { id: "org-a5", q: "Societe d'exploitation", p: "Existante ou a creer ; lien avec la societe proprietaire." },
      { id: "org-a6", q: "Contrats de gestion ou d'exploitation", p: "Contrats signes, lettres d'intention ou discussions en cours." },
    ]},
    { title: "B. Ressources humaines", rows: [
      { id: "org-b1", q: "Effectifs previsionnels", p: "Effectif envisage a l'ouverture, par fonction et par activite." },
      { id: "org-b2", q: "Recrutement et formation", p: "Calendrier, prestataires et programmes de formation envisages." },
      { id: "org-b3", q: "Organisation des fonctions cles", p: "Direction, reception, hebergement, restauration, parc aquatique, maintenance, securite et commercial." },
      { id: "org-b4", q: "Recours a des prestataires", p: "Fonctions externalisees et prestataires identifies." },
    ]},
    { title: "C. Risques et mesures de maitrise", rows: [
      { id: "org-c1", q: "Risques fonciers et juridiques", p: "Litiges, propriete, servitudes, autorisations et contraintes identifies." },
      { id: "org-c2", q: "Risques environnementaux et climatiques", p: "Erosion, inondation, submersion, gestion des eaux, biodiversite et mesures prevues." },
      { id: "org-c3", q: "Risques techniques", p: "Sols, acces, reseaux, approvisionnement, equipements importes et delais." },
      { id: "org-c4", q: "Risques de construction", p: "Disponibilite des entreprises, inflation des couts, retards et garanties contractuelles." },
      { id: "org-c5", q: "Risques commerciaux", p: "Concurrence, saisonnalite, clientele cible et strategie de commercialisation." },
      { id: "org-c6", q: "Risques d'exploitation", p: "Personnel, maintenance, energie, eau, securite et continuite de service." },
      { id: "org-c7", q: "Mesures de mitigation", p: "Actions prevues, responsables et niveau de mise en oeuvre." },
    ]},
  ]},
];

const KNOWN = [
  { el: "Localisation", info: "Assinie, route d'Assinie-Mafia, Cote d'Ivoire" },
  { el: "Programme hotelier", info: "83 chambres et 7 suites, soit 90 unites" },
  { el: "Programme de loisirs", info: "Parc aquatique et equipements de loisirs" },
  { el: "Restauration / evenements", info: "Restaurant, food court, kiosques et salle de seminaires" },
  { el: "Surface batie annoncee", info: "7 164 m2 environ" },
  { el: "Surfaces exterieures annoncees", info: "61 668 m2 environ" },
  { el: "Budget estimatif general", info: "21 182 282 466 FCFA TTC" },
  { el: "Estimation de reference", info: "Koffi & Diabate Architectes, estimation sommaire V7, novembre 2026" },
  { el: "Phasage", info: "Certains equipements apparaissent en phase 2 dans le tableau des surfaces" },
];

const STORAGE_KEY = "azule-fiche-collecte-v2";

export default function FicheCollecteView() {
  const { project } = useAzuleStore();
  const [active, setActive] = useState("guide");
  const [responses, setResponses] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
  });

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(responses)); } catch {} }, [responses]);

  const totalRows = useMemo(() => SECTIONS.reduce((s, sec) => s + sec.blocks.reduce((a, b) => a + b.rows.length, 0), 0) + KNOWN.length, []);
  const filled = useMemo(() => Object.values(responses).filter((v) => v && v.trim() !== "").length, [responses]);
  const progress = totalRows > 0 ? Math.round((filled / totalRows) * 100) : 0;

  const setResp = (id: string, v: string) => setResponses((prev) => ({ ...prev, [id]: v }));

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ projet: project.meta.name, date: new Date().toISOString(), reponses: responses }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "fiche-collecte-azule-assinie.json"; a.click(); URL.revokeObjectURL(url);
  };

  const section = SECTIONS.find((s) => s.id === active) || SECTIONS[0];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: 20 }}>
      <PageHeader title="Fiche de Collecte Promoteur - AZULE ASSINIE" subtitle={`${project.meta.name} - ${project.meta.location} · Meme structure que le fichier Excel · Les cellules jaune pale sont a renseigner par le promoteur`} />
      <div style={{ display: "flex", gap: 12, alignItems: "center", background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: "12px 16px" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Progression {progress}% - {filled}/{totalRows} reponses remplies</div>
          <div style={{ height: 8, background: "#F1F5F9", borderRadius: 99, marginTop: 6, overflow: "hidden" }}><div style={{ width: `${progress}%`, height: "100%", background: "#C9A86A", borderRadius: 99 }} /></div>
        </div>
        <button onClick={exportJSON} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#0F2340", color: "#fff", fontSize: 13 }}>Exporter les reponses</button>
        <button onClick={() => { if (confirm("Effacer toutes les reponses de la fiche ?")) setResponses({}); }} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", fontSize: 13 }}>Effacer</button>
      </div>

      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        <div style={{ width: 300, flexShrink: 0, background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 12, position: "sticky", top: 16 }}>
          {SECTIONS.map((s) => {
            const count = s.blocks.reduce((a, b) => a + b.rows.length, 0);
            const done = s.blocks.flatMap((b) => b.rows).filter((r) => responses[r.id]?.trim()).length;
            return (
              <button key={s.id} onClick={() => setActive(s.id)} style={{ width: "100%", textAlign: "left", padding: "10px 12px", borderRadius: 8, border: "none", background: active === s.id ? "#0F2340" : "transparent", color: active === s.id ? "#fff" : "#0F2340", cursor: "pointer", marginBottom: 4 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{s.title}</div>
                <div style={{ fontSize: 11, opacity: 0.7 }}>{s.id === "guide" ? "Consignes + donnees connues" : `${done}/${count} remplies`}</div>
              </button>
            );
          })}
          <p style={{ fontSize: 11, color: "#64748B", marginTop: 12 }}>Sauvegarde automatique dans le navigateur. Si une info n'est pas disponible, inscrire « A confirmer » ou « Non disponible ».</p>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
          {active === "guide" ? (
            <>
              <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
                <h2 style={{ margin: "0 0 8px 0", fontSize: 16 }}>Objet du document</h2>
                <p style={{ fontSize: 13, color: "#475569", margin: 0 }}>Ce classeur vise a recueillir les informations juridiques, foncieres, techniques, commerciales et financieres factuelles du projet. Les projections financieres et les analyses seront realisees par le cabinet a partir de ces informations.</p>
              </div>
              <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
                <h2 style={{ margin: "0 0 12px 0", fontSize: 16 }}>Consignes de remplissage</h2>
                <div style={{ fontSize: 13, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div><strong>1. Renseigner</strong> - Completer les cellules jaune pale. Si une information n'est pas disponible, inscrire « A confirmer » ou « Non disponible ».</div>
                  <div><strong>2. Justifier</strong> - Joindre les pieces justificatives demandees.</div>
                  <div><strong>3. Distinguer</strong> - Preciser si une information est confirmee, estimative, en cours de validation ou simplement envisagee.</div>
                  <div><strong>4. Montants</strong> - Indiquer la devise, preciser HT ou TTC et joindre les devis ou justificatifs correspondants.</div>
                  <div><strong>5. Previsions</strong> - Fournir les hypotheses commerciales et operationnelles envisagees par le promoteur.</div>
                  <div><strong>6. Confidentialite</strong> - Les informations sont destinees a l'analyse du projet et a la preparation de son dossier de financement.</div>
                </div>
              </div>
              <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
                <h2 style={{ margin: "0 0 12px 0", fontSize: 16 }}>Donnees du projet deja communiquees, a confirmer par le promoteur</h2>
                <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
                  <thead><tr style={{ textAlign: "left", color: "#64748B" }}><th style={{ padding: "8px 6px", width: "22%" }}>Element</th><th style={{ padding: "8px 6px", width: "34%" }}>Information connue</th><th style={{ padding: "8px 6px", width: "22%" }}>Validation du promoteur</th><th style={{ padding: "8px 6px", width: "22%" }}>Correction / precision</th></tr></thead>
                  <tbody>{KNOWN.map((k, i) => (
                    <tr key={i} style={{ borderTop: "1px solid #F1F5F9" }}>
                      <td style={{ padding: "6px" }}><strong>{k.el}</strong></td>
                      <td style={{ padding: "6px" }}>{k.info}</td>
                      <td style={{ padding: "4px" }}><textarea value={responses[`guide-val-${i}`] || ""} onChange={(e) => setResp(`guide-val-${i}`, e.target.value)} placeholder="Confirme / A confirmer" style={{ width: "100%", minHeight: 44, background: "#FFFEF0", border: "1px solid #E2E8F0", borderRadius: 8, padding: "6px 8px", fontSize: 12 }} /></td>
                      <td style={{ padding: "4px" }}><textarea value={responses[`guide-cor-${i}`] || ""} onChange={(e) => setResp(`guide-cor-${i}`, e.target.value)} placeholder="Correction..." style={{ width: "100%", minHeight: 44, background: "#FFFEF0", border: "1px solid #E2E8F0", borderRadius: 8, padding: "6px 8px", fontSize: 12 }} /></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
                <h2 style={{ margin: "0 0 8px 0", fontSize: 16 }}>Pieces justificatives a joindre</h2>
                <p style={{ fontSize: 13, color: "#475569" }}>Extrait RCCM, Statuts, Titre foncier / ACD, Plans / Permis, Devis / Marches, Releves bancaires / Attestations, Etude de marche, Rapports d'etudes (geotechnique, topographie, EIES). Cocher dans chaque section la piece jointe correspondante et indiquer son nom de fichier dans la reponse.</p>
              </div>
            </>
          ) : (
            <>
              <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: "12px 16px" }}>
                <h2 style={{ margin: 0, fontSize: 16 }}>{section.title}</h2>
                <p style={{ fontSize: 12, color: "#64748B", margin: "6px 0 0 0" }}>{section.subtitle}</p>
              </div>
              {section.blocks.map((block) => (
                <div key={block.title} style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
                  <h3 style={{ margin: "0 0 12px 0", fontSize: 14 }}>{block.title}</h3>
                  <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
                    <thead><tr style={{ textAlign: "left", color: "#64748B" }}><th style={{ padding: "8px 6px", width: "26%" }}>Information demandee</th><th style={{ padding: "8px 6px", width: "36%" }}>Precisions / elements attendus</th><th style={{ padding: "8px 6px", width: "38%" }}>Reponse du promoteur</th></tr></thead>
                    <tbody>{block.rows.map((r) => (
                      <tr key={r.id} style={{ borderTop: "1px solid #F1F5F9", verticalAlign: "top" }}>
                        <td style={{ padding: "8px 6px" }}><strong>{r.q}</strong></td>
                        <td style={{ padding: "8px 6px", color: "#475569" }}>{r.p}</td>
                        <td style={{ padding: "4px" }}><textarea value={responses[r.id] || ""} onChange={(e) => setResp(r.id, e.target.value)} placeholder="A renseigner par le promoteur..." style={{ width: "100%", minHeight: 56, background: "#FFFEF0", border: "1px solid #E2E8F0", borderRadius: 8, padding: "8px", fontSize: 12, resize: "vertical" }} /></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              ))}
            </>
          )}
          <div style={{ background: "#FFFEF0", border: "1px solid #FDE68A", borderRadius: 12, padding: "12px 16px", fontSize: 12, color: "#92400E" }}>
            <strong>Note :</strong> Cette fiche est une collecte factuelle. Le cabinet analysera les reponses et les traduira ensuite dans le modele (Programme, Budget, Financement, Exploitation). Aucun calcul de rentabilite n'est fait dans cette fiche.
          </div>
        </div>
      </div>
    </div>
  );
}

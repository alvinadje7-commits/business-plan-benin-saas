export default function ResumeExecutif(props: any) {
  const { info, fiche } = props;
  const pays = (info as any).pays || (typeof fiche !== "undefined" && fiche?.pays) || "Bénin";
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  const actionnaires = (info.shareholders || []).map((s: any) => s.name).filter(Boolean).join(", ");
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        Le projet <strong>{v(info.projectName)}</strong> est porté à <strong>{v(info.location)}</strong>, {v(pays)}, dans le secteur <strong>{fiche.secteur}</strong> ({v(fiche.variante)}).
        Il consiste en <strong>{v(info.programmeType)}</strong>. {v(info.summary)}
        Le besoin total est de <strong>{fmt(fiche.investissementTotal)}</strong>, pour un chiffre d'affaires annuel attendu de <strong>{fmt(fiche.caAnnuel)}</strong>.
        Le financement sollicité est de <strong>{fmt(fiche.montantFinancement)}</strong>, sur <strong>{fiche.dureeMois} mois</strong> dont <strong>{fiche.differeMois} mois de différé</strong>, au taux de <strong>{fiche.taux} %</strong>, avec un apport de <strong>{fmt(fiche.apport)}</strong>.
      </p>
      <div>
        <h3 className="font-bold text-base mb-1">1. Le projet et le site</h3>
        <p>Site : {v(info.terrainAdresse)} - Superficie : {v(info.terrainSurface)} - Statut : {v(info.terrainStatut)}.</p>
        <p>Prix acquisition : {v(info.terrainPrix)} - Déjà payé : {v(info.terrainPaye)}.</p>
        <p>Accès et viabilisation : {v(info.terrainViabilisation)}</p>
        <p>Programme : {v(info.programmeLogements)}</p>
        <p>Commerces / équipements : {v(info.programmeCommerces)}</p>
        <p>Bureaux : {v(info.programmeBureaux)} - Parking / capacité : {v(info.programmeParking)} - Surface bâtie : {v(info.programmeSurfaceBatie)} - Standing : {v(info.programmeStanding)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">2. Le promoteur et la société</h3>
        <p>Promoteur : {v(info.promoterName)} - Rôle actuel : {v(info.currentRole)}</p>
        <p>Expérience : {v(info.experience)}</p>
        <p>Forme juridique : {v(info.legalForm)} - Capital : {fmt(info.capital || 0)} - Actionnaires : {v(actionnaires)}</p>
        <p>RCCM : {v(info.rccm)} - IFU : {v(info.ifu)} - Adresse : {v(info.address)}</p>
        <p>Activité de la société : {v(info.companyActivity)} - Création : {v(info.companyCreationDate)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">3. Le marché et la commercialisation</h3>
        <p>Clients cibles : {v(info.clientsCibles)}</p>
        <p>Prix de vente / location : {v(info.prixVenteLocation)}</p>
        <p>Pré-commercialisation : {v(info.preCommercialisation)}</p>
        <p>Concurrents : {v(info.concurrents)}</p>
        <p>Avantage distinctif : {v(info.avantageDistinctif)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">4. Le modèle économique</h3>
        <p>Chiffre d'affaires annuel attendu : {fmt(fiche.caAnnuel)} - Revenus par pôle : {v(info.revenusParPole)}</p>
        <p>Taux d'occupation / utilisation : {v(info.tauxOccupation)} - Charges principales : {v(info.chargesPrincipales)}</p>
        <p>Les chiffres ci-dessus sont verrouillés sur le modèle. Toute modification dans Hypothèses, Investissements ou Financement se répercute ici.</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">5. Le plan de financement</h3>
        <p>Investissement total : {fmt(fiche.investissementTotal)} - Apport : {fmt(fiche.apport)} - Financement sollicité : {fmt(fiche.montantFinancement)}</p>
        <p>Durée : {fiche.dureeMois} mois - Différé : {fiche.differeMois} mois - Taux : {fiche.taux} % - TRI cible : {fiche.triCible} %</p>
        <p>Détail apport : {v(info.apportDetail)} - Autres financements : {v(info.autresFinancements)}</p>
        <p>Garanties proposées : {v(info.garantiesProposees)} - Sûretés en place : {v(info.suretesEnPlace)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">6. Les partenaires</h3>
        <p>Architecte / BET : {v(info.architecteBet)} - Entreprise de construction : {v(info.entrepriseConstruction)}</p>
        <p>Commercialisateur : {v(info.commercialisateur)} - Banque partenaire : {v(info.banquePartenaire)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">7. Avancement et prochaines étapes</h3>
        <p>Permis / autorisation : {v(info.permisStatut)} - Date : {v(info.permisDate)}</p>
        <p>Études : {v(info.etudesStatut)}</p>
        <p>Début travaux / mise en place : {v(info.travauxDebut)} - Durée : {v(info.travauxDuree)} - Livraison / ouverture : {v(info.livraisonPrevue)} - Avancement : {v(info.avancementPct)}</p>
        <p>Documents disponibles : {v(info.documentsDisponibles)}</p>
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">Conclusion - Demande</h3>
        <p>Le projet {v(info.projectName)} sollicite un financement de {fmt(fiche.montantFinancement)} sur {fiche.dureeMois} mois, dont {fiche.differeMois} mois de différé, au taux de {fiche.taux} %. L'apport du promoteur est de {fmt(fiche.apport)}. Ce résumé est la référence. Les sections 2 à 10 de la Note doivent rester cohérentes avec ces chiffres et ces faits. Tout fait manquant est indiqué À confirmer et doit être complété dans Infos Générales, pas inventé.</p>
        <p className="text-xs text-slate-500 mt-2">Fiscalité : {fiche.fiscalite} - Devise : {fiche.devise}</p>
      </div>
    </div>
  );
}

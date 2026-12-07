export default function TransactionModele(props: any) {
  const { info, fiche } = props;
  const pays = (info as any).pays || (typeof fiche !== "undefined" && fiche?.pays) || "Bénin";
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        La transaction consiste à financer la réalisation du projet <strong>{v(info.projectName)}</strong>, à <strong>{v(info.location)}</strong>, {v(pays)},
        dans le secteur <strong>{fiche.secteur}</strong>. Le modèle économique repose sur <strong>{v(info.programmeType)}</strong>,
        avec un chiffre d'affaires annuel attendu de <strong>{fmt(fiche.caAnnuel)}</strong>.
      </p>
      <div>
        <h3 className="font-bold text-base mb-1">1. Mécanisme de la transaction</h3>
        <p>Site : {v(info.terrainAdresse)} - Superficie : {v(info.terrainSurface)} - Statut : {v(info.terrainStatut)}</p>
        <p>Programme : {v(info.programmeLogements)}</p>
        <p>Commerces / équipements : {v(info.programmeCommerces)} - Bureaux : {v(info.programmeBureaux)} - Parking / capacité : {v(info.programmeParking)}</p>
        <p>Avancement : {v(info.avancementPct)} - Permis : {v(info.permisStatut)} - Livraison / ouverture : {v(info.livraisonPrevue)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">2. Modèle économique et flux</h3>
        <p>Revenus par pôle : {v(info.revenusParPole)}</p>
        <p>Prix de vente / location : {v(info.prixVenteLocation)}</p>
        <p>Clients cibles : {v(info.clientsCibles)} - Pré-commercialisation : {v(info.preCommercialisation)}</p>
        <p>Taux d'occupation / utilisation : {v(info.tauxOccupation)} - Charges principales : {v(info.chargesPrincipales)}</p>
        <p>Chiffre d'affaires annuel attendu : {fmt(fiche.caAnnuel)} - Investissement total : {fmt(fiche.investissementTotal)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">3. Flux de la transaction</h3>
        <p>1. Apport promoteur : {fmt(fiche.apport)} - Détail : {v(info.apportDetail)}</p>
        <p>2. Financement sollicité : {fmt(fiche.montantFinancement)} - Durée : {fiche.dureeMois} mois - Différé : {fiche.differeMois} mois - Taux : {fiche.taux} %</p>
        <p>3. Réalisation : travaux / mise en place, début : {v(info.travauxDebut)} - Durée : {v(info.travauxDuree)}</p>
        <p>4. Exploitation : revenus, charges, remboursement du financement sur la durée.</p>
        <p>Partenaires du flux : Architecte / BET : {v(info.architecteBet)} - Construction : {v(info.entrepriseConstruction)} - Commercialisateur : {v(info.commercialisateur)} - Banque : {v(info.banquePartenaire)}</p>
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">Cohérence</h3>
        <p>Les chiffres sont les mêmes que dans le Résumé, section 1, et la section 2, Besoin de financement. Avantage distinctif : {v(info.avantageDistinctif)} - Concurrents : {v(info.concurrents)}</p>
      </div>
    </div>
  );
}

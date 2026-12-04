export default function MarcheContexte(props: any) {
  const { info, fiche } = props;
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        Le projet <strong>{v(info.projectName)}</strong> s'inscrit à <strong>{v(info.location)}</strong>, <strong>{v(fiche.pays)}</strong>,
        dans le secteur <strong>{fiche.secteur}</strong> ({v(fiche.variante)}). Chiffre d'affaires annuel attendu : <strong>{fmt(fiche.caAnnuel)}</strong>.
      </p>
      <div>
        <h3 className="font-bold text-base mb-1">1. Contexte pays - Bénin</h3>
        <p>Pays : {v(fiche.pays)} - Ville : {v(info.location)} - Devise : {fiche.devise} - Fiscalité : {fiche.fiscalite}</p>
        <p>Cadre : Droit OHADA. Les données macro, taux de croissance, inflation, et contexte sectoriel doivent être sourcés et datés, avec la source indiquée. Aucun chiffre macro n'est inventé ici.</p>
        <p className="text-xs text-slate-500 mt-1">Recherche IA à compléter : source, date, lien. À valider humainement avant envoi banque.</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">2. Étude de marché - Données du promoteur</h3>
        <p>Clients cibles : {v(info.clientsCibles)}</p>
        <p>Prix de vente / location : {v(info.prixVenteLocation)}</p>
        <p>Pré-commercialisation déjà faite : {v(info.preCommercialisation)}</p>
        <p>Concurrents directs : {v(info.concurrents)}</p>
        <p>Avantage distinctif : {v(info.avantageDistinctif)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">3. Programme et offre face au marché</h3>
        <p>Programme : {v(info.programmeType)} - {v(info.programmeLogements)}</p>
        <p>Commerces / équipements : {v(info.programmeCommerces)} - Standing : {v(info.programmeStanding)}</p>
        <p>Revenus par pôle : {v(info.revenusParPole)} - Taux d'occupation / utilisation : {v(info.tauxOccupation)}</p>
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded p-3">
        <h3 className="font-bold text-base mb-1">Recherche IA à compléter, source datée</h3>
        <p>Taille du marché, croissance du secteur, demande à {v(info.location)}, prix du marché, barrières d'entrée. Chaque affirmation doit avoir une source et une date. Sans source, elle reste À confirmer et n'entre pas dans la Note finale.</p>
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">Cohérence</h3>
        <p>Les faits marché ci-dessus sont les mêmes que dans le Résumé, section 1, et la section 4, Modèle économique. Investissement : {fmt(fiche.investissementTotal)} - Financement : {fmt(fiche.montantFinancement)}.</p>
      </div>
    </div>
  );
}

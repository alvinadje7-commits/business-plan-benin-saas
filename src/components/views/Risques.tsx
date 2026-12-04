export default function Risques(props: any) {
  const { info, fiche } = props;
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        Les risques ci-dessous sont déduits du marché et de la transaction du projet <strong>{v(info.projectName)}</strong>, à <strong>{v(info.location)}</strong>.
        Chaque risque a une mitigation tirée des faits. Sans fait, il reste À confirmer, il n'est pas inventé.
      </p>
      <div>
        <h3 className="font-bold text-base mb-1">1. Risque foncier / site</h3>
        <p>Risque : Statut foncier incertain, site non payé ou non viabilisé.</p>
        <p>Fait : Statut : {v(info.terrainStatut)} - Déjà payé : {v(info.terrainPaye)} - Viabilisation : {v(info.terrainViabilisation)}</p>
        <p>Mitigation : {v(info.garantiesProposees)} - Sûretés : {v(info.suretesEnPlace)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">2. Risque autorisation / permis</h3>
        <p>Risque : Permis ou autorisation non obtenu, retard de démarrage.</p>
        <p>Fait : Permis : {v(info.permisStatut)} - Date : {v(info.permisDate)} - Études : {v(info.etudesStatut)}</p>
        <p>Mitigation : Partenaire conception : {v(info.architecteBet)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">3. Risque réalisation / retard</h3>
        <p>Risque : Retard travaux / mise en place, dépassement coût.</p>
        <p>Fait : Début : {v(info.travauxDebut)} - Durée : {v(info.travauxDuree)} - Avancement : {v(info.avancementPct)} - Livraison : {v(info.livraisonPrevue)}</p>
        <p>Mitigation : Entreprise : {v(info.entrepriseConstruction)} - Investissement total : {fmt(fiche.investissementTotal)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">4. Risque commercial / marché</h3>
        <p>Risque : Demande plus faible, prix sous pression, concurrence.</p>
        <p>Fait : Clients : {v(info.clientsCibles)} - Prix : {v(info.prixVenteLocation)} - Concurrents : {v(info.concurrents)} - Pré-commercialisation : {v(info.preCommercialisation)}</p>
        <p>Mitigation : Avantage distinctif : {v(info.avantageDistinctif)} - Commercialisateur : {v(info.commercialisateur)} - Taux occupation : {v(info.tauxOccupation)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">5. Risque financier</h3>
        <p>Risque : Capacité de remboursement, taux, durée, apport insuffisant.</p>
        <p>Fait : Investissement : {fmt(fiche.investissementTotal)} - Apport : {fmt(fiche.apport)} - Financement : {fmt(fiche.montantFinancement)} - Durée : {fiche.dureeMois} mois - Différé : {fiche.differeMois} mois - Taux : {fiche.taux} % - CA annuel : {fmt(fiche.caAnnuel)}</p>
        <p>Mitigation : Détail apport : {v(info.apportDetail)} - Garanties : {v(info.garantiesProposees)} - Banque : {v(info.banquePartenaire)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">6. Risque exploitation</h3>
        <p>Risque : Charges plus élevées, exploitation dégradée.</p>
        <p>Fait : Charges principales : {v(info.chargesPrincipales)} - Revenus par pôle : {v(info.revenusParPole)}</p>
        <p>Mitigation : À confirmer dans Hypothèses, charges et saisonnalité, pas inventé ici.</p>
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">Cohérence</h3>
        <p>Les faits ci-dessus sont les mêmes que dans le Résumé, section 1, et les sections 2 à 6. Fiscalité : {fiche.fiscalite}.</p>
      </div>
    </div>
  );
}

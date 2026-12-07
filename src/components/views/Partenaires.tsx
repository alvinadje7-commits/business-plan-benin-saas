export default function Partenaires(props: any) {
  const { info, fiche } = props;
  const pays = (info as any).pays || (typeof fiche !== "undefined" && fiche?.pays) || "Bénin";
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        Le projet <strong>{v(info.projectName)}</strong>, à <strong>{v(info.location)}</strong>, {v(pays)}, s'appuie sur des partenaires identifiés pour la conception,
        la réalisation, la commercialisation et le financement. Investissement total : <strong>{fmt(fiche.investissementTotal)}</strong>.
      </p>
      <div>
        <h3 className="font-bold text-base mb-1">1. Maître d'oeuvre - Conception</h3>
        <p>Architecte / BET : {v(info.architecteBet)}</p>
        <p>Études : {v(info.etudesStatut)} - Permis / autorisation : {v(info.permisStatut)} - Date : {v(info.permisDate)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">2. Réalisation - Construction / Mise en place</h3>
        <p>Entreprise de construction / mise en place : {v(info.entrepriseConstruction)}</p>
        <p>Début travaux / mise en place : {v(info.travauxDebut)} - Durée : {v(info.travauxDuree)} - Livraison / ouverture : {v(info.livraisonPrevue)} - Avancement : {v(info.avancementPct)}</p>
        <p>Site : {v(info.terrainAdresse)} - Superficie : {v(info.terrainSurface)} - Viabilisation : {v(info.terrainViabilisation)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">3. Partenaires commerciaux</h3>
        <p>Commercialisateur : {v(info.commercialisateur)}</p>
        <p>Clients cibles : {v(info.clientsCibles)} - Prix : {v(info.prixVenteLocation)} - Pré-commercialisation : {v(info.preCommercialisation)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">4. Partenaire financier</h3>
        <p>Banque partenaire : {v(info.banquePartenaire)}</p>
        <p>Financement sollicité : {fmt(fiche.montantFinancement)} - Apport : {fmt(fiche.apport)} - Durée : {fiche.dureeMois} mois - Différé : {fiche.differeMois} mois - Taux : {fiche.taux} %</p>
        <p>Garanties proposées : {v(info.garantiesProposees)} - Sûretés en place : {v(info.suretesEnPlace)}</p>
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">Cohérence</h3>
        <p>Les partenaires ci-dessus sont les mêmes que dans le Résumé, section 1. Tout partenaire manquant est indiqué À confirmer et doit être complété dans Infos Générales, section Partenaires, pas inventé.</p>
      </div>
    </div>
  );
}

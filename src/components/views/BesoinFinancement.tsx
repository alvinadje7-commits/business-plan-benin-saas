export default function BesoinFinancement(props: any) {
  const { info, fiche, investments } = props;
  const pays = (info as any).pays || (typeof fiche !== "undefined" && fiche?.pays) || "Bénin";
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        Le projet <strong>{v(info.projectName)}</strong>, porté à <strong>{v(info.location)}</strong>, {v(pays)}, par <strong>{v(info.promoterName)}</strong>,
        sollicite un financement de <strong>{fmt(fiche.montantFinancement)}</strong> pour un besoin total de <strong>{fmt(fiche.investissementTotal)}</strong>.
        L'apport du promoteur est de <strong>{fmt(fiche.apport)}</strong>. Le solde est couvert par le financement sollicité.
      </p>
      <div>
        <h3 className="font-bold text-base mb-1">1. Contexte</h3>
        <p>Secteur : {fiche.secteur} ({v(fiche.variante)}) - Ville : {v(info.location)} - Pays : {v(fiche.pays)}</p>
        <p>Société : {v(info.projectName)} - Forme : {v(info.legalForm)} - RCCM : {v(info.rccm)} - IFU : {v(info.ifu)}</p>
        <p>Programme : {v(info.programmeType)} - Site : {v(info.terrainAdresse)} - Superficie : {v(info.terrainSurface)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">2. Objet du financement</h3>
        <p>Le financement couvre l'investissement total, composé comme suit, depuis la feuille Investissements :</p>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          {(investments || []).map((inv: any) => (
            <li key={inv.id}>{v(inv.label)} - {fmt(inv.cost || 0)} - Durée : {v(String(inv.duration || ""))} ans</li>
          ))}
          {(!investments || investments.length === 0) && <li>À confirmer - Aucun investissement renseigné</li>}
        </ul>
        <p className="mt-2">Total investissement : {fmt(fiche.investissementTotal)}</p>
        <p>Avancement : {v(info.avancementPct)} - Permis : {v(info.permisStatut)} - Études : {v(info.etudesStatut)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">3. Proposition de financement</h3>
        <p>Montant sollicité : {fmt(fiche.montantFinancement)} - Apport : {fmt(fiche.apport)} - Durée : {fiche.dureeMois} mois - Différé : {fiche.differeMois} mois - Taux : {fiche.taux} %</p>
        <p>Détail apport : {v(info.apportDetail)} - Autres financements : {v(info.autresFinancements)}</p>
        <p>Banque partenaire : {v(info.banquePartenaire)} - Garanties proposées : {v(info.garantiesProposees)} - Sûretés en place : {v(info.suretesEnPlace)}</p>
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">Cohérence avec le Résumé</h3>
        <p>Les chiffres ci-dessus sont les mêmes que dans le Résumé exécutif, section 1, référence. Chiffre d'affaires annuel attendu : {fmt(fiche.caAnnuel)}. Fiscalité : {fiche.fiscalite} - Devise : {fiche.devise}. Tout écart est une incohérence à corriger dans le modèle, pas dans la Note.</p>
      </div>
    </div>
  );
}

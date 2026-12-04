export default function Projections(props: any) {
  const { info, fiche, hypotheses, financement, investments } = props;
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  const caMensuel = hypotheses?.caMensuel || 0;
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        Les projections du projet <strong>{v(info.projectName)}</strong> sont issues du modèle, feuilles Hypothèses, Investissements et Financement.
        Elles sont verrouillées. La Note ne recalcule pas, elle reprend. Chiffre d'affaires annuel : <strong>{fmt(fiche.caAnnuel)}</strong>.
      </p>
      <div>
        <h3 className="font-bold text-base mb-1">1. Hypothèses</h3>
        <p>CA mensuel : {fmt(caMensuel)} - CA annuel : {fmt(fiche.caAnnuel)}</p>
        <p>Croissance A2 : {v(String(hypotheses?.croissanceA2 ?? ""))} % - Croissance A3 : {v(String(hypotheses?.croissanceA3 ?? ""))} % - Durée d'étude : {v(String(hypotheses?.dureeEtude ?? ""))} ans</p>
        <p>Masse salariale annuelle : {fmt(hypotheses?.masseSalariale || 0)} - Charges externes : {v(String(hypotheses?.pctChargesExt ?? ""))} % du CA</p>
        <p>Revenus par pôle : {v(info.revenusParPole)} - Taux d'occupation : {v(info.tauxOccupation)} - Charges principales : {v(info.chargesPrincipales)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">2. Besoins - Investissements</h3>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          {(investments || []).map((inv: any) => (
            <li key={inv.id}>{v(inv.label)} - {fmt(inv.cost || 0)} - Durée : {v(String(inv.duration || ""))} ans</li>
          ))}
          {(!investments || investments.length === 0) && <li>À confirmer</li>}
        </ul>
        <p className="mt-2">Total investissement : {fmt(fiche.investissementTotal)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">3. Financement et remboursement</h3>
        <p>Apport : {fmt(fiche.apport)} - Financement : {fmt(fiche.montantFinancement)} - Durée : {fiche.dureeMois} mois - Différé : {fiche.differeMois} mois - Taux : {fiche.taux} %</p>
        <p>Banque : {v(info.banquePartenaire)} - Détail apport : {v(info.apportDetail)}</p>
        <p>TRI cible : {fiche.triCible} % - Fiscalité : {fiche.fiscalite}</p>
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">4. Compte de résultat et trésorerie - Voir onglet Résultats</h3>
        <p>Le compte de résultat détaillé, la trésorerie mois par mois, et les KPI, TRI, VAN, DSCR, sont calculés dans l'onglet Résultats du modèle. Ils doivent être identiques aux chiffres ci-dessus. Si l'onglet Résultats change, cette section change, car elle lit le même store.</p>
        <p className="text-xs text-slate-500 mt-2">Ne pas recopier de chiffres à la main ici. Source unique : le modèle.</p>
      </div>
    </div>
  );
}

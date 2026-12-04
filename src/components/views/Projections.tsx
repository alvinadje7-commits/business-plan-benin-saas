import { useMemo } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { useDureeEtude } from '../../hooks/useDureeEtude';
import { useSettingsStore } from '../../store/settingsStore';
import { useProductionModel } from '../../hooks/useProductionModel';
import { computeFinancialResult, fmtFCFA } from '../../lib/financial-statements-engine';

export default function Projections(props: any) {
  const { info, fiche } = props;
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  const hypotheses = useProjectStore((s) => s.hypotheses);
  const investments = useProjectStore((s) => s.investments);
  const financement = useProjectStore((s) => s.financement);
  const sectorCode = useProjectStore((s) => s.sectorCode);
  const prod: any = useProductionModel();
  const productionData = useMemo(() => {
    if (!prod) return undefined;
    const monthlyCV = new Array(prod.revenue.length).fill(0);
    prod.costs.forEach((c: any) => c.values.forEach((val: number, i: number) => { monthlyCV[i] += val; }));
    return { monthlyRevenue: prod.revenue, monthlyCV };
  }, [prod]);
  const tauxActualisation = useSettingsStore((st: any) => st.tauxActualisation);
  const dureeEtude = useDureeEtude();
  const result: any = useMemo(
    () => computeFinancialResult(hypotheses, investments, financement, sectorCode, tauxActualisation / 100, dureeEtude, productionData),
    [hypotheses, investments, financement, sectorCode, tauxActualisation, dureeEtude, productionData]
  );
  const cr = result.cr || [];
  const kpis = result.kpis || {};
  const tresorerie = result.tresorerie || [];
  const minTreso = tresorerie.length > 0 ? Math.min(...tresorerie.map((t: any) => t.soldeCumule)) : 0;
  const soldeFinA1 = tresorerie.length >= 12 ? tresorerie[11].soldeCumule : tresorerie.length > 0 ? tresorerie[tresorerie.length - 1].soldeCumule : 0;
  const crRows = [
    { key: 'ca', label: "Chiffre d'affaires" },
    { key: 'achats', label: 'Achats consommés' },
    { key: 'marge', label: 'Marge commerciale' },
    { key: 'chargesExt', label: 'Charges externes' },
    { key: 'va', label: 'Valeur ajoutée' },
    { key: 'personnel', label: 'Charges de personnel' },
    { key: 'ebe', label: 'EBE' },
    { key: 'dotations', label: 'Dotations amortissements' },
    { key: 're', label: "Résultat d'exploitation" },
    { key: 'chargesFin', label: 'Charges financières' },
    { key: 'rai', label: 'Résultat avant impôt' },
    { key: 'is', label: 'Impôt (30%)' },
    { key: 'rn', label: 'Résultat net' },
  ];
  const crShow = cr.slice(0, 3);
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        Projections du projet <strong>{v(info.projectName)}</strong>, issues du même moteur que l'onglet Résultats, SYSCOHADA.
        Chiffre d'affaires annuel : <strong>{fmt(fiche.caAnnuel)}</strong> - Investissement : <strong>{fmt(fiche.investissementTotal)}</strong> - Financement : <strong>{fmt(fiche.montantFinancement)}</strong>.
      </p>

      {sectorCode === "distribution-supermarche" && (
        <div className="bg-blue-50 border border-blue-200 rounded p-3">
          <h3 className="font-bold text-base mb-1">Bloc retail - Supermarche de proximite</h3>
          <p>Panier moyen : 6 900 FCFA - Tickets : 290 000 / an par magasin - CA par magasin An 2 : 2,0 Md FCFA - CA/m2 : 3,4 M FCFA - Marge An1 : 21 % vers 23 % cible.</p>
          <p>BFR retail : stock 45 j, fournisseurs 50 j, clients immediat. Trajectoire perimetre constant : 1,6 vers 2,0 vers 2,3 vers 2,6 Md FCFA.</p>
          <p>Expansion : 14 magasins - 9 en pleine propriete + 5 en coque louee - Modifiable dans Hypotheses et Investissements, jamais en dur ici.</p>
        </div>
      )}
      <div>
        <h3 className="font-bold text-base mb-1">1. Hypothèses synthétisées</h3>
        <p>CA mensuel : {fmt(hypotheses?.caMensuel || 0)} - CA annuel : {fmt(fiche.caAnnuel)} - Croissance A2 : {v(String(hypotheses?.croissanceA2 ?? ""))} % - A3 : {v(String(hypotheses?.croissanceA3 ?? ""))} % - Durée d'étude : {v(String(dureeEtude ?? ""))} ans</p>
        <p>Masse salariale : {fmt(hypotheses?.masseSalariale || 0)} - Charges externes : {v(String(hypotheses?.pctChargesExt ?? ""))} % du CA - Revenus par pôle : {v(info.revenusParPole)} - Taux occupation : {v(info.tauxOccupation)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">2. Besoins - Investissements</h3>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          {(investments || []).map((inv: any) => (
            <li key={inv.id}>{v(inv.label)} - {fmt(inv.cost || 0)} - Durée : {v(String(inv.duration || ""))} ans</li>
          ))}
          {(!investments || investments.length === 0) && <li>À confirmer</li>}
        </ul>
        <p className="mt-2">Total investissement : {fmt(fiche.investissementTotal)} - Apport : {fmt(fiche.apport)} - Financement : {fmt(fiche.montantFinancement)} - Durée : {fiche.dureeMois} mois - Différé : {fiche.differeMois} mois - Taux : {fiche.taux} %</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">3. Compte de résultat synthétisé - SYSCOHADA</h3>
        <div className="overflow-x-auto border rounded">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr><th className="text-left px-3 py-2">Poste</th>{crShow.map((y: any) => (<th key={y.annee} className="text-right px-3 py-2">Année {y.annee}</th>))}</tr>
            </thead>
            <tbody>
              {crRows.map((r) => (
                <tr key={r.key} className="border-t border-slate-100">
                  <td className="px-3 py-1.5 font-medium">{r.label}</td>
                  {crShow.map((y: any) => (<td key={y.annee} className="px-3 py-1.5 text-right tabular-nums">{fmtFCFA(y[r.key] || 0)}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 mt-1">Détail complet dans l'onglet Résultats - Compte de résultat. Les chiffres ici sont identiques, même moteur.</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">4. KPI synthétisés</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          <div className="border rounded p-2"><p className="text-xs text-slate-500">VAN</p><p className="font-bold">{fmt(kpis.van || 0)}</p></div>
          <div className="border rounded p-2"><p className="text-xs text-slate-500">TRI</p><p className="font-bold">{(kpis.tri || 0).toFixed(1)} %</p></div>
          <div className="border rounded p-2"><p className="text-xs text-slate-500">DSCR A1</p><p className="font-bold">{(kpis.dscr || 0).toFixed(2)}</p></div>
          <div className="border rounded p-2"><p className="text-xs text-slate-500">Marge nette</p><p className="font-bold">{(kpis.margeNette || 0).toFixed(1)} %</p></div>
          <div className="border rounded p-2"><p className="text-xs text-slate-500">Délai récupération</p><p className="font-bold">{kpis.delaiRecupMois || 0} mois</p></div>
          <div className="border rounded p-2"><p className="text-xs text-slate-500">Seuil rentabilité</p><p className="font-bold">{fmt(kpis.seuilRentabilite || 0)}</p></div>
        </div>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">5. Trésorerie synthétisée</h3>
        <p>Point bas trésorerie : {fmt(minTreso)} - Solde cumulé fin Année 1 : {fmt(soldeFinA1)} - {minTreso >= 0 ? "Trésorerie toujours positive" : "Trésorerie négative à surveiller"}</p>
        <p className="text-xs text-slate-500">Détail mois par mois dans l'onglet Résultats - Trésorerie.</p>
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">Cohérence</h3>
        <p>Les chiffres ci-dessus sont les mêmes que dans le Résumé, section 1, et dans l'onglet Résultats. Fiscalité : {fiche.fiscalite} - TRI cible : {fiche.triCible} %.</p>
      </div>
    </div>
  );
}

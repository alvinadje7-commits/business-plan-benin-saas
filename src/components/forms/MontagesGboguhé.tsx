import { useState, useMemo } from 'react';
import { useDureeEtude } from '../../hooks/useDureeEtude';
import { KpiCard } from "../ui/KpiCard";
import { useProjectStore } from "../../store/projectStore";
import { useProductionModel } from '../../hooks/useProductionModel';
import { fmtFCFA, computeFinancialResult } from '../../lib/financial-statements-engine';
import { DEFAULT_MONTAGES_GBOGUHE } from '../../types/project';
import type { MontageFinancement } from '../../types/project';
import { useSettingsStore } from '../../store/settingsStore';

export function MontagesGboguhé() {
  const montages = useProjectStore((s) => s.montages) ?? DEFAULT_MONTAGES_GBOGUHE;
  const updateMontage = useProjectStore((s) => s.updateMontage);
  const resetMontages = useProjectStore((s: any) => s.resetMontages);
  const info = useProjectStore((s) => s.info);
  const sectorVariant = useProjectStore((s) => s.sectorVariant);
  const [activeId, setActiveId] = useState('m2');
  const hypotheses = useProjectStore((s) => s.hypotheses);
  const sectorCode = useProjectStore((s) => s.sectorCode);
  const prod = useProductionModel();
  const productionData = useMemo(() => {
    if (!prod) return undefined;
    const monthlyCV = new Array(prod.revenue.length).fill(0);
    prod.costs.forEach((c) => c.values.forEach((v, i) => { monthlyCV[i] += v; }));
    return { monthlyRevenue: prod.revenue, monthlyCV };
  }, [prod]);
  const tauxActualisation = useSettingsStore((st) => st.tauxActualisation);
  const investments = useProjectStore((s) => s.investments);
  const dureeEtude = useDureeEtude();
  const financementBase = useProjectStore((s) => s.financement);

  const results = useMemo(() => {
    return montages.map((m) => {
      const fin = {
        ...financementBase,
        apportCompteCourant: m.apportCompteCourant,
        subventions: m.subventions,
        empruntMontant: m.empruntMontant,
        empruntTaux: m.empruntTaux,
        empruntDuree: m.empruntDuree,
        empruntDiffere: m.empruntDiffere,
      };
      return { montage: m, result: computeFinancialResult(hypotheses, investments, fin, sectorCode, tauxActualisation / 100, dureeEtude, productionData) };
    });
  }, [montages, hypotheses, investments, financementBase, sectorCode, tauxActualisation, dureeEtude, productionData]);

  const update = (id: string, field: keyof MontageFinancement, value: number) => {
    updateMontage(id, { [field]: value } as Partial<MontageFinancement>);
  };

  const active = results.find((r) => r.montage.id === activeId) ?? results[0];

  const NumInput = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => (
    <label className="block">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
    </label>
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">3 Montages - {info.projectName || "Projet"} - Chacun avec ses propres indicateurs</h2>
        <p className="text-sm text-slate-500 mt-1">Même Hypothèses et Investissements, Financement différent par montage. Modifie un montage, seul ce montage recalcule. Montages standard pour chaque projet - Gboguhé, Benin Petro, ou autre - montants adaptés à ton investissement total. Sauvegardés par projet.</p>
      <div className="flex gap-2 mt-2 flex-wrap"><button onClick={() => { if (confirm("Réinitialiser les 3 montages pour ce projet ? Tes modifications seront remplacées par les montages standards adaptés à ce projet.")) resetMontages(); }} className="px-3 py-1.5 rounded-lg border text-xs font-medium bg-white hover:bg-slate-50">Réinitialiser les montages pour ce projet</button><span className="text- text-slate-500 self-center">Projet : {info.projectName} - Secteur : {sectorCode} {sectorVariant ? `- Variante : ${sectorVariant}` : ""} - Pays : {(info as any).pays || "Bénin"} - Ville : {info.location}</span></div>
      </div>
      <div className="flex gap-2 flex-wrap">
        {montages.map((m) => (
          <button key={m.id} onClick={() => setActiveId(m.id)} className={`px-4 py-2.5 text-sm font-medium rounded-xl ${activeId === m.id ? 'bg-[#0F172A] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{m.label}</button>
        ))}
      </div>
      {active && (
        <div className="space-y-5">
          <p className="text-sm text-slate-600">{active.montage.description}</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl">
            <NumInput label="Fonds propres / Apport (FCFA)" value={active.montage.apportCompteCourant} onChange={(v) => update(active.montage.id, 'apportCompteCourant', v)} />
            <NumInput label="Subvention (FCFA)" value={active.montage.subventions} onChange={(v) => update(active.montage.id, 'subventions', v)} />
            <NumInput label="Dette - Montant (FCFA)" value={active.montage.empruntMontant} onChange={(v) => update(active.montage.id, 'empruntMontant', v)} />
            <NumInput label="Dette - Taux % annuel" value={active.montage.empruntTaux} onChange={(v) => update(active.montage.id, 'empruntTaux', v)} />
            <NumInput label="Dette - Durée (années)" value={active.montage.empruntDuree} onChange={(v) => update(active.montage.id, 'empruntDuree', v)} />
            <NumInput label="Dette - Différé (mois)" value={active.montage.empruntDiffere} onChange={(v) => update(active.montage.id, 'empruntDiffere', v)} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <KpiCard label="VAN" value={fmtFCFA(active.result.kpis.van)} unit="FCFA" hint={active.result.kpis.van > 0 ? 'Rentable' : 'Non rentable'} color={active.result.kpis.van > 0 ? 'accent' : 'danger'} />
            <KpiCard label="TRI" value={active.result.kpis.tri.toFixed(1)} unit="%" hint="Rentabilité interne" color={active.result.kpis.tri > 12 ? 'accent' : 'primary'} />
            <KpiCard label="Délai récup." value={String(active.result.kpis.delaiRecupMois)} unit="mois" hint={`${(active.result.kpis.delaiRecupMois / 12).toFixed(1)} ans`} color="primary" />
            <KpiCard label="DSCR (A1)" value={active.result.kpis.dscr.toFixed(2)} hint={active.montage.empruntMontant === 0 ? 'Pas de dette' : active.result.kpis.dscr >= 1.3 ? 'Couverture OK' : 'À surveiller'} color={active.montage.empruntMontant === 0 ? 'primary' : active.result.kpis.dscr >= 1.3 ? 'accent' : 'danger'} />
            <KpiCard label="Marge nette" value={active.result.kpis.margeNette.toFixed(1)} unit="%" hint="RN / CA" color="primary" />
            <KpiCard label="Seuil rentabilité" value={fmtFCFA(active.result.kpis.seuilRentabilite)} unit="FCFA" hint="CA annuel min" color="primary" />
          </div>
          <div className="overflow-x-auto border rounded-xl">
            <table className="w-full text-sm">
              <thead className="bg-slate-50"><tr><th className="text-left px-3 py-2">Année</th><th className="text-right px-3 py-2">CA</th><th className="text-right px-3 py-2">Résultat net</th><th className="text-right px-3 py-2">Cash-flow</th></tr></thead>
              <tbody>
                {active.result.cr.slice(0, 5).map((y) => (
                  <tr key={y.annee} className="border-t"><td className="px-3 py-2">Année {y.annee}</td><td className="text-right px-3 py-2">{fmtFCFA(y.ca)}</td><td className="text-right px-3 py-2">{fmtFCFA(y.rn ?? 0)}</td><td className="text-right px-3 py-2">{fmtFCFA(y.caf ?? 0)}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-slate-500 px-3 py-2">Aperçu 5 premières années - Détail complet dans Résultats.</p>
          </div>
        </div>
      )}
      <div className="border rounded-xl overflow-x-auto">
        <h3 className="px-4 pt-3 font-semibold text-slate-900">Comparatif des 3 montages</h3>
        <table className="w-full text-sm mt-2">
          <thead className="bg-slate-50"><tr><th className="text-left px-3 py-2">Indicateur</th>{results.map((r) => (<th key={r.montage.id} className="text-right px-3 py-2">{r.montage.label}</th>))}</tr></thead>
          <tbody>
            <tr className="border-t"><td className="px-3 py-2">VAN</td>{results.map((r) => (<td key={r.montage.id} className="text-right px-3 py-2">{fmtFCFA(r.result.kpis.van)}</td>))}</tr>
            <tr className="border-t"><td className="px-3 py-2">TRI</td>{results.map((r) => (<td key={r.montage.id} className="text-right px-3 py-2">{r.result.kpis.tri.toFixed(1)} %</td>))}</tr>
            <tr className="border-t"><td className="px-3 py-2">DSCR A1</td>{results.map((r) => (<td key={r.montage.id} className="text-right px-3 py-2">{r.result.kpis.dscr.toFixed(2)}</td>))}</tr>
            <tr className="border-t"><td className="px-3 py-2">Délai récup. (mois)</td>{results.map((r) => (<td key={r.montage.id} className="text-right px-3 py-2">{r.result.kpis.delaiRecupMois}</td>))}</tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { useState, useMemo, useEffect, useRef } from 'react';
import { useDureeEtude } from '../../hooks/useDureeEtude';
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
  const updateFinancement = useProjectStore((s) => s.updateFinancement);
  const info = useProjectStore((s) => s.info);
  const sectorVariant = useProjectStore((s) => s.sectorVariant);
  const [activeId, setActiveId] = useState('m2');
  const principalId = useProjectStore((s: any) => s.principalMontageId) ?? 'm2';
  const setPrincipalId = useProjectStore((s: any) => s.setPrincipalMontageId);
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
  const principalMontage = (montages || []).find((m) => m.id === principalId);
  const syncRef = useRef(false);
  useEffect(() => {
    if (!principalMontage) return;
    if (syncRef.current) { syncRef.current = false; return; }
    const fields = ['apportCompteCourant', 'subventions', 'empruntMontant', 'empruntTaux', 'empruntDuree', 'empruntDiffere'] as const;
    let changed = false;
    for (const f of fields) {
      if ((financementBase as any)[f] !== (principalMontage as any)[f]) { changed = true; break; }
    }
    if (!changed) return;
    syncRef.current = true;
    for (const f of fields) {
      if ((financementBase as any)[f] !== (principalMontage as any)[f]) {
        updateFinancement(f as any, (principalMontage as any)[f]);
      }
    }
  }, [principalMontage?.apportCompteCourant, principalMontage?.subventions, principalMontage?.empruntMontant, principalMontage?.empruntTaux, principalMontage?.empruntDuree, principalMontage?.empruntDiffere, principalId]);

  const totalInvest = useMemo(() => (investments || []).reduce((sum: number, inv: any) => sum + (inv.cost || 0), 0), [investments]);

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

  const useAsPrincipal = (m: MontageFinancement) => {
    setPrincipalId(m.id);
    setActiveId(m.id);
    // La copie vers Financement est faite par l'effet de synchro ci-dessus
  };

  const goNext = () => {
    const btn = document.querySelector('footer button:last-child') as HTMLButtonElement | null;
    if (btn) btn.click();
  };

  const active = results.find((r) => r.montage.id === activeId) ?? results[0];

  const getMix = (m: MontageFinancement) => {
    const total = (m.apportCompteCourant || 0) + (m.subventions || 0) + (m.empruntMontant || 0);
    if (!total) return { fonds: 100, dette: 0, sub: 0, total };
    return { fonds: Math.round(((m.apportCompteCourant || 0) / total) * 100), dette: Math.round(((m.empruntMontant || 0) / total) * 100), sub: Math.round(((m.subventions || 0) / total) * 100), total };
  };

  const shortName = (label: string) => label.replace(/^Montage \d+ - /, '');
  const badgeFor = (id: string) => id === 'm2' ? 'RECOMMANDÉ' : id === 'm1' ? '100% FONDS PROPRES' : 'LONG TERME';

  const NumInput = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => (
    <label className="block">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]" />
    </label>
  );

  return (
    <div className="space-y-5">
      {/* Header maquette */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 lg:p-5 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-wide px-2 py-1 rounded-full bg-[#0F172A] text-white">3. MONTAGES</span>
            <span className="text-xs text-slate-500">Chaque montage a ses propres indicateurs</span>
          </div>
          <h2 className="text-xl leading-tight font-bold text-[#0F172A] mt-2">Montages de financement</h2>
          <p className="text-sm text-slate-600 mt-1">{info.projectName || "Projet"} - 100 logements sociaux - {(info as any).pays || "Bénin"}, {info.location || ""} {sectorVariant ? `- ${sectorVariant}` : ""}</p>
          <p className="text-sm text-slate-500 mt-1">Même Hypothèses et Investissements, Financement différent par montage. Modifie un montage, seul ce montage recalcule. Sauvegardés par projet.</p>
        </div>
        <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
          <div className="text-right">
            <div className="text-xs text-slate-500">Investissement total</div>
            <div className="text-sm font-bold text-[#0F172A]">{fmtFCFA(totalInvest || 800000000)}</div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { if (confirm("Réinitialiser les 3 montages pour ce projet ? Tes modifications seront remplacées par les montages standards adaptés à ce projet.")) resetMontages(); }} className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium hover:bg-slate-50">Réinitialiser</button>
            <button onClick={goNext} className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold">Étape suivante -&gt; TRI</button>
          </div>
        </div>
      </div>

      {/* 3 cartes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {results.map((r) => {
          const m = r.montage;
          const mix = getMix(m);
          const isActive = activeId === m.id;
          const isPrincipal = principalId === m.id;
          const isReco = m.id === 'm2';
          return (
            <button key={m.id} onClick={() => setActiveId(m.id)} className={`text-left bg-white rounded-2xl border p-4 flex flex-col gap-3 transition ${isReco ? 'border-[#059669] shadow-[0_8px_30px_rgba(5,150,105,0.12)]' : isActive ? 'border-[#0F172A] shadow-sm' : 'border-slate-200 hover:border-slate-300'} ${isActive ? 'ring-2 ring-[#0F172A]/10' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-slate-500">MONTAGE {m.id.replace('m','')}</div>
                  <div className="text-sm font-bold text-[#0F172A] leading-tight mt-0.5">{shortName(m.label)}</div>
                </div>
                <span className={`text-sm font-bold px-2 py-1 rounded-full whitespace-nowrap ${isReco ? 'bg-[#059669] text-white' : 'bg-slate-100 text-slate-700'}`}>{badgeFor(m.id)}</span>
              </div>
              {/* Barre mix */}
              <div>
                <div className="flex h-2.5 rounded-full overflow-hidden bg-slate-100">
                  <div style={{ width: `${mix.fonds}%` }} className="bg-[#0F172A]" />
                  <div style={{ width: `${mix.dette}%` }} className="bg-[#2563EB]" />
                  <div style={{ width: `${mix.sub}%` }} className="bg-[#059669]" />
                </div>
                <div className="flex justify-between text-sm text-slate-600 mt-1.5">
                  <span><span className="inline-block w-2 h-2 rounded-full bg-[#0F172A] mr-1" />Fonds {mix.fonds}%</span>
                  <span><span className="inline-block w-2 h-2 rounded-full bg-[#2563EB] mr-1" />Dette {mix.dette}%</span>
                  <span><span className="inline-block w-2 h-2 rounded-full bg-[#059669] mr-1" />Subv. {mix.sub}%</span>
                </div>
              </div>
              {/* KPIs carte */}
              <div className="grid grid-cols-2 gap-2 text-">
                <div className="bg-slate-50 rounded-xl p-2.5"><div className="text-xs text-slate-500">TRI cible</div><div className="font-bold text-[#0F172A]">{r.result.kpis.tri.toFixed(1)} %</div></div>
                <div className="bg-slate-50 rounded-xl p-2.5"><div className="text-xs text-slate-500">DSCR (A1)</div><div className="font-bold text-[#0F172A]">{m.empruntMontant === 0 ? 'Pas de dette' : r.result.kpis.dscr.toFixed(2)}</div></div>
                <div className="bg-slate-50 rounded-xl p-2.5"><div className="text-xs text-slate-500">Apport</div><div className="font-bold text-[#0F172A]">{fmtFCFA(m.apportCompteCourant)}</div></div>
                <div className="bg-slate-50 rounded-xl p-2.5"><div className="text-xs text-slate-500">Dette</div><div className="font-bold text-[#0F172A]">{fmtFCFA(m.empruntMontant)}</div></div>
              </div>
              <div className="text-xs text-slate-600">Subvention : <span className="font-semibold text-[#0F172A]">{fmtFCFA(m.subventions)}</span></div>
              <div className="text-xs text-slate-600">Dette : <span className="font-medium">{m.empruntMontant === 0 ? 'Sans dette' : `${m.empruntTaux}% / ${m.empruntDuree} ans / ${m.empruntDiffere} mois différé`}</span></div>
              <div className="mt-auto pt-1">
                {isPrincipal ? (
                  <span className="block text-center w-full px-3 py-2.5 rounded-xl bg-[#0F172A] text-white text-sm font-semibold">Montage principal ✓</span>
                ) : (
                  <span onClick={(e) => { e.stopPropagation(); useAsPrincipal(m); }} className="block text-center w-full px-3 py-2.5 rounded-xl border border-[#0F172A] text-[#0F172A] text-sm font-semibold bg-white hover:bg-slate-50 cursor-pointer">Utiliser comme principal</span>
                )}
                <div className="text-center text-sm text-slate-500 mt-1.5">{isActive ? 'Sélectionné - voir le détail ci-dessous' : 'Voir le détail'}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Détail montage sélectionné */}
      {active && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 lg:p-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">Détail - {active.montage.label}</h3>
              <p className="text-sm text-slate-600 mt-0.5">{active.montage.description}</p>
            </div>
            <span className={`text-sm font-bold px-2.5 py-1 rounded-full ${active.result.kpis.van > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{active.result.kpis.van > 0 ? 'Rentable - VAN positive' : 'VAN négative'}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
            <div>
              <h4 className="text-sm font-bold text-[#0F172A] mb-2">Structure de financement - modifiable</h4>
              <div className="grid grid-cols-2 gap-2.5">
                <NumInput label="Fonds propres / Apport (FCFA)" value={active.montage.apportCompteCourant} onChange={(v) => update(active.montage.id, 'apportCompteCourant', v)} />
                <NumInput label="Subvention (FCFA)" value={active.montage.subventions} onChange={(v) => update(active.montage.id, 'subventions', v)} />
                <NumInput label="Dette - Montant (FCFA)" value={active.montage.empruntMontant} onChange={(v) => update(active.montage.id, 'empruntMontant', v)} />
                <NumInput label="Dette - Taux % annuel" value={active.montage.empruntTaux} onChange={(v) => update(active.montage.id, 'empruntTaux', v)} />
                <NumInput label="Dette - Durée (années)" value={active.montage.empruntDuree} onChange={(v) => update(active.montage.id, 'empruntDuree', v)} />
                <NumInput label="Dette - Différé (mois)" value={active.montage.empruntDiffere} onChange={(v) => update(active.montage.id, 'empruntDiffere', v)} />
              </div>
              <div className="mt-3 bg-slate-50 rounded-xl p-3">
                <div className="text-xs text-slate-600">Cohérence TRI</div>
                <div className="text-sm font-semibold text-[#0F172A] mt-0.5">TRI montage {active.result.kpis.tri.toFixed(1)}% - TRI cible {(active.montage.triCible ?? 15)}% - {active.result.kpis.tri >= (active.montage.triCible ?? 15) ? 'Cohérent ✓' : 'À revoir'}</div>
                <div className="text-sm text-slate-500 mt-1">Même TRI dans l'onglet Objectif TRI et dans la Note.</div>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#0F172A] mb-2">Ce que cela change</h4>
              <ul className="space-y-2 text-sm text-slate-700">
                <li className="bg-slate-50 rounded-xl p-3"><span className="font-semibold text-[#0F172A]">Trésorerie : </span>{active.montage.empruntMontant === 0 ? 'Aucune mensualité, trésorerie préservée, mais 100% du risque sur fonds propres.' : active.montage.empruntMontant > (active.montage.apportCompteCourant || 0) ? 'Mensualité élevée à couvrir, trésorerie sous pression au départ, DSCR à surveiller.' : 'Mensualité équilibrée, trésorerie tenable si le CA démarre comme prévu.'}</li>
                <li className="bg-slate-50 rounded-xl p-3"><span className="font-semibold text-[#0F172A]">Risque : </span>{active.montage.empruntMontant === 0 ? 'Risque faible, pas de banque à rembourser.' : active.montage.empruntMontant > (active.montage.apportCompteCourant || 0) ? 'Risque élevé, levier important.' : 'Risque modéré, levier maîtrisé.'}</li>
                <li className="bg-slate-50 rounded-xl p-3"><span className="font-semibold text-[#0F172A]">Négociation banque : </span>{active.montage.subventions > 0 ? 'Subvention = signal fort pour la banque, dossier plus crédible.' : active.montage.empruntMontant === 0 ? 'Pas de négociation banque sur ce montage.' : 'Apport propre + DSCR à défendre devant la banque.'}</li>
              </ul>
              <div className="grid grid-cols-3 gap-2 mt-3">
                <div className="rounded-xl border border-slate-200 p-3 text-center"><div className="text-xs text-slate-500">VAN</div><div className="font-bold text-[#0F172A] text-">{fmtFCFA(active.result.kpis.van)}</div></div>
                <div className="rounded-xl border border-slate-200 p-3 text-center"><div className="text-xs text-slate-500">TRI</div><div className="font-bold text-[#0F172A] text-">{active.result.kpis.tri.toFixed(1)} %</div></div>
                <div className="rounded-xl border border-slate-200 p-3 text-center"><div className="text-xs text-slate-500">DSCR A1</div><div className="font-bold text-[#0F172A] text-">{active.montage.empruntMontant === 0 ? 'Pas de dette' : active.result.kpis.dscr.toFixed(2)}</div></div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                <div className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-xs text-slate-500">Délai récup.</div><div className="font-semibold text-">{active.result.kpis.delaiRecupMois} mois</div></div>
                <div className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-xs text-slate-500">Marge nette</div><div className="font-semibold text-">{active.result.kpis.margeNette.toFixed(1)} %</div></div>
                <div className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-xs text-slate-500">Seuil rentab.</div><div className="font-semibold text-">{fmtFCFA(active.result.kpis.seuilRentabilite)}</div></div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border rounded-xl mt-4">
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

      {/* Comparatif rapide */}
      <div className="bg-white border rounded-2xl overflow-hidden">
        <h3 className="px-4 pt-4 font-bold text-[#0F172A]">Comparatif rapide</h3>
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-sm">
            <thead className="bg-slate-50"><tr><th className="text-left px-4 py-2">Indicateur</th>{results.map((r) => (<th key={r.montage.id} className={`text-right px-3 py-2 ${r.montage.id === 'm2' ? 'bg-emerald-50 text-emerald-900' : ''}`}>{r.montage.label}</th>))}</tr></thead>
            <tbody>
              <tr className="border-t"><td className="px-4 py-2">Apport initial</td>{results.map((r) => (<td key={r.montage.id} className={`text-right px-3 py-2 ${r.montage.id === 'm2' ? 'bg-emerald-50/50' : ''}`}>{fmtFCFA(r.montage.apportCompteCourant)}</td>))}</tr>
              <tr className="border-t"><td className="px-4 py-2">Dette</td>{results.map((r) => (<td key={r.montage.id} className={`text-right px-3 py-2 ${r.montage.id === 'm2' ? 'bg-emerald-50/50' : ''}`}>{fmtFCFA(r.montage.empruntMontant)}</td>))}</tr>
              <tr className="border-t"><td className="px-4 py-2">Subvention</td>{results.map((r) => (<td key={r.montage.id} className={`text-right px-3 py-2 ${r.montage.id === 'm2' ? 'bg-emerald-50/50' : ''}`}>{fmtFCFA(r.montage.subventions)}</td>))}</tr>
              <tr className="border-t"><td className="px-4 py-2">VAN</td>{results.map((r) => (<td key={r.montage.id} className={`text-right px-3 py-2 ${r.montage.id === 'm2' ? 'bg-emerald-50/50' : ''}`}>{fmtFCFA(r.result.kpis.van)}</td>))}</tr>
              <tr className="border-t"><td className="px-4 py-2">TRI</td>{results.map((r) => (<td key={r.montage.id} className={`text-right px-3 py-2 ${r.montage.id === 'm2' ? 'bg-emerald-50/50' : ''}`}>{r.result.kpis.tri.toFixed(1)} %</td>))}</tr>
              <tr className="border-t"><td className="px-4 py-2">DSCR A1</td>{results.map((r) => (<td key={r.montage.id} className={`text-right px-3 py-2 ${r.montage.id === 'm2' ? 'bg-emerald-50/50' : ''}`}>{r.montage.empruntMontant === 0 ? 'Pas de dette' : r.result.kpis.dscr.toFixed(2)}</td>))}</tr>
              <tr className="border-t"><td className="px-4 py-2">Délai récup. (mois)</td>{results.map((r) => (<td key={r.montage.id} className={`text-right px-3 py-2 ${r.montage.id === 'm2' ? 'bg-emerald-50/50' : ''}`}>{r.result.kpis.delaiRecupMois}</td>))}</tr>
              <tr className="border-t"><td className="px-4 py-2">Risque</td>{results.map((r) => (<td key={r.montage.id} className={`text-right px-3 py-2 ${r.montage.id === 'm2' ? 'bg-emerald-50/50' : ''}`}>{r.montage.id === 'm1' ? 'Faible' : r.montage.id === 'm2' ? 'Modéré' : 'Élevé'}</td>))}</tr>
              <tr className="border-t"><td className="px-4 py-2">Trésorerie</td>{results.map((r) => (<td key={r.montage.id} className={`text-right px-3 py-2 ${r.montage.id === 'm2' ? 'bg-emerald-50/50' : ''}`}>{r.montage.id === 'm1' ? 'Tendue' : r.montage.id === 'm2' ? 'Équilibrée' : 'Confortable au départ'}</td>))}</tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

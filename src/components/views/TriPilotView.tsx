// ============================================================
// TriPilotView — Le TRI pilote TOUT (moteur réel)
// Lit les vraies valeurs du store, calcule les leviers via computeLevers,
// et PERMET D'APPLIQUER la valeur requise au projet.
// ============================================================
import { useState, useMemo } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { useProductionModel } from '../../hooks/useProductionModel';
import { useDureeEtude } from '../../hooks/useDureeEtude';
import { useSettingsStore } from '../../store/settingsStore';
import { computeFinancialResult } from '../../lib/financial-statements-engine';
import { computeLevers, type LeverResult } from '../../lib/goal-seek';
import { fmtFCFA } from '../../lib/sig-engine';
import { getSectorConfig } from '../../lib/sectors-config';

const VERDICT_STYLES = {
  deja_atteint: { label: '✅ Déjà atteint', cls: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  realiste:     { label: '🟢 Réaliste',     cls: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  agressif:     { label: '🟡 Agressif',     cls: 'border-amber-200 bg-amber-50 text-amber-700' },
  difficile:    { label: '🟠 Difficile',    cls: 'border-orange-200 bg-orange-50 text-orange-700' },
  impossible:   { label: '🔴 Impossible',   cls: 'border-red-200 bg-red-50 text-red-700' },
} as const;

export function TriPilotView() {
  const projectName = useProjectStore((s) => s.info.projectName) || 'Projet';
  const sectorCode = useProjectStore((s) => s.sectorCode) || '';
  const hypotheses = useProjectStore((s) => s.hypotheses);
  const investments = useProjectStore((s) => s.investments);
  const financement = useProjectStore((s) => s.financement);
  const updateHypothese = useProjectStore((s) => s.updateHypothese);
  const updateInvestment = useProjectStore((s) => s.updateInvestment);
  const updateFinancement = useProjectStore((s) => s.updateFinancement);

  const dureeEtude = useDureeEtude();
  const tauxActualisationDefaut = useSettingsStore((st) => st.tauxActualisation);
  const sectorConfig = getSectorConfig(sectorCode);

  // Paramètres pilotables
  const [triCible, setTriCible] = useState(18);
  const [horizon, setHorizon] = useState(dureeEtude);
  const [taux, setTaux] = useState(tauxActualisationDefaut);
  const [appliedKey, setAppliedKey] = useState<string | null>(null);

  // Modèle de production réel
  const prod = useProductionModel();
  const productionData = useMemo(() => {
    if (!prod) return undefined;
    const monthlyCV = new Array(prod.revenue.length).fill(0);
    prod.costs.forEach((c) => c.values.forEach((v, i) => { monthlyCV[i] += v; }));
    return { monthlyRevenue: prod.revenue, monthlyCV };
  }, [prod]);

  // Calcul TRI actuel sur le projet réel
  const currentResult = useMemo(
    () => computeFinancialResult(hypotheses, investments, financement, sectorCode, taux / 100, horizon, productionData),
    [hypotheses, investments, financement, sectorCode, taux, horizon, productionData],
  );
  const currentTRI = currentResult.kpis.tri;
  const triIsValid = Number.isFinite(currentTRI);

  // Leviers réels (via le moteur goal-seek)
  const levers: LeverResult[] = useMemo(() => {
    if (!triIsValid) return [];
    return computeLevers(triCible, currentTRI, hypotheses, investments, financement, sectorCode, taux / 100, horizon, productionData);
  }, [triCible, currentTRI, hypotheses, investments, financement, sectorCode, taux, horizon, productionData, triIsValid]);

  // Applique un levier au store
  const applyLever = (lever: LeverResult) => {
    if (lever.requiredValue === null) return;
    switch (lever.key) {
      case 'caMensuel':
        updateHypothese('caMensuel', Math.round(lever.requiredValue));
        break;
      case 'investTotal': {
        const total = investments.reduce((s, i) => s + i.cost, 0);
        const factor = total > 0 ? lever.requiredValue / total : 1;
        investments.forEach((i) => updateInvestment(i.id, { cost: Math.round(i.cost * factor) }));
        break;
      }
      case 'pctAchats':
        updateHypothese('pctAchats', Math.round(lever.requiredValue * 10) / 10);
        break;
      case 'masseSalariale':
        updateHypothese('masseSalariale', Math.round(lever.requiredValue));
        break;
      case 'emprunt':
        updateFinancement('empruntMontant', Math.round(lever.requiredValue));
        break;
    }
    setAppliedKey(lever.key);
    setTimeout(() => setAppliedKey(null), 2500);
  };

  const gap = triCible - currentTRI;
  const dejaAtteint = triIsValid && currentTRI >= triCible - 0.01;

  return (
    <div className="p-6 space-y-5 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="rounded-2xl bg-[#0F172A] p-6 text-white">
        <h2 className="text-xl font-bold">🎯 Le TRI pilote tout — moteur du business plan</h2>
        <p className="text-sm text-slate-300 mt-1">
          Projet : <b>{projectName}</b> · Secteur : <b>{sectorConfig.icon} {sectorConfig.name}</b> ·
          TRI actuel : <b>{triIsValid ? currentTRI.toFixed(2) + ' %' : '⚠️ non calculable'}</b>
        </p>
      </div>

      {/* Cartes paramètres */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 p-5 text-white shadow">
          <div className="text-xs uppercase tracking-wider opacity-80">TRI CIBLE</div>
          <input type="range" min={5} max={40} step={1} value={triCible} onChange={(e) => setTriCible(Number(e.target.value))} className="w-full mt-3" />
          <div className="text-4xl font-bold mt-2">{triCible} %</div>
          <div className="text-xs opacity-80 mt-1">Objectif investisseur</div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 p-5 text-white shadow">
          <div className="text-xs uppercase tracking-wider opacity-80">HORIZON</div>
          <input type="number" min={3} max={15} value={horizon} onChange={(e) => setHorizon(Number(e.target.value))} className="w-full mt-3 rounded-lg bg-white text-slate-900 px-3 py-2 text-3xl font-bold" />
          <div className="text-xs opacity-80 mt-2">ans · modifiable</div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 p-5 text-white shadow">
          <div className="text-xs uppercase tracking-wider opacity-80">TAUX ACTUALISATION</div>
          <input type="number" min={5} max={25} step={0.5} value={taux} onChange={(e) => setTaux(Number(e.target.value))} className="w-full mt-3 rounded-lg bg-white text-slate-900 px-3 py-2 text-3xl font-bold" />
          <div className="text-xs opacity-80 mt-2">% · modifiable</div>
        </div>
      </div>

      {/* Statut actuel vs cible */}
      {triIsValid && (
        <div className={`rounded-2xl border-2 p-5 ${dejaAtteint ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="text-xs uppercase text-slate-600">TRI actuel du projet</div>
              <div className="text-4xl font-bold text-slate-900">{currentTRI.toFixed(2)} %</div>
            </div>
            <div className="text-right">
              {dejaAtteint ? (
                <span className="text-emerald-700 font-semibold">✅ Dépasse la cible de {Math.abs(gap).toFixed(2)} pts</span>
              ) : (
                <span className="text-amber-700 font-semibold">Manque {gap.toFixed(2)} pts</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Levier déjà atteint */}
      {triIsValid && dejaAtteint && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          🎉 <b>Le projet dépasse la cible de TRI.</b> Aucun levier nécessaire. Augmente la cible pour explorer les pistes d'amélioration.
        </div>
      )}

      {/* Tableau leviers */}
      {triIsValid && !dejaAtteint && levers.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
            <h3 className="font-semibold text-slate-900">Leviers pour atteindre {triCible} % de TRI</h3>
            <p className="text-xs text-slate-500 mt-0.5">Chaque levier est calculé indépendamment sur ton projet réel. Clique « Appliquer » pour écrire la valeur dans le store.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-left">
                <tr>
                  <th className="px-4 py-2">Levier</th>
                  <th className="px-4 py-2 text-right">Actuel</th>
                  <th className="px-4 py-2 text-right">Requis</th>
                  <th className="px-4 py-2 text-right">Écart</th>
                  <th className="px-4 py-2">Verdict</th>
                  <th className="px-4 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {levers.map((l) => {
                  const vs = VERDICT_STYLES[l.verdict];
                  const canApply = l.requiredValue !== null && Math.abs(l.gapPercent) > 0.5 && l.verdict !== 'deja_atteint';
                  return (
                    <tr key={l.key} className="border-t border-slate-100">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{l.label}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5 max-w-xs">{l.description}</div>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {l.unit === '%' ? l.currentValue.toFixed(1) + ' %' : fmtFCFA(l.currentValue)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold">
                        {l.requiredValue === null ? '—' : (l.unit === '%' ? l.requiredValue.toFixed(1) + ' %' : fmtFCFA(l.requiredValue))}
                      </td>
                      <td className={`px-4 py-3 text-right tabular-nums text-xs ${l.gapPercent > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {l.requiredValue === null ? '—' : (l.gapPercent > 0 ? '+' : '') + l.gapPercent.toFixed(1) + ' %'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] px-2 py-0.5 rounded-full border ${vs.cls} font-medium whitespace-nowrap`}>{vs.label}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => applyLever(l)}
                          disabled={!canApply}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                            !canApply ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : appliedKey === l.key ? 'bg-emerald-500 text-white'
                            : 'bg-[#0F172A] text-white hover:bg-black'
                          }`}
                        >
                          {appliedKey === l.key ? '✅ Appliqué' : '🎯 Appliquer'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TRI non calculable */}
      {!triIsValid && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <h3 className="text-sm font-semibold text-red-800">⚠️ TRI non calculable</h3>
          <p className="text-xs text-red-700 mt-1">Les hypothèses ou investissements sont incomplets. Remplis d'abord l'Assistant (Infos, Programme, Investissements, Financement).</p>
        </div>
      )}

      {/* KPIs complémentaires */}
      {triIsValid && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`rounded-2xl border p-5 ${currentResult.kpis.van > 0 ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
            <div className="text-xs uppercase text-slate-600">VAN</div>
            <div className={`text-2xl font-bold mt-1 ${currentResult.kpis.van > 0 ? 'text-emerald-700' : 'text-red-700'}`}>{fmtFCFA(currentResult.kpis.van)}</div>
            <div className="text-xs mt-1">{currentResult.kpis.van > 0 ? '✅ Valeur créée' : '❌ Valeur détruite'}</div>
          </div>
          <div className={`rounded-2xl border p-5 ${currentResult.kpis.dscr >= 1.2 ? 'border-blue-200 bg-blue-50' : 'border-amber-200 bg-amber-50'}`}>
            <div className="text-xs uppercase text-slate-600">DSCR (cible ≥ 1,2)</div>
            <div className={`text-2xl font-bold mt-1 ${currentResult.kpis.dscr >= 1.2 ? 'text-blue-700' : 'text-amber-700'}`}>{currentResult.kpis.dscr.toFixed(2)}</div>
            <div className="text-xs mt-1">{currentResult.kpis.dscr >= 1.2 ? '✅ Service dette tenu' : '⚠️ Sous surveillance'}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-xs uppercase text-slate-600">Délai récupération</div>
            <div className="text-2xl font-bold mt-1 text-slate-900">{currentResult.kpis.delaiRecupMois} mois</div>
            <div className="text-xs mt-1 text-slate-500">{(currentResult.kpis.delaiRecupMois / 12).toFixed(1)} ans</div>
          </div>
        </div>
      )}
    </div>
  );
}

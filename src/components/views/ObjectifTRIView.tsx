import { useEffect, useMemo, useState } from 'react';
import { useDureeEtude } from '../../hooks/useDureeEtude';
import { useProjectStore } from '../../store/projectStore';
import { computeFinancialResult, fmtFCFA } from '../../lib/financial-statements-engine';
import { computeLevers, type LeverResult } from '../../lib/goal-seek';
import { getSectorBenchmark, getBenchmarkSource } from '../../lib/sector-benchmarks';
import { getSectorConfig } from '../../lib/sectors-config';
import { getPaysFiscal } from '../../lib/pays-fiscal';
import { useProductionModel } from '../../hooks/useProductionModel';
import { useSettingsStore } from '../../store/settingsStore';

function fmtValue(value: number, unit: 'FCFA' | '%'): string {
  if (unit === '%') return value.toFixed(1) + ' %';
  return fmtFCFA(value) + ' FCFA';
}

const VERDICT_STYLES: Record<string, { label: string; className: string }> = {
  deja_atteint: { label: 'Déjà atteint', className: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  realiste:     { label: 'Réaliste',     className: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  agressif:     { label: 'À justifier',  className: 'bg-amber-50 border-amber-200 text-amber-700' },
  difficile:    { label: 'Difficile',    className: 'bg-orange-50 border-orange-200 text-orange-700' },
  impossible:   { label: 'Irréaliste',   className: 'bg-red-50 border-red-200 text-red-700' },
};

export function ObjectifTRIView() {
  const info = useProjectStore((s) => s.info);
  const paysNom = (info as any)?.pays || 'Bénin';
  const benchmarkSource = getBenchmarkSource(paysNom);
  const hypotheses = useProjectStore((s) => s.hypotheses);
  const investments = useProjectStore((s) => s.investments);
  const financement = useProjectStore((s) => s.financement);
  const sectorCode = useProjectStore((s) => s.sectorCode);
  const updateHypothese = useProjectStore((s) => s.updateHypothese);
  const updateFinancement = useProjectStore((s) => s.updateFinancement);
  const updateInvestment = useProjectStore((s) => s.updateInvestment);
  const montages = useProjectStore((s) => s.montages || []);
  const updateMontage = useProjectStore((s) => s.updateMontage);
  const triCibleGlobal = useSettingsStore((st: any) => (st as any).triCible ?? 15);
  const sectorConfig = getSectorConfig(sectorCode);
  const benchmark = getSectorBenchmark(sectorCode);

  const [targetTRIRaw, setTargetTRIRaw] = useState(triCibleGlobal);
  useEffect(() => { setTargetTRIRaw(triCibleGlobal); }, [triCibleGlobal]);
  const [validatedTRI, setValidatedTRI] = useState<number | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [appliedKey, setAppliedKey] = useState<string | null>(null);
  const [showDebug, setShowDebug] = useState(false);
  const [selectedMontageId, setSelectedMontageId] = useState<string | null>(null);
  const [displayPays, setDisplayPays] = useState(paysNom);

  const prod = useProductionModel();
  const productionData = useMemo(() => {
    if (!prod) return undefined;
    const monthlyCV = new Array(prod.revenue.length).fill(0);
    prod.costs.forEach((c) => c.values.forEach((v, i) => { monthlyCV[i] += v; }));
    return { monthlyRevenue: prod.revenue, monthlyCV };
  }, [prod]);
  const tauxActualisation = useSettingsStore((st) => st.tauxActualisation);
  const taux = tauxActualisation / 100;
  const horizon = useDureeEtude();

  const currentResult = useMemo(
    () => computeFinancialResult(hypotheses, investments, financement, sectorCode, taux, horizon, productionData),
    [hypotheses, investments, financement, sectorCode, taux, horizon, productionData],
  );
  const currentTRI = currentResult.kpis.tri;
  const triIsValid = Number.isFinite(currentTRI);

  // TRI par montage - calcul pour chaque montage
  const montageResults = useMemo(() => montages.map((m: any) => {
    const finM = { ...financement, apportCompteCourant: m.apportCompteCourant, subventions: m.subventions, empruntMontant: m.empruntMontant, empruntTaux: m.empruntTaux, empruntDuree: m.empruntDuree, empruntDiffere: m.empruntDiffere };
    let triM = NaN; let vanM = 0; let dscrM = 0;
    try { const r = computeFinancialResult(hypotheses, investments, finM as any, sectorCode, taux, horizon, productionData); triM = r.kpis.tri; vanM = r.kpis.van; dscrM = r.kpis.dscr; } catch {}
    const cibleM = m.triCible ?? 15;
    const isPrincipal = financement.empruntMontant === m.empruntMontant && financement.apportCompteCourant === m.apportCompteCourant;
    return { m, triM, vanM, dscrM, cibleM, isPrincipal };
  }), [montages, hypotheses, investments, financement, sectorCode, taux, horizon, productionData]);

  // Hero = montage sélectionné ou principal (financement actuel)
  const heroData = useMemo(() => {
    if (selectedMontageId) {
      const found = montageResults.find((r) => r.m.id === selectedMontageId);
      if (found) return { tri: found.triM, van: found.vanM, dscr: found.dscrM, label: found.m.label, cible: found.cibleM };
    }
    return { tri: currentTRI, van: currentResult.kpis.van, dscr: currentResult.kpis.dscr, label: 'Montage principal - Financement actuel', cible: validatedTRI ?? triCibleGlobal };
  }, [selectedMontageId, montageResults, currentTRI, currentResult, validatedTRI, triCibleGlobal]);

  const levers = useMemo(() => {
    if (validatedTRI === null || !triIsValid) return null;
    return computeLevers(validatedTRI, currentTRI, hypotheses, investments, financement, sectorCode, taux, horizon);
  }, [validatedTRI, currentTRI, hypotheses, investments, financement, sectorCode, taux, horizon, triIsValid]);

  useEffect(() => { if (isCalculating) setIsCalculating(false); }, [levers, isCalculating]);

  const handleValidate = () => {
    if (isCalculating || !triIsValid) return;
    setIsCalculating(true);
    requestAnimationFrame(() => setValidatedTRI(targetTRIRaw));
  };

  const hasChanged = validatedTRI === null || validatedTRI !== targetTRIRaw;
  const dejaAtteint = validatedTRI !== null && triIsValid && currentTRI >= validatedTRI - 0.01;
  const gap = validatedTRI !== null ? validatedTRI - currentTRI : 0;

  const applyLever = (lever: LeverResult) => {
    if (lever.requiredValue === null) return;
    switch (lever.key) {
      case 'caMensuel': updateHypothese('caMensuel', Math.round(lever.requiredValue)); break;
      case 'investTotal': { const total = investments.reduce((s, i) => s + i.cost, 0); const factor = total > 0 ? lever.requiredValue / total : 1; investments.forEach((i) => updateInvestment(i.id, { cost: Math.round(i.cost * factor) })); break; }
      case 'pctAchats': updateHypothese('pctAchats', Math.round(lever.requiredValue * 10) / 10); break;
      case 'masseSalariale': updateHypothese('masseSalariale', Math.round(lever.requiredValue)); break;
      case 'emprunt': updateFinancement('empruntMontant', Math.round(lever.requiredValue)); break;
    }
    setAppliedKey(lever.key);
    setTimeout(() => setAppliedKey(null), 2500);
  };

  const applyBenchmarks = () => {
    if (!benchmark) return;
    if (!confirm(`Appliquer les standards ${paysNom} pour "${sectorConfig.name}" ?\n\nCela va modifier :\n• Croissance A2 : ${benchmark.croissanceA2}% / A3 : ${benchmark.croissanceA3}%\n• Marge brute cible : ${benchmark.margeBruteCible}%\n• Charges extérieures : ${benchmark.pctChargesExtCible}% CA\n• Masse salariale : ${benchmark.masseSalarialePctCA}% CA\n• BFR (stockage/clients/fourn.) : ${benchmark.joursStockage}/${benchmark.joursClients}/${benchmark.joursFournisseurs} j\n\nTu pourras les modifier manuellement dans Carte 3 (Hypothèses).\nLe CA mensuel actuel sera conservé.`)) return;
    const caAnnuel = hypotheses.caMensuel * 12;
    updateHypothese('croissanceA2', benchmark.croissanceA2);
    updateHypothese('croissanceA3', benchmark.croissanceA3);
    updateHypothese('pctAchats', 100 - benchmark.margeBruteCible);
    updateHypothese('pctChargesExt', benchmark.pctChargesExtCible);
    updateHypothese('masseSalariale', Math.round(caAnnuel * benchmark.masseSalarialePctCA / 100));
    updateHypothese('joursStockage', benchmark.joursStockage);
    updateHypothese('joursClients', benchmark.joursClients);
    updateHypothese('joursFournisseurs', benchmark.joursFournisseurs);
    setAppliedKey('benchmarks');
    setTimeout(() => setAppliedKey(null), 3000);
  };

  const goNext = () => { const btn = document.querySelector('footer button:last-child') as HTMLButtonElement | null; if (btn) btn.click(); };
  const goNote = () => {
    const order = ['projects','assistant','montages','objectif','scenarios','financial','dashboard','note','exports','share','settings'];
    const footerBtns = document.querySelectorAll('footer button');
    // Clique 4 fois Suivant pour aller de TRI à Note : TRI -> Scenarios -> Financiers -> Dashboard -> Note
    let count = 0; const step = () => { const b = document.querySelector('footer button:last-child') as HTMLButtonElement | null; if (b && count < 4) { b.click(); count++; setTimeout(step, 150); } };
    step();
  };

  const triCibleAffichee = validatedTRI ?? triCibleGlobal;
  const pctBar = Math.min(100, Math.max(0, (heroData.tri / Math.max(triCibleAffichee, 1)) * 100));

  return (
    <div className="space-y-5">
      {/* Header maquette */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 lg:p-5 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2"><span className="text-xs font-bold tracking-wide px-2 py-1 rounded-full bg-[#0F172A] text-white">4. OBJECTIF TRI</span><span className="text-xs text-slate-500">Un seul TRI, partout le même</span></div>
          <h2 className="text-xl leading-tight font-bold text-[#0F172A] mt-2">Objectif TRI</h2>
          <p className="text-sm text-slate-600 mt-1">{info.projectName || "Projet"} - {sectorConfig.name} - {paysNom}, {(info as any).location || ""}</p>
        </div>
        <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
          <span className="text-sm px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-medium">Taux {tauxActualisation} % - Horizon {horizon} ans</span>
          <button onClick={goNext} className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold">Étape suivante -&gt; Scénarios</button>
        </div>
      </div>

      {!triIsValid && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4"><h3 className="text-sm font-semibold text-red-800">Le TRI actuel ne peut pas être calculé</h3><p className="text-sm text-red-700 mt-1">Les hypothèses ou investissements sont probablement incomplets. Remplis d'abord l'Assistant (Infos, Secteur, Hypothèses, Investissements, Financement) avant de revenir ici.</p></div>
      )}

      {/* HERO épuré */}
      {triIsValid && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:p-6 flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <div className="text-xs font-bold text-slate-500 tracking-wide">{selectedMontageId ? heroData.label : 'TRI PROJET - MONTAGE PRINCIPAL'}</div>
            <div className="text-2xl leading-none font-bold text-[#0F172A] mt-2">{heroData.tri.toFixed(1)} %</div>
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <span className={`text-sm font-bold px-2.5 py-1 rounded-full ${heroData.tri >= triCibleAffichee ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{heroData.tri >= triCibleAffichee ? 'Objectif atteint ✓' : `Manque ${(triCibleAffichee - heroData.tri).toFixed(1)} pt`}</span>
              <span className="text-xs text-slate-600">TRI cible <span className="font-bold text-[#0F172A]">{triCibleAffichee} %</span></span>
            </div>
            <div className="mt-4">
              <div className="flex h-2 rounded-full overflow-hidden bg-slate-100"><div style={{ width: `${Math.min(100, pctBar)}%` }} className={`h-full ${heroData.tri >= triCibleAffichee ? 'bg-[#059669]' : 'bg-[#2563EB]'}`} /></div>
              <div className="flex justify-between text-sm text-slate-500 mt-1.5"><span>0 %</span><span>Cible {triCibleAffichee} %</span><span>Atteint {heroData.tri.toFixed(1)} %</span></div>
            </div>
            {/* Slider TRI cible - défiler sur la barre, plus de saisie */}
            <div className="mt-5">
              <div className="flex items-center justify-between"><span className="text-sm font-semibold text-[#0F172A]">Choisir le TRI cible - fais défiler</span><span className="text-sm font-bold text-[#0F172A] bg-slate-100 px-2.5 py-1 rounded-lg">{targetTRIRaw.toFixed(1)} %</span></div>
              <input type="range" min={0} max={40} step={0.5} value={targetTRIRaw} onChange={(e) => { const v = Number(e.target.value); setTargetTRIRaw(v); if (validatedTRI !== null) setValidatedTRI(v); }} className="w-full mt-2 accent-[#0F172A] cursor-pointer" />
              <div className="flex justify-between text-sm text-slate-500 mt-0.5"><span>0 %</span><span>10 %</span><span>20 %</span><span>30 %</span><span>40 %</span></div>
              <div className="mt-2 flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-500">Ou clique sur la barre :</span>
                <div onClick={(e) => { const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect(); const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)); const v = Math.round((pct * 40) * 2) / 2; setTargetTRIRaw(v); if (validatedTRI !== null) setValidatedTRI(v); }} className="flex-1 min-w-0 h-3 rounded-full bg-slate-100 overflow-hidden cursor-pointer relative"><div style={{ width: `${(targetTRIRaw / 40) * 100}%` }} className="h-full bg-[#0F172A]" /><div style={{ left: `${(targetTRIRaw / 40) * 100}%` }} className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-2 border-[#0F172A] shadow" /></div>
              </div>
            </div>
            <div className="mt-3 flex items-end gap-2 flex-wrap">
              <span className="text-sm text-slate-500 self-center">TRI cible choisie :</span>
              <button type="button" onClick={handleValidate} disabled={isCalculating || !triIsValid || (!hasChanged && levers !== null)} className={`px-4 py-2 rounded-lg text-sm font-semibold ${isCalculating ? 'bg-slate-100 text-slate-400' : (!triIsValid || (!hasChanged && levers !== null)) ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-[#0F172A] text-white hover:bg-black'}`}>{isCalculating ? 'Calcul…' : 'Valider'}</button>
              {validatedTRI !== null && (<button type="button" onClick={() => { setValidatedTRI(null); setAppliedKey(null); }} className="text-sm text-slate-500 underline">Effacer</button>)}
            </div>
          </div>
          <div className="lg:w- shrink-0 flex flex-col gap-2.5 justify-center">
            <div className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center"><span className="text-xs text-slate-600">VAN</span><span className="font-bold text-[#0F172A]">{fmtFCFA(heroData.van)}</span></div>
            <div className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center"><span className="text-xs text-slate-600">DSCR</span><span className="font-bold text-[#0F172A]">{heroData.dscr ? heroData.dscr.toFixed(2) : 'Pas de dette'}</span></div>
            <div className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center"><span className="text-xs text-slate-600">Délai récup.</span><span className="font-bold text-[#0F172A]">{currentResult.kpis.delaiRecupMois} mois</span></div>
          </div>
        </div>
      )}

      {/* TRI par montage - 3 cartes épurées */}
      {montages.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-[#0F172A] mb-1">TRI par montage</h3>
          <p className="text-sm text-slate-600 mb-3">Même projet, financement différent. Clique sur une carte pour voir son TRI dans le hero.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {montageResults.map((r) => {
              const isSel = selectedMontageId === r.m.id || (!selectedMontageId && r.isPrincipal);
              const badge = r.m.id === 'm2' ? 'PRINCIPAL' : r.m.id === 'm1' ? 'PRUDENT' : 'À SURVEILLER';
              const cardColors = r.m.id === 'm1'
                ? { bg: 'bg-blue-50', border: isSel ? 'border-blue-600 ring-2 ring-blue-600/20' : 'border-blue-200', badge: 'bg-blue-600 text-white', tri: 'text-blue-900' }
                : r.m.id === 'm2'
                ? { bg: 'bg-emerald-50', border: isSel ? 'border-emerald-600 ring-2 ring-emerald-600/20' : 'border-emerald-200', badge: 'bg-[#059669] text-white', tri: 'text-emerald-900' }
                : { bg: 'bg-amber-50', border: isSel ? 'border-amber-500 ring-2 ring-amber-500/20' : 'border-amber-200', badge: 'bg-amber-500 text-white', tri: 'text-amber-900' };
              return (
                <button key={r.m.id} onClick={() => setSelectedMontageId(r.m.id)} className={`text-left ${cardColors.bg} rounded-2xl border p-4 flex flex-col gap-2.5 ${cardColors.border} hover:shadow-sm`}>
                  <div className="flex items-start justify-between gap-2"><span className="text-sm font-bold text-[#0F172A] leading-tight">{r.m.label}</span><span className={`text-sm font-bold px-2 py-1 rounded-full whitespace-nowrap ${cardColors.badge}`}>{badge}</span></div>
                  <div className={`text-sm leading-none font-bold ${cardColors.tri}`}>{Number.isFinite(r.triM) ? r.triM.toFixed(1) + ' %' : 'Non calculable'}</div>
                  <div className="text-xs text-slate-600">VAN {fmtFCFA(r.vanM)} - DSCR {r.m.empruntMontant === 0 ? 'Pas de dette' : r.dscrM.toFixed(2)}</div>
                  <div className="text-xs text-slate-600" onClick={(e) => e.stopPropagation()}><div className="flex justify-between"><span>TRI cible</span><span className="font-bold text-[#0F172A]">{r.cibleM} %</span></div><input type="range" min={0} max={40} step={0.5} value={r.cibleM} onChange={(e) => updateMontage(r.m.id, { triCible: Number(e.target.value) })} className="w-full accent-[#0F172A] cursor-pointer" /></div>
                  <div className="mt-auto pt-1" onClick={(e) => e.stopPropagation()}>
                    {r.isPrincipal ? (<span className="block text-center w-full px-3 py-2.5 rounded-xl bg-[#0F172A] text-white text-sm font-semibold">Montage principal ✓</span>) : (<span onClick={() => { updateFinancement('apportCompteCourant', r.m.apportCompteCourant); updateFinancement('subventions', r.m.subventions); updateFinancement('empruntMontant', r.m.empruntMontant); updateFinancement('empruntTaux', r.m.empruntTaux); updateFinancement('empruntDuree', r.m.empruntDuree); updateFinancement('empruntDiffere', r.m.empruntDiffere); try { (useSettingsStore.getState() as any)._save({ triCible: r.cibleM }); } catch {} setSelectedMontageId(r.m.id); }} className="block text-center w-full px-3 py-2.5 rounded-xl border border-[#0F172A] text-[#0F172A] text-sm font-semibold bg-white hover:bg-slate-50 cursor-pointer">Utiliser comme principal</span>)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TRI par pays - Repère */}
      {triIsValid && benchmark && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 lg:p-5">
          <h3 className="text-sm font-bold text-[#0F172A]">TRI par pays - Repère</h3>
          <div className="flex gap-2 flex-wrap mt-3">
            {['Bénin','Côte d’Ivoire','Sénégal','Mali'].map((pay) => (<button key={pay} onClick={() => setDisplayPays(pay)} className={`px-3 py-1.5 rounded-full text-sm font-medium ${displayPays === pay ? 'bg-[#0F172A] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{pay}</button>))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
            <div className="bg-slate-50 rounded-xl p-3.5"><div className="text-xs text-slate-500">Pays repère</div><div className="font-bold text-[#0F172A] mt-0.5">{displayPays}{displayPays !== paysNom ? ' - repère' : ''}</div><div className="text-sm text-slate-600 mt-1">{displayPays === paysNom ? 'Pays de ton projet' : 'Repère comparatif, ton projet reste en ' + paysNom}</div></div>
            <div className="bg-slate-50 rounded-xl p-3.5"><div className="text-xs text-slate-500">TRI réaliste - {sectorConfig.name}</div><div className="font-bold text-[#0F172A] mt-0.5">{benchmark.triCibleRealiste.min}-{benchmark.triCibleRealiste.max} %</div><div className="text-sm text-slate-600 mt-1">Ambitieux : {benchmark.triCibleAmbitieux.min}-{benchmark.triCibleAmbitieux.max} %</div></div>
            <div className="bg-slate-50 rounded-xl p-3.5"><div className="text-xs text-slate-500">Prime de risque - {displayPays}</div><div className="font-bold text-[#0F172A] mt-0.5">+{getPaysFiscal(displayPays).primeRisque} pts</div><div className="text-sm text-slate-600 mt-1">Taux conseillé {getPaysFiscal(displayPays).tauxActualisationConseille} % - ton taux actuel {tauxActualisation} %</div></div>
          </div>
          <p className="text-sm text-slate-700 mt-3 bg-blue-50 rounded-xl p-3">Pour {displayPays} : prime de risque +{getPaysFiscal(displayPays).primeRisque} pts, taux d'actualisation conseillé {getPaysFiscal(displayPays).tauxActualisationConseille} %. Un TRI de {triCibleAffichee}% {triCibleAffichee >= getPaysFiscal(displayPays).tauxActualisationConseille + 3 ? 'est cohérent - il couvre la prime de risque.' : 'est juste - il couvre à peine la prime de risque, vise au moins ' + (getPaysFiscal(displayPays).tauxActualisationConseille + 3) + '%.'}</p>
          {benchmark.note && (<p className="text-sm text-slate-700 mt-3 bg-blue-50 rounded-xl p-3">{benchmark.note}</p>)}
          <div className="flex items-center gap-2 flex-wrap mt-3"><button type="button" onClick={applyBenchmarks} className="px-3 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-700">Appliquer les standards {sectorConfig.name}</button>{appliedKey === 'benchmarks' && (<span className="text-sm text-emerald-700 font-medium">Standards appliqués - modifiables dans Hypothèses</span>)}<span className="text-sm text-slate-500 italic">{benchmarkSource}</span></div>
        </div>
      )}

      {/* Déjà atteint */}
      {validatedTRI !== null && dejaAtteint && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4"><h3 className="text-sm font-semibold text-emerald-800">Ton projet dépasse déjà la cible</h3><p className="text-sm text-emerald-700 mt-1">TRI actuel <b>{currentTRI.toFixed(2)} %</b> - cible <b>{validatedTRI} %</b>. Aucun levier nécessaire. Essaie une cible plus haute (ex: {Math.round(currentTRI + 5)} %) pour voir les leviers.</p></div>
      )}

      {/* Leviers - lignes épurées */}
      {validatedTRI !== null && levers !== null && !dejaAtteint && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 lg:p-5">
          <div className="flex items-center justify-between gap-2"><div><h3 className="text-sm font-bold text-[#0F172A]">Leviers pour atteindre {validatedTRI} %</h3><p className="text-sm text-slate-500 mt-0.5">Chaque levier est calculé indépendamment, les autres paramètres restent inchangés.</p></div><button type="button" onClick={() => { setValidatedTRI(null); setAppliedKey(null); }} className="text-sm text-slate-500 underline">Effacer</button></div>
          <div className="space-y-2.5 mt-4">
            {levers.map((lever) => {
              const style = VERDICT_STYLES[lever.verdict];
              const canApply = lever.requiredValue !== null && Math.abs(lever.gapPercent) > 0.5;
              return (
                <div key={lever.key} className="flex flex-col md:flex-row md:items-center gap-3 bg-slate-50 rounded-xl p-3.5">
                  <div className="flex-1 min-w-0"><div className="font-semibold text-sm text-[#0F172A]">{lever.label}</div><div className="text-sm text-slate-500 mt-0.5">{lever.description}</div>
                  {lever.requiredValue !== null && (() => {
                    const caAnnuel = hypotheses.caMensuel * 12;
                    let impact = 0; let impactLabel = '';
                    if (lever.key === 'caMensuel') { impact = (lever.requiredValue - lever.currentValue) * 12; impactLabel = `Impact : ${impact >= 0 ? '+' : ''}${fmtFCFA(impact)} / an de CA (${fmtFCFA(lever.requiredValue - lever.currentValue)} / mois)`; }
                    else if (lever.key === 'investTotal') { impact = lever.requiredValue - lever.currentValue; impactLabel = `Impact : ${impact >= 0 ? '+' : ''}${fmtFCFA(impact)} d'investissement (${impact <= 0 ? 'économie' : 'investissement en plus'})`; }
                    else if (lever.key === 'pctAchats') { impact = ((lever.requiredValue - lever.currentValue) / 100) * caAnnuel; impactLabel = `Impact : ${impact >= 0 ? '+' : ''}${fmtFCFA(impact)} / an de charges (${(lever.requiredValue - lever.currentValue).toFixed(1)} pts sur ${fmtFCFA(caAnnuel)} de CA annuel)`; }
                    else if (lever.key === 'masseSalariale') { impact = lever.requiredValue - lever.currentValue; impactLabel = `Impact : ${impact >= 0 ? '+' : ''}${fmtFCFA(impact)} / an de masse salariale`; }
                    else if (lever.key === 'emprunt') { impact = lever.requiredValue - lever.currentValue; impactLabel = `Impact : ${impact >= 0 ? '+' : ''}${fmtFCFA(impact)} de dette en plus`; }
                    return <div className="text-sm font-semibold text-[#2563EB] mt-1">{impactLabel}</div>;
                  })()}
                  </div>
                  <div className="flex items-center gap-3 text-sm shrink-0"><span className="text-slate-600">Actuel <b className="text-[#0F172A]">{fmtValue(lever.currentValue, lever.unit)}</b></span><span className="text-slate-400">-</span><span className="text-slate-600">Requis <b className="text-[#0F172A]">{lever.requiredValue !== null ? fmtValue(lever.requiredValue, lever.unit) : '-'}</b></span><span className={`text-sm font-semibold ${lever.gapPercent > 0 ? 'text-emerald-700' : 'text-red-700'}`}>{lever.requiredValue !== null ? `${lever.gapPercent > 0 ? '+' : ''}${lever.gapPercent.toFixed(1)} %` : ''}</span></div>
                  <span className={`text-sm font-medium px-2.5 py-1 rounded-full border whitespace-nowrap ${style.className}`}>{style.label}</span>
                  <button type="button" disabled={!canApply} onClick={() => applyLever(lever)} className={`px-3 py-2 rounded-lg text-sm font-medium shrink-0 ${canApply ? appliedKey === lever.key ? 'bg-emerald-100 text-emerald-700' : 'bg-[#0F172A] text-white hover:bg-black' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>{appliedKey === lever.key ? 'Appliqué ✓' : 'Appliquer'}</button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {validatedTRI === null && triIsValid && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center"><p className="text-sm font-medium text-slate-700">Saisis un TRI cible dans le hero ci-dessus, puis clique sur Valider pour voir les leviers.</p></div>
      )}

      {/* Cohérence Note */}
      {triIsValid && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div><h3 className="text-sm font-bold text-[#0F172A]">Cohérence Note</h3><p className="text-sm text-slate-600 mt-0.5">TRI dans la Note : <b className="text-[#0F172A]">{currentTRI.toFixed(1)} %</b> - Même TRI que dans Montages et Objectif TRI ✓</p></div>
          <button onClick={goNote} className="px-4 py-2 rounded-lg border border-[#0F172A] text-[#0F172A] text-sm font-semibold bg-white hover:bg-slate-50 shrink-0">Voir la Note</button>
        </div>
      )}

      {validatedTRI !== null && triIsValid && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <button type="button" onClick={() => setShowDebug(!showDebug)} className="text-sm text-slate-500 hover:text-slate-800 font-mono">{showDebug ? '▼' : '▶'} Debug valeurs</button>
          {showDebug && (<div className="mt-2 text-sm font-mono text-slate-600 space-y-0.5"><div>currentTRI = {currentTRI.toFixed(4)} %</div><div>validatedTRI = {validatedTRI} %</div><div>dejaAtteint = {String(dejaAtteint)}</div><div>gap = {gap.toFixed(4)} pts</div><div>levers !== null = {String(levers !== null)}</div>{levers && levers.map((l) => (<div key={l.key}>{l.key}: current={l.currentValue}, required={l.requiredValue}, gap={l.gapPercent.toFixed(2)}%, verdict={l.verdict}</div>))}</div>)}
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { computeFinancialResult, fmtFCFA } from '../../lib/financial-statements-engine';
import { useProjectStore } from '../../store/projectStore';
import type { Hypotheses } from '../../types/project';
import { COLORS } from '../../lib/mockup-data';
import { useProductionModel } from '../../hooks/useProductionModel';
import { useDureeEtude } from '../../hooks/useDureeEtude';
import { useSettingsStore } from '../../store/settingsStore';

function applyFactors(h: Hypotheses, factors: Partial<Record<keyof Hypotheses, number>>): Hypotheses {
  const result: Hypotheses = { ...h };
  for (const key of Object.keys(factors) as (keyof Hypotheses)[]) {
    const factor = factors[key];
    if (typeof factor === 'number' && typeof h[key] === 'number') {
      (result[key] as number) = (h[key] as number) * factor;
    }
  }
  return result;
}

export function ScenariosView() {
  const workingHypotheses = useProjectStore((s) => s.hypotheses);
  const investments = useProjectStore((s) => s.investments);
  const financement = useProjectStore((s) => s.financement);
  const sectorCode = useProjectStore((s) => s.sectorCode);
  const info = useProjectStore((s) => s.info);
  const tauxActualisation = useSettingsStore((st) => st.tauxActualisation);
  const dureeEtude = useDureeEtude();
  const prod = useProductionModel();
  const [pessCaPct, setPessCaPct] = useState(-20);
  const [optiCaPct, setOptiCaPct] = useState(20);

  const baseProduction = useMemo(() => {
    if (!prod) return undefined;
    const monthlyCV = new Array(prod.revenue.length).fill(0);
    prod.costs.forEach((c: any) => c.values.forEach((v: number, i: number) => { monthlyCV[i] += v; }));
    return { monthlyRevenue: prod.revenue, monthlyCV };
  }, [prod]);

  const scenarios = useMemo(() => {
    function factorProduction(factorCa: number, factorCv: number) {
      if (!baseProduction) return undefined;
      return { monthlyRevenue: baseProduction.monthlyRevenue.map((v) => v * factorCa), monthlyCV: baseProduction.monthlyCV.map((v) => v * factorCv) };
    }
    const pessCa = 1 + pessCaPct / 100;
    const optiCa = 1 + optiCaPct / 100;
    const list = [
      { key: 'pessimiste' as const, label: 'Pessimiste', hint: `CA ${pessCaPct} %, charges +10 %`, hypotheses: applyFactors(workingHypotheses, { caMensuel: pessCa, pctAchats: 1.10, pctChargesExt: 1.10 }), productionData: factorProduction(pessCa, 1.10) },
      { key: 'normal' as const, label: 'Normal', hint: 'Scénario travaillé (Carte 3)', hypotheses: workingHypotheses, productionData: baseProduction },
      { key: 'optimiste' as const, label: 'Optimiste', hint: `CA +${optiCaPct} %, charges -5 %`, hypotheses: applyFactors(workingHypotheses, { caMensuel: optiCa, pctAchats: 0.95, pctChargesExt: 0.95 }), productionData: factorProduction(optiCa, 0.95) },
    ];
    return list.map((sc) => ({ ...sc, result: computeFinancialResult(sc.hypotheses, investments, financement, sectorCode, tauxActualisation / 100, dureeEtude, sc.productionData) }));
  }, [workingHypotheses, investments, financement, sectorCode, tauxActualisation, dureeEtude, baseProduction, pessCaPct, optiCaPct]);

  const chartData = scenarios.map((r) => ({ name: r.label, VAN: Math.round(r.result.kpis.van / 1_000_000), RN: Math.round(r.result.cr[0].rn / 1_000_000), CA: Math.round(r.result.cr[0].ca / 1_000_000) }));

  const goNext = () => { const btn = document.querySelector('footer button:last-child') as HTMLButtonElement | null; if (btn) btn.click(); };

  const cardStyle = (key: string) => key === 'pessimiste'
    ? { wrap: 'bg-red-50 border-red-200', badge: 'bg-red-600 text-white', tri: 'text-red-900' }
    : key === 'optimiste'
    ? { wrap: 'bg-emerald-50 border-emerald-200', badge: 'bg-[#059669] text-white', tri: 'text-emerald-900' }
    : { wrap: 'bg-white border-[#0F172A]', badge: 'bg-[#0F172A] text-white', tri: 'text-[#0F172A]' };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 lg:p-5 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2"><span className="text-xs font-bold tracking-wide px-2 py-1 rounded-full bg-[#0F172A] text-white">5. SCÉNARIOS</span><span className="text-xs text-slate-500">Un seul scénario travaillé, 3 visions</span></div>
          <h2 className="text-xl leading-tight font-bold text-[#0F172A] mt-2">Scénarios comparés</h2>
          <p className="text-sm text-slate-600 mt-1">{info.projectName || "Projet"} - Le <b>Normal</b> est celui que tu édites dans l'Assistant (Carte 3). Les deux autres sont dérivés automatiquement.</p>
        </div>
        <button onClick={goNext} className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold shrink-0">Étape suivante -&gt; États financiers</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {scenarios.map((r) => {
          const st = cardStyle(r.key);
          const isPess = r.key === 'pessimiste';
          const isOpti = r.key === 'optimiste';
          return (
            <div key={r.key} className={`rounded-2xl border p-4 flex flex-col gap-3 ${st.wrap}`}>
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-bold text-[#0F172A]">{r.label}</span>
                <span className={`text-sm font-bold px-2 py-1 rounded-full whitespace-nowrap ${st.badge}`}>{isPess ? 'PRUDENT' : isOpti ? 'HAUSSE' : 'ACTIF - TON SCÉNARIO'}</span>
              </div>
              <div className="text-xs text-slate-600">{r.hint}</div>
              <div className={`text-sm leading-none font-bold ${st.tri}`}>{r.result.kpis.tri.toFixed(1)} %</div>
              <div className="text-xs text-slate-600">TRI - Taux de rentabilité interne</div>
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-white/70 rounded-xl p-2.5 text-center"><div className="text-xs text-slate-500">VAN</div><div className="font-bold text-sm text-[#0F172A]">{fmtFCFA(r.result.kpis.van)}</div></div>
                <div className="bg-white/70 rounded-xl p-2.5 text-center"><div className="text-xs text-slate-500">RN Année 1</div><div className="font-bold text-sm text-[#0F172A]">{fmtFCFA(r.result.cr[0].rn)}</div></div>
                <div className="bg-white/70 rounded-xl p-2.5 text-center"><div className="text-xs text-slate-500">DSCR A1</div><div className="font-bold text-sm text-[#0F172A]">{r.result.kpis.dscr.toFixed(2)}</div></div>
              </div>
              {isPess && (
                <div className="mt-auto"><div className="flex justify-between text-sm font-medium"><span>CA variation</span><span className="font-bold text-[#0F172A]">{pessCaPct} %</span></div><input type="range" min={-40} max={0} step={5} value={pessCaPct} onChange={(e) => setPessCaPct(Number(e.target.value))} className="w-full accent-red-600 cursor-pointer" /><div className="flex justify-between text-sm text-slate-500"><span>-40 %</span><span>-20 %</span><span>0 %</span></div></div>
              )}
              {isOpti && (
                <div className="mt-auto"><div className="flex justify-between text-sm font-medium"><span>CA variation</span><span className="font-bold text-[#0F172A]">+{optiCaPct} %</span></div><input type="range" min={0} max={40} step={5} value={optiCaPct} onChange={(e) => setOptiCaPct(Number(e.target.value))} className="w-full accent-[#059669] cursor-pointer" /><div className="flex justify-between text-sm text-slate-500"><span>0 %</span><span>+20 %</span><span>+40 %</span></div></div>
              )}
              {!isPess && !isOpti && (<div className="mt-auto text-sm text-slate-600 bg-white/70 rounded-xl p-2.5 text-center">CA variation 0 % - verrouillé, c'est ton scénario travaillé</div>)}
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 lg:p-5">
        <h3 className="text-sm font-bold text-[#0F172A]">Comparaison visuelle (M FCFA)</h3>
        <div className="h- mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="CA" name="CA A1 (M FCFA)" fill={COLORS.chartBlue} radius={[4, 4, 0, 0]} />
              <Bar dataKey="RN" name="RN A1 (M FCFA)" fill={COLORS.accent} radius={[4, 4, 0, 0]} />
              <Bar dataKey="VAN" name="VAN (M FCFA)" fill={COLORS.chartAmber} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 lg:p-5">
        <h3 className="text-sm font-bold text-[#0F172A]">Ce que cela veut dire</h3>
        <div className="space-y-2 mt-3 text-sm text-slate-700">
          {scenarios.map((r) => (
            <div key={r.key} className="bg-slate-50 rounded-xl p-3"><span className="font-semibold text-[#0F172A]">{r.label} : </span>{r.key === 'pessimiste' ? (r.result.kpis.dscr < 1 ? 'DSCR sous 1.0 - à sécuriser, trésorerie sous pression même si le projet reste à l\'équilibre.' : 'Projet résilient même en pessimiste, DSCR au-dessus de 1.0.') : r.key === 'normal' ? (r.result.kpis.dscr >= 1.3 ? `DSCR ${r.result.kpis.dscr.toFixed(2)} - couverture confortable.` : `DSCR ${r.result.kpis.dscr.toFixed(2)} - couverture tenable, à surveiller.`) : `Marge de manoeuvre forte, DSCR ${r.result.kpis.dscr.toFixed(2)}.`}</div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <p className="font-semibold mb-1">Comment ça marche</p>
        <p>Modifie une hypothèse dans l'Assistant - Carte 3 (par ex. CA mensuel) - les 3 scénarios se recalculent instantanément. Le <b>Normal</b> reflète ta saisie, les deux autres appliquent les curseurs CA ci-dessus + charges.</p>
      </div>
    </div>
  );
}

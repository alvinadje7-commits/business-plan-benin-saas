import { useMemo, useState } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { formatFCFA, formatPct, formatRatio } from "../../../shared/format";
import { computeFinancialResult } from "../../../lib/azule-engine/financial-result-engine";
import { computeDebtCapacity } from "../../../lib/azule-engine/debt-capacity-engine";
import type { DebtCapacityResult } from "../../../lib/azule-engine/debt-capacity-engine";
import { solveAllLeviers, solveCombinedLeviers, applyLevierToProject, formatLevierValue, LEVIERS, type LevierResult, type CombinedLeviersResult } from "../../../lib/azule-engine/target-irr-solver";
import { Loader2, Target, CheckCircle2, AlertCircle } from "lucide-react";
import type { AzuleProject, ScenarioLabel, AzuleFinancialResult } from "../types";

interface ScenarioResult {
  label: ScenarioLabel;
  result: AzuleFinancialResult;
}

function buildScenario(base: AzuleProject, label: ScenarioLabel): AzuleProject {
  const p = structuredClone(base);
  if (label === "base") return p;
  const factor = label === "prudent" ? 0.85 : 1.15;
  const priceFactor = label === "prudent" ? 0.95 : 1.05;
  const occ = p.exploitation.hotel.occupationParAnnee.map((o) => Math.min(0.95, o * factor));
  const freq = p.exploitation.parc.frequentationParAnnee.map((f) => f * factor);
  const roomTypes = p.exploitation.hotel.roomTypes.map((rt) => ({ ...rt, prixMoyenNuit: rt.prixMoyenNuit * priceFactor }));
  p.exploitation.hotel = { ...p.exploitation.hotel, occupationParAnnee: occ, roomTypes };
  p.exploitation.parc = { ...p.exploitation.parc, frequentationParAnnee: freq };
  return p;
}

export default function ScenariosView() {
  const { project } = useAzuleStore();
  const [computingDebt, setComputingDebt] = useState(false);
  const [debtCapacity, setDebtCapacity] = useState<DebtCapacityResult | null>(null);
  const [targetIRR, setTargetIRR] = useState(0.12);
  const [targetInit, setTargetInit] = useState(false);
  const [solving, setSolving] = useState(false);
  const [solveProgress, setSolveProgress] = useState({ done: 0, total: 6 });
  const [levierResults, setLevierResults] = useState<LevierResult[] | null>(null);
  const [computingCombined, setComputingCombined] = useState(false);
  const [combinedResult, setCombinedResult] = useState<CombinedLeviersResult | null>(null);
  const [realisticFraction, setRealisticFraction] = useState(0.5);

  const scenarios: ScenarioResult[] = useMemo(() => {
    const labels: ScenarioLabel[] = ["prudent", "base", "optimiste"];
    return labels.map((label) => ({
      label,
      result: computeFinancialResult(buildScenario(project, label)),
    }));
  }, [project]);

  const baseTri = scenarios.find((s) => s.label === "base")?.result.ratios.triProjet ?? null;

  if (!targetInit && baseTri !== null) {
    setTargetIRR(Math.min(0.30, Math.max(0.08, baseTri + 0.03)));
    setTargetInit(true);
  }

  async function handleSolveLeviers() {
    setSolving(true);
    setLevierResults(null);
    setSolveProgress({ done: 0, total: 6 });
    try {
      const res = await solveAllLeviers(project, targetIRR, (done, total) => setSolveProgress({ done, total }));
      setLevierResults(res);
    } finally {
      setSolving(false);
    }
  }

  function handleApplyLevier(result: LevierResult) {
    if (!result.reachesTarget) return;
    const modified = applyLevierToProject(project, result);
    useAzuleStore.setState({ project: modified });
    setTimeout(() => useAzuleStore.getState().recompute(), 50);
    setLevierResults(null);
  }

  function handleSolveCombined() {
    setComputingCombined(true);
    setCombinedResult(null);
    setTimeout(() => {
      try {
        const r = solveCombinedLeviers(project, targetIRR, { realisticFraction });
        setCombinedResult(r);
      } catch (e) {
        console.warn(e);
      } finally {
        setComputingCombined(false);
      }
    }, 50);
  }

  function handleApplyCombined() {
    if (!combinedResult) return;
    useAzuleStore.setState({ project: combinedResult.project });
    setTimeout(() => useAzuleStore.getState().recompute(), 50);
    setCombinedResult(null);
  }

  function handleComputeDebtCapacity() {
    setComputingDebt(true);
    setTimeout(() => {
      try {
        const r = computeDebtCapacity(project, { dscrMin: 1.30 });
        setDebtCapacity(r);
      } catch (e) {
        console.warn(e);
      } finally {
        setComputingDebt(false);
      }
    }, 50);
  }

  return (
    <div>
      <PageHeader title="Scénarios & Sensibilités" subtitle="Prudent / Base / Optimiste · dette max compatible DSCR cible" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
        {scenarios.map((sc) => (
          <div key={sc.label} className={"bg-white rounded border p-3 " + (sc.label === "base" ? "border-[var(--color-azule-primary)] ring-1 ring-[var(--color-azule-primary)]/20" : "border-[var(--color-azule-border)]")}>
            <div className="text-sm font-semibold capitalize mb-2">{sc.label}</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div><span className="text-[var(--color-azule-muted)]">TRI</span><div className="font-semibold">{sc.result.ratios.triProjet !== null ? formatPct(sc.result.ratios.triProjet, 1) : "—"}</div></div>
              <div><span className="text-[var(--color-azule-muted)]">VAN</span><div className="font-semibold">{formatFCFA(sc.result.ratios.vanProjet, { compact: true })}</div></div>
              <div><span className="text-[var(--color-azule-muted)]">DSCR min</span><div className="font-semibold">{Number.isFinite(sc.result.ratios.dscrMin) ? formatRatio(sc.result.ratios.dscrMin) : "—"}</div></div>
              <div><span className="text-[var(--color-azule-muted)]">EBITDA A1</span><div className="font-semibold">{formatFCFA(sc.result.exploitation.ebitdaParAnnee[0], { compact: true })}</div></div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded border border-[var(--color-azule-border)] p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Target className="w-4 h-4 text-[var(--color-azule-accent)]" />
          <h2 className="text-sm font-semibold">Atteindre un TRI cible — résolution inverse</h2>
        </div>
        <p className="text-xs text-[var(--color-azule-muted)] mb-3">
          Choisis un TRI cible. Pour chaque levier, le moteur calcule le delta nécessaire (toutes choses égales). Si un levier est en vert, tu peux l'appliquer en 1 clic.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-end mb-4">
          <div className="lg:col-span-2">
            <label className="text-xs text-[var(--color-azule-muted)] block mb-1">
              TRI cible : <strong>{(targetIRR * 100).toFixed(1)} %</strong>
              {(scenarios.find((s) => s.label === "base")?.result.ratios.triProjet ?? 0) > 0 && (
                <span className="ml-2 text-[var(--color-azule-muted)]">(actuel : {formatPct(scenarios.find((s) => s.label === "base")!.result.ratios.triProjet!, 1)})</span>
              )}
            </label>
            <input type="range" min={0.06} max={0.30} step={0.005} value={targetIRR} onChange={(e) => { setTargetIRR(Number(e.target.value)); setCombinedResult(null); setLevierResults(null); }} className="w-full" />
            <div className="flex justify-between text-[10px] text-[var(--color-azule-muted)]">
              <span>6 %</span><span>12 %</span><span>18 %</span><span>24 %</span><span>30 %</span>
            </div>
          </div>
          <button onClick={handleSolveLeviers} disabled={solving} className="px-4 py-2 rounded bg-[var(--color-azule-accent)] text-white text-sm hover:bg-[var(--color-azule-accent-h)] disabled:opacity-50 flex items-center justify-center gap-2">
            {solving ? <><Loader2 className="w-4 h-4 animate-spin" /> {solveProgress.done}/{solveProgress.total}…</> : "Calculer les leviers"}
          </button>
        </div>

        {levierResults && (
          <div className="overflow-x-auto">
            <div className="mb-2 text-xs text-[var(--color-azule-muted)]">
              Cible : <strong>{(targetIRR * 100).toFixed(1)} %</strong>
              {baseTri !== null && <span> · Actuel : <strong>{(baseTri * 100).toFixed(1)} %</strong></span>}
              <span> · {levierResults.filter((r) => r.statut === "atteint").length}/{levierResults.length} leviers réalistes</span>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-[var(--color-azule-bg)]">
                <tr>
                  <th className="text-left px-2 py-2">Levier</th>
                  <th className="text-right px-2 py-2">Actuel</th>
                  <th className="text-right px-2 py-2">Valeur nécessaire</th>
                  <th className="text-right px-2 py-2">TRI atteint</th>
                  <th className="text-right px-2 py-2">Delta</th>
                  <th className="text-center px-2 py-2">Statut</th>
                  <th className="text-center px-2 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {levierResults.map((r, i) => {
                  const lv = LEVIERS.find((l) => l.id === r.levier);
                  return (
                    <tr key={r.levier} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                      <td className="px-2 py-2">
                        <div className="font-medium">{r.label}</div>
                        <div className="text-[10px] text-[var(--color-azule-muted)]">{lv?.impactAttendu}</div>
                      </td>
                      <td className="px-2 py-2 text-right">{formatLevierValue(r.levier, r.currentValue)}</td>
                      <td className="px-2 py-2 text-right font-medium">{formatLevierValue(r.levier, r.targetValue)}</td>
                      <td className={"px-2 py-2 text-right font-semibold " + (r.reachesTarget ? "text-[var(--color-azule-success)]" : "text-[var(--color-azule-warning)]")}>
                        {(r.triAtTarget * 100).toFixed(1)} %
                      </td>
                      <td className="px-2 py-2 text-right">
                        <span className={Math.abs(r.deltaPct) < 0.25 ? "text-[var(--color-azule-success)]" : "text-[var(--color-azule-warning)]"}>
                          {r.deltaPct > 0 ? "+" : ""}{(r.deltaPct * 100).toFixed(1)} %
                        </span>
                      </td>
                      <td className="px-2 py-2 text-center">
                        {r.statut === "atteint" && <span className="flex items-center justify-center gap-1 text-[var(--color-azule-success)]"><CheckCircle2 className="w-3 h-3" /> atteint</span>}
                        {r.statut === "agressif" && <span className="flex items-center justify-center gap-1 text-[var(--color-azule-warning)]"><AlertCircle className="w-3 h-3" /> agressif</span>}
                        {r.statut === "insuffisant" && <span className="flex items-center justify-center gap-1 text-[var(--color-azule-muted)]" title="Levier seul insuffisant pour atteindre la cible">🟡 insuffisant</span>}
                      </td>
                      <td className="px-2 py-2 text-center">
                        <button onClick={() => handleApplyLevier(r)} className="px-2 py-1 rounded bg-[var(--color-azule-primary)] text-white text-[10px] hover:bg-[var(--color-azule-primary-h)]">
                          Appliquer
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="mt-3 p-2 rounded border border-[var(--color-azule-border)] bg-[var(--color-azule-bg)]/50 text-[11px] text-[var(--color-azule-muted)]">
              <strong>Lecture</strong> : "atteint" = ce levier seul suffit avec un delta &lt; 25 % · "agressif" = suffit mais delta &gt; 25 % (peu réaliste) · "insuffisant" = même à saturation, ce levier seul n'atteint pas la cible (il faut en combiner 2-3).
            </div>
          </div>
        )}
      </div>

                        <div className="bg-white rounded border border-[var(--color-azule-border)] p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Target className="w-4 h-4 text-[var(--color-azule-accent)]" />
          <h2 className="text-sm font-semibold">Plan combiné — atteindre le TRI cible en 1 clic</h2>
        </div>
        <p className="text-xs text-[var(--color-azule-muted)] mb-3">
          Combine les leviers opérationnels (7 au total). Le solveur répartit l'effort proportionnellement à leur sensibilité et itère jusqu'à atteindre le TRI cible — de façon <strong>réaliste</strong>, chaque levier étant plafonné à un pourcentage de sa marge.
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-end mb-4">
          <div className="lg:col-span-2">
            <label className="text-xs text-[var(--color-azule-muted)] block mb-1">
              Effort réaliste par levier : <strong>{Math.round(realisticFraction * 100)} %</strong>
            </label>
            <input type="range" min={0.2} max={1.0} step={0.1} value={realisticFraction} onChange={(e) => setRealisticFraction(Number(e.target.value))} className="w-full" />
            <div className="flex justify-between text-[10px] text-[var(--color-azule-muted)]">
              <span>20 % (très prudent)</span><span>50 %</span><span>100 % (toute la plage)</span>
            </div>
          </div>
          <button onClick={handleSolveCombined} disabled={computingCombined} className="px-4 py-2 rounded bg-[var(--color-azule-accent)] text-white text-sm hover:bg-[var(--color-azule-accent-h)] disabled:opacity-50 flex items-center justify-center gap-2">
            {computingCombined ? <><Loader2 className="w-4 h-4 animate-spin" /> Calcul…</> : "Calculer le plan combiné"}
          </button>
        </div>
        {combinedResult && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              <div><span className="text-[var(--color-azule-muted)] block">TRI actuel</span><strong>{formatPct(combinedResult.baseTRI, 2)}</strong></div>
              <div><span className="text-[var(--color-azule-muted)] block">TRI cible</span><strong>{formatPct(combinedResult.targetIRR, 2)}</strong></div>
              <div><span className="text-[var(--color-azule-muted)] block">TRI final</span><strong className={combinedResult.converged ? "text-[var(--color-azule-success)]" : "text-[var(--color-azule-warning)]"}>{formatPct(combinedResult.finalTRI, 2)}</strong></div>
              <div><span className="text-[var(--color-azule-muted)] block">Statut</span><strong>{combinedResult.converged ? "✅ Convergé" : "⚠️ Hors tolérance"}</strong></div>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-[var(--color-azule-bg)]">
                <tr>
                  <th className="text-left px-2 py-2">Levier</th>
                  <th className="text-right px-2 py-2">Actuel</th>
                  <th className="text-right px-2 py-2">Cible</th>
                  <th className="text-right px-2 py-2">Delta</th>
                  <th className="text-right px-2 py-2">Mult.</th>
                </tr>
              </thead>
              <tbody>
                {combinedResult.plan.map((item) => (
                  <tr key={item.levier} className="border-b border-[var(--color-azule-border)]/50">
                    <td className="px-2 py-2">{item.label}</td>
                    <td className="px-2 py-2 text-right">{formatLevierValue(item.levier, item.currentValue)}</td>
                    <td className="px-2 py-2 text-right font-medium">{formatLevierValue(item.levier, item.targetValue)}</td>
                    <td className={"px-2 py-2 text-right " + (Math.abs(item.deltaPct) < 0.05 ? "text-[var(--color-azule-muted)]" : "text-[var(--color-azule-warning)]")}>
                      {item.deltaPct > 0 ? "+" : ""}{(item.deltaPct * 100).toFixed(1)} %
                    </td>
                    <td className="px-2 py-2 text-right">× {item.multiplier.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-xs p-2 rounded bg-[var(--color-azule-bg)]/50 border border-[var(--color-azule-border)]">
              {combinedResult.message}
            </div>
            <div className="flex justify-end">
              <button onClick={handleApplyCombined} className="px-4 py-2 rounded bg-[var(--color-azule-primary)] text-white text-sm hover:bg-[var(--color-azule-primary-h)]">
                Appliquer le plan combiné ({combinedResult.plan.length} leviers)
              </button>
            </div>
          </div>
        )}
      </div>

<div className="bg-white rounded border border-[var(--color-azule-border)] p-4 mb-4">
        <h2 className="text-sm font-semibold mb-2">Dette maximale sous DSCR minimum de 1.30</h2>
        <p className="text-xs text-[var(--color-azule-muted)] mb-3">Résolution inverse : augmente la part de dette jusqu'à ce que le DSCR minimum atteigne le seuil. Chaque essai recalcule tout le projet (convergence intercalaires incluse).</p>
        <div className="flex items-center gap-3">
          <button onClick={handleComputeDebtCapacity} disabled={computingDebt} className="px-4 py-2 rounded bg-[var(--color-azule-accent)] text-white text-sm hover:bg-[var(--color-azule-accent-h)] disabled:opacity-50">
            {computingDebt ? "Calcul en cours…" : "Calculer la dette maximale"}
          </button>
          {debtCapacity && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
            <div><span className="text-[var(--color-azule-muted)] block">Dette maximale</span><strong>{formatFCFA(debtCapacity.detteMax, { compact: true })}</strong></div>
            <div><span className="text-[var(--color-azule-muted)] block">Part dette</span><strong>{(debtCapacity.partDetteMax * 100).toFixed(1)} %</strong></div>
            <div><span className="text-[var(--color-azule-muted)] block">DSCR min atteint</span><strong>{debtCapacity.dscrAtteint > 0 ? debtCapacity.dscrAtteint.toFixed(2) : "—"}</strong></div>
            <div><span className="text-[var(--color-azule-muted)] block">Statut</span>
              <span className={
                debtCapacity.statut === "capacite_positive" || debtCapacity.statut === "plafond_atteint"
                  ? "text-[var(--color-azule-success)]"
                  : "text-[var(--color-azule-danger)]"
              }>
                {debtCapacity.statut === "capacite_positive" ? "Capacité positive" :
                 debtCapacity.statut === "plafond_atteint" ? "Plafond atteint" :
                 debtCapacity.statut === "capacite_nulle_cfads_negatif" ? "CFADS négatif" :
                 "DSCR insuffisant"}
              </span>
            </div>
          </div>
          <div className="text-xs p-2 rounded bg-[var(--color-azule-bg)]/50 border border-[var(--color-azule-border)]">
            {debtCapacity.message}
          </div>
          {debtCapacity.anneesCfadsNegatif.length > 0 && (
            <div className="text-xs text-[var(--color-azule-danger)]">
              ⚠️ CFADS négatif en année(s) : {debtCapacity.anneesCfadsNegatif.join(", ")}
            </div>
          )}
          {debtCapacity.anneesLimitantes.length > 0 && (
            <div className="text-xs text-[var(--color-azule-warning)]">
              🟡 Année(s) limitante(s) : {debtCapacity.anneesLimitantes.join(", ")}
            </div>
          )}
          {debtCapacity.diagnostic.length > 0 && (
            <details className="text-xs">
              <summary className="cursor-pointer text-[var(--color-azule-muted)]">Détail DSCR par année ({debtCapacity.diagnostic.length} lignes)</summary>
              <table className="w-full mt-2 text-[11px]">
                <thead className="bg-[var(--color-azule-bg)]">
                  <tr><th className="text-left px-2 py-1">Année</th><th className="text-right px-2 py-1">DSCR</th><th className="text-left px-2 py-1">Statut</th></tr>
                </thead>
                <tbody>
                  {debtCapacity.diagnostic.map((d) => (
                    <tr key={d.annee} className={d.statut === "cfads_negatif" ? "bg-red-50" : d.statut === "contrainte" ? "bg-amber-50" : ""}>
                      <td className="px-2 py-1">A{d.annee}</td>
                      <td className="px-2 py-1 text-right">{d.dscr !== null ? d.dscr.toFixed(2) : "—"}</td>
                      <td className="px-2 py-1">
                        {d.statut === "ok" ? "✅" :
                         d.statut === "contrainte" ? "🟡 limitante" :
                         d.statut === "cfads_negatif" ? "🔴 CFADS<0" :
                         "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          )}
        </div>
      )}
        </div>
      </div>

      <div className="bg-white rounded border border-[var(--color-azule-border)] overflow-hidden">
        <div className="px-4 py-2 border-b border-[var(--color-azule-border)]">
          <h2 className="text-sm font-semibold">Comparatif détaillé</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[var(--color-azule-bg)]">
              <tr>
                <th className="text-left px-3 py-2">Indicateur</th>
                <th className="text-right px-3 py-2">Prudent</th>
                <th className="text-right px-3 py-2">Base</th>
                <th className="text-right px-3 py-2">Optimiste</th>
              </tr>
            </thead>
            <tbody>
              <Row label="TRI projet" vals={scenarios.map((s) => s.result.ratios.triProjet !== null ? formatPct(s.result.ratios.triProjet, 2) : "—")} />
              <Row label="VAN projet" vals={scenarios.map((s) => formatFCFA(s.result.ratios.vanProjet, { compact: true }))} />
              <Row label="Payback simple" vals={scenarios.map((s) => s.result.ratios.paybackSimple === Infinity ? "—" : s.result.ratios.paybackSimple.toFixed(1) + " ans")} />
              <Row label="DSCR min" vals={scenarios.map((s) => Number.isFinite(s.result.ratios.dscrMin) ? formatRatio(s.result.ratios.dscrMin) : "—")} />
              <Row label="DSCR moyen" vals={scenarios.map((s) => Number.isFinite(s.result.ratios.dscrMoyen) ? formatRatio(s.result.ratios.dscrMoyen) : "—")} />
              <Row label="LLCR" vals={scenarios.map((s) => Number.isFinite(s.result.ratios.llcr) ? formatRatio(s.result.ratios.llcr) : "—")} />
              <Row label="CA A1" vals={scenarios.map((s) => formatFCFA(s.result.exploitation.caTotalParAnnee[0], { compact: true }))} />
              <Row label="EBITDA A1" vals={scenarios.map((s) => formatFCFA(s.result.exploitation.ebitdaParAnnee[0], { compact: true }))} />
              <Row label="Année bascule" vals={scenarios.map((s) => s.result.ratios.anneeBascule > 0 ? "A" + s.result.ratios.anneeBascule : "—")} />
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Row({ label, vals }: { label: string; vals: string[] }) {
  return (
    <tr className="border-b border-[var(--color-azule-border)]/50">
      <td className="px-3 py-2">{label}</td>
      {vals.map((v, i) => <td key={i} className="px-3 py-2 text-right tabular">{v}</td>)}
    </tr>
  );
}

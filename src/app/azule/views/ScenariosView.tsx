import { useMemo, useState } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { formatFCFA, formatPct, formatRatio } from "../../../shared/format";
import { computeFinancialResult } from "../../../lib/azule-engine/financial-result-engine";
import { computeDebtCapacity } from "../../../lib/azule-engine/debt-capacity-engine";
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
  const [debtCapacity, setDebtCapacity] = useState<{ detteMax: number; partDetteMax: number; atteignable: boolean } | null>(null);

  const scenarios: ScenarioResult[] = useMemo(() => {
    const labels: ScenarioLabel[] = ["prudent", "base", "optimiste"];
    return labels.map((label) => ({
      label,
      result: computeFinancialResult(buildScenario(project, label)),
    }));
  }, [project]);

  function handleComputeDebtCapacity() {
    setComputingDebt(true);
    setTimeout(() => {
      try {
        const r = computeDebtCapacity(project, project.ratios.dscrCible);
        setDebtCapacity({ detteMax: r.detteMax, partDetteMax: r.partDetteMax, atteignable: r.atteignable });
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
        <h2 className="text-sm font-semibold mb-2">Dette maximale compatible avec un DSCR cible de {project.ratios.dscrCible.toFixed(2)}</h2>
        <p className="text-xs text-[var(--color-azule-muted)] mb-3">Résolution inverse : augmente la part de dette jusqu'à ce que le DSCR minimum atteigne le seuil. Chaque essai recalcule tout le projet (convergence intercalaires incluse).</p>
        <div className="flex items-center gap-3">
          <button onClick={handleComputeDebtCapacity} disabled={computingDebt} className="px-4 py-2 rounded bg-[var(--color-azule-accent)] text-white text-sm hover:bg-[var(--color-azule-accent-h)] disabled:opacity-50">
            {computingDebt ? "Calcul en cours…" : "Calculer la dette maximale"}
          </button>
          {debtCapacity && (
            <div className="text-xs">
              {debtCapacity.atteignable ? (
                <>
                  <strong>{formatFCFA(debtCapacity.detteMax, { compact: true })}</strong>
                  {" "}de dette (part {(debtCapacity.partDetteMax * 100).toFixed(1)} %)
                </>
              ) : (
                <span className="text-[var(--color-azule-danger)]">DSCR cible non atteignable même sans dette</span>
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

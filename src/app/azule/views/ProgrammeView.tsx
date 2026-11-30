import { useMemo } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { AssumptionField } from "../components/ui/AssumptionField";
import type { SurfaceLine, SurfaceScenarioConfig } from "../types";

export default function ProgrammeView() {
  const { project, updateProject } = useAzuleStore();
  const { surfaces } = project;

  const totals = useMemo(() => {
    const bati = surfaces.batiments.reduce((s, l) => s + l.surfaceM2, 0);
    const ext = surfaces.exterieurs.reduce((s, l) => s + l.surfaceM2, 0);
    const ml = surfaces.clotures.reduce((s, l) => s + l.surfaceM2, 0);
    return { bati, ext, ml };
  }, [surfaces]);

  const setScenario = (patch: Partial<SurfaceScenarioConfig>) => {
    updateProject({ surfaces: { ...surfaces, scenario: { ...surfaces.scenario, ...patch } } });
  };

  const mode = surfaces.scenario.mode;
  const modeLabel = mode === "reference" ? "Référence" : mode === "prudent" ? "Prudent (+12,7 %)" : "Personnalisé";

  return (
    <div>
      <PageHeader
        title="Programme & Surfaces"
        subtitle="Surface de référence : 7 164 m² bâtis + 61 668 m² extérieurs · 1 610 ml clôtures"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KpiCard label="Bâti (réf.)" value={totals.bati} unit="m²" />
        <KpiCard label="Extérieurs" value={totals.ext} unit="m²" />
        <KpiCard label="Clôtures" value={totals.ml} unit="ml" hint="Mètres linéaires (murs et clôtures)" />
        <KpiCard label="Scénario" value={modeLabel} tone={mode === "prudent" ? "warning" : "default"} />
      </div>

      <div className="bg-white rounded border border-[var(--color-azule-border)] p-4 mb-4">
        <h2 className="text-sm font-semibold mb-3">Scénario de surface</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <AssumptionField
            label="Mode"
            type="select"
            value={mode}
            onChange={(v) => setScenario({ mode: v as SurfaceScenarioConfig["mode"] })}
            options={[
              { value: "reference", label: "Référence — 7 164 m²" },
              { value: "prudent",   label: "Prudent — +12,7 %" },
              { value: "custom",    label: "Personnalisé" },
            ]}
            status="confirme"
          />
          <AssumptionField
            label="Coefficient prudent"
            unit="×"
            value={surfaces.scenario.coefficientPrudent}
            min={1.0} max={1.30}
            onChange={(v) => setScenario({ coefficientPrudent: Number(v) })}
            status="estime"
          />
          {mode === "custom" && (
            <AssumptionField
              label="Surface totale custom"
              unit="m²"
              value={surfaces.scenario.customTotalM2 ?? totals.bati}
              min={5000} max={15000}
              onChange={(v) => setScenario({ customTotalM2: Number(v) })}
              status="a_valider"
            />
          )}
        </div>
      </div>

      <SurfacesTable title="Bâtiments" lines={surfaces.batiments} />
      <SurfacesTable title="Extérieurs" lines={surfaces.exterieurs} />
      <SurfacesTable title="Clôtures" lines={surfaces.clotures} unit="ml" />
    </div>
  );
}

function SurfacesTable({ title, lines, unit = "m²" }: { title: string; lines: SurfaceLine[]; unit?: string }) {
  return (
    <div className="bg-white rounded border border-[var(--color-azule-border)] mb-4 overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--color-azule-border)] flex justify-between">
        <h2 className="text-sm font-semibold">{title}</h2>
        <span className="text-xs text-[var(--color-azule-muted)]">{lines.length} ligne{lines.length > 1 ? "s" : ""}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Pôle</th>
              <th className="text-left px-3 py-2 font-medium">Désignation</th>
              <th className="text-right px-3 py-2 font-medium">Surface</th>
              <th className="text-center px-3 py-2 font-medium">Lot</th>
              <th className="text-center px-3 py-2 font-medium">Phase</th>
              <th className="text-center px-3 py-2 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={l.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                <td className="px-3 py-1.5 text-[var(--color-azule-muted)]">{l.pole}</td>
                <td className="px-3 py-1.5">{l.designation}</td>
                <td className="px-3 py-1.5 text-right">{l.surfaceM2.toLocaleString("fr-FR")} {unit}</td>
                <td className="px-3 py-1.5 text-center text-[var(--color-azule-muted)]">{l.lot}</td>
                <td className="px-3 py-1.5 text-center">P{l.phase}</td>
                <td className="px-3 py-1.5 text-center">
                  <span className={"text-[10px] px-1.5 py-0.5 rounded " +
                    (l.status === "confirme" ? "badge-c" : l.status === "estime" ? "badge-e" : "badge-v")}>
                    {l.status === "confirme" ? "C" : l.status === "estime" ? "E" : "ÀV"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

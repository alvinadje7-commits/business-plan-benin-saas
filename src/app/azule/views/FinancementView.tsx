import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { formatFCFA } from "../../../shared/format";

export default function FinancementView() {
  const { project, updateProject, result } = useAzuleStore();
  const fin = project.financing;
  const r = result?.financing;

  const setTranche = (i: number, patch: Record<string, unknown>) => {
    const next = fin.tranches.map((t, idx) => idx === i ? { ...t, ...patch } : t);
    updateProject({ financing: { ...fin, tranches: next } });
  };
  const setPartDette = (v: number) => {
    updateProject({ financing: { ...fin, partDette: v, partFondsPropres: 1 - v } });
  };

  if (!r) {
    return (
      <div>
        <PageHeader title="Financement" subtitle="Calcul en cours…" />
        <div className="p-6 text-sm text-[var(--color-azule-muted)]">Le moteur calcule le financement…</div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Financement"
        subtitle="Tranches DFI/BOAD + banques locales + fonds propres + convergence interets intercalaires"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KpiCard label="Besoin total" value={r.besoinTotal} unit="FCFA" />
        <KpiCard label={`Dette (${(fin.partDette * 100).toFixed(0)} %)`} value={r.detteTotale} unit="FCFA" />
        <KpiCard label="Fonds propres" value={r.fondsPropresTotal} unit="FCFA" />
        <KpiCard label="Interets intercalaires" value={r.interetsIntercalaires} unit="FCFA" tone="warning" />
      </div>

      <div className={"mb-4 p-3 rounded border text-xs " + (r.converged
        ? "border-[var(--color-azule-success)]/40 bg-[var(--color-azule-success)]/5 text-[var(--color-azule-success)]"
        : "border-[var(--color-azule-warning)]/40 bg-[var(--color-azule-warning)]/5 text-[var(--color-azule-warning)]")}>
        {r.converged ? "Convergence atteinte" : "Convergence non atteinte"} en <strong>{r.iterations} itérations</strong> · Ecart sources/emplois : <strong>{formatFCFA(r.sourcesEmplois.ecart)}</strong> ({r.sourcesEmplois.ecartRelatif.toFixed(6)})
      </div>

      <div className="bg-white rounded border border-[var(--color-azule-border)] p-4 mb-4">
        <h2 className="text-sm font-semibold mb-3">Répartition dette / fonds propres</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-center">
          <div>
            <label className="text-xs text-[var(--color-azule-muted)]">Part de dette : {(fin.partDette * 100).toFixed(1)} %</label>
            <input type="range" min={0.30} max={0.75} step={0.01} value={fin.partDette} onChange={(e) => setPartDette(Number(e.target.value))} className="w-full mt-1" />
          </div>
          <div className="text-xs text-[var(--color-azule-muted)]">Fonds propres : {((1 - fin.partDette) * 100).toFixed(1)} %</div>
          <div className="text-xs text-[var(--color-azule-muted)]">Ratio Dette/FP : {(fin.partDette / (1 - fin.partDette)).toFixed(2)}x</div>
        </div>
      </div>

      <Section title="Tranches de dette">
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]">
            <tr>
              <th className="text-left px-3 py-2">Tranche</th>
              <th className="text-right px-3 py-2">Montant</th>
              <th className="text-right px-3 py-2">Taux</th>
              <th className="text-right px-3 py-2">Durée</th>
              <th className="text-right px-3 py-2">Différé</th>
              <th className="text-right px-3 py-2">Intérêts totaux</th>
            </tr>
          </thead>
          <tbody>
            {fin.tranches.filter(t => t.included).map((t, i) => {
              const rt = r.tranches.find(x => x.id === t.id);
              return (
                <tr key={t.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                  <td className="px-3 py-1.5">{t.label}</td>
                  <td className="px-3 py-1.5 text-right">{formatFCFA(t.montant)}</td>
                  <td className="px-3 py-1.5 text-right">
                    <input type="number" step="0.001" min="0.01" max="0.20" value={t.taux} onChange={(e) => setTranche(i, { taux: Number(e.target.value) })} className="w-16 px-1 py-0.5 text-right border rounded" />
                  </td>
                  <td className="px-3 py-1.5 text-right">
                    <input type="number" step="0.5" min="3" max="15" value={t.dureeAnnees} onChange={(e) => setTranche(i, { dureeAnnees: Number(e.target.value) })} className="w-14 px-1 py-0.5 text-right border rounded" />
                  </td>
                  <td className="px-3 py-1.5 text-right">
                    <input type="number" step="0.5" min="0" max="4" value={t.differeAnnees} onChange={(e) => setTranche(i, { differeAnnees: Number(e.target.value) })} className="w-14 px-1 py-0.5 text-right border rounded" />
                  </td>
                  <td className="px-3 py-1.5 text-right">{rt ? formatFCFA(rt.totalInterets) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Section>

      <Section title="Échéancier annuel (toutes tranches)">
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]">
            <tr>
              <th className="text-left px-3 py-2">Année</th>
              <th className="text-right px-3 py-2">Intérêts</th>
              <th className="text-right px-3 py-2">Principal</th>
              <th className="text-right px-3 py-2">Service dette</th>
              <th className="text-right px-3 py-2">Solde fin</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 15 }, (_, y) => {
              const mD = y * 12 + 1, mF = (y + 1) * 12;
              let int = 0, prin = 0, solde = 0;
              for (const t of r.tranches) for (const l of t.echeancier) if (l.mois >= mD && l.mois <= mF) { int += l.interet; prin += l.principal; solde = l.solde; }
              return (
                <tr key={y} className={y % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                  <td className="px-3 py-1.5">A{y + 1}</td>
                  <td className="px-3 py-1.5 text-right">{formatFCFA(int)}</td>
                  <td className="px-3 py-1.5 text-right">{formatFCFA(prin)}</td>
                  <td className="px-3 py-1.5 text-right font-semibold">{formatFCFA(int + prin)}</td>
                  <td className="px-3 py-1.5 text-right text-[var(--color-azule-muted)]">{formatFCFA(solde)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded border border-[var(--color-azule-border)] mb-4 overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--color-azule-border)]">
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

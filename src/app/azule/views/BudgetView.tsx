import { useMemo } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { formatFCFA } from "../../../shared/format";
import { AlertTriangle } from "lucide-react";

export default function BudgetView() {
  const { project, result } = useAzuleStore();

  const coef = useMemo(() => {
    const { mode, coefficientPrudent, customTotalM2 } = project.surfaces.scenario;
    if (mode === "reference") return 1;
    if (mode === "prudent") return coefficientPrudent;
    const ref = project.surfaces.batiments.reduce((s, l) => s + l.surfaceM2, 0);
    return (customTotalM2 ?? ref) / ref;
  }, [project.surfaces]);

  const travauxLignes = useMemo(() => project.budget.lignes
    .filter((l) => l.included)
    .map((l) => ({
      ...l,
      montantAffiche: l.dependsOnSurfaceScenario ? Math.round(l.montantHT * coef) : l.montantHT,
    })), [project.budget.lignes, coef]);

  if (!result) {
    return (
      <div>
        <PageHeader title="Budget" subtitle="Calcul en cours…" />
        <div className="p-6 text-sm text-[var(--color-azule-muted)]">Le moteur calcule le budget au premier affichage…</div>
      </div>
    );
  }

  const b = result.budget;
  const arrondi = b.totalProjetHT - (b.travauxHT + b.honorairesHT);

  return (
    <div>
      <PageHeader
        title="Budget"
        subtitle="Estimation V7 Koffi & Diabaté — reproduite au franc près"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KpiCard label="Travaux HT" value={b.travauxHT} unit="FCFA" />
        <KpiCard label="Honoraires HT" value={b.honorairesHT} unit="FCFA" />
        <KpiCard label="Total projet HT" value={b.totalProjetHT} unit="FCFA" tone="success" />
        <KpiCard label="Total projet TTC" value={b.totalProjetTTC} unit="FCFA" tone="success" />
        <KpiCard label="Foncier TTC" value={b.foncierTotalTTC} unit="FCFA" tone="warning" />
        <KpiCard label="Aléas 7 % TTC" value={b.aleasTTC} unit="FCFA" tone="warning" />
        <KpiCard label="Coût / clé" value={b.coutParCle} unit="FCFA" />
        <KpiCard label="Coût / m²" value={b.coutParM2} unit="FCFA" />
      </div>

      {Math.abs(arrondi) > 0 && Math.abs(arrondi) < 5 && (
        <div className="flex items-start gap-2 mb-4 p-3 rounded border border-[var(--color-azule-warning)]/40 bg-[var(--color-azule-warning)]/5 text-xs text-[var(--color-azule-warning)]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Écart d'arrondi documenté ({arrondi} FCFA)</strong> — le sous-total honoraires du PDF V7 affiche 3 688 875 382 FCFA,
            la somme réelle des 10 lignes = 3 688 875 381 FCFA. Le TOTAL PROJET HT du PDF (17 781 595 310) est correct et reste notre référence de test.
          </div>
        </div>
      )}

      <Section title="Travaux HT (V7)">
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]">
            <tr>
              <th className="text-left px-3 py-2 font-medium">N°</th>
              <th className="text-left px-3 py-2 font-medium">Désignation</th>
              <th className="text-right px-3 py-2 font-medium">Montant HT</th>
              <th className="text-center px-3 py-2 font-medium">Phase</th>
            </tr>
          </thead>
          <tbody>
            {travauxLignes.map((l, i) => (
              <tr key={l.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                <td className="px-3 py-1.5 text-[var(--color-azule-muted)]">{l.numero}</td>
                <td className="px-3 py-1.5">{l.designation}</td>
                <td className="px-3 py-1.5 text-right">{formatFCFA(l.montantAffiche)}</td>
                <td className="px-3 py-1.5 text-center">P{l.phase}</td>
              </tr>
            ))}
            <tr className="bg-[var(--color-azule-primary)]/5 font-semibold">
              <td colSpan={2} className="px-3 py-2">TOTAL TRAVAUX HT</td>
              <td className="px-3 py-2 text-right">{formatFCFA(b.travauxHT)}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </Section>

      <Section title="Honoraires (V7)">
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Désignation</th>
              <th className="text-right px-3 py-2 font-medium">Montant HT</th>
            </tr>
          </thead>
          <tbody>
            {b.detailsHonoraires.map((h, i) => (
              <tr key={h.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                <td className="px-3 py-1.5">{h.id}</td>
                <td className="px-3 py-1.5 text-right">{formatFCFA(h.montant)}</td>
              </tr>
            ))}
            <tr className="bg-[var(--color-azule-primary)]/5 font-semibold">
              <td className="px-3 py-2">TOTAL HONORAIRES HT</td>
              <td className="px-3 py-2 text-right">{formatFCFA(b.honorairesHT)}</td>
            </tr>
          </tbody>
        </table>
      </Section>

      <Section title="Cascade totaux">
        <table className="w-full text-xs">
          <tbody>
            <Row label="Total projet HT" value={b.totalProjetHT} bold />
            <Row label="TVA 18 %" value={b.tvaProjet} />
            <Row label="Total projet TTC" value={b.totalProjetTTC} bold />
            <Row label="Provision financement (V7)" value={b.provisionFinancementTTC} />
            <Row label="TOTAL GÉNÉRAL TTC" value={b.totalGeneralTTC} bold highlight />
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

function Row({ label, value, bold, highlight }: { label: string; value: number; bold?: boolean; highlight?: boolean }) {
  return (
    <tr className={(bold ? "font-semibold " : "") + (highlight ? "bg-[var(--color-azule-accent)]/10 " : "") + "border-b border-[var(--color-azule-border)]/50"}>
      <td className="px-3 py-2">{label}</td>
      <td className="px-3 py-2 text-right">{formatFCFA(value)}</td>
    </tr>
  );
}

import { useState } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { formatFCFA, formatRatio, formatPct } from "../../../shared/format";

type Tab = "cr" | "bilan" | "tresorerie" | "flux" | "ratios";

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "cr", label: "Compte de résultat" },
  { id: "bilan", label: "Bilan" },
  { id: "tresorerie", label: "Trésorerie" },
  { id: "flux", label: "Flux" },
  { id: "ratios", label: "Ratios bancaires" },
];

export default function EtatsFinanciersView() {
  const { result } = useAzuleStore();
  const [tab, setTab] = useState<Tab>("cr");

  if (!result) {
    return (
      <div>
        <PageHeader title="États financiers" subtitle="Calcul en cours…" />
        <div className="p-6 text-sm text-[var(--color-azule-muted)]">Le moteur calcule les états financiers…</div>
      </div>
    );
  }

  const s = result.statements;
  const r = result.ratios;

  return (
    <div>
      <PageHeader
        title="États financiers"
        subtitle="Consolidés sur 15 ans · CR / Bilan / Trésorerie / Flux / Ratios"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KpiCard label="VAN projet" value={formatFCFA(r.vanProjet, { compact: true })} tone={r.vanProjet >= 0 ? "success" : "danger"} />
        <KpiCard label="TRI projet" value={r.triProjet !== null ? formatPct(r.triProjet, 1) : "—"} tone={(r.triProjet ?? 0) >= 0.14 ? "success" : "warning"} />
        <KpiCard label="DSCR min" value={Number.isFinite(r.dscrMin) ? formatRatio(r.dscrMin) : "—"} tone={r.dscrMin >= 1.30 ? "success" : r.dscrMin >= 1.15 ? "warning" : "danger"} />
        <KpiCard label="LLCR" value={Number.isFinite(r.llcr) ? formatRatio(r.llcr) : "—"} tone={r.llcr >= 1.30 ? "success" : "warning"} />
        <KpiCard label="Payback simple" value={r.paybackSimple === Infinity ? "—" : r.paybackSimple.toFixed(1) + " ans"} />
        <KpiCard label="Payback actualisé" value={r.paybackActualise === Infinity ? "—" : r.paybackActualise.toFixed(1) + " ans"} />
        <KpiCard label="Valeur terminale" value={formatFCFA(r.valeurTerminale, { compact: true })} />
        <KpiCard label="Année bascule" value={r.anneeBascule > 0 ? "A" + r.anneeBascule : "—"} />
      </div>

      <div className="bg-white rounded border border-[var(--color-azule-border)] mb-3 overflow-hidden">
        <div className="flex border-b border-[var(--color-azule-border)] overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={"px-4 py-2 text-xs whitespace-nowrap " + (tab === t.id ? "bg-[var(--color-azule-primary)] text-white font-medium" : "text-[var(--color-azule-text)] hover:bg-[var(--color-azule-bg)]")}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-4 overflow-x-auto">
          {tab === "cr" && (
            <table className="w-full text-xs">
              <thead className="bg-[var(--color-azule-bg)]">
                <tr>
                  <th className="text-left px-2 py-1.5">Année</th>
                  <th className="text-right px-2 py-1.5">CA</th>
                  <th className="text-right px-2 py-1.5">COGS</th>
                  <th className="text-right px-2 py-1.5">EBITDA</th>
                  <th className="text-right px-2 py-1.5">Amort.</th>
                  <th className="text-right px-2 py-1.5">EBIT</th>
                  <th className="text-right px-2 py-1.5">Intérêts</th>
                  <th className="text-right px-2 py-1.5">RAI</th>
                  <th className="text-right px-2 py-1.5">IS</th>
                  <th className="text-right px-2 py-1.5">Résultat net</th>
                </tr>
              </thead>
              <tbody>
                {s.compteResultat.map((c, i) => (
                  <tr key={c.annee} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                    <td className="px-2 py-1">A{c.annee}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(c.ca, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(c.cogs, { compact: true })}</td>
                    <td className="px-2 py-1 text-right font-semibold">{formatFCFA(c.ebitda, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(c.amortissements, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(c.ebit, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(c.interets, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(c.rai, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(c.impot, { compact: true })}</td>
                    <td className={"px-2 py-1 text-right font-semibold " + (c.resultatNet >= 0 ? "text-[var(--color-azule-success)]" : "text-[var(--color-azule-danger)]")}>{formatFCFA(c.resultatNet, { compact: true })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "bilan" && (
            <table className="w-full text-xs">
              <thead className="bg-[var(--color-azule-bg)]">
                <tr>
                  <th className="text-left px-2 py-1.5">Année</th>
                  <th className="text-right px-2 py-1.5">Immo nettes</th>
                  <th className="text-right px-2 py-1.5">Stocks</th>
                  <th className="text-right px-2 py-1.5">Clients</th>
                  <th className="text-right px-2 py-1.5">Trésorerie</th>
                  <th className="text-right px-2 py-1.5 font-semibold">Total actif</th>
                  <th className="text-right px-2 py-1.5">Capitaux propres</th>
                  <th className="text-right px-2 py-1.5">Dettes LT</th>
                  <th className="text-right px-2 py-1.5">Fournisseurs</th>
                  <th className="text-right px-2 py-1.5 font-semibold">Total passif</th>
                </tr>
              </thead>
              <tbody>
                {s.bilan.map((b, i) => (
                  <tr key={b.annee} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                    <td className="px-2 py-1">A{b.annee}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(b.actifImmobilise, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(b.stocks, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(b.clients, { compact: true })}</td>
                    <td className={"px-2 py-1 text-right " + (b.tresorerie < 0 ? "text-[var(--color-azule-danger)]" : "")}>{formatFCFA(b.tresorerie, { compact: true })}</td>
                    <td className="px-2 py-1 text-right font-semibold">{formatFCFA(b.totalActif, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(b.capitauxPropres, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(b.dettesLT, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(b.fournisseurs, { compact: true })}</td>
                    <td className="px-2 py-1 text-right font-semibold">{formatFCFA(b.totalPassif, { compact: true })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "tresorerie" && (
            <table className="w-full text-xs">
              <thead className="bg-[var(--color-azule-bg)]">
                <tr>
                  <th className="text-left px-2 py-1.5">Année</th>
                  <th className="text-right px-2 py-1.5">CF exploitation</th>
                  <th className="text-right px-2 py-1.5">CF investissement</th>
                  <th className="text-right px-2 py-1.5">CF financement</th>
                  <th className="text-right px-2 py-1.5">Variation</th>
                  <th className="text-right px-2 py-1.5 font-semibold">Trésorerie fin</th>
                </tr>
              </thead>
              <tbody>
                {s.tresorerie.map((t, i) => (
                  <tr key={t.annee} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                    <td className="px-2 py-1">A{t.annee}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(t.cfExploitation, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(t.cfInvestissement, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(t.cfFinancement, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(t.variation, { compact: true })}</td>
                    <td className={"px-2 py-1 text-right font-semibold " + (t.tresorerieFin >= 0 ? "text-[var(--color-azule-success)]" : "text-[var(--color-azule-danger)]")}>{formatFCFA(t.tresorerieFin, { compact: true })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "flux" && (
            <table className="w-full text-xs">
              <thead className="bg-[var(--color-azule-bg)]">
                <tr>
                  <th className="text-left px-2 py-1.5">Année</th>
                  <th className="text-right px-2 py-1.5">CAF</th>
                  <th className="text-right px-2 py-1.5">Variation BFR</th>
                  <th className="text-right px-2 py-1.5">CAPEX</th>
                  <th className="text-right px-2 py-1.5 font-semibold">Flux libre</th>
                </tr>
              </thead>
              <tbody>
                {s.flux.map((f, i) => (
                  <tr key={f.annee} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                    <td className="px-2 py-1">A{f.annee}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(f.caf, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(f.variationBfr, { compact: true })}</td>
                    <td className="px-2 py-1 text-right">{formatFCFA(f.capex, { compact: true })}</td>
                    <td className="px-2 py-1 text-right font-semibold">{formatFCFA(f.fluxLibre, { compact: true })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "ratios" && (
            <table className="w-full text-xs">
              <thead className="bg-[var(--color-azule-bg)]">
                <tr>
                  <th className="text-left px-2 py-1.5">Année</th>
                  <th className="text-right px-2 py-1.5">DSCR</th>
                  <th className="text-right px-2 py-1.5">Dette / EBITDA</th>
                </tr>
              </thead>
              <tbody>
                {r.dscrParAnnee.map((dscr, i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                    <td className="px-2 py-1">A{i + 1}</td>
                    <td className={"px-2 py-1 text-right font-semibold " + (dscr >= 1.30 ? "text-[var(--color-azule-success)]" : dscr >= 1.15 ? "text-[var(--color-azule-warning)]" : dscr === Infinity ? "text-[var(--color-azule-muted)]" : "text-[var(--color-azule-danger)]")}>
                      {Number.isFinite(dscr) ? formatRatio(dscr) : "—"}
                    </td>
                    <td className="px-2 py-1 text-right">{Number.isFinite(r.detteSurEbitda[i]) ? formatRatio(r.detteSurEbitda[i]) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

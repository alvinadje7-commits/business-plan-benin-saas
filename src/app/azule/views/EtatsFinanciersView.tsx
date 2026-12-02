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
  const ops = result.exploitation;
  const caPoleA1 = {
    hotel: ops.caParPoleParAnnee.hotel[0] || 0,
    parc: ops.caParPoleParAnnee.parc[0] || 0,
    evenementiel: ops.caParPoleParAnnee.evenementiel[0] || 0,
    restauration: ops.caParPoleParAnnee.restauration[0] || 0,
  };
  const ecartMaxBilan = Math.max(...s.bilan.map((b) => Math.abs(b.totalActif - b.totalPassif)));

  return (
    <div>
      <PageHeader
        title="États financiers"
        subtitle="Consolidés sur 15 ans · CR / Bilan / Trésorerie / Flux / Ratios"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KpiCard label="VAN projet" value={r.vanProjet} unit="FCFA" tone={r.vanProjet >= 0 ? "success" : "danger"} />
        <KpiCard label="TRI projet" value={r.triProjet !== null ? formatPct(r.triProjet, 1) : "-"} tone={(r.triProjet ?? 0) >= 0.14 ? "success" : "warning"} />
        <KpiCard label="DSCR min" value={Number.isFinite(r.dscrMin) ? formatRatio(r.dscrMin) : "-"} tone={r.dscrMin >= 1.30 ? "success" : r.dscrMin >= 1.15 ? "warning" : "danger"} />
        <KpiCard label="LLCR" value={Number.isFinite(r.llcr) ? formatRatio(r.llcr) : "-"} tone={r.llcr >= 1.30 ? "success" : "warning"} />
        <KpiCard label="Payback simple" value={r.paybackSimple === Infinity ? "-" : r.paybackSimple.toFixed(1) + " ans"} />
        <KpiCard label="Payback actualisé" value={r.paybackActualise === Infinity ? "-" : r.paybackActualise.toFixed(1) + " ans"} />
        <KpiCard label="Valeur terminale" value={r.valeurTerminale} unit="FCFA" />
        <KpiCard label="Année bascule" value={r.anneeBascule > 0 ? "A" + r.anneeBascule : "-"} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
        <KpiCard label="CA Hôtel A1" value={caPoleA1.hotel} unit="FCFA" />
        <KpiCard label="CA Parc A1" value={caPoleA1.parc} unit="FCFA" />
        <KpiCard label="CA Événementiel A1" value={caPoleA1.evenementiel} unit="FCFA" />
        <KpiCard label="CA Restauration A1" value={caPoleA1.restauration} unit="FCFA" />
      </div>

      <div className="flex items-center gap-2 mb-3 text-xs">
        <span className={"px-2 py-1 rounded " + (ecartMaxBilan < 1000 ? "bg-[var(--color-azule-success)]/10 text-[var(--color-azule-success)]" : "bg-[var(--color-azule-danger)]/10 text-[var(--color-azule-danger)]")}>
          {ecartMaxBilan < 1000 ? "✓ Bilan équilibré - écart max " + formatFCFA(ecartMaxBilan) : "⚠ Écart bilan max " + formatFCFA(ecartMaxBilan)}
        </span>
        <span className="text-[var(--color-azule-muted)]">CA CR A1 = CA Exploitation A1 = {formatFCFA(s.compteResultat[0]?.ca || 0)} · FF&E réserve A1 = {formatFCFA(ops.ffeReserveParAnnee[0] || 0)} (mémo, hors CR)</span>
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
                  <th className="text-right px-2 py-1.5">Charges non réparties</th>
                  <th className="text-right px-2 py-1.5">GOP</th>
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
                {s.compteResultat.map((c, i) => {
                  const charges = c.ca - c.cogs - c.gop;
                  return (
                    <tr key={c.annee} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                      <td className="px-2 py-1">A{c.annee}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(c.ca)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(c.cogs)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(charges)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap font-semibold">{formatFCFA(c.gop)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap font-semibold">{formatFCFA(c.ebitda)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(c.amortissements)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(c.ebit)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(c.interets)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(c.rai)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(c.impot)}</td>
                      <td className={"px-2 py-1 text-right tabular whitespace-nowrap font-semibold " + (c.resultatNet >= 0 ? "text-[var(--color-azule-success)]" : "text-[var(--color-azule-danger)]")}>{formatFCFA(c.resultatNet)}</td>
                    </tr>
                  );
                })}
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
                  <th className="text-right px-2 py-1.5">Écart</th>
                </tr>
              </thead>
              <tbody>
                {s.bilan.map((b, i) => {
                  const ecart = b.totalActif - b.totalPassif;
                  return (
                    <tr key={b.annee} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                      <td className="px-2 py-1">A{b.annee}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(b.actifImmobilise)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(b.stocks)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(b.clients)}</td>
                      <td className={"px-2 py-1 text-right tabular whitespace-nowrap " + (b.tresorerie < 0 ? "text-[var(--color-azule-danger)]" : "")}>{formatFCFA(b.tresorerie)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap font-semibold">{formatFCFA(b.totalActif)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(b.capitauxPropres)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(b.dettesLT)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(b.fournisseurs)}</td>
                      <td className="px-2 py-1 text-right tabular whitespace-nowrap font-semibold">{formatFCFA(b.totalPassif)}</td>
                      <td className={"px-2 py-1 text-right tabular whitespace-nowrap font-semibold " + (Math.abs(ecart) < 1000 ? "text-[var(--color-azule-success)]" : "text-[var(--color-azule-danger)]")}>{formatFCFA(ecart)}</td>
                    </tr>
                  );
                })}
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
                    <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(t.cfExploitation)}</td>
                    <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(t.cfInvestissement)}</td>
                    <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(t.cfFinancement)}</td>
                    <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(t.variation)}</td>
                    <td className={"px-2 py-1 text-right tabular whitespace-nowrap font-semibold " + (t.tresorerieFin >= 0 ? "text-[var(--color-azule-success)]" : "text-[var(--color-azule-danger)]")}>{formatFCFA(t.tresorerieFin)}</td>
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
                    <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(f.caf)}</td>
                    <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(f.variationBfr)}</td>
                    <td className="px-2 py-1 text-right tabular whitespace-nowrap">{formatFCFA(f.capex)}</td>
                    <td className="px-2 py-1 text-right tabular whitespace-nowrap font-semibold">{formatFCFA(f.fluxLibre)}</td>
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
                    <td className={"px-2 py-1 text-right tabular whitespace-nowrap font-semibold " + (dscr >= 1.30 ? "text-[var(--color-azule-success)]" : dscr >= 1.15 ? "text-[var(--color-azule-warning)]" : dscr === Infinity ? "text-[var(--color-azule-muted)]" : "text-[var(--color-azule-danger)]")}>
                      {Number.isFinite(dscr) ? formatRatio(dscr) : "-"}
                    </td>
                    <td className="px-2 py-1 text-right tabular whitespace-nowrap">{Number.isFinite(r.detteSurEbitda[i]) ? formatRatio(r.detteSurEbitda[i]) : "-"}</td>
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

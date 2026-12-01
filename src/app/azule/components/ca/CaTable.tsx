import React from "react";
import { formatFCFA, formatPct } from "../../../../shared/format";
import type { CaUnite, CaYearRow } from "../../../../lib/azule-engine/ca-selectors";
type Props = { rows: CaYearRow[]; unite: CaUnite; anneeSelectionnee: number; onSelectAnnee: (a: number) => void; titre: string; };
function formatValeur(v: number, unite: CaUnite, total: number): string {
  if (unite === "M") return (v / 1000000).toFixed(1) + " M";
  if (unite === "pct") return total > 0 ? formatPct(v / total) : "0 %";
  return formatFCFA(v);
}
export default function CaTable(props: Props): React.ReactElement {
  return (<div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16, overflowX: "auto" }}>
    <h3 style={{ margin: "0 0 12px 0", fontSize: 16 }}>{props.titre}</h3>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}><thead><tr style={{ textAlign: "left", borderBottom: "2px solid #E2E8F0" }}><th style={{ padding: 8 }}>Année</th><th style={{ padding: 8 }}>Hôtel</th><th style={{ padding: 8 }}>Parc aquatique</th><th style={{ padding: 8 }}>Événementiel</th><th style={{ padding: 8 }}>Restauration</th><th style={{ padding: 8 }}>Total</th><th style={{ padding: 8 }}>Évolution</th><th style={{ padding: 8 }}>Part Hôtel</th></tr></thead>
    <tbody>{props.rows.map((row, idx) => { const prev = idx > 0 ? props.rows[idx - 1].total : 0; const evol = prev > 0 ? (row.total - prev) / prev : 0; return (<tr key={row.annee} onClick={() => props.onSelectAnnee(row.annee)} style={{ cursor: "pointer", background: row.annee === props.anneeSelectionnee ? "#ECFEFF" : "transparent", borderBottom: "1px solid #F1F5F9" }}><td style={{ padding: 8, fontWeight: 600 }}>Année {row.annee}</td><td style={{ padding: 8 }}>{formatValeur(row.hotel, props.unite, row.total)}</td><td style={{ padding: 8 }}>{formatValeur(row.parc, props.unite, row.total)}</td><td style={{ padding: 8 }}>{formatValeur(row.evenementiel, props.unite, row.total)}</td><td style={{ padding: 8 }}>{formatValeur(row.restauration, props.unite, row.total)}</td><td style={{ padding: 8, fontWeight: 700 }}>{formatValeur(row.total, props.unite, row.total)}</td><td style={{ padding: 8 }}>{idx === 0 ? "-" : formatPct(evol)}</td><td style={{ padding: 8 }}>{row.total > 0 ? formatPct(row.hotel / row.total) : "-"}</td></tr>); })}</tbody></table>
    <p style={{ fontSize: 12, color: "#64748B", margin: "10px 0 0 0" }}>Cliquer sur une ligne sélectionne l'année pour la vue mensuelle.</p>
  </div>);
}

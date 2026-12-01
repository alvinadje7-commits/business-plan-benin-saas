import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { CaPoleFiltre, CaUnite } from "../../../../lib/azule-engine/ca-selectors";
export type CaChartRow = { label: string; hotel: number; parc: number; evenementiel: number; restauration: number; total: number; };
type Props = { data: CaChartRow[]; pole: CaPoleFiltre; unite: CaUnite; titre: string; };
export default function CaChart(props: Props): React.ReactElement {
  const transformed = props.data.map((row) => {
    if (props.unite === "pct") { const d = row.total > 0 ? row.total : 1; return { ...row, hotel: (row.hotel / d) * 100, parc: (row.parc / d) * 100, evenementiel: (row.evenementiel / d) * 100, restauration: (row.restauration / d) * 100 }; }
    if (props.unite === "M") return { ...row, hotel: row.hotel / 1000000, parc: row.parc / 1000000, evenementiel: row.evenementiel / 1000000, restauration: row.restauration / 1000000 };
    return row;
  });
  const showAll = props.pole === "tous";
  return (<div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
    <h3 style={{ margin: "0 0 12px 0", fontSize: 16 }}>{props.titre}</h3>
    <div style={{ width: "100%", height: 340 }}><ResponsiveContainer width="100%" height="100%"><BarChart data={transformed} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" /><XAxis dataKey="label" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => props.unite === "pct" ? v.toFixed(0) + " %" : props.unite === "M" ? v.toFixed(0) + " M" : v.toLocaleString("fr-FR")} />
      <Tooltip formatter={(value: unknown) => { const n = typeof value === "number" ? value : 0; if (props.unite === "pct") return [n.toFixed(1) + " %", ""]; if (props.unite === "M") return [n.toFixed(1) + " M FCFA", ""]; return [n.toLocaleString("fr-FR") + " FCFA", ""]; }} /><Legend />
      {(showAll || props.pole === "hotel") ? <Bar dataKey="hotel" name="Hôtel" stackId="ca" fill="#0E7490" /> : null}
      {(showAll || props.pole === "parc") ? <Bar dataKey="parc" name="Parc aquatique" stackId="ca" fill="#14B8A6" /> : null}
      {(showAll || props.pole === "evenementiel") ? <Bar dataKey="evenementiel" name="Événementiel" stackId="ca" fill="#D97706" /> : null}
      {(showAll || props.pole === "restauration") ? <Bar dataKey="restauration" name="Restauration" stackId="ca" fill="#475569" /> : null}
    </BarChart></ResponsiveContainer></div>
  </div>);
}

import React, { useState } from "react";
import { formatFCFA, formatPct } from "../../../../shared/format";
export type PoleDriver = { label: string; valeur: string; detail: string };
type Props = { titre: string; sousTitre: string; couleur: string; caAnnee1: number; part: number; drivers: PoleDriver[]; };
export default function PoleDetailCard(props: Props): React.ReactElement {
  const [ouvert, setOuvert] = useState(false);
  return (<div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, overflow: "hidden" }}>
    <button type="button" onClick={() => setOuvert(!ouvert)} style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: 16, background: "#FFFFFF", border: "none", cursor: "pointer", textAlign: "left" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 12 }}><span style={{ width: 12, height: 12, borderRadius: 999, background: props.couleur, display: "inline-block" }} /><span><span style={{ display: "block", fontWeight: 700, fontSize: 15 }}>{props.titre}</span><span style={{ display: "block", fontSize: 12, color: "#64748B" }}>{props.sousTitre}</span></span></span>
      <span style={{ display: "flex", gap: 16, alignItems: "center", fontSize: 13 }}><span><strong>{formatFCFA(props.caAnnee1)}</strong> <span style={{ color: "#64748B" }}>Année 1</span></span><span><strong>{formatPct(props.part)}</strong> <span style={{ color: "#64748B" }}>part</span></span><span>{ouvert ? "▲" : "▼"}</span></span>
    </button>
    {ouvert ? (<div style={{ padding: "0 16px 16px 16px", borderTop: "1px solid #F1F5F9" }}>{props.drivers.map((d) => (<div key={d.label} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderBottom: "1px solid #F8FAFC" }}><span style={{ fontWeight: 600 }}>{d.label}</span><span style={{ textAlign: "right" }}><strong>{d.valeur}</strong><span style={{ display: "block", fontSize: 12, color: "#64748B" }}>{d.detail}</span></span></div>))}</div>) : null}
  </div>);
}

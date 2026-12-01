import React from "react";
import type { CaVue, CaPoleFiltre, CaUnite } from "../../../../lib/azule-engine/ca-selectors";
type Props = { vue: CaVue; onVueChange: (v: CaVue) => void; pole: CaPoleFiltre; onPoleChange: (p: CaPoleFiltre) => void; unite: CaUnite; onUniteChange: (u: CaUnite) => void; anneeSelectionnee: number; onAnneeChange: (a: number) => void; annees: number[]; };
function Group(props: { label: string; children: React.ReactNode }): React.ReactElement {
  return (<div style={{ display: "flex", flexDirection: "column", gap: 6 }}><span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>{props.label}</span><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{props.children}</div></div>);
}
function Pill(props: { active: boolean; onClick: () => void; children: React.ReactNode }): React.ReactElement {
  return (<button type="button" onClick={props.onClick} style={{ border: "1px solid " + (props.active ? "#0E7490" : "#E2E8F0"), background: props.active ? "#0E7490" : "#FFFFFF", color: props.active ? "#FFFFFF" : "#0F172A", padding: "6px 12px", borderRadius: 999, fontSize: 13, cursor: "pointer" }}>{props.children}</button>);
}
export default function CaFilters(props: Props): React.ReactElement {
  return (<div style={{ display: "flex", gap: 24, flexWrap: "wrap", background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
    <Group label="Vue"><Pill active={props.vue === "annuelle"} onClick={() => props.onVueChange("annuelle")}>Annuelle</Pill><Pill active={props.vue === "cumulee"} onClick={() => props.onVueChange("cumulee")}>Cumulée</Pill><Pill active={props.vue === "mensuelle"} onClick={() => props.onVueChange("mensuelle")}>Mensuelle</Pill></Group>
    <Group label="Pôle"><Pill active={props.pole === "tous"} onClick={() => props.onPoleChange("tous")}>Tous</Pill><Pill active={props.pole === "hotel"} onClick={() => props.onPoleChange("hotel")}>Hôtel</Pill><Pill active={props.pole === "parc"} onClick={() => props.onPoleChange("parc")}>Parc aquatique</Pill><Pill active={props.pole === "evenementiel"} onClick={() => props.onPoleChange("evenementiel")}>Événementiel</Pill><Pill active={props.pole === "restauration"} onClick={() => props.onPoleChange("restauration")}>Restauration</Pill></Group>
    <Group label="Unité"><Pill active={props.unite === "M"} onClick={() => props.onUniteChange("M")}>M FCFA</Pill><Pill active={props.unite === "FCFA"} onClick={() => props.onUniteChange("FCFA")}>FCFA</Pill><Pill active={props.unite === "pct"} onClick={() => props.onUniteChange("pct")}>%</Pill></Group>
    {props.vue === "mensuelle" ? (<Group label="Année détaillée"><select value={props.anneeSelectionnee} onChange={(e) => props.onAnneeChange(Number(e.target.value))} style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #E2E8F0" }}>{props.annees.map((a) => (<option key={a} value={a}>Année {a}</option>))}</select></Group>) : null}
  </div>);
}

import { useMemo, Fragment } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { AzuleHero } from "../layout/AzuleHero";
import { KpiCard } from "../components/ui/KpiCard";
import { AssumptionField } from "../components/ui/AssumptionField";
import type { SurfaceLine, SurfaceScenarioConfig } from "../types";

type SurfaceKey = "batiments" | "exterieurs" | "clotures";

function poleLabel(pole: string): string {
  const map: Record<string, string> = {
    hebergement: 'Hébergement',
    accueil: 'Accueil',
    parc_aquatique: 'Parc aquatique',
    evenementiel: 'Événementiel & Séminaires',
    restauration: 'Restauration',
    maintenance: 'Paysage & Site - Maintenance',
    paysage_site: 'Paysage & Site',
    stationnement_acces: 'Stationnement & Accès',
    loisirs: 'Loisirs',
    complexe_sportif: 'Complexe sportif',
    acces_paysage_ba1: 'Accès & Paysage BA1',
  };
  return map[pole] ?? pole;
}

function lotLabel(lot: string): string {
  if (lot === 'BA1') return 'LOT BA1';
  if (lot === 'BA2') return 'LOT BA2';
  if (lot === 'CLOTURE') return 'CLÔTURES';
  return lot;
}

const inputStyle: React.CSSProperties = { width: "100%", border: "1px solid #E2E8F0", borderRadius: 8, padding: "6px 8px", fontSize: 13, background: "#FFFFFF" };
const inputNumStyle: React.CSSProperties = { width: 110, border: "1px solid #E2E8F0", borderRadius: 8, padding: "6px 8px", fontSize: 13, textAlign: "right", background: "#FFFFFF" };
const selectStyle: React.CSSProperties = { border: "1px solid #E2E8F0", borderRadius: 8, padding: "6px 6px", fontSize: 13, background: "#FFFFFF" };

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

  const updateLine = (key: SurfaceKey, id: string, patch: Partial<SurfaceLine>) => {
    const lines = surfaces[key].map((l) => (l.id === id ? { ...l, ...patch } : l));
    updateProject({ surfaces: { ...surfaces, [key]: lines } });
  };

  const addLine = (key: SurfaceKey) => {
    const lines = surfaces[key];
    const last = lines[lines.length - 1];
    const first = lines[0];
    const fallbackPole = (key === "batiments" ? "hebergement" : key === "exterieurs" ? "acces_paysage_ba1" : "paysage_site") as unknown as SurfaceLine["pole"];
    const newLine: SurfaceLine = {
      id: "surf-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
      pole: last ? last.pole : first ? first.pole : fallbackPole,
      designation: "Nouvelle ligne",
      surfaceM2: 0,
      surfaceUnit: key === "clotures" ? "ml" : "m2",
      lot: key === "batiments" ? "BA1" : key === "exterieurs" ? "BA2" : "CLOTURE",
      phase: 1 as unknown as SurfaceLine["phase"],
      dependsOnSurfaceScenario: key === "batiments",
      status: "a_valider",
      source: "manuel",
    };
    updateProject({ surfaces: { ...surfaces, [key]: [...lines, newLine] } });
  };

  const deleteLine = (key: SurfaceKey, id: string) => {
    const lines = surfaces[key].filter((l) => l.id !== id);
    updateProject({ surfaces: { ...surfaces, [key]: lines } });
  };

  const mode = surfaces.scenario.mode;
  const modeLabel = mode === "reference" ? "Référence" : mode === "prudent" ? "Prudent (+12,7 %)" : "Personnalisé";
  const totalBatiPrudent = mode === "prudent" ? Math.round(totals.bati * surfaces.scenario.coefficientPrudent) : mode === "custom" ? (surfaces.scenario.customTotalM2 ?? totals.bati) : totals.bati;

  return (
    <>
    <AzuleHero onVoirProgramme={() => document.getElementById("programme-contenu")?.scrollIntoView({ behavior: "smooth" })} />
    <div id="programme-contenu" style={{ display: "flex", flexDirection: "column", gap: 16, padding: 20 }}>
      <PageHeader title="Programme & Surfaces" subtitle={`Surface de référence : ${totals.bati.toLocaleString("fr-FR")} m² bâtis + ${totals.ext.toLocaleString("fr-FR")} m² extérieurs · ${totals.ml.toLocaleString("fr-FR")} ml clôtures - Données modifiables, totaux recalculés`} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        <KpiCard label="Bâti (réf.)" value={totals.bati} unit="m²" />
        <KpiCard label="Extérieurs" value={totals.ext} unit="m²" />
        <KpiCard label="Clôtures" value={totals.ml} unit="ml" hint="Mètres linéaires (murs et clôtures)" />
        <KpiCard label="Scénario" value={modeLabel} tone={mode === "prudent" ? "warning" : "default"} />
      </div>

      <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
        <h2 style={{ margin: "0 0 12px 0", fontSize: 16 }}>Scénario de surface</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          <AssumptionField label="Mode" type="select" value={mode} onChange={(v) => setScenario({ mode: v as SurfaceScenarioConfig["mode"] })} options={[{ value: "reference", label: "Référence - 7 164 m²" }, { value: "prudent", label: "Prudent - +12,7 %" }, { value: "custom", label: "Personnalisé" }]} status="confirme" />
          <AssumptionField label="Coefficient prudent" unit="×" value={surfaces.scenario.coefficientPrudent} min={1.0} max={1.30} onChange={(v) => setScenario({ coefficientPrudent: Number(v) })} status="estime" />
          {mode === "custom" && (<AssumptionField label="Surface totale custom" unit="m²" value={surfaces.scenario.customTotalM2 ?? totals.bati} min={5000} max={15000} onChange={(v) => setScenario({ customTotalM2: Number(v) })} status="a_valider" />)}
        </div>
        {mode !== "reference" && (<p style={{ fontSize: 12, color: "#64748B", margin: "12px 0 0 0" }}>Bâti prudent / custom : {totalBatiPrudent.toLocaleString("fr-FR")} m² - appliqué au Budget pour les lignes qui en dépendent.</p>)}
      </div>

      <SurfacesTableEditable title="Bâtiments" lines={surfaces.batiments} tableKey="batiments" unit="m²" totalLabel="TOTAL BÂTIMENTS" totalValue={totals.bati} prudentValue={mode !== "reference" ? totalBatiPrudent : null} onUpdate={updateLine} onDelete={deleteLine} onAdd={addLine} />
      <SurfacesTableEditable title="Extérieurs" lines={surfaces.exterieurs} tableKey="exterieurs" unit="m²" totalLabel="TOTAL EXTÉRIEURS" totalValue={totals.ext} prudentValue={null} onUpdate={updateLine} onDelete={deleteLine} onAdd={addLine} />
      <SurfacesTableEditable title="Clôtures" lines={surfaces.clotures} tableKey="clotures" unit="ml" totalLabel="TOTAL CLÔTURES" totalValue={totals.ml} prudentValue={null} onUpdate={updateLine} onDelete={deleteLine} onAdd={addLine} />

      <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
        <h2 style={{ margin: "0 0 8px 0", fontSize: 16 }}>Grand total</h2>
        <p style={{ fontSize: 14, margin: 0 }}>Bâtiments {totals.bati.toLocaleString("fr-FR")} m² + Extérieurs {totals.ext.toLocaleString("fr-FR")} m² = <strong>{(totals.bati + totals.ext).toLocaleString("fr-FR")} m²</strong> - Clôtures : {totals.ml.toLocaleString("fr-FR")} ml en plus.</p>
        <p style={{ fontSize: 12, color: "#64748B", margin: "8px 0 0 0" }}>Modifier une surface met à jour les KPI, les totaux par pôle et le Budget. Légende : C = Confirmé, E = Estimé, ÀV = À valider.</p>
      </div>
    </div>
    </>
  );
}

function SurfacesTableEditable(props: {
  title: string;
  lines: SurfaceLine[];
  tableKey: SurfaceKey;
  unit: string;
  totalLabel: string;
  totalValue: number;
  prudentValue: number | null;
  onUpdate: (key: SurfaceKey, id: string, patch: Partial<SurfaceLine>) => void;
  onDelete: (key: SurfaceKey, id: string) => void;
  onAdd: (key: SurfaceKey) => void;
}) {
  const lotGroups = useMemo(() => {
    const lotOrder = ['BA1', 'BA2', 'EXT', 'CLOTURE'];
    const lots = new Map<string, { lot: string; poles: { pole: string; items: SurfaceLine[]; total: number }[]; total: number }>();
    for (const l of props.lines) {
      const lotKey = String(l.lot);
      if (!lots.has(lotKey)) lots.set(lotKey, { lot: lotKey, poles: [], total: 0 });
      const lg = lots.get(lotKey)!;
      lg.total += l.surfaceM2;
      const poleKey = String(l.pole);
      let pg = lg.poles.find((p) => p.pole === poleKey);
      if (!pg) { pg = { pole: poleKey, items: [], total: 0 }; lg.poles.push(pg); }
      pg.items.push(l);
      pg.total += l.surfaceM2;
    }
    return Array.from(lots.values()).sort((a, b) => lotOrder.indexOf(a.lot) - lotOrder.indexOf(b.lot));
  }, [props.lines]);

  const isCloture = props.tableKey === "clotures";
  const totalBg = isCloture ? "#D97706" : "#0E7490";

  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid #E2E8F0" }}>
        <h2 style={{ margin: 0, fontSize: 16 }}>{props.title}</h2>
        <span style={{ fontSize: 12, color: "#64748B" }}>{props.lines.length} ligne{props.lines.length > 1 ? "s" : ""} - modifiables</span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#F8FAFC", textAlign: "left" }}>
              <th style={{ padding: "10px 12px", fontWeight: 600 }}>Pôle</th>
              <th style={{ padding: "10px 12px", fontWeight: 600 }}>Désignation</th>
              <th style={{ padding: "10px 12px", fontWeight: 600, textAlign: "right" }}>Surface</th>
              <th style={{ padding: "10px 12px", fontWeight: 600, textAlign: "center" }}>Lot</th>
              <th style={{ padding: "10px 12px", fontWeight: 600, textAlign: "center" }}>Phase</th>
              <th style={{ padding: "10px 12px", fontWeight: 600, textAlign: "center" }}>Statut</th>
              <th style={{ padding: "10px 12px" }}></th>
            </tr>
          </thead>
          <tbody>
            {props.lines.length === 0 && (
              <tr><td colSpan={7} style={{ padding: 16, textAlign: "center", color: "#64748B" }}>Aucune ligne - clique sur Ajouter une ligne.</td></tr>
            )}
            {lotGroups.map((lg) => (
              <Fragment key={'lot-' + lg.lot}>
                <tr style={{ background: '#0E7490' }}>
                  <td colSpan={7} style={{ padding: '8px 12px', fontWeight: 800, fontSize: 13, color: '#FFFFFF' }}>{props.title} - {lotLabel(lg.lot)} - {lg.total.toLocaleString('fr-FR')} {props.unit}</td>
                </tr>
                {lg.poles.map((g) => (
                  <Fragment key={'g-' + lg.lot + '-' + g.pole}>
                    <tr style={{ background: '#F1F5F9' }}>
                      <td colSpan={7} style={{ padding: '8px 12px', fontWeight: 700, fontSize: 13, color: '#0E7490' }}>Pôle : {poleLabel(g.pole)}</td>
                    </tr>
                    {g.items.map((l) => (
                      <tr key={l.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '8px 12px', color: '#64748B' }}>{poleLabel(String(l.pole))}</td>
                        <td style={{ padding: '8px 12px' }}><input type="text" value={l.designation} onChange={(e) => props.onUpdate(props.tableKey, l.id, { designation: e.target.value })} style={inputStyle} /></td>
                        <td style={{ padding: '8px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}><input type="number" value={l.surfaceM2 === 0 ? '' : l.surfaceM2} placeholder="0" onFocus={(e) => e.target.select()} min={0} onChange={(e) => props.onUpdate(props.tableKey, l.id, { surfaceM2: Number(e.target.value) || 0 })} style={inputNumStyle} /> <span style={{ color: '#64748B' }}>{props.unit}</span></td>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}><select value={l.lot} onChange={(e) => props.onUpdate(props.tableKey, l.id, { lot: e.target.value as SurfaceLine['lot'] })} style={selectStyle}><option value="BA1">BA1</option><option value="BA2">BA2</option><option value="EXT">EXT</option><option value="CLOTURE">CLOTURE</option></select></td>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}><select value={String(l.phase)} onChange={(e) => props.onUpdate(props.tableKey, l.id, { phase: Number(e.target.value) as unknown as SurfaceLine['phase'] })} style={selectStyle}><option value="1">P1</option><option value="2">P2</option></select></td>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}><select value={l.status} onChange={(e) => props.onUpdate(props.tableKey, l.id, { status: e.target.value as SurfaceLine['status'] })} style={selectStyle}><option value="confirme">C</option><option value="estime">E</option><option value="a_valider">ÀV</option></select></td>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}><button type="button" onClick={() => props.onDelete(props.tableKey, l.id)} title="Supprimer la ligne" style={{ border: 'none', background: 'transparent', color: '#EF4444', cursor: 'pointer', fontSize: 16 }}>×</button></td>
                      </tr>
                    ))}
                    <tr style={{ background: '#ECFEFF' }}>
                      <td colSpan={2} style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>Sous-total {poleLabel(g.pole)}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>{g.total.toLocaleString('fr-FR')} {props.unit}</td>
                      <td colSpan={4}></td>
                    </tr>
                  </Fragment>
                ))}
                <tr style={{ background: '#CCFBF1' }}>
                  <td colSpan={2} style={{ padding: '10px 12px', fontWeight: 800, textAlign: 'right' }}>Sous-total {lotLabel(lg.lot)}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 800, textAlign: 'right' }}>{lg.total.toLocaleString('fr-FR')} {props.unit}</td>
                  <td colSpan={4}></td>
                </tr>
              </Fragment>
            ))}
            <tr style={{ background: totalBg, color: "#FFFFFF" }}>
              <td colSpan={2} style={{ padding: "12px 12px", fontWeight: 800 }}>{props.totalLabel}</td>
              <td style={{ padding: "12px 12px", fontWeight: 800, textAlign: "right" }}>{props.totalValue.toLocaleString("fr-FR")} {props.unit}{props.prudentValue !== null ? " - Prudent / Custom : " + props.prudentValue.toLocaleString("fr-FR") + " " + props.unit : ""}</td>
              <td colSpan={4} style={{ padding: "12px 12px", textAlign: "right", fontSize: 12, opacity: 0.9 }}>{props.lines.length} lignes</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 16px", borderTop: "1px solid #E2E8F0" }}>
        <button type="button" onClick={() => props.onAdd(props.tableKey)} style={{ fontSize: 13, fontWeight: 600, padding: "6px 12px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#FFFFFF", cursor: "pointer" }}>＋ Ajouter une ligne</button>
        <span style={{ fontSize: 12, color: "#64748B" }}>Total {props.title} : {props.totalValue.toLocaleString("fr-FR")} {props.unit}</span>
      </div>
    </div>
  );
}

import React, { useMemo, useState } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { formatFCFA, formatPct } from "../../../shared/format";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { buildCaMensuel, extractCaSeriesFromOps, extractCaSeriesFromProject, extractCaSeriesFromResult, getCaKpis } from "../../../lib/azule-engine/ca-selectors";
import type { CaPoleFiltre, CaUnite, CaVue } from "../../../lib/azule-engine/ca-selectors";
import CaFilters from "../components/ca/CaFilters";
import CaChart from "../components/ca/CaChart";
import type { CaChartRow } from "../components/ca/CaChart";
import CaTable from "../components/ca/CaTable";
import PoleDetailCard from "../components/ca/PoleDetailCard";
import type { PoleDriver } from "../components/ca/PoleDetailCard";
export default function ChiffreAffairesView(): React.ReactElement {
  const { result } = useAzuleStore();
  const [vue, setVue] = useState<CaVue>("annuelle");
  const [pole, setPole] = useState<CaPoleFiltre>("tous");
  const [unite, setUnite] = useState<CaUnite>("M");
  const [anneeSelectionnee, setAnneeSelectionnee] = useState<number>(1);
  const series = useMemo(() => {
    const fromResult = extractCaSeriesFromResult(result);
    if (fromResult) return fromResult;
    const ops = (result as unknown as Record<string, unknown> | null)?.["operations"];
    const fromOps = extractCaSeriesFromOps(ops);
    if (fromOps) return fromOps;
    return extractCaSeriesFromProject((result as unknown as Record<string, unknown> | null)?.["project"] ?? {});
  }, [result]);
  const kpis = useMemo(() => getCaKpis(series), [series]);
  const hasData = series.some((r) => r.total > 0);
  const annees = series.map((r) => r.annee);
  const mensuel = useMemo(() => buildCaMensuel(series[anneeSelectionnee - 1]), [series, anneeSelectionnee]);
  const chartData: CaChartRow[] = useMemo(() => {
    if (vue === "mensuelle") return mensuel.map((r) => ({ label: "M" + r.annee, hotel: r.hotel, parc: r.parc, evenementiel: r.evenementiel, restauration: r.restauration, total: r.total }));
    if (vue === "cumulee") { let cH = 0; let cP = 0; let cE = 0; let cR = 0; return series.map((r) => { cH += r.hotel; cP += r.parc; cE += r.evenementiel; cR += r.restauration; return { label: "A" + r.annee, hotel: cH, parc: cP, evenementiel: cE, restauration: cR, total: cH + cP + cE + cR }; }); }
    return series.map((r) => ({ label: "A" + r.annee, hotel: r.hotel, parc: r.parc, evenementiel: r.evenementiel, restauration: r.restauration, total: r.total }));
  }, [vue, series, mensuel]);
  const titreChart = vue === "mensuelle" ? "CA mensuel - Année " + anneeSelectionnee : vue === "cumulee" ? "CA cumulé par pôle - 15 ans" : "Évolution du CA par pôle - 15 ans";
  const totalHotel = series.reduce((s, r) => s + r.hotel, 0);
  const totalParc = series.reduce((s, r) => s + r.parc, 0);
  const totalEvent = series.reduce((s, r) => s + r.evenementiel, 0);
  const totalResto = series.reduce((s, r) => s + r.restauration, 0);
  const cumul = kpis.cumul15 > 0 ? kpis.cumul15 : 1;
  const driversHotel: PoleDriver[] = [{ label: "Chambres 83 x 29 m²", valeur: formatFCFA(series[0]?.hotel ?? 0), detail: "Voir Exploitation pour occupation et ADR" }, { label: "Suites 7 x 73 m²", valeur: "Inclus dans le pôle Hôtel", detail: "Détail dans Exploitation" }, { label: "Croissance Année 1 vers Année 5", valeur: formatPct(series[0]?.hotel ? ((series[4]?.hotel ?? 0) - (series[0]?.hotel ?? 0)) / Math.max(1, series[0]?.hotel ?? 1) : 0), detail: "Sur le pôle Hôtel" }];
  const driversParc: PoleDriver[] = [{ label: "Entrées", valeur: formatFCFA(series[0]?.parc ?? 0), detail: "CA Année 1 du pôle" }, { label: "Ticket moyen", valeur: "Voir Exploitation", detail: "Driver saisi dans Exploitation" }, { label: "Abonnements / Boutiques", valeur: formatPct(totalParc / cumul), detail: "Part moyenne sur 15 ans" }];
  const driversEvent: PoleDriver[] = [{ label: "Nef 600 divisible", valeur: formatFCFA(series[0]?.evenementiel ?? 0), detail: "CA Année 1 du pôle" }, { label: "Locations", valeur: "Voir Exploitation", detail: "Nombre d'événements et prix" }, { label: "Prestations", valeur: formatPct(totalEvent / cumul), detail: "Part moyenne sur 15 ans" }];
  const driversResto: PoleDriver[] = [{ label: "Resto 150 + Deck 60 + Food court 200", valeur: formatFCFA(series[0]?.restauration ?? 0), detail: "CA Année 1 du pôle" }, { label: "8 kiosques", valeur: "Location OU Exploitation directe", detail: "Choix par kiosque dans Exploitation" }, { label: "Part moyenne", valeur: formatPct(totalResto / cumul), detail: "Sur 15 ans" }];
  return (<div style={{ display: "flex", flexDirection: "column", gap: 16, padding: 20 }}>
    <PageHeader title="Chiffres d'affaires" subtitle="15 ans d'exploitation - Consolidé P1+P2 - HT - Lecture seule du moteur d'exploitation" />
    {!hasData ? (<div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 12, padding: 14, fontSize: 13 }}>Aucune donnée CA trouvée dans result.operations. Vérifier les noms de champs dans OperationsResult. Les zéros affichés ne sont pas des chiffres V7.</div>) : null}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
      <KpiCard label="CA total A1" value={kpis.caAnnee1} unit="FCFA" tone="success" />
      <KpiCard label="CA total A5" value={kpis.caAnnee5} unit="FCFA" />
      <KpiCard label="CA total A15" value={kpis.caAnnee15} unit="FCFA" tone="success" />
      <KpiCard label="CA Cumulé 15 ans" value={kpis.cumul15} unit="FCFA" />
      <KpiCard label="CAGR 15 ans" value={(kpis.cagr * 100).toFixed(1)} unit="%" />
    </div>
    <CaFilters vue={vue} onVueChange={setVue} pole={pole} onPoleChange={setPole} unite={unite} onUniteChange={setUnite} anneeSelectionnee={anneeSelectionnee} onAnneeChange={setAnneeSelectionnee} annees={annees} />
    <CaChart data={chartData} pole={pole} unite={unite} titre={titreChart} />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}><h3 style={{ margin: "0 0 8px 0", fontSize: 16 }}>Répartition moyenne 15 ans</h3><div style={{ width: 120, height: 120, borderRadius: 999, background: "conic-gradient(#0E7490 0 " + (totalHotel / cumul * 360).toFixed(1) + "deg, #14B8A6 " + (totalHotel / cumul * 360).toFixed(1) + "deg " + ((totalHotel + totalParc) / cumul * 360).toFixed(1) + "deg, #D97706 " + ((totalHotel + totalParc) / cumul * 360).toFixed(1) + "deg " + ((totalHotel + totalParc + totalEvent) / cumul * 360).toFixed(1) + "deg, #475569 " + ((totalHotel + totalParc + totalEvent) / cumul * 360).toFixed(1) + "deg 360deg)", margin: "12px auto" }} /><p style={{ fontSize: 13, textAlign: "center" }}>Hôtel {formatPct(totalHotel / cumul)} - Parc {formatPct(totalParc / cumul)} - Événementiel {formatPct(totalEvent / cumul)} - Restauration {formatPct(totalResto / cumul)}</p></div>
      <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, padding: 16 }}><h3 style={{ margin: "0 0 8px 0", fontSize: 16 }}>Lecture rapide</h3><p style={{ fontSize: 13, lineHeight: 1.6 }}>Le graphique et le tableau utilisent la même série que la vue Exploitation. Changer un driver dans Exploitation met à jour cet onglet. La vue mensuelle répartit l'année sélectionnée avec une saisonnalité affichée, elle ne crée pas de nouvelle hypothèse.</p></div>
    </div>
    <CaTable rows={series} unite={unite} anneeSelectionnee={anneeSelectionnee} onSelectAnnee={setAnneeSelectionnee} titre={vue === "mensuelle" ? "Tableau annuel - cliquer pour changer l'année mensuelle" : "Tableau de synthèse - CA par année et par pôle"} />
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}><h2 style={{ margin: 0, fontSize: 18 }}>Détail par pôle - drivers et sous-lignes</h2>
      <PoleDetailCard titre="Hôtel" sousTitre="90 clés - 83 chambres 29 m² + 7 suites 73 m²" couleur="#0E7490" caAnnee1={series[0]?.hotel ?? 0} part={totalHotel / cumul} drivers={driversHotel} />
      <PoleDetailCard titre="Parc aquatique" sousTitre="547 m² bâtis + 1 550 m² d'eau" couleur="#14B8A6" caAnnee1={series[0]?.parc ?? 0} part={totalParc / cumul} drivers={driversParc} />
      <PoleDetailCard titre="Événementiel" sousTitre="1 260 m² - Nef 600 divisible" couleur="#D97706" caAnnee1={series[0]?.evenementiel ?? 0} part={totalEvent / cumul} drivers={driversEvent} />
      <PoleDetailCard titre="Restauration" sousTitre="1 200 m² - Resto 150 + Deck 60 + Food court 200 + 8 kiosques" couleur="#475569" caAnnee1={series[0]?.restauration ?? 0} part={totalResto / cumul} drivers={driversResto} />
    </div>
    <p style={{ fontSize: 12, color: "#64748B" }}>Source : operations-engine + financial-result-engine - aucune nouvelle formule, lecture seule du store. Filtres locaux uniquement.</p>
  </div>);
}

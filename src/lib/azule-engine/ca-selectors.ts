export type CaPoleKey = "hotel" | "parc" | "evenementiel" | "restauration";
export type CaVue = "annuelle" | "cumulee" | "mensuelle";
export type CaPoleFiltre = "tous" | "hotel" | "parc" | "evenementiel" | "restauration";
export type CaUnite = "M" | "FCFA" | "pct";
export type CaYearRow = { annee: number; hotel: number; parc: number; evenementiel: number; restauration: number; total: number; };
export type CaKpis = { caAnnee1: number; caAnnee5: number; caAnnee15: number; cumul15: number; cagr: number; partHotelMoyenne: number; };
function toNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") { const p = Number(value.replace(/[^0-9.-]/g, "")); return Number.isFinite(p) ? p : 0; }
  return 0;
}
function pickNumber(obj: Record<string, unknown> | null | undefined, keys: string[]): number {
  if (!obj) return 0;
  for (const k of keys) { if (obj[k] !== undefined && obj[k] !== null) { const n = toNumber(obj[k]); if (n !== 0) return n; } }
  return 0;
}
function getRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  return {};
}
function getArr(obj: Record<string, unknown>, keys: string[]): number[] | null {
  for (const k of keys) { const v = obj[k]; if (Array.isArray(v) && v.length > 0) return v.map(toNumber); }
  return null;
}
export function extractCaSeriesFromOps(ops: unknown): CaYearRow[] | null {
  const o = getRecord(ops);
  if (Object.keys(o).length === 0) return null;
  const poleObj = getRecord(o["caParPoleParAnnee"]);
  const hotelArr = getArr(o, ["caHotelParAnnee", "caHebergementParAnnee", "caChambresParAnnee", "hotelCAParAnnee", "caHotel", "hotelParAnnee"]) ?? (Array.isArray(poleObj["hotel"]) ? poleObj["hotel"].map(toNumber) : null);
  const parcArr = getArr(o, ["caParcParAnnee", "caAquatiqueParAnnee", "caParcAquatiqueParAnnee", "caParc", "parcParAnnee"]) ?? (Array.isArray(poleObj["parc"]) ? poleObj["parc"].map(toNumber) : null);
  const eventArr = getArr(o, ["caEvenementielParAnnee", "caEventParAnnee", "caEvenementsParAnnee", "caEvenementiel", "evenementielParAnnee"]) ?? (Array.isArray(poleObj["evenementiel"]) ? poleObj["evenementiel"].map(toNumber) : null);
  const restoArr = getArr(o, ["caRestaurationParAnnee", "caRestoParAnnee", "caRestauration", "restaurationParAnnee", "caFoodParAnnee"]) ?? (Array.isArray(poleObj["restauration"]) ? poleObj["restauration"].map(toNumber) : null);
  const totalArr = getArr(o, ["caTotalParAnnee", "caTotal", "totalCAParAnnee"]);
  if (hotelArr || parcArr || eventArr || restoArr) {
    const len = Math.max(hotelArr?.length ?? 0, parcArr?.length ?? 0, eventArr?.length ?? 0, restoArr?.length ?? 0, totalArr?.length ?? 0);
    const rows: CaYearRow[] = [];
    for (let i = 0; i < Math.min(len, 15); i++) {
      const hotel = hotelArr?.[i] ?? 0;
      const parc = parcArr?.[i] ?? 0;
      const evenementiel = eventArr?.[i] ?? 0;
      const restauration = restoArr?.[i] ?? 0;
      const total = (hotel + parc + evenementiel + restauration) || (totalArr?.[i] ?? 0);
      rows.push({ annee: i + 1, hotel, parc, evenementiel, restauration, total });
    }
    if (rows.some((r) => r.total > 0)) return rows;
    return null;
  }
  return null;
}
export function extractCaSeriesFromResult(result: unknown): CaYearRow[] | null {
  const r = getRecord(result);
  const candidates = [r, r["operations"], r["ops"], r["exploitation"], r["ca"]];
  for (const c of candidates) {
    const rows = extractCaSeriesFromOps(c);
    if (rows) return rows;
  }
  return null;
}
export function extractCaSeriesFromProject(project: unknown): CaYearRow[] {
  const p = getRecord(project);
  const candidates: unknown[] = [p["operations"], p["exploitation"], p["chiffreAffaires"], p["ca"], getRecord(p["financialResult"])["operations"], getRecord(p["result"])["operations"]];
  for (const candidate of candidates) {
    if (Array.isArray(candidate) && candidate.length > 0) {
      const mapped = candidate.map((item, index) => {
        const row = getRecord(item);
        const hotel = pickNumber(row, ["hotel", "caHotel", "hotelCA", "hebergement"]);
        const parc = pickNumber(row, ["parc", "caParc", "parcAquatique", "aquatique"]);
        const evenementiel = pickNumber(row, ["evenementiel", "caEvenementiel", "event"]);
        const restauration = pickNumber(row, ["restauration", "caRestauration", "resto"]);
        const anneeRaw = pickNumber(row, ["annee", "year", "exercice"]);
        const annee = anneeRaw > 0 ? Math.round(anneeRaw) : index + 1;
        return { annee, hotel, parc, evenementiel, restauration, total: hotel + parc + evenementiel + restauration };
      });
      if (mapped.some((x) => x.total > 0)) {
        const sorted = [...mapped].sort((a, b) => a.annee - b.annee).slice(0, 15);
        while (sorted.length < 15) sorted.push({ annee: sorted.length + 1, hotel: 0, parc: 0, evenementiel: 0, restauration: 0, total: 0 });
        return sorted;
      }
    }
  }
  const empty: CaYearRow[] = [];
  for (let i = 1; i <= 15; i++) empty.push({ annee: i, hotel: 0, parc: 0, evenementiel: 0, restauration: 0, total: 0 });
  return empty;
}
export function getCaKpis(series: CaYearRow[]): CaKpis {
  const caAnnee1 = series[0]?.total ?? 0;
  const caAnnee5 = series[4]?.total ?? 0;
  const caAnnee15 = series[14]?.total ?? 0;
  const cumul15 = series.reduce((s, r) => s + r.total, 0);
  const cagr = caAnnee1 > 0 && caAnnee15 > 0 ? Math.pow(caAnnee15 / caAnnee1, 1 / 14) - 1 : 0;
  const totalHotel = series.reduce((s, r) => s + r.hotel, 0);
  return { caAnnee1, caAnnee5, caAnnee15, cumul15, cagr, partHotelMoyenne: cumul15 > 0 ? totalHotel / cumul15 : 0 };
}
export function buildCaMensuel(anneeRow: CaYearRow | undefined): CaYearRow[] {
  const poids = [0.075, 0.07, 0.08, 0.085, 0.09, 0.095, 0.11, 0.11, 0.09, 0.08, 0.06, 0.055];
  if (!anneeRow) return [];
  return poids.map((w, idx) => ({ annee: idx + 1, hotel: Math.round(anneeRow.hotel * w), parc: Math.round(anneeRow.parc * w), evenementiel: Math.round(anneeRow.evenementiel * w), restauration: Math.round(anneeRow.restauration * w), total: Math.round(anneeRow.total * w) }));
}

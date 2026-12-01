import { describe, it, expect } from "vitest";
import { extractCaSeriesFromOps, extractCaSeriesFromProject, getCaKpis, buildCaMensuel } from "../ca-selectors";
describe("ca-selectors", () => {
  it("lit les champs ca ParAnnee de OperationsResult", () => {
    const ops = { caHotelParAnnee: [100, 110], caParcParAnnee: [50, 55], caEvenementielParAnnee: [30, 33], caRestaurationParAnnee: [20, 22], caTotalParAnnee: [200, 220] };
    const rows = extractCaSeriesFromOps(ops);
    expect(rows?.[0].total).toBe(200);
    expect(rows?.[0].hotel).toBe(100);
  });
  it("calcule les KPI", () => {
    const rows = extractCaSeriesFromProject({ operations: Array.from({ length: 15 }, (_, i) => ({ annee: i + 1, hotel: 100, parc: 0, evenementiel: 0, restauration: 0 })) });
    expect(getCaKpis(rows).cumul15).toBe(1500);
  });
  it("mensuel somme proche annuel", () => {
    const rows = extractCaSeriesFromProject({ operations: [{ annee: 1, hotel: 1200, parc: 0, evenementiel: 0, restauration: 0 }] });
    const mensuel = buildCaMensuel(rows[0]);
    expect(mensuel.length).toBe(12);
    expect(Math.abs(mensuel.reduce((s, r) => s + r.total, 0) - 1200)).toBeLessThan(5);
  });
  it("retourne 15 lignes meme sans donnees", () => { expect(extractCaSeriesFromProject({}).length).toBe(15); });
});

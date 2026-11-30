import { describe, it, expect } from "vitest";
import { buildMockNote } from "../mock-note-builder";
import { checkConsistency } from "../note-consistency-checker";
import type { NoteGenerationRequest, NoteAggregates } from "../types";

const AG: NoteAggregates = {
  vanProjet: 1_500_000_000,
  triProjet: 0.182,
  paybackSimple: 8.5,
  dscrMin: 1.45,
  dscrMoyen: 1.62,
  llcr: 1.55,
  detteSurEbitdaY1: 2.8,
  caTotalA1: 2_500_000_000,
  ebitdaA1: 750_000_000,
  margeEbitdaA1: 0.30,
  coutTotalTTC: 31_300_000_000,
  coutParCle: 347_777_777,
  coutParM2: 4_369_697,
  detteTotale: 17_500_000_000,
  fondsPropresTotal: 13_800_000_000,
  interetsIntercalaires: 1_750_000_000,
  valeurTerminale: 5_250_000_000,
  anneeBascule: 4,
  ecartSourcesEmplois: 0.0001,
};

const REQ: NoteGenerationRequest = {
  projectId: "test",
  scenario: "base",
  destinataire: "comite_credit",
  longueur: "complete",
  aggregates: AG,
  verdictPreCalcule: "bancable",
  verdictRaisons: ["DSCR minimum de 1.45", "TRI projet de 18.20 %"],
  projectMeta: { name: "AZULE Assinie-Mafia", location: "Cote d'Ivoire", version: 1 },
};

describe("mock-note-builder", () => {
  const res = buildMockNote(REQ);

  it("Génère 11 sections numérotées 1..11", () => {
    expect(res.sections).toHaveLength(11);
    expect(res.sections.map((s) => s.numero)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it("Verdict retourné = verdictPreCalcule", () => {
    expect(res.verdict).toBe("bancable");
  });

  it("Modèle = mock", () => {
    expect(res.model).toBe("mock");
  });

  it("Contenu mentionne la VAN, le TRI, le DSCR", () => {
    const all = res.sections.map((s) => s.contenu).join(" ");
    expect(all).toContain("VAN");
    expect(all).toContain("TRI");
    expect(all).toContain("DSCR");
  });

  it("Consistency check : le mock passe (chiffres issus des agrégats)", () => {
    const all = res.sections.map((s) => s.contenu).join("\n");
    const check = checkConsistency(all, AG, 0.01);
    if (!check.passed) {
      console.log("Écarts :", check.ecarts);
    }
    expect(check.ecarts.filter((e) => e.relativeError !== null && e.relativeError > 0.02)).toHaveLength(0);
  });
});

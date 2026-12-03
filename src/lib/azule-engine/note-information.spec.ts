import { describe, it, expect } from "vitest";
import { NOTE_SECTIONS } from "../note-information/types";
import { buildFicheCoherence, buildFicheTexte, checkCoherenceFiche } from "../note-information/fiche-coherence";
describe("note-information lot 1", () => {
  it("contient 10 rubriques", () => {
    expect(NOTE_SECTIONS.length).toBe(10);
  });
  it("resume executif en ordre generation 1", () => {
    const resume = NOTE_SECTIONS.find((s) => s.id === "resume");
    expect(resume).toBeDefined();
    expect(resume?.ordreGeneration).toBe(1);
    expect(resume?.numero).toBe(1);
  });
  it("fiche coherence Benin", () => {
    const fiche = buildFicheCoherence({ nomProjet: "ACCLANGE SARL", secteur: "Immobilier - Complexe", variante: "Complexe", pays: "Bénin", ville: "Cotonou", caAnnuel: 479880000, investissementTotal: 1400000000, montantFinancement: 1100000000, dureeMois: 120, differeMois: 12, taux: 7.5, apport: 300000000, triCible: 15 });
    expect(fiche.devise).toBe("XOF");
    expect(fiche.fiscalite).toContain("IS 30%");
    expect(buildFicheTexte(fiche)).toContain("ACCLANGE SARL");
    expect(checkCoherenceFiche(fiche).length).toBe(0);
  });
  it("detecte incoherence financement", () => {
    const fiche = buildFicheCoherence({ nomProjet: "TEST", secteur: "Aviculture", variante: "Chair", pays: "Bénin", ville: "Abomey-Calavi", caAnnuel: 10000000, investissementTotal: 10000000, montantFinancement: 20000000, dureeMois: 12, differeMois: 0, taux: 8, apport: 0, triCible: 15 });
    expect(checkCoherenceFiche(fiche).length).toBeGreaterThan(0);
  });
  it("fiscalite change avec pays", () => {
    const fiche = buildFicheCoherence({ nomProjet: "TEST", secteur: "Immobilier", variante: "Complexe", pays: "Côte d'Ivoire", ville: "Abidjan", caAnnuel: 10000000, investissementTotal: 10000000, montantFinancement: 5000000, dureeMois: 12, differeMois: 0, taux: 8, apport: 5000000, triCible: 15 });
    expect(fiche.fiscalite).toContain("IS 25%");
  });
});

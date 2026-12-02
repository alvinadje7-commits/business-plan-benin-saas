import { describe, it, expect } from "vitest";
import { computeBudget } from "../budget-engine";
import {
  AZULE_BUDGET, AZULE_SURFACES, AZULE_FINANCING,
} from "../config/azule-assumptions";

describe("Budget Engine - validation REALITE Qte x PU", () => {
  const result = computeBudget(AZULE_BUDGET, AZULE_SURFACES, AZULE_FINANCING);

  it("TRAVAUX_HT = 14 092 718 018 (REALITE Qte x PU)", () => {
    expect(result.travauxHT).toBe(14092718018);
  });

  it("HONORAIRES_HT = 3 688 874 888 (REALITE Qte x PU)", () => {
    // PDF affiche sous-total = 382 (1 F arrondi du cabinet)
    expect(result.honorairesHT).toBe(3688874888);
  });

  it("TOTAL_PROJET_HT = 17 781 592 906 (REALITE Qte x PU)", () => {
    expect(result.totalProjetHT).toBe(17781592906);
  });

  it("TVA_PROJET = 3 200 686 723 (REALITE Qte x PU)", () => {
    expect(result.tvaProjet).toBe(3200686723);
  });

  it("TOTAL_PROJET_TTC = 20 982 279 629 (REALITE Qte x PU)", () => {
    expect(result.totalProjetTTC).toBe(20982279629);
  });

  it("TOTAL_GENERAL_TTC = 21 182 279 629 (REALITE Qte x PU, avec provision financement 200 M)", () => {
    expect(result.totalGeneralTTC).toBe(21182279629);
  });

  it("Detail honoraires - 10 lignes matchent le PDF au franc pres", () => {
    const map = new Map(result.detailsHonoraires.map((d) => [d.id, d.montant]));
    expect(map.get("architecte")).toBe(1127417441);
    expect(map.get("bet_structure")).toBe(563708721);
    expect(map.get("bet_specialises")).toBe(704635901);
    expect(map.get("bim")).toBe(225483488);
    expect(map.get("mod")).toBe(253668924);
    expect(map.get("geotechnique")).toBe(112741744);
    expect(map.get("opc")).toBe(281854360);
    expect(map.get("geometre")).toBe(60000000);
    expect(map.get("assurances_trc")).toBe(169112616);
    expect(map.get("controle_technique")).toBe(190251693);
  });

  it("Foncier = 68 832 m2 * 75 000 FCFA/m2 + frais 8% + TVA frais 18%", () => {
    expect(result.foncierHT).toBe(5162400000);
    expect(result.fraisAcquisitionHT).toBe(412992000);
    expect(result.fraisAcquisitionTVA).toBe(74338560);
    expect(result.foncierTotalTTC).toBe(5649730560);
  });

  it("Aleas 7% sur travaux HT, avec TVA 18%", () => {
    expect(result.aleasHT).toBe(986490261);
    expect(result.aleasTVA).toBe(177568247);
    expect(result.aleasTTC).toBe(1164058508);
  });

  it("Pre-ouverture ventilee : BFR 400 M sans TVA + frais 200 M avec TVA", () => {
    expect(result.bfrInitial).toBe(400000000);
    expect(result.preOuvertureHT).toBe(200000000);
    expect(result.preOuvertureTVA).toBe(36000000);
    expect(result.preOuvertureTTC).toBe(236000000);
  });

  it("Marketing / Structuration / Juridique / Etudes - tous avec TVA 18%", () => {
    expect(result.marketingTTC).toBe(295000000);
    expect(result.structurationTTC).toBe(236000000);
    expect(result.juridiqueTTC).toBe(94400000);
    expect(result.etudesTTC).toBe(118000000);
  });

  it("Frais bancaires = DFI 190 M + Banques 120 M = 310 M", () => {
    expect(result.fraisBancaires).toBe(310000000);
  });

  it("BESOIN_BASE entre 29 et 30.5 Md (avant interets intercalaires)", () => {
    expect(result.besoinBase).toBeGreaterThan(29000000000);
    expect(result.besoinBase).toBeLessThan(30500000000);
  });

  it("Scenario surface prudent (+12.7%) : lignes dependantes x 1.127", () => {
    const prudentSurfaces = {
      ...AZULE_SURFACES,
      scenario: { ...AZULE_SURFACES.scenario, mode: "prudent" as const },
    };
    const r = computeBudget(AZULE_BUDGET, prudentSurfaces, AZULE_FINANCING);
    const expected = AZULE_BUDGET.lignes.reduce((sum, l) => {
      return sum + (l.dependsOnSurfaceScenario ? Math.round(l.montantHT * 1.127) : l.montantHT);
    }, 0);
    expect(r.travauxHT).toBe(expected);
    expect(r.travauxHT).toBeGreaterThan(14092718018);
  });
});

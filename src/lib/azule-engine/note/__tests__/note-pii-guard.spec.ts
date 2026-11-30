import { describe, it, expect } from "vitest";
import { assertNoPII, PIILeakError } from "../note-prompt-builder";

describe("note-prompt-builder — garde-fou PII", () => {
  it("Payload propre → passe", () => {
    expect(() => assertNoPII({ aggregates: { dscrMin: 1.45 }, scenario: "base" })).not.toThrow();
  });

  it("Champ 'nom' présent → PIILeakError", () => {
    expect(() => assertNoPII({ nom: "Kouassi" })).toThrow(PIILeakError);
  });

  it("Champ 'email' imbriqué → PIILeakError", () => {
    expect(() => assertNoPII({ owner: { email: "a@b.fr" } })).toThrow(PIILeakError);
  });

  it("Champ 'rccm' → PIILeakError", () => {
    expect(() => assertNoPII({ project: { rccm: "CI-XXX" } })).toThrow(PIILeakError);
  });

  it("Pattern email dans une string → PIILeakError", () => {
    expect(() => assertNoPII({ note: "Contact : contact@azule.ci" })).toThrow(PIILeakError);
  });

  it("Pattern téléphone dans une string → PIILeakError", () => {
    expect(() => assertNoPII({ note: "Appelez le +225 07 12 34 56 78" })).toThrow(PIILeakError);
  });

  it("Pattern RCCM CI → PIILeakError", () => {
    expect(() => assertNoPII({ meta: "Immatriculé CI-ABC-2024-A12345" })).toThrow(PIILeakError);
  });

  it("Champ sensible en MAJUSCULES → PIILeakError (case-insensitive)", () => {
    expect(() => assertNoPII({ EMAIL: "x" })).toThrow(PIILeakError);
  });
});

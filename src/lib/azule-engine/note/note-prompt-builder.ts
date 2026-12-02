import type { NoteGenerationRequest } from "./types";
import type { NoteRecipient, NoteLength } from "../../../app/azule/types";

const PII_FIELDS = [
  "nom", "prenom", "email", "telephone", "tel", "mobile",
  "rccm", "ifu", "titreFoncier", "adresse", "coordonnees",
  "numCompte", "iban", "bic", "swift",
];

const PII_PATTERNS: RegExp[] = [
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
  /\+\d[\d\s.-]{8,}/,
  /\bCI-[A-Z]{3}-\d{4}-[A-Z]\d{5}\b/,
];

export class PIILeakError extends Error {
  constructor(message: string) {
    super("PII_LEAK_BLOCKED: " + message);
    this.name = "PIILeakError";
  }
}

/**
 * Garde-fou : refuse tout payload contenant des champs ou patterns PII.
 * Appelé client ET serveur avant envoi à OpenAI.
 */
export function assertNoPII(payload: unknown): void {
  walk(payload, "");
}

function walk(node: unknown, path: string): void {
  if (node === null || node === undefined) return;

  if (typeof node === "string") {
    for (const pattern of PII_PATTERNS) {
      if (pattern.test(node)) {
        throw new PIILeakError("Pattern PII détecté à " + path);
      }
    }
    return;
  }

  if (Array.isArray(node)) {
    node.forEach((v, i) => walk(v, path + "[" + i + "]"));
    return;
  }

  if (typeof node === "object") {
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      if (PII_FIELDS.some((f) => key.toLowerCase() === f.toLowerCase())) {
        throw new PIILeakError("Champ interdit '" + key + "' à " + (path || "root"));
      }
      walk(value, path + "." + key);
    }
  }
}

export interface PromptPair {
  system: string;
  user: string;
}

const DESTINATAIRE_LABEL: Record<NoteRecipient, string> = {
  comite_credit: "un comité de crédit bancaire",
  investisseur: "un investisseur institutionnel",
  promoteur: "le promoteur du projet",
};

const LONGUEUR_LABEL: Record<NoteLength, string> = {
  courte: "4 pages maximum (synthèse exécutive)",
  complete: "6 pages (note complète)",
};

export function buildNotePrompt(req: NoteGenerationRequest): PromptPair {
  const ag = req.aggregates;

  const system = [
    "Tu es un analyste senior en financement de projets immobiliers et hôteliers en zone UEMOA.",
    "Tu rédiges une note de synthèse de bancabilité destinée à " + DESTINATAIRE_LABEL[req.destinataire] + ".",
    "Longueur cible : " + LONGUEUR_LABEL[req.longueur] + ".",
    "",
    "RÈGLES STRICTES :",
    "1. Style sobre, factuel, orienté décision. Aucun marketing.",
    "2. Chaque chiffre que tu cites DOIT provenir des agrégats fournis ci-dessous, au franc près.",
    "3. Tu ne peux PAS modifier le verdict - il est calculé par des règles déterministes.",
    "4. Tu ne dois PAS inventer de chiffres. Si une donnée manque, écris explicitement « donnée non disponible ».",
    "5. Structure imposée en 11 sections numérotées : page de garde, avis de bancabilité, projet en bref, plan de financement, agrégats avec pastilles, rentabilité & DSCR, sensibilités, risques, conditions suspensives, points ouverts, annexes.",
    "6. Format des nombres : « 1 234 567 FCFA », « 14,2 % », « 1,45× ».",
    "7. Aucune pièce d'identité, aucun titre foncier, aucune coordonnée.",
    "",
    "Contraintes de forme : titres en gras, tableaux alignés à droite avec unités explicites, message clé en tête de chaque section.",
  ].join("\n");

  const verdictLine = "VERDICT PRÉ-CALCULÉ (ne pas modifier) : " + req.verdictPreCalcule.toUpperCase();
  const raisonsLine = "RAISONS : " + req.verdictRaisons.join(" | ");

  const aggregatesBlock = Object.entries(ag)
    .filter(([k]) => k !== undefined)
    .map(([k, v]) => "  " + k + " : " + (v === null ? "N/A" : typeof v === "number" ? v.toLocaleString("fr-FR", { maximumFractionDigits: 4 }) : String(v)))
    .join("\n");

  const user = [
    "=== PROJET ===",
    "Nom : " + req.projectMeta.name,
    "Localisation : " + req.projectMeta.location,
    "Version modèle : " + req.projectMeta.version,
    "Scénario : " + req.scenario,
    "",
    "=== " + verdictLine + " ===",
    raisonsLine,
    "",
    "=== AGRÉGATS (source de vérité) ===",
    aggregatesBlock,
    "",
    "Rédige la note de bancabilité complète en respectant la structure des 11 sections et les règles.",
  ].join("\n");

  return { system, user };
}

export type SourceNote = "MODELE" | "IA" | "MIXTE";
export type NoteSectionId = "resume" | "besoin" | "demandeur" | "transaction" | "partenaires" | "marche" | "risques" | "projections" | "termes" | "avis";
export interface NoteSectionMeta {
  id: NoteSectionId;
  numero: number;
  titre: string;
  source: SourceNote;
  ordreGeneration: number;
  description: string;
  chiffresVerrouilles: boolean;
}
export const NOTE_SECTIONS: NoteSectionMeta[] = [
  { id: "resume", numero: 1, titre: "Résumé exécutif", source: "MIXTE", ordreGeneration: 1, description: "Cadrage redige en premier, reference pour toutes les autres sections.", chiffresVerrouilles: true },
  { id: "besoin", numero: 2, titre: "Présentation du besoin de financement", source: "MODELE", ordreGeneration: 7, description: "Contexte, objet et proposition de financement depuis le modele.", chiffresVerrouilles: true },
  { id: "demandeur", numero: 3, titre: "Présentation du demandeur", source: "MODELE", ordreGeneration: 3, description: "Societe vehicule, actionnariat et equipe.", chiffresVerrouilles: true },
  { id: "transaction", numero: 4, titre: "Compréhension de la transaction / Modèle économique", source: "MIXTE", ordreGeneration: 4, description: "Mecanisme, modele economique et flux.", chiffresVerrouilles: false },
  { id: "partenaires", numero: 5, titre: "Présentation des partenaires", source: "MIXTE", ordreGeneration: 5, description: "Maitre d oeuvre, fournisseurs et partenaires commerciaux.", chiffresVerrouilles: false },
  { id: "marche", numero: 6, titre: "Contexte pays + Étude de marché", source: "IA", ordreGeneration: 2, description: "Contexte pays et marche, recherche sourcee et datee.", chiffresVerrouilles: false },
  { id: "risques", numero: 7, titre: "Analyse des risques", source: "MIXTE", ordreGeneration: 6, description: "Risques deduits du marche et de la transaction, avec mitigations.", chiffresVerrouilles: false },
  { id: "projections", numero: 8, titre: "Projections financières", source: "MODELE", ordreGeneration: 8, description: "Hypotheses, besoins, CR, tresorerie et KPI depuis le modele.", chiffresVerrouilles: true },
  { id: "termes", numero: 9, titre: "Termes et conditions proposés", source: "MODELE", ordreGeneration: 9, description: "Montant, duree, taux, garanties et loi applicable.", chiffresVerrouilles: true },
  { id: "avis", numero: 10, titre: "Avis motivé de l arrangeur + Annexes", source: "IA", ordreGeneration: 10, description: "Avis final apres les sections 1 a 9, validation humaine requise.", chiffresVerrouilles: false }
];
export function getSectionById(id: NoteSectionId): NoteSectionMeta {
  const found = NOTE_SECTIONS.find((s) => s.id === id);
  return found || NOTE_SECTIONS[0];
}
export function getSectionsByGenerationOrder(): NoteSectionMeta[] {
  return NOTE_SECTIONS.slice().sort((a, b) => a.ordreGeneration - b.ordreGeneration);
}

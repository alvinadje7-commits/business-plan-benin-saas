import type { NoteVerdict, ScenarioLabel, NoteRecipient, NoteLength, NoteSection } from "../../../app/azule/types";

export interface VerdictThresholds {
  bancableDscrMin: number;
  sousConditionsDscrMin: number;
  bancableTriMin: number;
  bancableDetteEbitdaMax: number;
  bancableEcartMax: number;
  bloqueEcartMax: number;
}

export const DEFAULT_THRESHOLDS: VerdictThresholds = {
  bancableDscrMin: 1.40,
  sousConditionsDscrMin: 1.15,
  bancableTriMin: 0.14,
  bancableDetteEbitdaMax: 3.50,
  bancableEcartMax: 0.005,
  bloqueEcartMax: 0.02,
};

export interface VerdictInputs {
  dscrMin: number;
  triProjet: number | null;
  detteSurEbitdaY1: number;
  ecartSourcesEmplois: number;
  tresorerieNegativeAnnees: number[];
  vanProjet: number;
}

export interface VerdictResult {
  verdict: NoteVerdict;
  raisons: string[];
  bloquants: string[];
}

export interface NoteAggregates {
  vanProjet: number;
  triProjet: number | null;
  paybackSimple: number;
  dscrMin: number;
  dscrMoyen: number;
  llcr: number;
  detteSurEbitdaY1: number;
  caTotalA1: number;
  ebitdaA1: number;
  margeEbitdaA1: number;
  coutTotalTTC: number;
  coutParCle: number;
  coutParM2: number;
  detteTotale: number;
  fondsPropresTotal: number;
  interetsIntercalaires: number;
  valeurTerminale: number;
  anneeBascule: number;
  ecartSourcesEmplois: number;
  [key: string]: number | null;
}

export interface NoteGenerationRequest {
  projectId: string;
  scenario: ScenarioLabel;
  destinataire: NoteRecipient;
  longueur: NoteLength;
  aggregates: NoteAggregates;
  verdictPreCalcule: NoteVerdict;
  verdictRaisons: string[];
  projectMeta: { name: string; location: string; version: number };
}

export interface NoteGenerationResponse {
  verdict: NoteVerdict;
  verdictRaisons: string[];
  sections: NoteSection[];
  model: string;
  tokensIn: number;
  tokensOut: number;
  contentHash: string;
}

export interface NoteProvider {
  readonly name: string;
  generate(request: NoteGenerationRequest): Promise<NoteGenerationResponse>;
}

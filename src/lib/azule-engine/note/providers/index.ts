import type { NoteProvider } from "../types";
import { OpenAIProvider } from "./OpenAIProvider";
import { MistralProvider } from "./MistralProvider";

export function createNoteProvider(proxyUrl: string): NoteProvider {
  const env = (typeof import.meta !== "undefined" && (import.meta as { env?: Record<string, string> }).env) || {};
  const preferred = env.VITE_NOTE_PROVIDER || "openai";
  if (preferred === "mistral") return new MistralProvider(proxyUrl);
  return new OpenAIProvider(proxyUrl);
}

export { OpenAIProvider, MistralProvider };

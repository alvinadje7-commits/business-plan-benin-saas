import type { NoteProvider, NoteGenerationRequest, NoteGenerationResponse } from "../types";

export class OpenAIProvider implements NoteProvider {
  readonly name: string;
  private proxyUrl: string;
  private model: string;

  constructor(proxyUrl: string, model: string = "gpt-4o") {
    this.proxyUrl = proxyUrl;
    this.model = model;
    this.name = "openai/" + model;
  }

  async generate(req: NoteGenerationRequest): Promise<NoteGenerationResponse> {
    const body = { ...req, provider: "openai", model: this.model };
    const res = await fetch(this.proxyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error("OpenAI proxy " + res.status + " : " + text.slice(0, 200));
    }
    return (await res.json()) as NoteGenerationResponse;
  }
}

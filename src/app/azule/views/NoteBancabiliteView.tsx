// M6-2 VERSION — 11 sections via /api/azule/note + fallback mock
import { useMemo, useState } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { formatFCFA, formatPct, formatRatio } from "../../../shared/format";
import type { NoteVerdict, NoteSection, NoteRecipient, NoteLength } from "../types";
import { computeVerdict } from "../../../lib/azule-engine/note/note-rules-engine";
import { buildMockNote } from "../../../lib/azule-engine/note/mock-note-builder";
import { checkConsistency } from "../../../lib/azule-engine/note/note-consistency-checker";
import type { NoteAggregates, NoteGenerationRequest, NoteGenerationResponse } from "../../../lib/azule-engine/note/types";
import { Loader2, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";

const VERDICT_META: Record<NoteVerdict, { label: string; cls: string }> = {
  bancable: { label: "Bancable", cls: "bg-[var(--color-azule-success)]/10 text-[var(--color-azule-success)] border-[var(--color-azule-success)]/30" },
  sous_conditions: { label: "Bancable sous conditions", cls: "bg-[var(--color-azule-warning)]/10 text-[var(--color-azule-warning)] border-[var(--color-azule-warning)]/30" },
  non_bancable: { label: "Non bancable en l'état", cls: "bg-[var(--color-azule-danger)]/10 text-[var(--color-azule-danger)] border-[var(--color-azule-danger)]/30" },
};

export default function NoteBancabiliteView() {
  const { project, result } = useAzuleStore();
  const [generating, setGenerating] = useState(false);
  const [note, setNote] = useState<NoteGenerationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [destinataire, setDestinataire] = useState<NoteRecipient>("comite_credit");
  const [longueur, setLongueur] = useState<NoteLength>("complete");

  const verdictPreview = useMemo(() => {
    if (!result) return null;
    return computeVerdict({
      dscrMin: result.ratios.dscrMin,
      triProjet: result.ratios.triProjet,
      detteSurEbitdaY1: result.ratios.detteSurEbitda[0] ?? Infinity,
      ecartSourcesEmplois: result.financing.sourcesEmplois.ecartRelatif,
      tresorerieNegativeAnnees: result.statements.tresorerie.filter((t) => t.tresorerieFin < 0).map((t) => t.annee),
      vanProjet: result.ratios.vanProjet,
    });
  }, [result]);

  const aggregates: NoteAggregates | null = useMemo(() => {
    if (!result) return null;
    return {
      vanProjet: result.ratios.vanProjet,
      triProjet: result.ratios.triProjet,
      paybackSimple: result.ratios.paybackSimple,
      dscrMin: result.ratios.dscrMin,
      dscrMoyen: result.ratios.dscrMoyen,
      llcr: result.ratios.llcr,
      detteSurEbitdaY1: result.ratios.detteSurEbitda[0] ?? Infinity,
      caTotalA1: result.exploitation.caTotalParAnnee[0],
      ebitdaA1: result.exploitation.ebitdaParAnnee[0],
      margeEbitdaA1: result.exploitation.margeEbitdaParAnnee[0],
      coutTotalTTC: result.budget.totalGeneralTTC,
      coutParCle: result.budget.coutParCle,
      coutParM2: result.budget.coutParM2,
      detteTotale: result.financing.detteTotale,
      fondsPropresTotal: result.financing.fondsPropresTotal,
      interetsIntercalaires: result.financing.interetsIntercalaires,
      valeurTerminale: result.ratios.valeurTerminale,
      anneeBascule: result.ratios.anneeBascule,
      ecartSourcesEmplois: result.financing.sourcesEmplois.ecartRelatif,
    };
  }, [result]);

  if (!result || !verdictPreview || !aggregates) {
    return (
      <div>
        <PageHeader title="Note de bancabilité" subtitle="Calcul en cours…" />
        <div className="p-6 text-sm text-[var(--color-azule-muted)]">Le moteur calcule les agrégats…</div>
      </div>
    );
  }

  async function handleGenerate() {
    if (!aggregates || !verdictPreview) return;
    setGenerating(true);
    setError(null);
    setNote(null);

    const req: NoteGenerationRequest = {
      projectId: "local-" + project.meta.version,
      scenario: "base",
      destinataire,
      longueur,
      aggregates,
      verdictPreCalcule: verdictPreview.verdict,
      verdictRaisons: verdictPreview.raisons,
      projectMeta: { name: project.meta.name, location: project.meta.location, version: project.meta.version },
    };

    try {
      const res = await fetch("/api/azule/note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
      });

      if (res.status === 400) {
        const body = await res.json();
        throw new Error(body.error || "Requête refusée");
      }
      if (res.ok) {
        const data = (await res.json()) as NoteGenerationResponse;
        setNote(data);
        return;
      }
      setNote(buildMockNote(req));
    } catch {
      setNote(buildMockNote(req));
    } finally {
      setGenerating(false);
    }
  }

  const consistency = note ? checkConsistency(note.sections.map((s) => s.contenu).join("\n"), aggregates, 0.02) : null;

  return (
    <div>
      <PageHeader
        title="Note de bancabilité"
        subtitle="Verdict calculé par règles · rédaction IA (OpenAI gpt-4o ou mock)"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KpiCard label="DSCR min" value={Number.isFinite(result.ratios.dscrMin) ? formatRatio(result.ratios.dscrMin) : "—"} tone={result.ratios.dscrMin >= 1.30 ? "success" : "warning"} />
        <KpiCard label="TRI projet" value={result.ratios.triProjet !== null ? formatPct(result.ratios.triProjet, 1) : "—"} />
        <KpiCard label="VAN projet" value={formatFCFA(result.ratios.vanProjet, { compact: true })} tone={result.ratios.vanProjet >= 0 ? "success" : "danger"} />
        <KpiCard label="Dette / EBITDA an 1" value={Number.isFinite(result.ratios.detteSurEbitda[0]) ? formatRatio(result.ratios.detteSurEbitda[0]) : "—"} />
      </div>

      <div className={"rounded border p-4 mb-4 " + VERDICT_META[verdictPreview.verdict].cls}>
        <div className="text-xs uppercase tracking-wider mb-1">Verdict pré-calculé (règles déterministes)</div>
        <div className="text-lg font-semibold">{VERDICT_META[verdictPreview.verdict].label}</div>
        <ul className="mt-2 text-xs space-y-1">
          {verdictPreview.raisons.map((r, i) => <li key={i}>· {r}</li>)}
        </ul>
      </div>

      <div className="bg-white rounded border border-[var(--color-azule-border)] p-4 mb-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-end mb-3">
          <div>
            <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Destinataire</label>
            <select value={destinataire} onChange={(e) => setDestinataire(e.target.value as NoteRecipient)} className="w-full text-sm px-2 py-1.5 border rounded">
              <option value="comite_credit">Comité de crédit</option>
              <option value="investisseur">Investisseur</option>
              <option value="promoteur">Promoteur</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Longueur</label>
            <select value={longueur} onChange={(e) => setLongueur(e.target.value as NoteLength)} className="w-full text-sm px-2 py-1.5 border rounded">
              <option value="courte">Courte (4 pages)</option>
              <option value="complete">Complète (6 pages)</option>
            </select>
          </div>
          <button onClick={handleGenerate} disabled={generating} className="px-4 py-2 rounded bg-[var(--color-azule-primary)] text-white text-sm hover:bg-[var(--color-azule-primary-h)] disabled:opacity-50 flex items-center justify-center gap-2">
            {generating ? <><Loader2 className="w-4 h-4 animate-spin" /> Génération…</> : note ? <><RefreshCw className="w-4 h-4" /> Régénérer</> : "Générer la note"}
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-2 rounded border border-[var(--color-azule-danger)]/40 bg-[var(--color-azule-danger)]/5 text-xs text-[var(--color-azule-danger)]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
          </div>
        )}
      </div>

      {note && (
        <>
          <div className="flex items-center gap-3 mb-3 text-xs">
            <span className="text-[var(--color-azule-muted)]">Modèle : <strong>{note.model}</strong></span>
            {note.model === "mock" && <span className="px-2 py-0.5 rounded bg-[var(--color-azule-warning)]/10 text-[var(--color-azule-warning)]">Mode mock (pas de clé OpenAI)</span>}
            {consistency && (
              <span className={"flex items-center gap-1 " + (consistency.passed ? "text-[var(--color-azule-success)]" : "text-[var(--color-azule-danger)]")}>
                {consistency.passed
                  ? <><CheckCircle2 className="w-3.5 h-3.5" /> Cohérence OK ({consistency.tracedCount}/{consistency.totalExtracted} chiffres tracés)</>
                  : <><AlertCircle className="w-3.5 h-3.5" /> {consistency.ecarts.length} écart(s)</>}
              </span>
            )}
          </div>

          <div className="bg-white rounded border border-[var(--color-azule-border)] p-6 space-y-6">
            {note.sections.map((s: NoteSection) => (
              <div key={s.numero} className="border-b border-[var(--color-azule-border)]/50 pb-4 last:border-0">
                <div className="text-[10px] text-[var(--color-azule-muted)] uppercase tracking-wider mb-1">
                  Section {s.numero} · page {s.pageNumber}
                </div>
                <div className="text-xs whitespace-pre-wrap leading-relaxed">{s.contenu}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

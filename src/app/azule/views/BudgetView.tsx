import { useMemo, useState } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { formatFCFA } from "../../../shared/format";
import { AZULE_BUDGET } from "../../../lib/azule-engine/config/azule-assumptions";
import type { BudgetLine, HonorairesLine } from "../types";
import { AlertTriangle, RotateCcw, ChevronDown, ChevronRight, Info } from "lucide-react";

function NumberInput({ value, onChange, className = "" }: { value: number | null; onChange: (v: number) => void; className?: string }) {
  return (
    <input
      type="number"
      value={value ?? 0}
      onChange={(e) => onChange(Number(e.target.value))}
      className={"w-full px-1.5 py-1 text-right border border-[var(--color-azule-border)] rounded text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[var(--color-azule-primary)] " + className}
    />
  );
}

function PctInput({ value, onChange, min = 0, max = 100 }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div className="flex items-center gap-1">
      <input
        type="number"
        step="0.01"
        min={min}
        max={max}
        value={(value * 100).toFixed(2)}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="w-full px-1.5 py-1 text-right border border-[var(--color-azule-border)] rounded text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[var(--color-azule-primary)]"
      />
      <span className="text-xs text-[var(--color-azule-muted)]">%</span>
    </div>
  );
}

export default function BudgetView() {
  const { project, updateProject, result } = useAzuleStore();
  const [showAdditionnels, setShowAdditionnels] = useState(true);

  const isModified = useMemo(() => {
    return JSON.stringify(project.budget) !== JSON.stringify(AZULE_BUDGET);
  }, [project.budget]);

  const coef = useMemo(() => {
    const { mode, coefficientPrudent, customTotalM2 } = project.surfaces.scenario;
    if (mode === "reference") return 1;
    if (mode === "prudent") return coefficientPrudent;
    const ref = project.surfaces.batiments.reduce((s, l) => s + l.surfaceM2, 0);
    return (customTotalM2 ?? ref) / ref;
  }, [project.surfaces]);

  function updateLigne(index: number, patch: Partial<BudgetLine>) {
    const lignes = project.budget.lignes.map((l, i) => i === index ? { ...l, ...patch } : l);
    updateProject({ budget: { ...project.budget, lignes } });
  }

  function updateHonoraire(index: number, patch: Partial<HonorairesLine>) {
    const honoraires = project.budget.honoraires.map((h, i) => i === index ? { ...h, ...patch } : h);
    updateProject({ budget: { ...project.budget, honoraires } });
  }

  function updateAddition(id: string, valeur: number) {
    const additions = project.budget.additions.map((a) => a.id === id ? { ...a, valeur } : a);
    updateProject({ budget: { ...project.budget, additions } });
  }

  function updatePreOuvSub(labelPart: string, montantHT: number) {
    const additions = project.budget.additions.map((a) => {
      if (a.id !== "pre_ouverture" || !a.subLines) return a;
      return { ...a, subLines: a.subLines.map((s) => s.label.includes(labelPart) ? { ...s, montantHT } : s) };
    });
    updateProject({ budget: { ...project.budget, additions } });
  }

  function updateFoncier(patch: Partial<typeof project.budget.foncier>) {
    updateProject({ budget: { ...project.budget, foncier: { ...project.budget.foncier, ...patch } } });
  }

  function updateProvision(v: number) {
    updateProject({ budget: { ...project.budget, provisionFinancementTTC: v } });
  }

  function resetV7() {
    updateProject({ budget: structuredClone(AZULE_BUDGET) });
  }

  if (!result) {
    return (
      <div>
        <PageHeader title="Budget" subtitle="Calcul en cours…" />
        <div className="p-6 text-sm text-[var(--color-azule-muted)]">Le moteur calcule le budget…</div>
      </div>
    );
  }

  const b = result.budget;
  const coutTotalProjet = b.totalProjetTTC + b.provisionFinancementTTC + b.aleasTTC + b.foncierTotalTTC;
  const arrondi = b.totalProjetHT - (b.travauxHT + b.honorairesHT);

  const getAddition = (id: string) => project.budget.additions.find((a) => a.id === id);
  const preOuv = getAddition("pre_ouverture");
  const bfrM = preOuv?.subLines?.find((s) => s.label.includes("BFR"))?.montantHT ?? 400_000_000;
  const fraisM = preOuv?.subLines?.find((s) => !s.label.includes("BFR"))?.montantHT ?? 200_000_000;

  return (
    <div>
      <PageHeader
        title="Budget"
        subtitle="Chaque input recalcule tout le projet en temps réel"
        actions={
          isModified && (
            <button onClick={resetV7} className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--color-azule-warning)] text-white text-xs hover:opacity-90">
              <RotateCcw className="w-3.5 h-3.5" /> Réinitialiser V7
            </button>
          )
        }
      />

      {/* ─── COUT TOTAL DU PROJET — centralisee ─────────────────────────── */}
      <div className="bg-white rounded border-2 border-[var(--color-azule-primary)]/30 p-4 mb-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold tracking-wide text-[var(--color-azule-muted)]">COÛT TOTAL DU PROJET</div>
            <div className="text-2xl font-bold tabular text-[var(--color-azule-text)]">{formatFCFA(coutTotalProjet)}</div>
            <div className="text- text-[var(--color-azule-muted)]">Projet TTC + Provision + Aléas TTC + Foncier TTC — calculé en temps réel</div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-[var(--color-azule-bg)] rounded px-3 py-2">
              <div className="text-[var(--color-azule-muted)]">Projet TTC</div>
              <div className="font-semibold tabular">{formatFCFA(b.totalProjetTTC)}</div>
            </div>
            <div className="bg-[var(--color-azule-bg)] rounded px-3 py-2">
              <div className="text-[var(--color-azule-muted)]">+ Provision</div>
              <div className="font-semibold tabular">{formatFCFA(b.provisionFinancementTTC)}</div>
            </div>
            <div className="bg-[var(--color-azule-bg)] rounded px-3 py-2">
              <div className="text-[var(--color-azule-muted)]">+ Aléas TTC</div>
              <div className="font-semibold tabular">{formatFCFA(b.aleasTTC)}</div>
            </div>
            <div className="bg-[var(--color-azule-bg)] rounded px-3 py-2">
              <div className="text-[var(--color-azule-muted)]">+ Foncier TTC</div>
              <div className="font-semibold tabular">{formatFCFA(b.foncierTotalTTC)}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KpiCard label="Travaux HT" value={b.travauxHT} unit="FCFA" />
        <KpiCard label="Honoraires HT" value={b.honorairesHT} unit="FCFA" />
        <KpiCard label="Total projet HT" value={b.totalProjetHT} unit="FCFA" tone="success" />
        <KpiCard label="Total projet TTC" value={b.totalProjetTTC} unit="FCFA" tone="success" />
        <KpiCard label="Foncier TTC" value={b.foncierTotalTTC} unit="FCFA" tone="warning" />
        <KpiCard label="Aléas TTC" value={b.aleasTTC} unit="FCFA" tone="warning" />
        <KpiCard label="Coût construction / m²" value={b.coutParM2Travaux} unit="FCFA" hint="Travaux + honoraires HT · hors foncier · comparable aux repères CI" />
      </div>

      <div className="bg-white rounded border border-[var(--color-azule-border)] p-3 mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Info className="w-4 h-4 text-[var(--color-azule-primary)]" />
          <span className="text-xs font-semibold text-[var(--color-azule-text)]">Repères CI 2026 — Coût de construction (hors terrain)</span>
        </div>
        <table className="w-full text-[11px]">
          <thead>
            <tr className="text-left text-[var(--color-azule-muted)] border-b border-[var(--color-azule-border)]/50">
              <th className="py-1.5 pr-3">Type</th>
              <th className="py-1.5 text-right pr-3">FCFA/m²</th>
              <th className="py-1.5 text-right pr-3">Source</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-[var(--color-azule-border)]/30">
              <td className="py-1.5 pr-3">Hôtel 3★</td>
              <td className="py-1.5 text-right pr-3 tabular">800 000 – 1 200 000</td>
              <td className="py-1.5 text-right text-[var(--color-azule-muted)]">Barème CI 2025</td>
            </tr>
            <tr className="border-b border-[var(--color-azule-border)]/30">
              <td className="py-1.5 pr-3">Hôtel 4★</td>
              <td className="py-1.5 text-right pr-3 tabular">1 500 000 – 2 500 000</td>
              <td className="py-1.5 text-right text-[var(--color-azule-muted)]">Golden Tulip Akwaba (BOAD 2023)</td>
            </tr>
            <tr className="border-b border-[var(--color-azule-border)]/30">
              <td className="py-1.5 pr-3">Resort avec équipements complexes</td>
              <td className="py-1.5 text-right pr-3 tabular">2 000 000 – 3 500 000</td>
              <td className="py-1.5 text-right text-[var(--color-azule-muted)]">Songon Parc Oriental · Serena Village</td>
            </tr>
            <tr className="bg-[var(--color-azule-primary)]/5 font-semibold border-t-2 border-[var(--color-azule-primary)]/20">
              <td className="py-1.5 pr-3">Notre projet (construction / m² bâti)</td>
              <td className="py-1.5 text-right pr-3 tabular">{b.coutParM2Travaux.toLocaleString("fr-FR")}</td>
              <td className="py-1.5 text-right text-[var(--color-azule-muted)]">= (Travaux + honoraires) HT / 7 164 m²</td>
            </tr>
            <tr className="border-b border-[var(--color-azule-border)]/30">
              <td className="py-1.5 pr-3 text-[var(--color-azule-muted)]">(Total avec equipements et provisions)</td>
              <td className="py-1.5 text-right pr-3 tabular text-[var(--color-azule-muted)]">{b.coutParM2.toLocaleString("fr-FR")}</td>
              <td className="py-1.5 text-right text-[var(--color-azule-muted)]">= Total general TTC / 7 164 m²</td>
            </tr>
          </tbody>
        </table>
        <div className="mt-2 text-[10px] text-[var(--color-azule-muted)] leading-relaxed">
          Sources : <a href="https://fr.scribd.com/document/969112914/BARE-ME-DES-COU-TS" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--color-azule-primary)]">Barème des coûts de construction CI 2025</a> · <a href="https://www.boad.org/en/our-publications/news/boad-and-spg-akwaba-sign-a-loan-agreement-worth-9-2-billion-fcfa-to-strengthen-the-hotel-sector-in-cote-divoire/" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--color-azule-primary)]">BOAD — Golden Tulip Akwaba (33,2 Md FCFA / 20 000 m²)</a> · <a href="https://www.forumrsesn.org/2026/06/17/hotellerie-cote-divoire-un-complexe-de-212-millions-pour-accelerer-sa-strategie-touristique/" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--color-azule-primary)]">Songon Parc Oriental (120 Md FCFA)</a>
        </div>
      </div>

      {Math.abs(arrondi) > 0 && Math.abs(arrondi) < 5 && !isModified && (
        <div className="flex items-start gap-2 mb-4 p-3 rounded border border-[var(--color-azule-warning)]/40 bg-[var(--color-azule-warning)]/5 text-xs text-[var(--color-azule-warning)]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Écart d'arrondi documenté ({arrondi} FCFA)</strong> — sous-total honoraires PDF = 3 688 875 382 ; somme réelle des 10 lignes = 3 688 875 381. Le TOTAL PROJET HT du PDF (17 781 595 310) reste la référence.
          </div>
        </div>
      )}

      {/* ─── TRAVAUX — REALITE : Montant = Qte x PU ─────────────────────────── */}
      <Section title="Travaux HT (14 lignes) — Montant = Qté × PU" count={project.budget.lignes.length}>
        <p className="text- text-[var(--color-azule-muted)] px-2 pb-2">La Qté et le PU sont éditables. Le Montant est calculé, il n’est plus saisi directement. L1 : Qté Budget 3 822,41 m² (surface précise) vs Surfaces 3 822 m² arrondies, écart 0,41 m².</p>
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]">
            <tr>
              <th className="text-left px-2 py-2 w-8">N°</th>
              <th className="text-left px-2 py-2">Désignation</th>
              <th className="text-right px-2 py-2 w-24">Qté</th>
              <th className="text-center px-2 py-2 w-16">Unité</th>
              <th className="text-right px-2 py-2 w-32">PU (FCFA)</th>
              <th className="text-right px-2 py-2 w-36">Montant HT = Qté × PU</th>
              <th className="text-center px-2 py-2 w-16">Phase</th>
              <th className="text-center px-2 py-2 w-16">Inclus</th>
            </tr>
          </thead>
          <tbody>
            {project.budget.lignes.map((l, i) => {
              const qteVal = l.quantite ?? 1;
              const puVal = l.puHT ?? 0;
              const computed = Math.round(qteVal * puVal);
              const montantAffiche = l.dependsOnSurfaceScenario ? Math.round(computed * coef) : computed;
              return (
                <tr key={l.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                  <td className="px-2 py-1 text-[var(--color-azule-muted)]">{l.numero}</td>
                  <td className="px-2 py-1">{l.designation}</td>
                  <td className="px-2 py-1">
                    <NumberInput value={qteVal} onChange={(v) => {
                      updateLigne(i, { quantite: v, montantHT: Math.round(v * puVal) });
                    }} />
                  </td>
                  <td className="px-2 py-1 text-center text-[var(--color-azule-muted)]">{(l as any).unite === 'm2' ? 'm²' : 'Ens'}</td>
                  <td className="px-2 py-1">
                    <NumberInput value={puVal} onChange={(v) => {
                      updateLigne(i, { puHT: v, montantHT: Math.round(qteVal * v) });
                    }} />
                  </td>
                  <td className="px-2 py-1 text-right font-semibold tabular">{formatFCFA(montantAffiche)}</td>
                  <td className="px-2 py-1 text-center">
                    <select value={l.phase} onChange={(e) => updateLigne(i, { phase: Number(e.target.value) as 1 | 2 })} className="text-xs px-1 py-0.5 border rounded">
                      <option value={1}>P1</option>
                      <option value={2}>P2</option>
                    </select>
                  </td>
                  <td className="px-2 py-1 text-center">
                    <input type="checkbox" checked={l.included} onChange={(e) => updateLigne(i, { included: e.target.checked })} className="w-4 h-4" />
                  </td>
                </tr>
              );
            })}
            <tr className="bg-[var(--color-azule-primary)]/5 font-semibold">
              <td colSpan={5} className="px-2 py-2">TOTAL TRAVAUX HT</td>
              <td className="px-2 py-2 text-right">{formatFCFA(b.travauxHT)}</td>
              <td colSpan={2} />
            </tr>
          </tbody>
        </table>
      </Section>

      {/* ─── HONORAIRES ─────────────────────────────────────── */}
      <Section title="Honoraires (10 lignes)" count={project.budget.honoraires.length}>
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]">
            <tr>
              <th className="text-left px-2 py-2">Désignation</th>
              <th className="text-center px-2 py-2 w-24">Base</th>
              <th className="text-right px-2 py-2 w-28">Taux / Forfait</th>
              <th className="text-right px-2 py-2 w-36">Montant HT</th>
              <th className="text-center px-2 py-2 w-16">Inclus</th>
            </tr>
          </thead>
          <tbody>
            {project.budget.honoraires.map((h, i) => {
              const detail = b.detailsHonoraires.find((d) => d.id === h.id);
              return (
                <tr key={h.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                  <td className="px-2 py-1">{h.designation}</td>
                  <td className="px-2 py-1 text-center text-[var(--color-azule-muted)]">{h.base === "forfait" ? "Forfait" : h.base === "honoraires_archi" ? "% archi" : "% travaux"}</td>
                  <td className="px-2 py-1">
                    {h.base === "forfait" ? (
                      <NumberInput value={h.montantForfait ?? 0} onChange={(v) => updateHonoraire(i, { montantForfait: v })} />
                    ) : (
                      <PctInput value={h.taux ?? 0} onChange={(v) => updateHonoraire(i, { taux: v })} />
                    )}
                  </td>
                  <td className="px-2 py-1 text-right">{detail ? formatFCFA(detail.montant) : "—"}</td>
                  <td className="px-2 py-1 text-center">
                    <input type="checkbox" checked={h.included} onChange={(e) => updateHonoraire(i, { included: e.target.checked })} className="w-4 h-4" />
                  </td>
                </tr>
              );
            })}
            <tr className="bg-[var(--color-azule-primary)]/5 font-semibold">
              <td colSpan={3} className="px-2 py-2">TOTAL HONORAIRES HT</td>
              <td className="px-2 py-2 text-right">{formatFCFA(b.honorairesHT)}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </Section>

      {/* ─── POSTES ADDITIONNELS ────────────────────────────── */}
      <div className="bg-white rounded border border-[var(--color-azule-border)] mb-4 overflow-hidden">
        <button onClick={() => setShowAdditionnels(!showAdditionnels)} className="w-full px-4 py-2 border-b border-[var(--color-azule-border)] flex items-center justify-between hover:bg-[var(--color-azule-bg)]">
          <h2 className="text-sm font-semibold">Postes additionnels ({formatFCFA(b.totalAdditionnels)})</h2>
          {showAdditionnels ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        {showAdditionnels && (
          <div className="p-4 space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Surface parcelle (m²)</label>
                <NumberInput value={project.budget.foncier.surfaceParcelleM2} onChange={(v) => updateFoncier({ surfaceParcelleM2: v })} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Prix foncier (FCFA/m²)</label>
                <NumberInput value={project.budget.foncier.prixAuM2} onChange={(v) => updateFoncier({ prixAuM2: v })} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Frais acquisition</label>
                <PctInput value={project.budget.foncier.fraisAcquisitionPct} onChange={(v) => updateFoncier({ fraisAcquisitionPct: v })} min={0} max={20} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Aléas (% travaux)</label>
                <PctInput value={getAddition("aleas")?.valeur ?? 0.07} onChange={(v) => updateAddition("aleas", v)} min={0} max={20} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">BFR initial (FCFA)</label>
                <NumberInput value={bfrM} onChange={(v) => updatePreOuvSub("BFR", v)} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Frais pré-ouverture (FCFA)</label>
                <NumberInput value={fraisM} onChange={(v) => updatePreOuvSub("Frais", v)} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Marketing lancement (FCFA)</label>
                <NumberInput value={getAddition("marketing")?.valeur ?? 0} onChange={(v) => updateAddition("marketing", v)} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Honoraires structuration (FCFA)</label>
                <NumberInput value={getAddition("structuration")?.valeur ?? 0} onChange={(v) => updateAddition("structuration", v)} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Success fee (% dette)</label>
                <PctInput value={project.financing.structurationSuccessFeePct ?? 0} onChange={(v) => updateProject({ financing: { ...project.financing, structurationSuccessFeePct: v } })} min={0} max={3} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Juridique (FCFA)</label>
                <NumberInput value={getAddition("juridique")?.valeur ?? 0} onChange={(v) => updateAddition("juridique", v)} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Études et audit (FCFA)</label>
                <NumberInput value={getAddition("etudes")?.valeur ?? 0} onChange={(v) => updateAddition("etudes", v)} />
              </div>
              <div>
                <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Provision financement TTC (FCFA)</label>
                <NumberInput value={project.budget.provisionFinancementTTC} onChange={updateProvision} />
              </div>
            </div>
            <div className="text-xs text-[var(--color-azule-muted)] pt-2 border-t border-[var(--color-azule-border)]/50">
              Total postes additionnels calculé : <strong>{formatFCFA(b.totalAdditionnels)}</strong>
            </div>
          </div>
        )}
      </div>

      {/* ─── CASCADE ────────────────────────────────────────── */}
      <Section title="Cascade totaux">
        <table className="w-full text-xs">
          <tbody>
            <Row label="Travaux HT" value={b.travauxHT} />
            <Row label="Honoraires HT" value={b.honorairesHT} />
            <Row label="Total projet HT" value={b.totalProjetHT} bold />
            <Row label="TVA 18 %" value={b.tvaProjet} />
            <Row label="Total projet TTC" value={b.totalProjetTTC} bold />
            <Row label="Provision financement" value={b.provisionFinancementTTC} />
            <Row label="TOTAL GÉNÉRAL TTC" value={b.totalGeneralTTC} bold highlight />
            <Row label="+ Postes additionnels (foncier, aléas, BFR…)" value={b.totalAdditionnels} />
            <Row label="BESOIN DE BASE (avant intérêts intercalaires)" value={b.besoinBase} bold highlight />
          </tbody>
        </table>
      </Section>
    </div>
  );
}

function Section({ title, children, count }: { title: string; children: React.ReactNode; count?: number }) {
  return (
    <div className="bg-white rounded border border-[var(--color-azule-border)] mb-4 overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--color-azule-border)]">
        <h2 className="text-sm font-semibold">{title}</h2>
        {count !== undefined && <span className="text-xs text-[var(--color-azule-muted)]">{count} ligne{count > 1 ? "s" : ""}</span>}
      </div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

function Row({ label, value, bold, highlight }: { label: string; value: number; bold?: boolean; highlight?: boolean }) {
  return (
    <tr className={(bold ? "font-semibold " : "") + (highlight ? "bg-[var(--color-azule-accent)]/10 " : "") + "border-b border-[var(--color-azule-border)]/50"}>
      <td className="px-3 py-2">{label}</td>
      <td className="px-3 py-2 text-right">{formatFCFA(value)}</td>
    </tr>
  );
}

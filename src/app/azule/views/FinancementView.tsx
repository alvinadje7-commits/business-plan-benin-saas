import { useMemo } from "react";
import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { formatFCFA, formatPct } from "../../../shared/format";
import type { DebtTranche, EquityLine, AmortizationProfile, HypotheseFinancementId, FinancementHypotheses, FinancingConfig } from "../types";
import { computeFinancialResult } from "../../../lib/azule-engine/financial-result-engine";
import { computeDebtCapacity } from "../../../lib/azule-engine/debt-capacity-engine";
import { AZULE_FINANCEMENT_HYPOTHESES } from "../../../lib/azule-engine/config/azule-assumptions";
import { Plus, Trash2 } from "lucide-react";

function NumberInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <input type="number" value={value === 0 ? '' : value} placeholder="0" onFocus={(e) => e.target.select()} onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
      className="w-full px-1.5 py-1 text-right border border-[var(--color-azule-border)] rounded text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[var(--color-azule-primary)]" />
  );
}
function PctInput({ value, onChange, min = 0, max = 100 }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div className="flex items-center gap-1">
      <input type="number" step="0.01" min={min} max={max} value={value === 0 ? '' : (value * 100).toFixed(2)} placeholder="0" onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value) / 100)}
        className="w-full px-1.5 py-1 text-right border border-[var(--color-azule-border)] rounded text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[var(--color-azule-primary)]" />
      <span className="text-xs text-[var(--color-azule-muted)]">%</span>
    </div>
  );
}
function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="bg-white rounded border border-[var(--color-azule-border)] mb-4">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--color-azule-border)]/50">
        <h3 className="text-xs font-semibold">{title}</h3>
        {action}
      </div>
      <div>{children}</div>
    </div>
  );
}

export default function FinancementView() {
  const { project, updateProject, result } = useAzuleStore();
  const r = result?.financing;
  const ratios = result?.ratios;
  const b = result?.budget;

  const hyps: FinancementHypotheses = project.financementHypotheses ?? structuredClone(AZULE_FINANCEMENT_HYPOTHESES);
  const activeId: HypotheseFinancementId = hyps.active;
  const activeHyp = hyps.hypotheses[activeId];
  const fin: FinancingConfig = activeHyp.config;

  function persist(newHyps: FinancementHypotheses, newFin?: FinancingConfig) {
    updateProject({ financementHypotheses: newHyps, financing: structuredClone(newFin ?? newHyps.hypotheses[newHyps.active].config) });
  }
  function setActive(id: HypotheseFinancementId) {
    const newHyps: FinancementHypotheses = { ...hyps, active: id };
    persist(newHyps, newHyps.hypotheses[id].config);
  }
  function updateActiveConfig(patch: Partial<FinancingConfig>) {
    const newConfig = { ...fin, ...patch };
    const newHyps: FinancementHypotheses = { ...hyps, hypotheses: { ...hyps.hypotheses, [activeId]: { ...activeHyp, config: newConfig } } };
    persist(newHyps, newConfig);
  }
  function updateActiveMeta(patch: Partial<typeof activeHyp>) {
    const newHyps: FinancementHypotheses = { ...hyps, hypotheses: { ...hyps.hypotheses, [activeId]: { ...activeHyp, ...patch } } };
    persist(newHyps);
  }
  function setPartDette(v: number) { updateActiveConfig({ partDette: v, partFondsPropres: 1 - v }); }
  function setTranche(i: number, patch: Partial<DebtTranche>) {
    updateActiveConfig({ tranches: fin.tranches.map((t, idx) => idx === i ? { ...t, ...patch } : t) });
  }
  function addTranche() {
    updateActiveConfig({ tranches: [...fin.tranches, { id: "tranche_" + Date.now(), type: "banque_locale", label: "Tranche " + (fin.tranches.length + 1), montant: 1_000_000_000, taux: 0.10, dureeAnnees: 7, differeAnnees: 1, profil: "constant", commissionEngagementPct: 0, fraisDossierPct: 0.015, included: true, status: "a_valider" }] });
  }
  function removeTranche(i: number) {
    if (fin.tranches.length <= 1) return;
    updateActiveConfig({ tranches: fin.tranches.filter((_, idx) => idx !== i) });
  }
  function setFP(i: number, patch: Partial<EquityLine>) {
    updateActiveConfig({ fondsPropres: fin.fondsPropres.map((fp, idx) => idx === i ? { ...fp, ...patch } : fp) });
  }
  function addFP() {
    updateActiveConfig({ fondsPropres: [...fin.fondsPropres, { id: "fp_" + Date.now(), label: "Nouvelle ligne", type: "cash", montant: 0, status: "a_valider" }] });
  }
  function removeFP(i: number) {
    updateActiveConfig({ fondsPropres: fin.fondsPropres.filter((_, idx) => idx !== i) });
  }
  function setInv(i: number, patch: Partial<EquityLine>) {
    updateActiveConfig({ investisseurs: (fin.investisseurs ?? []).map((fp, idx) => idx === i ? { ...fp, ...patch } : fp) });
  }
  function addInv() {
    updateActiveConfig({ investisseurs: [...(fin.investisseurs ?? []), { id: "inv_" + Date.now(), label: "Investisseur", type: "cash", montant: 0, status: "a_valider" }] });
  }
  function removeInv(i: number) {
    updateActiveConfig({ investisseurs: (fin.investisseurs ?? []).filter((_, idx) => idx !== i) });
  }

  // Comparatif H1 / H2 / H3 recalcule avec le vrai moteur
  const comparatif = useMemo(() => {
    const out: Record<HypotheseFinancementId, any> = {} as any;
    (['H1', 'H2', 'H3'] as HypotheseFinancementId[]).forEach((id) => {
      try {
        const proj = { ...project, financing: structuredClone(hyps.hypotheses[id].config) };
        const res = computeFinancialResult(proj as any);
        out[id] = res;
      } catch (e) { out[id] = null; }
    });
    return out;
  }, [project.budget, project.surfaces, project.exploitation, project.fiscal, project.ratios, hyps]);

  // Capacité d'endettement - DSCR min 1,30 pour l'hypothèse active
  const detteCapacite = useMemo(() => {
    try {
      const proj = { ...project, financing: structuredClone(hyps.hypotheses[activeId].config) };
      return computeDebtCapacity(proj as any, { dscrMin: 1.30, detteNecessaire: (project as any)?.financing ? undefined : undefined });
    } catch { return null; }
  }, [project.budget, project.surfaces, project.exploitation, project.fiscal, project.ratios, hyps, activeId]);

  if (!r || !ratios || !b) {
    return (
      <div>
        <PageHeader title="Financement - 3 hypothèses" subtitle="Calcul en cours…" />
        <div className="p-6 text-sm text-[var(--color-azule-muted)]">Le moteur calcule le financement…</div>
      </div>
    );
  }

  const coutTotalProjet = b.totalProjetTTC + b.provisionFinancementTTC + b.aleasTTC + b.foncierTotalTTC;
  const apportEngage = fin.fondsPropres.reduce((s, fp) => s + fp.montant, 0);
  const invEngage = (fin.investisseurs ?? []).reduce((s, fp) => s + fp.montant, 0);
  const detteCible = fin.tranches.filter((t) => t.included).reduce((s, t) => s + t.montant, 0);
  const totalEngage = apportEngage + invEngage + detteCible;
  const gap = r.besoinTotal - (r.detteTotale + r.fondsPropresTotal);

  const ids: HypotheseFinancementId[] = ['H1', 'H2', 'H3'];

  return (
    <div>
      <PageHeader title="Financement - 3 hypothèses" subtitle="Une seule hypothèse active pilote tout le modèle : bilan, compte de résultat, trésorerie, TRI, DSCR" />

      {/* ALERTE FP INSUFFISANTS - explique le plateau du slider */}
      {r.alertes?.filter((a) => a.code === "FP_INSUFFISANTS").map((a, i) => (
        <div key={i} className="bg-[var(--color-azule-warning)]/10 border border-[var(--color-azule-warning)]/40 rounded p-3 mb-3 text-xs">
          <strong>⚠ FP insuffisants - slider en plateau :</strong> {a.message}. Dette bloquée à {formatFCFA(r.besoinTotal - (apportEngage + invEngage))} = Besoin - FP engagés. Pour rendre le slider dynamique sur toute la plage, augmente l'apport ou l'investisseur, ou monte la part dette au-dessus de {((1 - (apportEngage + invEngage) / Math.max(1, r.besoinTotal)) * 100).toFixed(1)} %.
        </div>
      ))}
      {/* CARTE CENTRALISEE */}
      <div className="bg-white rounded border-2 border-[var(--color-azule-primary)]/30 p-4 mb-4">
        <div className="text-xs font-semibold tracking-wide text-[var(--color-azule-muted)]">BESOIN TOTAL À FINANCER - {activeId}</div>
        <div className="text-xl font-bold tabular whitespace-nowrap">{formatFCFA(r.besoinTotal)}</div>
      </div>

      {/* SELECTEUR 3 HYPOTHESES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        {ids.map((id) => {
          const h = hyps.hypotheses[id];
          const cfg = h.config;
          const ap = cfg.fondsPropres.reduce((s, fp) => s + fp.montant, 0);
          const inv = (cfg.investisseurs ?? []).reduce((s, fp) => s + fp.montant, 0);
          const dt = cfg.tranches.filter((t) => t.included).reduce((s, t) => s + t.montant, 0);
          const tot = ap + inv + dt;
          const isActive = id === activeId;
          return (
            <button key={id} onClick={() => setActive(id)} className={"text-left bg-white rounded border-2 p-3 " + (isActive ? "border-[var(--color-azule-primary)] shadow" : "border-[var(--color-azule-border)] hover:border-[var(--color-azule-primary)]/50")}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{h.label}</span>
                {isActive && <span className="text- px-2 py-0.5 rounded bg-[var(--color-azule-success)] text-white">ACTIVE</span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* RESULTATS HYPOTHESE ACTIVE */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        <KpiCard label="Besoin total" value={r.besoinTotal} unit="FCFA" />
        <KpiCard label="Dette utilisée" value={r.detteTotale} unit="FCFA" />
        <KpiCard label="FP promoteur utilisé" value={r.fpPromoteurUsed} unit="FCFA" />
        <KpiCard label="Investisseurs utilisés" value={r.fpInvestisseursUsed} unit="FCFA" tone={r.fpInvestisseursUsed > 0 ? "success" : "default"} />
        <KpiCard label="TRI fonds propres" value={ratios.triFondsPropres !== null ? formatPct(ratios.triFondsPropres, 1) : "-"} tone={ratios.triFondsPropres !== null && ratios.triFondsPropres >= 0.15 ? "success" : "warning"} />
        <KpiCard label="TRI projet" value={ratios.triProjet !== null ? formatPct(ratios.triProjet, 1) : "-"} />
        <KpiCard label="VAN projet" value={ratios.vanProjet} unit="FCFA" />
        <KpiCard label="DSCR min" value={Number.isFinite(ratios.dscrMin) ? ratios.dscrMin.toFixed(2) : "-"} tone={Number.isFinite(ratios.dscrMin) && ratios.dscrMin >= 1.30 ? "success" : "warning"} />
        <KpiCard label="Intérêts intercalaires" value={r.interetsIntercalaires} unit="FCFA" />
        <KpiCard label="Convergence" value={r.converged ? "OK " + r.iterations + " it." : "Non atteinte"} tone={r.converged ? "success" : "warning"} />
      </div>

      {/* DETTE A CONTRACTER - DSCR MIN 1,30 */}
      <Section title={"Dette à contracter - DSCR min 1,30 - " + activeId}>
        {detteCapacite ? (
          <div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-4">
              <KpiCard label="DSCR min actuel" value={Number.isFinite(ratios.dscrMin) ? ratios.dscrMin.toFixed(2) : "-"} tone={ratios.dscrMin >= 1.30 ? "success" : "warning"} />
              <KpiCard label="DSCR min cible" value="1,30" />
              <KpiCard label="Dette à contracter (max sous DSCR 1,30)" value={detteCapacite.detteMax} unit="FCFA" tone="success" />
              <KpiCard label="Dette utilisée actuelle" value={r.detteTotale} unit="FCFA" />
              <KpiCard label="Part dette max" value={(detteCapacite.partDetteMax * 100).toFixed(1) + " %"} />
              <KpiCard label="Écart vs actuelle" value={detteCapacite.detteMax - r.detteTotale} unit="FCFA" tone={detteCapacite.detteMax - r.detteTotale >= 0 ? "success" : "danger"} />
              <KpiCard label="Année(s) limitante(s)" value={detteCapacite.anneesLimitantes.length > 0 ? "A" + detteCapacite.anneesLimitantes.join(", A") : "-"} />
              <KpiCard label="Statut" value={detteCapacite.statut === "capacite_positive" ? "Capacité positive" : detteCapacite.statut === "plafond_atteint" ? "Plafond atteint" : "Capacité nulle"} tone={detteCapacite.atteignable ? "success" : "danger"} />
            </div>
            <div className="px-4 pb-4 text-xs text-[var(--color-azule-muted)]">{detteCapacite.message}</div>
            {ratios.dscrMin < 1.30 && (
              <div className="mx-4 mb-4 p-3 rounded bg-[var(--color-azule-danger)]/10 border border-[var(--color-azule-danger)]/40 text-xs">
                <strong>⚠ DSCR min actuel {ratios.dscrMin.toFixed(2)} &lt; 1,30.</strong> Réduis la dette à {formatFCFA(detteCapacite.detteMax)} ou augmente le CFADS (revenus) / allonge le différé pour revenir à 1,30.
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 text-xs text-[var(--color-azule-muted)]">Calcul de la capacité d'endettement en cours…</div>
        )}
      </Section>

      {/* DETAIL HYPOTHESE ACTIVE */}
      <Section title={"Détail " + activeHyp.label}>
        <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Règle</label>
            <select value={fin.regleFinancement} onChange={(e) => updateActiveConfig({ regleFinancement: e.target.value as typeof fin.regleFinancement })} className="w-full text-sm px-2 py-1.5 border rounded">
              <option value="pro_rata">Pro rata (dette / fonds propres)</option>
              <option value="fonds_propres_d_abord">Fonds propres d'abord, dette en complément</option>
            </select>
          </div>
          {fin.regleFinancement === "pro_rata" && (
            <div>
              <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Part dette : <strong>{(fin.partDette * 100).toFixed(1)} %</strong> · FP : <strong>{((1 - fin.partDette) * 100).toFixed(1)} %</strong> {activeId === 'H2' ? '(H2 = 0% dette)' : ''}</label>
              <input type="range" min={0} max={0.80} step={0.01} value={fin.partDette} disabled={activeId === 'H2'} onChange={(e) => setPartDette(Number(e.target.value))} className="w-full" />
              <div className="text-xs mt-1">Dette utilisée : <strong>{formatFCFA(r.detteTotale)}</strong> · FP utilisé : <strong>{formatFCFA(r.fondsPropresTotal)}</strong></div>
            </div>
          )}
        </div>
      </Section>

      {/* APPORT */}
      <Section title={"Apport personnel - " + activeId + " (" + fin.fondsPropres.length + ")"} action={<button onClick={addFP} className="flex items-center gap-1 px-2 py-1 rounded bg-[var(--color-azule-primary)] text-white text-xs"><Plus className="w-3 h-3" /> Ajouter</button>}>
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]"><tr><th className="text-left px-2 py-2">Libellé</th><th className="text-right px-2 py-2">Montant engagé</th><th className="w-8" /></tr></thead>
          <tbody>
            {fin.fondsPropres.map((fp, i) => (
              <tr key={fp.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                <td className="px-2 py-1"><input value={fp.label} onChange={(e) => setFP(i, { label: e.target.value })} className="w-full px-1.5 py-1 border rounded text-xs" /></td>
                <td className="px-2 py-1"><NumberInput value={fp.montant} onChange={(v) => setFP(i, { montant: v })} /></td>
                <td className="px-2 py-1 text-center"><button onClick={() => removeFP(i)} className="text-[var(--color-azule-danger)]"><Trash2 className="w-3.5 h-3.5" /></button></td>
              </tr>
            ))}
            <tr className="bg-[var(--color-azule-primary)]/5 font-semibold"><td className="px-2 py-2">TOTAL APPORT ENGAGÉ</td><td className="px-2 py-2 text-right">{formatFCFA(apportEngage)}</td><td /></tr>
          </tbody>
        </table>
      </Section>

      {/* DETTE */}
      <Section title={"Dette bancaire - " + activeId + " (" + fin.tranches.length + ")"} action={<button onClick={addTranche} className="flex items-center gap-1 px-2 py-1 rounded bg-[var(--color-azule-primary)] text-white text-xs"><Plus className="w-3 h-3" /> Ajouter</button>}>
        {activeId === 'H2' ? (
          <div className="p-4 text-xs text-[var(--color-azule-muted)]">H2 n'a pas de dette bancaire. Toutes les tranches sont exclues. Si tu veux de la dette, passe en H1 ou H3.</div>
        ) : (
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]"><tr><th className="text-left px-2 py-2">Tranche</th><th className="text-right px-2 py-2">Montant</th><th className="text-right px-2 py-2 w-20">Taux</th><th className="text-right px-2 py-2 w-16">Durée</th><th className="text-right px-2 py-2 w-16">Différé</th><th className="text-center px-2 py-2 w-24">Profil</th><th className="text-center px-2 py-2 w-12">Incl.</th><th className="w-8" /></tr></thead>
          <tbody>
            {fin.tranches.map((t, i) => (
              <tr key={t.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                <td className="px-2 py-1">{t.label}</td>
                <td className="px-2 py-1"><NumberInput value={t.montant} onChange={(v) => setTranche(i, { montant: v })} /></td>
                <td className="px-2 py-1"><PctInput value={t.taux} onChange={(v) => setTranche(i, { taux: v })} min={0} max={25} /></td>
                <td className="px-2 py-1"><NumberInput value={t.dureeAnnees} onChange={(v) => setTranche(i, { dureeAnnees: v })} /></td>
                <td className="px-2 py-1"><NumberInput value={t.differeAnnees} onChange={(v) => setTranche(i, { differeAnnees: v })} /></td>
                <td className="px-2 py-1 text-center"><select value={t.profil} onChange={(e) => setTranche(i, { profil: e.target.value as AmortizationProfile })} className="text-xs px-1 py-0.5 border rounded"><option value="constant">Constant</option><option value="degressif">Dégressif</option><option value="in_fine">In fine</option></select></td>
                <td className="px-2 py-1 text-center"><input type="checkbox" checked={t.included} onChange={(e) => setTranche(i, { included: e.target.checked })} className="w-4 h-4" /></td>
                <td className="px-2 py-1 text-center"><button onClick={() => removeTranche(i)} disabled={fin.tranches.length <= 1} className="text-[var(--color-azule-danger)] disabled:opacity-30"><Trash2 className="w-3.5 h-3.5" /></button></td>
              </tr>
            ))}
            <tr className="bg-[var(--color-azule-primary)]/5 font-semibold"><td className="px-2 py-2">TOTAL DETTE UTILISÉE</td><td className="px-2 py-2 text-right">{formatFCFA(r.detteTotale)}</td><td colSpan={6} className="px-2 py-2 text-right text-[var(--color-azule-muted)] text-">Intérêts totaux : {formatFCFA(r.tranches.reduce((s, t) => s + t.totalInterets, 0))}</td><td /></tr>
          </tbody>
        </table>
        )}
      </Section>

      {/* INVESTISSEUR */}
      <Section title={"Investisseur - " + activeId} action={activeId !== 'H1' ? <button onClick={addInv} className="flex items-center gap-1 px-2 py-1 rounded bg-[var(--color-azule-primary)] text-white text-xs"><Plus className="w-3 h-3" /> Ajouter</button> : undefined}>
        {activeId === 'H1' ? (
          <div className="p-4 text-xs text-[var(--color-azule-muted)]">H1 n'a pas d'investisseur. Si tu veux un investisseur, passe en H2 ou H3.</div>
        ) : (
          <div>
            <div className="p-4 grid grid-cols-1 lg:grid-cols-4 gap-4">
              <div><label className="text-xs text-[var(--color-azule-muted)] block mb-1">% du capital</label><PctInput value={activeHyp.investisseurPctCapital ?? 0} onChange={(v) => updateActiveMeta({ investisseurPctCapital: v })} min={0} max={100} /></div>
              <div><label className="text-xs text-[var(--color-azule-muted)] block mb-1">Horizon sortie (ans)</label><NumberInput value={activeHyp.investisseurHorizonAnnees ?? 7} onChange={(v) => updateActiveMeta({ investisseurHorizonAnnees: v })} /></div>
              <div><label className="text-xs text-[var(--color-azule-muted)] block mb-1">Mode</label><select value={activeHyp.investisseurMode ?? 'dividendes'} onChange={(e) => updateActiveMeta({ investisseurMode: e.target.value as any })} className="w-full text-sm px-2 py-1.5 border rounded"><option value="dividendes">Dividendes</option><option value="sortie">Sortie</option><option value="mixte">Mixte</option></select></div>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-[var(--color-azule-bg)]"><tr><th className="text-left px-2 py-2">Libellé</th><th className="text-right px-2 py-2">Montant engagé</th><th className="w-8" /></tr></thead>
              <tbody>
                {(fin.investisseurs ?? []).map((fp, i) => (
                  <tr key={fp.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                    <td className="px-2 py-1"><input value={fp.label} onChange={(e) => setInv(i, { label: e.target.value })} className="w-full px-1.5 py-1 border rounded text-xs" /></td>
                    <td className="px-2 py-1"><NumberInput value={fp.montant} onChange={(v) => setInv(i, { montant: v })} /></td>
                    <td className="px-2 py-1 text-center"><button onClick={() => removeInv(i)} className="text-[var(--color-azule-danger)]"><Trash2 className="w-3.5 h-3.5" /></button></td>
                  </tr>
                ))}
                <tr className="bg-[var(--color-azule-primary)]/5 font-semibold"><td className="px-2 py-2">TOTAL INVESTISSEUR ENGAGÉ</td><td className="px-2 py-2 text-right">{formatFCFA(invEngage)}</td><td /></tr>
                <tr><td className="px-2 py-2 text-[var(--color-azule-muted)]">Utilisé par le moteur</td><td className="px-2 py-2 text-right">{formatFCFA(r.fpInvestisseursUsed)}</td><td /></tr>
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* COMPARATIF */}
      <Section title="Comparatif H1 vs H2 vs H3 - mêmes indicateurs, recalculé par le moteur">
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]"><tr><th className="text-left px-2 py-2">Indicateur</th><th className="text-right px-2 py-2">H1 Apport + Dette</th><th className="text-right px-2 py-2">H2 Apport + Investisseur</th><th className="text-right px-2 py-2">H3 Apport + Dette + Investisseur</th></tr></thead>
          <tbody>
            {[
              { label: 'Besoin total', get: (res: any) => res ? formatFCFA(res.financing.besoinTotal) : '-' },
              { label: 'Dette utilisée', get: (res: any) => res ? formatFCFA(res.financing.detteTotale) : '-' },
              { label: 'FP promoteur utilisé', get: (res: any) => res ? formatFCFA(res.financing.fpPromoteurUsed) : '-' },
              { label: 'Investisseurs utilisés', get: (res: any) => res ? formatFCFA(res.financing.fpInvestisseursUsed) : '-' },
              { label: 'TRI projet', get: (res: any) => res && res.ratios.triProjet !== null ? formatPct(res.ratios.triProjet, 1) : '-' },
              { label: 'TRI fonds propres', get: (res: any) => res && res.ratios.triFondsPropres !== null ? formatPct(res.ratios.triFondsPropres, 1) : '-' },
              { label: 'VAN projet', get: (res: any) => res ? formatFCFA(res.ratios.vanProjet) : '-' },
              { label: 'DSCR min', get: (res: any) => res && Number.isFinite(res.ratios.dscrMin) ? res.ratios.dscrMin.toFixed(2) : '-' },
              { label: 'Intérêts intercalaires', get: (res: any) => res ? formatFCFA(res.financing.interetsIntercalaires) : '-' },
              { label: 'Convergence', get: (res: any) => res ? (res.financing.converged ? 'OK' : 'Non') : '-' },
            ].map((row, idx) => (
              <tr key={row.label} className={idx % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                <td className="px-2 py-1 font-medium">{row.label}</td>
                <td className={"px-2 py-1 text-right tabular " + (activeId === 'H1' ? "bg-[var(--color-azule-primary)]/5 font-semibold" : "")}>{row.get(comparatif.H1)}</td>
                <td className={"px-2 py-1 text-right tabular " + (activeId === 'H2' ? "bg-[var(--color-azule-primary)]/5 font-semibold" : "")}>{row.get(comparatif.H2)}</td>
                <td className={"px-2 py-1 text-right tabular " + (activeId === 'H3' ? "bg-[var(--color-azule-primary)]/5 font-semibold" : "")}>{row.get(comparatif.H3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="p-3 text- text-[var(--color-azule-muted)]">Chaque hypothèse garde sa saisie. Changer d'hypothèse ne supprime rien. L'hypothèse active recalcule tout le modèle : bilan, compte de résultat, trésorerie, TRI, DSCR.</div>
      </Section>
    </div>
  );
}

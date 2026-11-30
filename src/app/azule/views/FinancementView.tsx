import { useAzuleStore } from "../store/azuleStore";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { formatFCFA, formatPct, formatRatio } from "../../../shared/format";
import type { DebtTranche, EquityLine, AmortizationProfile } from "../types";
import { Plus, Trash2 } from "lucide-react";

function NumberInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))}
      className="w-full px-1.5 py-1 text-right border border-[var(--color-azule-border)] rounded text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[var(--color-azule-primary)]" />
  );
}

function PctInput({ value, onChange, min = 0, max = 100 }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div className="flex items-center gap-1">
      <input type="number" step="0.01" min={min} max={max} value={(value * 100).toFixed(2)}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="w-full px-1.5 py-1 text-right border border-[var(--color-azule-border)] rounded text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[var(--color-azule-primary)]" />
      <span className="text-xs text-[var(--color-azule-muted)]">%</span>
    </div>
  );
}

export default function FinancementView() {
  const { project, updateProject, result } = useAzuleStore();
  const fin = project.financing;
  const r = result?.financing;
  const ratios = result?.ratios;

  function setFin(patch: Partial<typeof fin>) { updateProject({ financing: { ...fin, ...patch } }); }
  function setPartDette(v: number) { setFin({ partDette: v, partFondsPropres: 1 - v }); }

  function setTranche(i: number, patch: Partial<DebtTranche>) {
    setFin({ tranches: fin.tranches.map((t, idx) => idx === i ? { ...t, ...patch } : t) });
  }
  function addTranche() {
    setFin({ tranches: [...fin.tranches, {
      id: "tranche_" + Date.now(), type: "banque_locale", label: "Tranche " + (fin.tranches.length + 1),
      montant: 1_000_000_000, taux: 0.10, dureeAnnees: 7, differeAnnees: 1, profil: "constant",
      commissionEngagementPct: 0, fraisDossierPct: 0.015, included: true, status: "a_valider",
    }] });
  }
  function removeTranche(i: number) {
    if (fin.tranches.length <= 1) return;
    setFin({ tranches: fin.tranches.filter((_, idx) => idx !== i) });
  }

  function setFP(i: number, patch: Partial<EquityLine>) {
    setFin({ fondsPropres: fin.fondsPropres.map((fp, idx) => idx === i ? { ...fp, ...patch } : fp) });
  }
  function addFP() {
    setFin({ fondsPropres: [...fin.fondsPropres, { id: "fp_" + Date.now(), label: "Nouvelle ligne", type: "cash", montant: 0, status: "a_valider" }] });
  }
  function removeFP(i: number) {
    setFin({ fondsPropres: fin.fondsPropres.filter((_, idx) => idx !== i) });
  }

  function setInv(i: number, patch: Partial<EquityLine>) {
    setFin({ investisseurs: (fin.investisseurs ?? []).map((fp, idx) => idx === i ? { ...fp, ...patch } : fp) });
  }
  function addInv() {
    setFin({ investisseurs: [...(fin.investisseurs ?? []), { id: "inv_" + Date.now(), label: "Investisseur", type: "cash", montant: 0, status: "a_valider" }] });
  }
  function removeInv(i: number) {
    setFin({ investisseurs: (fin.investisseurs ?? []).filter((_, idx) => idx !== i) });
  }

  function setConvergence(patch: Partial<typeof fin.convergence>) {
    setFin({ convergence: { ...fin.convergence, ...patch } });
  }

  if (!r || !ratios) {
    return (
      <div>
        <PageHeader title="Financement" subtitle="Calcul en cours…" />
        <div className="p-6 text-sm text-[var(--color-azule-muted)]">Le moteur calcule le financement…</div>
      </div>
    );
  }

  const fpTotalDispo = r.fpPromoteurEngage + r.fpInvestisseursEngage;
  const partProm = fpTotalDispo > 0 ? r.fpPromoteurUsed / r.fondsPropresTotal : 0;
  const partInv = fpTotalDispo > 0 ? r.fpInvestisseursUsed / r.fondsPropresTotal : 0;

  return (
    <div>
      <PageHeader
        title="Financement"
        subtitle="3 sources : dette bancaire · fonds propres promoteur · investisseurs"
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        <KpiCard label="Besoin total" value={r.besoinTotal} unit="FCFA" />
        <KpiCard label="Dette bancaire" value={r.detteTotale} unit="FCFA" />
        <KpiCard label="FP promoteur" value={r.fpPromoteurUsed} unit="FCFA" />
        <KpiCard label="Investisseurs" value={r.fpInvestisseursUsed} unit="FCFA" tone={r.fpInvestisseursUsed > 0 ? "success" : "default"} />
        <KpiCard label="TRI fonds propres" value={ratios.triFondsPropres !== null ? formatPct(ratios.triFondsPropres, 1) : "—"} tone={ratios.triFondsPropres !== null && ratios.triFondsPropres >= 0.15 ? "success" : "warning"} />
      </div>

      <div className={"mb-4 p-3 rounded border text-xs " + (r.converged
        ? "border-[var(--color-azule-success)]/40 bg-[var(--color-azule-success)]/5 text-[var(--color-azule-success)]"
        : "border-[var(--color-azule-warning)]/40 bg-[var(--color-azule-warning)]/5 text-[var(--color-azule-warning)]")}>
        {r.converged ? "Convergence atteinte" : "Convergence non atteinte"} en <strong>{r.iterations} itérations</strong> · Écart : <strong>{formatFCFA(r.sourcesEmplois.ecart)}</strong> · Intérêts intercalaires : <strong>{formatFCFA(r.interetsIntercalaires)}</strong>
      </div>

      {/* RÈGLE DE FINANCEMENT */}
      <Section title="Règle de financement">
        <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Règle</label>
            <select value={fin.regleFinancement} onChange={(e) => setFin({ regleFinancement: e.target.value as typeof fin.regleFinancement })} className="w-full text-sm px-2 py-1.5 border rounded">
              <option value="pro_rata">Pro rata (dette / fonds propres)</option>
              <option value="fonds_propres_d_abord">Fonds propres d'abord, dette en complément</option>
            </select>
          </div>
          {fin.regleFinancement === "pro_rata" && (
            <div>
              <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Part dette : <strong>{(fin.partDette * 100).toFixed(1)} %</strong> · FP : <strong>{((1 - fin.partDette) * 100).toFixed(1)} %</strong></label>
              <input type="range" min={0.20} max={0.80} step={0.01} value={fin.partDette} onChange={(e) => setPartDette(Number(e.target.value))} className="w-full" />
            </div>
          )}
        </div>
      </Section>

      {/* TRANCHES BANCAIRES */}
      <Section title={"Tranches bancaires (" + fin.tranches.length + ")"} action={
        <button onClick={addTranche} className="flex items-center gap-1 px-2 py-1 rounded bg-[var(--color-azule-primary)] text-white text-xs hover:bg-[var(--color-azule-primary-h)]">
          <Plus className="w-3 h-3" /> Ajouter
        </button>
      }>
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]">
            <tr>
              <th className="text-left px-2 py-2">Tranche</th>
              <th className="text-right px-2 py-2">Montant</th>
              <th className="text-right px-2 py-2 w-20">Taux</th>
              <th className="text-right px-2 py-2 w-16">Durée</th>
              <th className="text-right px-2 py-2 w-16">Différé</th>
              <th className="text-center px-2 py-2 w-24">Profil</th>
              <th className="text-right px-2 py-2 w-20">Frais %</th>
              <th className="text-center px-2 py-2 w-12">Incl.</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {fin.tranches.map((t, i) => (
              <tr key={t.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                <td className="px-2 py-1">{t.label}</td>
                <td className="px-2 py-1"><NumberInput value={t.montant} onChange={(v) => setTranche(i, { montant: v })} /></td>
                <td className="px-2 py-1"><PctInput value={t.taux} onChange={(v) => setTranche(i, { taux: v })} min={0} max={25} /></td>
                <td className="px-2 py-1"><NumberInput value={t.dureeAnnees} onChange={(v) => setTranche(i, { dureeAnnees: v })} /></td>
                <td className="px-2 py-1"><NumberInput value={t.differeAnnees} onChange={(v) => setTranche(i, { differeAnnees: v })} /></td>
                <td className="px-2 py-1 text-center">
                  <select value={t.profil} onChange={(e) => setTranche(i, { profil: e.target.value as AmortizationProfile })} className="text-xs px-1 py-0.5 border rounded">
                    <option value="constant">Constant</option>
                    <option value="degressif">Dégressif</option>
                    <option value="in_fine">In fine</option>
                  </select>
                </td>
                <td className="px-2 py-1"><PctInput value={(t.fraisDossierPct ?? 0) + (t.commissionEngagementPct ?? 0)} onChange={(v) => setTranche(i, { fraisDossierPct: v, commissionEngagementPct: 0 })} min={0} max={10} /></td>
                <td className="px-2 py-1 text-center"><input type="checkbox" checked={t.included} onChange={(e) => setTranche(i, { included: e.target.checked })} className="w-4 h-4" /></td>
                <td className="px-2 py-1 text-center"><button onClick={() => removeTranche(i)} disabled={fin.tranches.length <= 1} className="text-[var(--color-azule-danger)] disabled:opacity-30"><Trash2 className="w-3.5 h-3.5" /></button></td>
              </tr>
            ))}
            <tr className="bg-[var(--color-azule-primary)]/5 font-semibold">
              <td className="px-2 py-2">TOTAL DETTE UTILISÉE</td>
              <td className="px-2 py-2 text-right">{formatFCFA(r.detteTotale)}</td>
              <td colSpan={6} className="px-2 py-2 text-right text-[var(--color-azule-muted)] text-[10px]">Intérêts totaux : {formatFCFA(r.tranches.reduce((s, t) => s + t.totalInterets, 0))}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </Section>

      {/* FONDS PROPRES PROMOTEUR */}
      <Section title={"Fonds propres promoteur (" + fin.fondsPropres.length + ")"} action={
        <button onClick={addFP} className="flex items-center gap-1 px-2 py-1 rounded bg-[var(--color-azule-primary)] text-white text-xs hover:bg-[var(--color-azule-primary-h)]">
          <Plus className="w-3 h-3" /> Ajouter
        </button>
      }>
        <EquityTable
          lines={fin.fondsPropres}
          onUpdate={setFP}
          onRemove={removeFP}
          engaged={r.fpPromoteurEngage}
          used={r.fpPromoteurUsed}
        />
      </Section>

      {/* INVESTISSEURS */}
      <Section title={"Investisseurs (" + (fin.investisseurs?.length ?? 0) + ")"} action={
        <button onClick={addInv} className="flex items-center gap-1 px-2 py-1 rounded bg-[var(--color-azule-accent)] text-white text-xs hover:bg-[var(--color-azule-accent-h)]">
          <Plus className="w-3 h-3" /> Ajouter
        </button>
      }>
        {(fin.investisseurs?.length ?? 0) === 0 ? (
          <div className="p-3 text-xs text-[var(--color-azule-muted)]">Aucun investisseur. Cliquez "Ajouter" pour ajouter une source de financement (fonds d'investissement, DFI equity, family office, business angel…).</div>
        ) : (
          <EquityTable
            lines={fin.investisseurs}
            onUpdate={setInv}
            onRemove={removeInv}
            engaged={r.fpInvestisseursEngage}
            used={r.fpInvestisseursUsed}
          />
        )}
      </Section>

      {/* IMPACT & RÉPARTITION */}
      <Section title="Impact & répartition du capital">
        <div className="p-4">
          <table className="w-full text-xs mb-4">
            <thead className="bg-[var(--color-azule-bg)]">
              <tr>
                <th className="text-left px-3 py-2">Source</th>
                <th className="text-right px-3 py-2">Montant utilisé</th>
                <th className="text-right px-3 py-2">% total sources</th>
                <th className="text-right px-3 py-2">% capital (equity)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[var(--color-azule-border)]/50">
                <td className="px-3 py-2">Dette bancaire</td>
                <td className="px-3 py-2 text-right">{formatFCFA(r.detteTotale)}</td>
                <td className="px-3 py-2 text-right">{((r.detteTotale / r.besoinTotal) * 100).toFixed(1)} %</td>
                <td className="px-3 py-2 text-right text-[var(--color-azule-muted)]">—</td>
              </tr>
              <tr className="border-b border-[var(--color-azule-border)]/50">
                <td className="px-3 py-2">Fonds propres promoteur</td>
                <td className="px-3 py-2 text-right">{formatFCFA(r.fpPromoteurUsed)}</td>
                <td className="px-3 py-2 text-right">{((r.fpPromoteurUsed / r.besoinTotal) * 100).toFixed(1)} %</td>
                <td className="px-3 py-2 text-right font-semibold">{(partProm * 100).toFixed(1)} %</td>
              </tr>
              <tr className="border-b border-[var(--color-azule-border)]/50">
                <td className="px-3 py-2">Investisseurs</td>
                <td className="px-3 py-2 text-right">{formatFCFA(r.fpInvestisseursUsed)}</td>
                <td className="px-3 py-2 text-right">{((r.fpInvestisseursUsed / r.besoinTotal) * 100).toFixed(1)} %</td>
                <td className="px-3 py-2 text-right font-semibold">{(partInv * 100).toFixed(1)} %</td>
              </tr>
              <tr className="bg-[var(--color-azule-primary)]/5 font-semibold">
                <td className="px-3 py-2">TOTAL</td>
                <td className="px-3 py-2 text-right">{formatFCFA(r.besoinTotal)}</td>
                <td className="px-3 py-2 text-right">100 %</td>
                <td className="px-3 py-2 text-right">100 %</td>
              </tr>
            </tbody>
          </table>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3 rounded border border-[var(--color-azule-border)] bg-[var(--color-azule-bg)]/40">
              <div className="text-[10px] uppercase tracking-wider text-[var(--color-azule-muted)]">TRI fonds propres</div>
              <div className="text-sm font-semibold mt-1">{ratios.triFondsPropres !== null ? formatPct(ratios.triFondsPropres, 2) : "—"}</div>
            </div>
            <div className="p-3 rounded border border-[var(--color-azule-border)] bg-[var(--color-azule-bg)]/40">
              <div className="text-[10px] uppercase tracking-wider text-[var(--color-azule-muted)]">Multiple de sortie</div>
              <div className="text-sm font-semibold mt-1">{formatRatio(ratios.multipleSortie)}</div>
            </div>
            <div className="p-3 rounded border border-[var(--color-azule-border)] bg-[var(--color-azule-bg)]/40">
              <div className="text-[10px] uppercase tracking-wider text-[var(--color-azule-muted)]">Dette / FP total</div>
              <div className="text-sm font-semibold mt-1">{r.fondsPropresTotal > 0 ? formatRatio(r.detteTotale / r.fondsPropresTotal) : "—"}</div>
            </div>
            <div className="p-3 rounded border border-[var(--color-azule-border)] bg-[var(--color-azule-bg)]/40">
              <div className="text-[10px] uppercase tracking-wider text-[var(--color-azule-muted)]">FP excédentaires</div>
              <div className={"text-sm font-semibold mt-1 " + (r.fpExcess > 0 ? "text-[var(--color-azule-warning)]" : "")}>
                {r.fpExcess > 0 ? formatFCFA(r.fpExcess) : "Aucun"}
              </div>
            </div>
          </div>

          {r.fpExcess > 0 && (
            <div className="mt-3 p-2 rounded border border-[var(--color-azule-warning)]/40 bg-[var(--color-azule-warning)]/5 text-[11px] text-[var(--color-azule-warning)]">
              <strong>Excédent de fonds propres</strong> : {formatFCFA(r.fpExcess)} engagés mais non appelés. Soit ils restent chez les apporteurs (non injectés), soit ils renforcent la trésorerie du projet (à arbitrer).
            </div>
          )}
        </div>
      </Section>

      {/* CONVERGENCE */}
      <Section title="Convergence intérêts intercalaires">
        <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Seuil (écart relatif, en %)</label>
            <PctInput value={fin.convergence.seuilEcartPct} onChange={(v) => setConvergence({ seuilEcartPct: v })} min={0.001} max={1} />
          </div>
          <div>
            <label className="text-xs text-[var(--color-azule-muted)] block mb-1">Max itérations</label>
            <NumberInput value={fin.convergence.maxIterations} onChange={(v) => setConvergence({ maxIterations: v })} />
          </div>
        </div>
      </Section>

      {/* ÉCHÉANCIER */}
      <Section title="Échéancier annuel — dette bancaire">
        <table className="w-full text-xs">
          <thead className="bg-[var(--color-azule-bg)]">
            <tr>
              <th className="text-left px-3 py-2">Année</th>
              <th className="text-right px-3 py-2">Intérêts</th>
              <th className="text-right px-3 py-2">Principal</th>
              <th className="text-right px-3 py-2">Service dette</th>
              <th className="text-right px-3 py-2">Solde fin</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 15 }, (_, y) => {
              const mD = y * 12 + 1, mF = (y + 1) * 12;
              let int = 0, prin = 0, solde = 0;
              for (const t of r.tranches) for (const l of t.echeancier) if (l.mois >= mD && l.mois <= mF) { int += l.interet; prin += l.principal; solde = l.solde; }
              if (int === 0 && prin === 0 && solde === 0) return null;
              return (
                <tr key={y} className={y % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
                  <td className="px-3 py-1.5">A{y + 1}</td>
                  <td className="px-3 py-1.5 text-right">{formatFCFA(int)}</td>
                  <td className="px-3 py-1.5 text-right">{formatFCFA(prin)}</td>
                  <td className="px-3 py-1.5 text-right font-semibold">{formatFCFA(int + prin)}</td>
                  <td className="px-3 py-1.5 text-right text-[var(--color-azule-muted)]">{formatFCFA(solde)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Section>
    </div>
  );
}

function EquityTable({ lines, onUpdate, onRemove, engaged, used }: {
  lines: EquityLine[];
  onUpdate: (i: number, patch: Partial<EquityLine>) => void;
  onRemove: (i: number) => void;
  engaged: number;
  used: number;
}) {
  return (
    <table className="w-full text-xs">
      <thead className="bg-[var(--color-azule-bg)]">
        <tr>
          <th className="text-left px-2 py-2">Ligne</th>
          <th className="text-center px-2 py-2 w-32">Type</th>
          <th className="text-right px-2 py-2">Montant</th>
          <th className="text-right px-2 py-2 w-20">Décote %</th>
          <th className="w-8" />
        </tr>
      </thead>
      <tbody>
        {lines.map((fp, i) => (
          <tr key={fp.id} className={i % 2 === 0 ? "bg-white" : "bg-[var(--color-azule-bg)]/50"}>
            <td className="px-2 py-1">{fp.label}</td>
            <td className="px-2 py-1 text-center">
              <select value={fp.type} onChange={(e) => onUpdate(i, { type: e.target.value as EquityLine["type"] })} className="text-xs px-1 py-0.5 border rounded">
                <option value="cash">Cash</option>
                <option value="nature_terrain">Nature terrain</option>
                <option value="compte_courant">Compte courant</option>
              </select>
            </td>
            <td className="px-2 py-1"><NumberInput value={fp.montant} onChange={(v) => onUpdate(i, { montant: v })} /></td>
            <td className="px-2 py-1">{fp.type === "nature_terrain" ? <PctInput value={fp.decote ?? 0} onChange={(v) => onUpdate(i, { decote: v })} min={0} max={50} /> : <span className="text-xs text-[var(--color-azule-muted)] text-center block">—</span>}</td>
            <td className="px-2 py-1 text-center"><button onClick={() => onRemove(i)} className="text-[var(--color-azule-danger)]"><Trash2 className="w-3.5 h-3.5" /></button></td>
          </tr>
        ))}
        <tr className="bg-[var(--color-azule-primary)]/5 font-semibold">
          <td colSpan={2} className="px-2 py-2">TOTAL</td>
          <td className="px-2 py-2 text-right">
            <div>{formatFCFA(engaged)} <span className="text-[10px] font-normal text-[var(--color-azule-muted)]">engagé</span></div>
            <div className="text-[11px]">{formatFCFA(used)} <span className="text-[10px] font-normal text-[var(--color-azule-muted)]">utilisé</span></div>
          </td>
          <td colSpan={2} />
        </tr>
      </tbody>
    </table>
  );
}

function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="bg-white rounded border border-[var(--color-azule-border)] mb-4 overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--color-azule-border)] flex items-center justify-between">
        <h2 className="text-sm font-semibold">{title}</h2>
        {action}
      </div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

const fs = require('fs');
let s = fs.readFileSync('src/app/azule/views/FinancementView.tsx', 'utf8');

// 1. Import moteur capacité
if (!s.includes('computeDebtCapacity')) {
  s = s.replace(
    'import { computeFinancialResult } from "../../../lib/azule-engine/financial-result-engine";',
    'import { computeFinancialResult } from "../../../lib/azule-engine/financial-result-engine";\nimport { computeDebtCapacity } from "../../../lib/azule-engine/debt-capacity-engine";'
  );
}

// 2. Calcul capacité DSCR 1,30 pour l'hypothèse active (après le comparatif)
const anchorComparatif = '  if (!r || !ratios || !b) {';
const capaciteCode = `  // Capacité d'endettement — DSCR min 1,30 pour l'hypothèse active
  const detteCapacite = useMemo(() => {
    try {
      const proj = { ...project, financing: structuredClone(hyps.hypotheses[activeId].config) };
      return computeDebtCapacity(proj as any, { dscrMin: 1.30, detteNecessaire: (project as any)?.financing ? undefined : undefined });
    } catch { return null; }
  }, [project.budget, project.surfaces, project.exploitation, project.fiscal, project.ratios, hyps, activeId]);

  if (!r || !ratios || !b) {`;
if (!s.includes('detteCapacite')) {
  s = s.replace(anchorComparatif, capaciteCode);
}

// 3. Section UI après RESULTATS HYPOTHESE ACTIVE, avant DETAIL
const anchorDetail = '      {/* DETAIL HYPOTHESE ACTIVE */}';
const section = `      {/* DETTE A CONTRACTER — DSCR MIN 1,30 */}
      <Section title={"Dette à contracter — DSCR min 1,30 — " + activeId}>
        {detteCapacite ? (
          <div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-4">
              <KpiCard label="DSCR min actuel" value={Number.isFinite(ratios.dscrMin) ? ratios.dscrMin.toFixed(2) : "—"} tone={ratios.dscrMin >= 1.30 ? "success" : "warning"} />
              <KpiCard label="DSCR min cible" value="1,30" />
              <KpiCard label="Dette à contracter (max sous DSCR 1,30)" value={detteCapacite.detteMax} unit="FCFA" tone="success" />
              <KpiCard label="Dette utilisée actuelle" value={r.detteTotale} unit="FCFA" />
              <KpiCard label="Part dette max" value={(detteCapacite.partDetteMax * 100).toFixed(1) + " %"} />
              <KpiCard label="Écart vs actuelle" value={detteCapacite.detteMax - r.detteTotale} unit="FCFA" tone={detteCapacite.detteMax - r.detteTotale >= 0 ? "success" : "danger"} />
              <KpiCard label="Année(s) limitante(s)" value={detteCapacite.anneesLimitantes.length > 0 ? "A" + detteCapacite.anneesLimitantes.join(", A") : "—"} />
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

      {/* DETAIL HYPOTHESE ACTIVE */}`;
if (!s.includes('Dette à contracter')) {
  s = s.replace(anchorDetail, section);
}
fs.writeFileSync('src/app/azule/views/FinancementView.tsx', s);
console.log('✅ FinancementView patchée — DSCR 1,30 + dette à contracter');

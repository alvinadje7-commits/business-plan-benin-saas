const fs = require('fs');
let s = fs.readFileSync('src/app/azule/views/FinancementView.tsx', 'utf8');
const anchor = '      {/* CARTE CENTRALISEE */}';
const banner = `      {/* ALERTE FP INSUFFISANTS — explique le plateau du slider */}
      {r.alertes?.filter((a) => a.code === "FP_INSUFFISANTS").map((a, i) => (
        <div key={i} className="bg-[var(--color-azule-warning)]/10 border border-[var(--color-azule-warning)]/40 rounded p-3 mb-3 text-xs">
          <strong>⚠ FP insuffisants — slider en plateau :</strong> {a.message}. Dette bloquée à {formatFCFA(r.besoinTotal - (apportEngage + invEngage))} = Besoin - FP engagés. Pour rendre le slider dynamique sur toute la plage, augmente l'apport ou l'investisseur, ou monte la part dette au-dessus de {((1 - (apportEngage + invEngage) / Math.max(1, r.besoinTotal)) * 100).toFixed(1)} %.
        </div>
      ))}
      {/* CARTE CENTRALISEE */}`;
if (!s.includes(anchor)) { console.log('⚠️ ancre non trouvée'); process.exit(1); }
if (s.includes('FP_INSUFFISANTS')) { console.log('⚠️ déjà patché'); process.exit(0); }
s = s.replace(anchor, banner);
fs.writeFileSync('src/app/azule/views/FinancementView.tsx', s);
console.log('✅ FinancementView patchée — alerte FP visible');

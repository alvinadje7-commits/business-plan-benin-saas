const fs = require('fs');
let s = fs.readFileSync('src/app/azule/views/FinancementView.tsx', 'utf8');
const before = s;

// 1) Carte centrale besoin total : uniquement libellé + montant, aucun commentaire / recap
s = s.replace(
  /      \{\/\* CARTE CENTRALISEE \*\/\}[\s\S]*?      \{\/\* SELECTEUR 3 HYPOTHESES \*\/\}/,
  `      {/* CARTE CENTRALISEE */}
      <div className="bg-white rounded border-2 border-[var(--color-azule-primary)]/30 p-4 mb-4">
        <div className="text-xs font-semibold tracking-wide text-[var(--color-azule-muted)]">BESOIN TOTAL À FINANCER — {activeId}</div>
        <div className="text-2xl font-bold tabular">{formatFCFA(r.besoinTotal)}</div>
      </div>

      {/* SELECTEUR 3 HYPOTHESES */}`
);

// 2) Cartes H1 / H2 / H3 : ultra simples — libellé + besoin total, sans Apport / Dette / Investisseur / TRI / Capital / Horizon
s = s.replace(
  /              <div className="text-\[11px\] text-\[var\(--color-azule-muted\)\] mt-1">\{h\.description\}<\/div>[\s\S]*?              \{id !== 'H1' && <div className="text-\[11px\] mt-2[\s\S]*?<\/div>\}/,
  `              <div className="text- text-[var(--color-azule-muted)] mt-1">{h.description}</div>
              <div className="text-xl font-bold tabular mt-2">{formatFCFA(comparatif[id] ? comparatif[id].financing.besoinTotal : r.besoinTotal)}</div>`
);

// 3) Sous le curseur part dette : ligne live calculée par le moteur pour prouver que ça bouge
s = s.replace(
  /              <input type="range" min=\{0\} max=\{0\.80\} step=\{0\.01\} value=\{fin\.partDette\} disabled=\{activeId === 'H2'\} onChange=\{\(e\) => setPartDette\(Number\(e\.target\.value\)\)\} className="w-full" \/>/,
  `              <input type="range" min={0} max={0.80} step={0.01} value={fin.partDette} disabled={activeId === 'H2'} onChange={(e) => setPartDette(Number(e.target.value))} className="w-full" />
              <div className="text-xs mt-1">Dette utilisée : <strong>{formatFCFA(r.detteTotale)}</strong> · FP utilisé : <strong>{formatFCFA(r.fondsPropresTotal)}</strong></div>`
);

if (s === before) console.log('⚠️ rien changé — vérifie le fichier');
else { fs.writeFileSync('src/app/azule/views/FinancementView.tsx', s); console.log('✅ FinancementView simplifié'); }

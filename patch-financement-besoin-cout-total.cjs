const fs = require('fs');
function patch(path, fn) {
  let s = fs.readFileSync(path, 'utf8');
  const before = s;
  s = fn(s);
  if (s === before) console.log('⚠️  ' + path + ' : rien changé');
  else { fs.writeFileSync(path, s); console.log('✅ ' + path); }
}

// 1) BUDGET : expose coutTotalProjet
patch('src/lib/azule-engine/budget-engine.ts', (s) => {
  s = s.replace(
    '  besoinBase: number;\n  totalAdditionnels: number;',
    '  besoinBase: number;\n  totalAdditionnels: number;\n  coutTotalProjet: number;'
  );
  s = s.replace(
    '  const besoinBase = totalGeneralTTC + totalAdditionnels;',
    '  const besoinBase = totalGeneralTTC + totalAdditionnels;\n  // Coût total du projet (Budget) = référence unique pour le financement\n  const coutTotalProjet = totalGeneralTTC + aleasTTC + foncierTotalTTC;'
  );
  s = s.replace(
    '    fraisBancaires, besoinBase, totalAdditionnels,',
    '    fraisBancaires, besoinBase, totalAdditionnels, coutTotalProjet,'
  );
  return s;
});

// 2) FINANCEMENT : besoinTotal = coutTotalProjet pour les 3 hypothèses
patch('src/lib/azule-engine/financing-engine.ts', (s) => {
  s = s.replace(
    '  let besoinTotal = budget.besoinBase;',
    '  // Besoin à financer = Coût total du projet (Budget) — identique pour H1 / H2 / H3\n  let besoinTotal = (budget as any).coutTotalProjet ?? budget.besoinBase;'
  );
  s = s.replace(
    '    besoinTotal = budget.besoinBase + interetsPrev;',
    '    // Fixe : on ne rajoute plus Autres ni intérêts intercalaires au besoin\n    besoinTotal = (budget as any).coutTotalProjet ?? budget.besoinBase;'
  );
  return s;
});

// 3) VUE : carte KPI épurée — plus de commentaires
patch('src/app/azule/views/FinancementView.tsx', (s) => {
  // Supprime la ligne de décomposition
  s = s.replace(
    /            <div className="text-\[11px\] text-\[var\(--color-azule-muted\)\]">Coût total projet.*?\n/g,
    ''
  );
  s = s.replace(
    /            <div className="text-\[11px\][\s\S]*?calculé en temps réel<\/div>\n/g,
    ''
  );
  // Remplace le bloc de droite (Apport / Dette / Investisseur / Écart) par rien
  // On repère le bloc <div className="text-xs"> ... Écart sources / emplois ... </div> dans la carte centralisée
  s = s.replace(
    /          <div className="text-xs">\n            <div>Apport engagé[\s\S]*?Écart sources \/ emplois : <strong>\{formatFCFA\(r\.sourcesEmplois\.ecart\)\}<\/strong><\/div>\n          <\/div>/,
    '          <div className="text-xs text-[var(--color-azule-muted)]">Égal au coût total du projet — Budget</div>'
  );
  return s;
});

// 4) TESTS : besoinTotal doit être coutTotalProjet (~27,9 Mds), plus 30-33 Mds
patch('src/lib/azule-engine/__tests__/financing-convergence.spec.ts', (s) => {
  s = s.replace('expect(result.besoinTotal).toBeGreaterThan(30000000000);', 'expect(result.besoinTotal).toBeGreaterThan(27000000000);');
  s = s.replace('expect(result.besoinTotal).toBeLessThan(33000000000);', 'expect(result.besoinTotal).toBeLessThan(29000000000);');
  s = s.replace('expect(result.interetsIntercalaires).toBeLessThan(budget.besoinBase * 0.10);', 'expect(result.interetsIntercalaires).toBeLessThan((budget as any).coutTotalProjet * 0.10);');
  return s;
});
console.log('Done');

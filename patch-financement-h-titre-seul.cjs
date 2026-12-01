const fs = require('fs');
let s = fs.readFileSync('src/app/azule/views/FinancementView.tsx', 'utf8');
const before = s;

// Cartes H1 / H2 / H3 : uniquement le titre — on supprime description + montant besoin total
s = s.replace(
  /              <div className="text-\[11px\] text-\[var\(--color-azule-muted\)\] mt-1">\{h\.description\}<\/div>\n              <div className="text-xl font-bold tabular mt-2">\{formatFCFA\(comparatif\[id\] \? comparatif\[id\]\.financing\.besoinTotal : r\.besoinTotal\)\}<\/div>\n/,
  ''
);

if (s === before) console.log('⚠️ rien changé — vérifie le fichier');
else { fs.writeFileSync('src/app/azule/views/FinancementView.tsx', s); console.log('✅ Cartes H1/H2/H3 = titre seul'); }

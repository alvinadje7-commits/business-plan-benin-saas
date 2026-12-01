const fs = require('fs');
// 1) CSS global AZULÉ : montants sur une ligne, police réduite
let css = fs.readFileSync('src/index.css', 'utf8');
if (!css.includes('montants-une-ligne')) {
  css += `
/* montants-une-ligne : montants compta toujours sur une ligne, quitte à réduire la police */
.azule-scope td[class*="text-right"], .azule-scope th[class*="text-right"] { white-space: nowrap; font-size: 11px; }
.azule-scope td.tabular, .azule-scope .tabular { white-space: nowrap; }
.azule-scope table { font-variant-numeric: tabular-nums; }
`;
  fs.writeFileSync('src/index.css', css);
  console.log('✅ src/index.css');
} else console.log('⚠️ CSS déjà présent');

// 2) KpiCard : montant sur une ligne, police réduite
let kpi = fs.readFileSync('src/app/azule/components/ui/KpiCard.tsx', 'utf8');
const before = kpi;
kpi = kpi.replace(
  '        <div className="mt-1.5 text-sm lg:text-base font-semibold text-[var(--color-azule-text)] tabular">',
  '        <div className="mt-1.5 text- lg:text-sm font-semibold text-[var(--color-azule-text)] tabular whitespace-nowrap overflow-hidden">'
);
if (kpi !== before) { fs.writeFileSync('src/app/azule/components/ui/KpiCard.tsx', kpi); console.log('✅ KpiCard'); }
else console.log('⚠️ KpiCard : rien changé');

// 3) FinancementView + BudgetView + EtatsFinanciers : cellules montant déjà text-right, le CSS s'en occupe.
// On réduit aussi les gros montants des cartes centrales (2xl -> xl) pour rester sur une ligne
let fin = fs.readFileSync('src/app/azule/views/FinancementView.tsx', 'utf8');
let finBefore = fin;
fin = fin.replace('        <div className="text-2xl font-bold tabular">', '        <div className="text-xl font-bold tabular whitespace-nowrap">');
if (fin !== finBefore) { fs.writeFileSync('src/app/azule/views/FinancementView.tsx', fin); console.log('✅ FinancementView carte centrale'); }

let bud = fs.readFileSync('src/app/azule/views/BudgetView.tsx', 'utf8');
let budBefore = bud;
bud = bud.replace('className="text-2xl font-bold tabular', 'className="text-xl font-bold tabular whitespace-nowrap');
if (bud !== budBefore) { fs.writeFileSync('src/app/azule/views/BudgetView.tsx', bud); console.log('✅ BudgetView carte centrale'); }
console.log('Done');

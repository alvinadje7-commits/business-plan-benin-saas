const fs = require('fs');
function patch(path, fn) {
  let s = fs.readFileSync(path, 'utf8');
  const b = s; s = fn(s);
  if (s === b) console.log('⚠️ ' + path + ' : rien changé');
  else { fs.writeFileSync(path, s); console.log('✅ ' + path); }
}

// 1) FORMAT COMPTA — partagé
fs.writeFileSync('src/shared/format.ts', `/**
 * Formatage comptabilité — partagé entre SaaS Bénin et AZULÉ.
 * 1 234 567 FCFA -> "1 234 567 FCFA"
 * -1 234 567 FCFA -> "(1 234 567 FCFA)" (parenthèses, norme comptable)
 * 0 -> "0 FCFA"
 */
function formatAbs(n, decimals = 0) {
  return Math.abs(n).toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).replace(/[\\u202F\\u00A0]/g, ' ');
}
export function formatNombreCompta(n, decimals = 0) {
  if (!Number.isFinite(n)) return '—';
  const f = formatAbs(n, decimals);
  return n < 0 ? '(' + f + ')' : f;
}
export const formatCompta = formatNombreCompta;
export function formatFCFA(n, opts = {}) {
  if (!Number.isFinite(n)) return '—';
  if (opts.compact) {
    const abs = Math.abs(n);
    let core = '';
    if (abs >= 1_000_000_000) core = (abs / 1_000_000_000).toFixed(2).replace('.', ',') + ' Md FCFA';
    else if (abs >= 1_000_000) core = (abs / 1_000_000).toFixed(2).replace('.', ',') + ' M FCFA';
    else if (abs >= 1_000) core = (abs / 1_000).toFixed(1).replace('.', ',') + ' k FCFA';
    else core = formatAbs(n) + ' FCFA';
    if (n < 0) return '(' + core + ')';
    if (opts.signed && n > 0) return '+' + core;
    return core;
  }
  const f = formatAbs(n, 0);
  if (n < 0) return '(' + f + ' FCFA)';
  if (opts.signed && n > 0) return '+' + f + ' FCFA';
  return f + ' FCFA';
}
export function formatPct(n, decimals = 2) {
  const f = Math.abs(n * 100).toFixed(decimals).replace('.', ',');
  return n < 0 ? '(' + f + ' %)' : f + ' %';
}
export function formatRatio(n, decimals = 2) {
  if (!Number.isFinite(n)) return '—';
  const f = Math.abs(n).toFixed(decimals).replace('.', ',');
  return n < 0 ? '(' + f + '×)' : f + '×';
}
`);
console.log('✅ src/shared/format.ts');

// 2) BudgetView — NumberInput / PctInput vides quand 0 + select au focus
patch('src/app/azule/views/BudgetView.tsx', (s) => {
  s = s.replace('import { formatFCFA } from "../../../shared/format";', 'import { formatFCFA, formatNombreCompta } from "../../../shared/format";');
  s = s.replace(
    '      value={value ?? 0}\n      onChange={(e) => onChange(Number(e.target.value))}',
    '      value={value === null || value === 0 ? \'\' : value}\n      placeholder="0"\n      onFocus={(e) => e.target.select()}\n      onChange={(e) => onChange(e.target.value === \'\' ? 0 : Number(e.target.value))}'
  );
  s = s.replace(
    '        value={(value * 100).toFixed(2)}\n        onChange={(e) => onChange(Number(e.target.value) / 100)}',
    '        value={value === 0 ? \'\' : (value * 100).toFixed(2)}\n        placeholder="0"\n        onFocus={(e) => e.target.select()}\n        onChange={(e) => onChange(e.target.value === \'\' ? 0 : Number(e.target.value) / 100)}'
  );
  s = s.replace('b.coutParM2Travaux.toLocaleString("fr-FR")', 'formatNombreCompta(b.coutParM2Travaux)');
  s = s.replace('b.coutParM2.toLocaleString("fr-FR")', 'formatNombreCompta(b.coutParM2)');
  return s;
});

// 3) FinancementView — NumberInput / PctInput vides quand 0 + select au focus
patch('src/app/azule/views/FinancementView.tsx', (s) => {
  s = s.replace(
    '<input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))}',
    '<input type="number" value={value === 0 ? \'\' : value} placeholder="0" onFocus={(e) => e.target.select()} onChange={(e) => onChange(e.target.value === \'\' ? 0 : Number(e.target.value))}'
  );
  s = s.replace(
    '<input type="number" step="0.01" min={min} max={max} value={(value * 100).toFixed(2)}\n        onChange={(e) => onChange(Number(e.target.value) / 100)}',
    '<input type="number" step="0.01" min={min} max={max} value={value === 0 ? \'\' : (value * 100).toFixed(2)} placeholder="0" onFocus={(e) => e.target.select()}\n        onChange={(e) => onChange(e.target.value === \'\' ? 0 : Number(e.target.value) / 100)}'
  );
  return s;
});

// 4) ExploitationView — 3 champs kiosques vides quand 0
patch('src/app/azule/views/ExploitationView.tsx', (s) => {
  s = s.replace('value={k.loyerMensuel ?? 0}', 'value={k.loyerMensuel ? k.loyerMensuel : \'\'} placeholder="0" onFocus={(e) => e.target.select()}');
  s = s.replace('value={k.caMensuelEstime ?? 0}', 'value={k.caMensuelEstime ? k.caMensuelEstime : \'\'} placeholder="0" onFocus={(e) => e.target.select()}');
  s = s.replace('value={k.margeExploitationPct ?? 0.6}', 'value={k.margeExploitationPct ? k.margeExploitationPct : \'\'} placeholder="0" onFocus={(e) => e.target.select()}');
  return s;
});

// 5) ProgrammeView — surface vide quand 0
patch('src/app/azule/views/ProgrammeView.tsx', (s) => {
  s = s.replace('value={l.surfaceM2} min={0}', 'value={l.surfaceM2 === 0 ? \'\' : l.surfaceM2} placeholder="0" onFocus={(e) => e.target.select()} min={0}');
  return s;
});

// 6) EtatsFinanciersView — plus de compact, format compta plein partout
patch('src/app/azule/views/EtatsFinanciersView.tsx', (s) => {
  return s.replaceAll(', { compact: true }', '');
});

// 7) KpiCard — nombres non-FCFA aussi en format compta (parenthèses pour négatifs)
patch('src/app/azule/components/ui/KpiCard.tsx', (s) => {
  s = s.replace('import { formatFCFA } from "../../../../shared/format";', 'import { formatFCFA, formatNombreCompta } from "../../../../shared/format";');
  s = s.replace('value.toLocaleString("fr-FR", { maximumFractionDigits: 2 })', 'formatNombreCompta(value, 2)');
  return s;
});
console.log('Done');

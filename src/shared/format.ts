/**
 * Formatage comptabilité — partagé entre SaaS Bénin et AZULÉ.
 * 1 234 567 FCFA -> "1 234 567 FCFA"
 * -1 234 567 FCFA -> "(1 234 567 FCFA)" (parenthèses, norme comptable)
 * 0 -> "0 FCFA"
 */
function formatAbs(n: number, decimals = 0): string {
  return Math.abs(n).toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).replace(/[  ]/g, ' ');
}
export function formatNombreCompta(n: number, decimals = 0): string {
  if (!Number.isFinite(n)) return '—';
  const f = formatAbs(n, decimals);
  return n < 0 ? '(' + f + ')' : f;
}
export const formatCompta = formatNombreCompta;
export function formatFCFA(n: number, opts: { compact?: boolean; signed?: boolean } = {}): string {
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
export function formatPct(n: number, decimals = 2): string {
  const f = Math.abs(n * 100).toFixed(decimals).replace('.', ',');
  return n < 0 ? '(' + f + ' %)' : f + ' %';
}
export function formatRatio(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return '—';
  const f = Math.abs(n).toFixed(decimals).replace('.', ',');
  return n < 0 ? '(' + f + '×)' : f + '×';
}

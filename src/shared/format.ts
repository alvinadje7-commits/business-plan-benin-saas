/**
 * Formatage FCFA — partagé entre SaaS Bénin et AZULÉ.
 * 1 234 567 FCFA → "1 234 567 FCFA"
 * 1 234 567 890 FCFA → "1,23 Md FCFA"
 */
export function formatFCFA(n: number, opts: { compact?: boolean; signed?: boolean } = {}): string {
  if (!Number.isFinite(n)) return '—';
  const sign = n < 0 ? '-' : opts.signed ? '+' : '';
  const abs = Math.abs(n);
  if (opts.compact) {
    if (abs >= 1_000_000_000) return sign + (abs / 1_000_000_000).toFixed(2).replace('.', ',') + ' Md FCFA';
    if (abs >= 1_000_000)     return sign + (abs / 1_000_000).toFixed(2).replace('.', ',') + ' M FCFA';
    if (abs >= 1_000)         return sign + (abs / 1_000).toFixed(1).replace('.', ',') + ' k FCFA';
  }
  return sign + Math.round(abs).toLocaleString('fr-FR').replace(/ /g, ' ') + ' FCFA';
}

export function formatPct(n: number, decimals = 2): string {
  return (n * 100).toFixed(decimals).replace('.', ',') + ' %';
}

export function formatRatio(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return '—';
  return n.toFixed(decimals).replace('.', ',') + '×';
}

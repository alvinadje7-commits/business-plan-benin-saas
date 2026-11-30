export function computeIRR(cashflows: number[], tolerance = 1e-6, maxIter = 200): number | null {
  const npv = (rate: number) =>
    cashflows.reduce((s, cf, t) => s + cf / Math.pow(1 + rate, t), 0);

  let lo = -0.99;
  let hi = 2.0;
  if (npv(lo) * npv(hi) > 0) return null;

  for (let i = 0; i < maxIter; i++) {
    const mid = (lo + hi) / 2;
    const v = npv(mid);
    if (Math.abs(v) < tolerance) return mid;
    if (npv(lo) * v < 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

export function computeNPV(cashflows: number[], rate: number): number {
  return cashflows.reduce((s, cf, t) => s + cf / Math.pow(1 + rate, t), 0);
}

export function computePayback(cashflows: number[]): number {
  if (cashflows.length === 0) return Infinity;
  // L'investissement initial est cashflows[0] (negatif). S'il est deja >= 0, payback = 0.
  let cumul = cashflows[0];
  if (cumul >= 0) return 0;
  for (let y = 1; y < cashflows.length; y++) {
    const prev = cumul;
    cumul += cashflows[y];
    if (cumul >= 0 && prev < 0) {
      const fraction = Math.abs(prev) / (cumul - prev);
      return y - 1 + fraction;
    }
  }
  return Infinity;
}

export function computePaybackActualise(cashflows: number[], rate: number): number {
  const discounted = cashflows.map((cf, t) => cf / Math.pow(1 + rate, t));
  return computePayback(discounted);
}

export function computeDSCR(ebitda: number[], serviceDette: number[]): number[] {
  return ebitda.map((e, i) => {
    const svc = serviceDette[i] ?? 0;
    if (svc <= 0) return Infinity;
    return e / svc;
  });
}

export function computeLLCR(
  cfads: number[],
  detteInitiale: number,
  tauxDette: number,
  dureeDetteAnnees: number,
): number {
  if (detteInitiale <= 0) return Infinity;
  let pv = 0;
  for (let t = 1; t <= dureeDetteAnnees; t++) {
    pv += (cfads[t] ?? 0) / Math.pow(1 + tauxDette, t);
  }
  return pv / detteInitiale;
}

export function computeAnneeBascule(resultatsNets: number[]): number {
  if (resultatsNets.length === 0) return 0;
  if (resultatsNets[0] > 0) return 1;
  for (let i = 1; i < resultatsNets.length; i++) {
    if (resultatsNets[i] > 0 && resultatsNets[i - 1] < 0) return i + 1;
  }
  return 0;
}

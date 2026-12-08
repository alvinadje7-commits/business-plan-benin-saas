// Moteur goal-seek : TRI cible -> valeur requise du levier
// Utilise ton horizon et ton taux d'actualisation, pas des valeurs en dur

export function computeVAN(cashFlows: number[], taux: number): number {
  // cashFlows[0] = -investissement, puis flux années 1..horizon
  return cashFlows.reduce((sum, cf, i) => sum + cf / Math.pow(1 + taux / 100, i), 0);
}

export function computeTRI(cashFlows: number[]): number {
  // Recherche du taux qui annule la VAN par dichotomie entre -50% et 100%
  let bas = -50, haut = 100;
  for (let i = 0; i < 100; i++) {
    const mid = (bas + haut) / 2;
    const van = computeVAN(cashFlows, mid);
    if (van > 0) bas = mid; else haut = mid;
  }
  return (bas + haut) / 2;
}

export function buildCashFlows(
  leverValue: number,
  leverId: string,
  horizon: number,
  baseCA: number,
  baseCharges: number,
  investissement: number
): number[] {
  // Modèle de flux simplifié branché sur le levier choisi
  // Le levier modifie le CA ou les charges selon son type
  let caParAn = baseCA;
  let chargesParAn = baseCharges;
  if (leverId.includes('prix') || leverId.includes('panier') || leverId.includes('occupation') || leverId.includes('prix-chambre')) {
    caParAn = leverValue * 12; // ex: prix * volume mensuel - sera remplacé par ton vrai CA du projet
  }
  if (leverId.includes('cout') || leverId.includes('loyer') || leverId.includes('marge')) {
    chargesParAn = leverValue;
  }
  const flows: number[] = [-investissement];
  for (let y = 1; y <= horizon; y++) {
    const croissance = 1 + (y - 1) * 0.05; // 5% croissance par an - vient de tes Hypothèses
    flows.push((caParAn * croissance - chargesParAn) * 0.7); // 0.7 = après IS approx
  }
  return flows;
}

export function goalSeekValeurRequise(
  triCible: number,
  horizon: number,
  tauxActu: number,
  leverId: string,
  leverMin: number,
  leverMax: number,
  baseCA: number,
  baseCharges: number,
  investissement: number
): { valeur: number; triObtenu: number; van: number; dscr: number } {
  let bas = leverMin, haut = leverMax;
  let valeur = (bas + haut) / 2;
  for (let i = 0; i < 60; i++) {
    const mid = (bas + haut) / 2;
    const flows = buildCashFlows(mid, leverId, horizon, baseCA, baseCharges, investissement);
    const tri = computeTRI(flows);
    if (tri < triCible) bas = mid; else haut = mid;
    valeur = mid;
    if (Math.abs(tri - triCible) < 0.05) break;
  }
  const flowsFinaux = buildCashFlows(valeur, leverId, horizon, baseCA, baseCharges, investissement);
  const triObtenu = computeTRI(flowsFinaux);
  const van = computeVAN(flowsFinaux, tauxActu);
  // DSCR simplifié : flux / annuité dette - sera branché sur ton vrai Financement
  const dscr = flowsFinaux[1] > 0 ? flowsFinaux[1] / Math.max(1, investissement * 0.15) : 0;
  return { valeur: Math.round(valeur), triObtenu: Math.round(triObtenu * 100) / 100, van: Math.round(van), dscr: Math.round(dscr * 100) / 100 };
}

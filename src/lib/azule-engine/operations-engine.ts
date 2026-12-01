import type { ExploitationConfig } from "../../app/azule/types";

export interface OperationsResult {
  caParPoleParAnnee: Record<"hotel" | "parc" | "evenementiel" | "restauration", number[]>;
  caTotalParAnnee: number[];
  cogsParAnnee: number[];
  chargesNonRepartiesParAnnee: number[];
  gopParAnnee: number[];
  ebitdaParAnnee: number[];
  ffeReserveParAnnee: number[];
  margeGopParAnnee: number[];
  margeEbitdaParAnnee: number[];
}

export function computeOperations(exploitation: ExploitationConfig, nombreAnnees = 15): OperationsResult {
  const hotel: number[] = [], parc: number[] = [], evenementiel: number[] = [], restauration: number[] = [];
  const caTotal: number[] = [], cogs: number[] = [], charges: number[] = [], gop: number[] = [], ebitda: number[] = [];
  const ffe: number[] = [], mgop: number[] = [], mebitda: number[] = [];

  for (let y = 0; y < nombreAnnees; y++) {
    const inflPrix = Math.pow(1 + exploitation.hotel.inflationPrixPct, y);
    const inflCharges = Math.pow(1 + exploitation.charges.inflationChargesPct, y);

    // ─── CA Hôtel ───
    const occ = exploitation.hotel.occupationParAnnee[Math.min(y, exploitation.hotel.occupationParAnnee.length - 1)];
    let chambresBrut = 0;
    for (const rt of exploitation.hotel.roomTypes) chambresBrut += rt.nombre * occ * 365 * rt.prixMoyenNuit * inflPrix;
    const nuitees = exploitation.hotel.roomTypes.reduce((s, rt) => s + rt.nombre * occ * 365, 0);
    const caPdj = nuitees * exploitation.hotel.petitDejeunerPct * exploitation.hotel.petitDejeunerPrix * inflPrix;
    const caExtras = chambresBrut * exploitation.hotel.extrasPct;
    const caHotelNet = (chambresBrut + caPdj + caExtras) * (1 - exploitation.hotel.commissionsIntermediairesPct);

    // ─── CA Parc ───
    const freq = exploitation.parc.frequentationParAnnee[Math.min(y, exploitation.parc.frequentationParAnnee.length - 1)];
    const mixA = exploitation.parc.mixAdultesPct;
    const mixG = (exploitation.parc as any).mixGroupesPct ?? 0.15;
    const mixE = 1 - mixA - mixG;
    const caParc = freq * (mixA * exploitation.parc.tarifAdulte + mixE * exploitation.parc.tarifEnfant + mixG * exploitation.parc.tarifGroupe) * inflPrix
                 + freq * exploitation.parc.depenseAnnexeParVisiteur * inflPrix;

    // ─── CA Événementiel ───
    const ev = exploitation.evenementiel;
    const caEvent = (ev.nbEvenementsAn * ev.tarifNef * ev.tauxRemplissageNef
      + ev.nbEvenementsAn * 0.4 * ev.tarifSalleReunion * ev.tauxRemplissageSalles * 2
      + ev.nbEvenementsAn * 0.3 * ev.tarifSalleFormation * ev.tauxRemplissageSalles * 3
      + ev.nbEvenementsAn * ev.couvertsTraiteurPct * ((ev as any).nbCouvertsMoyenParEvenement ?? 200) * ev.ticketMoyenTraiteur) * inflPrix;

    // ─── CA Restauration ───
    const r = exploitation.restauration;
    const joursResto = (r as any).joursOuvertureAn ?? 340;
    const caResto = (r.couvertsJourRestaurant * joursResto * r.ticketMoyenRestaurant
      + r.couvertsJourDeck * joursResto * r.ticketMoyenDeck
      + r.couvertsJourFoodCourt * joursResto * r.ticketMoyenFoodCourt) * inflPrix;
    const caKiosques = r.kiosques.reduce((s, k) => {
      if (k.mode === "location") return s + (k.loyerMensuel ?? 0) * 12;
      return s + (k.caMensuelEstime ?? 0) * 12 * (k.margeExploitationPct ?? 0.6);
    }, 0);
    const caRestoTotal = caResto + caKiosques;

    const ca = caHotelNet + caParc + caEvent + caRestoTotal;

    // COGS départementaux
    const cogsTotal = caHotelNet * ((exploitation.hotel as any).cogsPct ?? 0.12) + caParc * ((exploitation.parc as any).cogsPct ?? 0.15) + caEvent * ((ev as any).cogsPct ?? 0.30) + caRestoTotal * ((r as any).cogsPct ?? 0.32);

    // Charges non réparties
    const masseSal = exploitation.charges.masseSalariale
      .reduce((s, p) => s + p.effectif * p.salaireAnnuelBrut * (1 + p.chargesPct), 0) * inflCharges;
    const chargesNonRep = masseSal
      + exploitation.charges.energieAnnuelle * inflCharges
      + exploitation.charges.eauAnnuelle * inflCharges
      + exploitation.charges.produitsTraitementParcAnnee * inflCharges
      + ca * exploitation.charges.assurancesPctCA
      + ca * exploitation.charges.taxesPctCA
      + ca * exploitation.charges.marketingPctCA;

    const gopY = ca - cogsTotal - chargesNonRep;
    const ebitdaY = gopY - ca * exploitation.charges.redevanceGestionPctCA;

    hotel.push(caHotelNet); parc.push(caParc); evenementiel.push(caEvent); restauration.push(caRestoTotal);
    caTotal.push(ca); cogs.push(cogsTotal); charges.push(chargesNonRep);
    gop.push(gopY); ebitda.push(ebitdaY);
    ffe.push(ca * exploitation.charges.ffeReservePctCA);
    mgop.push(ca > 0 ? gopY / ca : 0);
    mebitda.push(ca > 0 ? ebitdaY / ca : 0);
  }

  return { caParPoleParAnnee: { hotel, parc, evenementiel, restauration }, caTotalParAnnee: caTotal, cogsParAnnee: cogs, chargesNonRepartiesParAnnee: charges, gopParAnnee: gop, ebitdaParAnnee: ebitda, ffeReserveParAnnee: ffe, margeGopParAnnee: mgop, margeEbitdaParAnnee: mebitda };
}

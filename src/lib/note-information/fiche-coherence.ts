export interface FicheCoherenceInput {
  nomProjet: string;
  secteur: string;
  variante: string;
  pays: string;
  ville: string;
  caAnnuel: number;
  investissementTotal: number;
  montantFinancement: number;
  dureeMois: number;
  differeMois: number;
  taux: number;
  apport: number;
  triCible: number;
}
export interface FicheCoherence extends FicheCoherenceInput {
  devise: string;
  fiscalite: string;
}
export function getFiscalitePays(pays: string): string {
  if (pays === "Bénin") return "IS 30%, TVA 18%, CNSS 20%, Droit OHADA, XOF";
  if (pays === "Sénégal") return "IS 30%, TVA 18%, Droit OHADA, XOF";
  if (pays === "Côte d'Ivoire") return "IS 25%, TVA 18%, Droit OHADA, XOF";
  if (pays === "Togo") return "IS 27%, TVA 18%, Droit OHADA, XOF";
  return "Droit OHADA, XOF, fiscalité à confirmer";
}
export function buildFicheCoherence(input: FicheCoherenceInput): FicheCoherence {
  return {
    nomProjet: input.nomProjet,
    secteur: input.secteur,
    variante: input.variante,
    pays: input.pays,
    ville: input.ville,
    caAnnuel: input.caAnnuel,
    investissementTotal: input.investissementTotal,
    montantFinancement: input.montantFinancement,
    dureeMois: input.dureeMois,
    differeMois: input.differeMois,
    taux: input.taux,
    apport: input.apport,
    triCible: input.triCible,
    devise: "XOF",
    fiscalite: getFiscalitePays(input.pays)
  };
}
export function buildFicheTexte(fiche: FicheCoherence): string {
  return "Projet : " + fiche.nomProjet + " | Secteur : " + fiche.secteur + " | Variante : " + fiche.variante + " | Pays : " + fiche.pays + " | Ville : " + fiche.ville + " | CA annuel : " + fiche.caAnnuel + " XOF | Investissement : " + fiche.investissementTotal + " XOF | Financement : " + fiche.montantFinancement + " XOF | Durée : " + fiche.dureeMois + " mois | Différé : " + fiche.differeMois + " mois | Taux : " + fiche.taux + "% | Apport : " + fiche.apport + " XOF | TRI cible : " + fiche.triCible + "% | Fiscalité : " + fiche.fiscalite;
}
export function checkCoherenceFiche(fiche: FicheCoherence): string[] {
  const erreurs: string[] = [];
  if (!fiche.nomProjet) erreurs.push("Nom de projet manquant");
  if (!fiche.secteur) erreurs.push("Secteur manquant");
  if (!fiche.pays) erreurs.push("Pays manquant");
  if (fiche.montantFinancement > fiche.investissementTotal) erreurs.push("Financement supérieur à investissement");
  if (fiche.apport + fiche.montantFinancement < fiche.investissementTotal) erreurs.push("Apport + financement inférieur à investissement");
  if (fiche.caAnnuel <= 0) erreurs.push("CA annuel invalide");
  return erreurs;
}

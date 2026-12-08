export interface TriLever {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  // chemin dans le projet : ex 'hypotheses.prixVente' ou 'investments.total'
  path: string;
}
// Leviers par type de projet - extensible, pas en dur dans la vue
export const TRI_LEVERS_BY_PROJECT: Record<string, TriLever[]> = {
  'gboguhe': [
    { id: 'prix-vente', label: 'Prix de vente par logement', unit: 'FCFA', min: 25000000, max: 60000000, step: 500000, path: 'hypotheses.prixVente' },
    { id: 'cout-construction', label: 'Coût de construction par logement', unit: 'FCFA', min: 15000000, max: 40000000, step: 500000, path: 'hypotheses.coutConstruction' },
    { id: 'subvention', label: 'Subvention', unit: 'FCFA', min: 0, max: 500000000, step: 10000000, path: 'financement.subvention' },
    { id: 'dette', label: 'Part de dette', unit: '%', min: 0, max: 80, step: 1, path: 'financement.detteShare' },
  ],
  'carrefour': [
    { id: 'panier', label: 'Panier moyen', unit: 'FCFA', min: 5000, max: 50000, step: 500, path: 'hypotheses.panierMoyen' },
    { id: 'volume', label: 'Volume clients / jour', unit: 'clients', min: 100, max: 2000, step: 10, path: 'hypotheses.volume' },
    { id: 'marge', label: 'Marge', unit: '%', min: 10, max: 35, step: 0.5, path: 'hypotheses.marge' },
    { id: 'loyer', label: 'Loyer coque chaude', unit: 'FCFA / mois', min: 0, max: 20000000, step: 100000, path: 'charges.loyer' },
  ],
  'azule': [
    { id: 'occupation', label: "Taux d'occupation", unit: '%', min: 30, max: 90, step: 1, path: 'hypotheses.occupation' },
    { id: 'prix-chambre', label: 'Prix chambre', unit: 'FCFA', min: 50000, max: 300000, step: 5000, path: 'hypotheses.prixChambre' },
    { id: 'event', label: 'Revenus événementiel', unit: 'FCFA / an', min: 0, max: 500000000, step: 5000000, path: 'hypotheses.event' },
    { id: 'restauration', label: 'Revenus restauration', unit: 'FCFA / an', min: 0, max: 500000000, step: 5000000, path: 'hypotheses.restauration' },
  ],
};
export function getTriLevers(projectKey: string): TriLever[] {
  if (TRI_LEVERS_BY_PROJECT[projectKey]) return TRI_LEVERS_BY_PROJECT[projectKey];
  // Fallback générique : si projet inconnu, on propose les leviers standards
  return [
    { id: 'prix', label: 'Prix moyen', unit: 'FCFA', min: 0, max: 1000000, step: 1000, path: 'hypotheses.prix' },
    { id: 'volume', label: 'Volume', unit: 'unités', min: 0, max: 10000, step: 10, path: 'hypotheses.volume' },
    { id: 'invest', label: 'Investissement', unit: 'FCFA', min: 0, max: 1000000000, step: 1000000, path: 'investments.total' },
  ];
}

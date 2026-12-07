export const PAYS_LIST = [
  'Bénin', "Côte d'Ivoire", 'Sénégal', 'Togo', 'Ghana', 'Nigeria', 'Cameroun', 'Mali', 'Burkina Faso', 'Niger', 'Guinée', 'Guinée-Bissau', 'Liberia', 'Sierra Leone', 'Gambie', 'Cap-Vert', 'Mauritanie',
  'France', 'Belgique', 'Suisse', 'Luxembourg', 'Canada', 'États-Unis', 'Royaume-Uni', 'Allemagne', 'Espagne', 'Italie', 'Portugal', 'Pays-Bas',
  'Maroc', 'Algérie', 'Tunisie', 'Égypte', 'Afrique du Sud', 'Kenya', 'Éthiopie', 'Rwanda', 'République démocratique du Congo', 'Congo', 'Gabon', 'Tchad', 'Centrafrique', 'Angola', 'Zambie', 'Zimbabwe', 'Mozambique', 'Madagascar', 'Maurice',
  'Brésil', 'Argentine', 'Mexique', 'Colombie', 'Chili', 'Pérou', 'Inde', 'Chine', 'Japon', 'Corée du Sud', 'Indonésie', 'Thaïlande', 'Vietnam', 'Philippines', 'Turquie', 'Émirats arabes unis', 'Arabie saoudite', 'Qatar', 'Israël', 'Liban', 'Australie', 'Nouvelle-Zélande', 'Russie', 'Ukraine', 'Pologne', 'Autre pays',
];

export const VILLES_PAR_PAYS: Record<string, string[]> = {
  'Bénin': ['Cotonou', 'Porto-Novo', 'Parakou', 'Abomey-Calavi', 'Natitingou', 'Djougou', 'Bohicon', 'Lokossa', 'Kandi', 'Ouidah', 'Abomey', 'Savè', 'Sakété', 'Allada', 'Grand-Popo', 'Malanville'],
  "Côte d'Ivoire": ['Abidjan', 'Bouaké', 'Yamoussoukro', 'Daloa', 'San-Pédro', 'Korhogo', 'Man', 'Gagnoa', 'Gboguhé', 'Divo', 'Abengourou', 'Grand-Bassam', 'Assinie-Mafia', 'Soubré', 'Odienné'],
  'Sénégal': ['Dakar', 'Thiès', 'Kaolack', 'Saint-Louis', 'Ziguinchor', 'Touba', 'Mbour'],
  'Togo': ['Lomé', 'Sokodé', 'Kara', 'Kpalimé', 'Atakpamé', 'Dapaong'],
  'Ghana': ['Accra', 'Kumasi', 'Takoradi', 'Tamale', 'Cape Coast'],
  'Nigeria': ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt', 'Enugu'],
  'Cameroun': ['Yaoundé', 'Douala', 'Bafoussam', 'Garoua', 'Bamenda'],
  'Mali': ['Bamako', 'Sikasso', 'Kayes', 'Ségou', 'Mopti'],
  'Burkina Faso': ['Ouagadougou', 'Bobo-Dioulasso', 'Koudougou', 'Banfora'],
  'Niger': ['Niamey', 'Zinder', 'Maradi', 'Agadez'],
  'Guinée': ['Conakry', 'Kankan', 'Kindia', 'Nzérékoré'],
  'France': ['Paris', 'Lyon', 'Marseille', 'Bordeaux', 'Nantes', 'Lille', 'Toulouse'],
  'Belgique': ['Bruxelles', 'Anvers', 'Gand', 'Liège'],
  'Suisse': ['Genève', 'Zurich', 'Lausanne', 'Berne'],
  'Canada': ['Montréal', 'Toronto', 'Ottawa', 'Vancouver', 'Québec'],
  'États-Unis': ['New York', 'Los Angeles', 'Miami', 'Houston', 'Chicago', 'Atlanta'],
  'Maroc': ['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger'],
  'Algérie': ['Alger', 'Oran', 'Constantine', 'Annaba'],
  'Tunisie': ['Tunis', 'Sfax', 'Sousse', 'Kairouan'],
  'Égypte': ['Le Caire', 'Alexandrie', 'Gizeh', 'Louxor'],
};

export function getVillesPourPays(pays: string): string[] {
  return VILLES_PAR_PAYS[pays] ?? [pays];
}

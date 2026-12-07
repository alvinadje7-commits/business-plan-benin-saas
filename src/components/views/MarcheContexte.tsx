import { useProjectStore } from "../../store/projectStore";
export default function MarcheContexte(props: any) {
  const { info, fiche } = props;
  const sectorCode = useProjectStore((s: any) => s.sectorCode);
  const pays = (info as any).pays || fiche?.pays || "Bénin";
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  const isDistribution = sectorCode === "distribution-supermarche";
  if (isDistribution) {
    return (
      <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
        <p>Contexte pays + Étude de marché - <strong>Grande distribution alimentaire, supermarché de proximité</strong> - Projet <strong>{v(info.projectName)}</strong>, {v(info.location)}, {v(pays)}. CA annuel attendu : <strong>{fmt(fiche.caAnnuel)}</strong>.</p>
        <div>
          <h3 className="font-bold text-base mb-1">1. Contexte pays - {v(pays)}</h3>
          <p>{pays === 'Bénin' ? `${v(info.location)} : Cotonou + Abomey-Calavi + Sèmè-Podji, zone dense et résidentielle` : `${v(info.location)}, ${v(pays)} - zone dense et résidentielle, à compléter avec recherche sourcée`}, plus de 50 000 habitants dans un rayon de 1 km par site visé. Cibles socio-économiques A, B et Ca. Voie primaire, visibilité, parking privé.</p>
          <p>Marché traditionnel dominant, modernisation en cours. Le supermarché de proximité se positionne sur proximité, lieu moderne et sécurisé, fraîcheur, variété, disponibilité permanente.</p>
          <p>À confirmer avec recherche sourcée et datée : taille du marché moderne au {v(pays)}, part du moderne vs traditionnel, inflation alimentaire, pouvoir d'achat {v(info.location)}.</p>
        </div>
        <div>
          <h3 className="font-bold text-base mb-1">2. Marché - Supermarché de proximité</h3>
          <p>Format : surface de vente 500 à 800 m2, 4 000 à 5 000 références, alimentaire + bazar + équipement maison, rayon frais fort avec boucherie, fruits et légumes, boulangerie.</p>
          <p>Équation commerciale An 2 : CA 2,0 Md FCFA par magasin, panier moyen 6 900 FCFA, tickets 290 000 / an, CA/m2 3,4 M FCFA. Trajectoire à périmètre constant : 1,6 vers 2,0 vers 2,3 vers 2,6 Md FCFA.</p>
          <p>Concurrents : marchés traditionnels, boutiques de quartier, autres supermarchés modernes - {v(info.concurrents)} - Avantage distinctif : {v(info.avantageDistinctif)}</p>
        </div>
        <div>
          <h3 className="font-bold text-base mb-1">3. Clients et prix</h3>
          <p>Clients cibles : {v(info.clientsCibles)} - Prix : {v(info.prixVenteLocation)} - Pré-commercialisation : {v(info.preCommercialisation)} - Taux d'occupation / utilisation : {v(info.tauxOccupation)}</p>
          <p>Revenus par pôle : {v(info.revenusParPole)} - Galerie : 4 boutiques, 260 m2, loyer 20 000 FCFA/m2/mois, droit d'entrée 6 mois.</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded p-3">
          <h3 className="font-bold text-base mb-1">Recherche à compléter</h3>
          <p>Section à compléter avec recherche sourcée et datée avant soumission banque. Ne pas inventer de chiffres de marché. Champs manquants : taille marché, croissance, concurrents chiffrés, parts de marché.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>Contexte pays + Étude de marché - Projet <strong>{v(info.projectName)}</strong>, à <strong>{v(info.location)}</strong>, {v(pays)}, secteur <strong>{fiche.secteur}</strong>. CA annuel : <strong>{fmt(fiche.caAnnuel)}</strong>.</p>
      <div>
        <h3 className="font-bold text-base mb-1">1. Contexte pays</h3>
        <p>Pays : {v(fiche.pays)} - Ville : {v(info.location)} - Secteur : {fiche.secteur}</p>
        <p>À compléter avec recherche sourcée et datée.</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">2. Marché</h3>
        <p>Clients cibles : {v(info.clientsCibles)} - Prix : {v(info.prixVenteLocation)} - Pré-commercialisation : {v(info.preCommercialisation)}</p>
        <p>Concurrents : {v(info.concurrents)} - Avantage distinctif : {v(info.avantageDistinctif)}</p>
      </div>
    </div>
  );
}

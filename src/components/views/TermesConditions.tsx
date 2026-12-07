import { useProjectStore } from "../../store/projectStore";
export default function TermesConditions(props: any) {
  const { info, fiche, investments } = props;
  const sectorCode = useProjectStore((s: any) => s.sectorCode);
  const isDistribution = sectorCode === "distribution-supermarche";
  const pays = (info as any).pays || (typeof fiche !== "undefined" && fiche?.pays) || "Bénin";
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  const emprunteur = v(info.projectName);
  const dureeAns = fiche.dureeMois ? (fiche.dureeMois / 12).toFixed(1) : "À confirmer";
  const faciliteType = fiche.dureeMois <= 24 ? "Ligne de crédit à court terme" : fiche.dureeMois <= 84 ? "Crédit à moyen terme" : "Crédit à long terme";
  const hypotheque120 = fiche.montantFinancement * 1.2;
  const objetDistribution = "Déploiement de 14 supermarchés de proximité dans le Grand Nokoué - 9 en pleine propriété + 5 en coque louée - Surface de vente 500 à 800 m2 par magasin, 4 000 à 5 000 références, rayon frais fort - Site : " + v(info.terrainAdresse) + " - Superficie : " + v(info.terrainSurface);
  const objetStandard = "Financement du projet " + v(info.programmeType) + " - Site : " + v(info.terrainAdresse) + " - Superficie : " + v(info.terrainSurface) + " - Programme : " + v(info.programmeLogements) + " " + v(info.programmeCommerces) + " " + v(info.programmeBureaux) + " - Avancement : " + v(info.avancementPct) + " - Permis : " + v(info.permisStatut);
  const utilisationDistribution = "Chèques ou virements pour le règlement des prestataires - Foncier, viabilisation, coque, aménagements, équipements - Début : " + v(info.travauxDebut) + " - Durée : " + v(info.travauxDuree) + " - Livraison / ouverture : " + v(info.livraisonPrevue);
  const utilisationStandard = "Chèques ou virements pour le règlement du prestataire " + v(info.entrepriseConstruction) + " et selon le chronogramme d'exécution - Début : " + v(info.travauxDebut) + " - Durée : " + v(info.travauxDuree) + " - Livraison / ouverture : " + v(info.livraisonPrevue);
  const rows: { left: string; right: any }[] = [
    { left: "EMPRUNTEUR", right: (<span><strong>{emprunteur}</strong> - {v(info.legalForm)} - RCCM : {v(info.rccm)} - IFU : {v(info.ifu)} - Adresse : {v(info.address)}, {v(info.location)}, {v(pays)} - Capital social : {fmt(info.capital || 0)} {isDistribution && <span> - Architecture 2 sociétés : Immobilière + Exploitation - Voir Section 3</span>}</span>) },
    { left: "FACILITES", right: (<span><strong>{faciliteType}</strong> - Montant : {fmt(fiche.montantFinancement)} - Apport promoteur : {fmt(fiche.apport)} - Investissement total : {fmt(fiche.investissementTotal)} - Durée : {fiche.dureeMois} mois</span>) },
    { left: "OBJET DU FINANCEMENT", right: (<span>{isDistribution ? objetDistribution : objetStandard}</span>) },
    { left: "PRETEURS", right: (<span>{v(info.banquePartenaire)} - {info.banquePartenaire ? "Banque partenaire identifiée dans Infos Générales" : "Banques locales - À confirmer"}</span>) },
    { left: "ARRANGEUR", right: (<span><strong>SUD CAPITAL S.A.</strong></span>) },
    { left: "MONTANT", right: (<span><strong>{fmt(fiche.montantFinancement)}</strong> - Investissement total : {fmt(fiche.investissementTotal)} - Apport : {fmt(fiche.apport)}</span>) },
    { left: "MISE A DISPOSITION", right: (<span>La facilité sera notifiée à <strong>{emprunteur}</strong>, et disponible, une fois les conditions d'approbation remplies pour leur mise en place.</span>) },
    { left: "UTILISATION", right: (<span>{isDistribution ? utilisationDistribution : utilisationStandard}<br />Investissements financés : {(investments || []).map((inv: any) => `${v(inv.label)} (${fmt(inv.cost || 0)})`).join(" | ") || "À confirmer"}</span>) },
    { left: "DUREE", right: (<span><strong>{fiche.dureeMois} mois ({dureeAns} ans)</strong> - Différé : {fiche.differeMois} mois - Taux : {fiche.taux} % l'an</span>) },
    { left: "REMBOURSEMENT", right: (<span>Domiciliation des recettes de ventes - Clients cibles : {v(info.clientsCibles)} - Prix : {v(info.prixVenteLocation)} - CA annuel attendu : {fmt(fiche.caAnnuel)} - Pré-commercialisation : {v(info.preCommercialisation)} - Remboursement sur {fiche.dureeMois} mois, après différé de {fiche.differeMois} mois. {isDistribution && <span>BFR retail : stock 45 j, fournisseurs 50 j, clients immédiat.</span>}</span>) },
    { left: "REMUNERATION BANQUE", right: (<span><ul className="list-disc pl-5 space-y-1"><li>Commission de dossier proposée : À confirmer</li><li>Taux d'intérêt proposé : <strong>{fiche.taux} % l'an HT</strong> (depuis Financement)</li><li>Frais de tirage proposé : À confirmer</li><li>TAFA : 10 % - À confirmer selon réglementation en vigueur</li></ul></span>) },
    { left: "DOCUMENTATION GENERALE/PREALABLES", right: (<span><ul className="list-disc pl-5 space-y-1"><li>La présente Note d'Information</li><li>Documents disponibles : {v(info.documentsDisponibles)}</li><li>Statut terrain : {v(info.terrainStatut)} - Adresse : {v(info.terrainAdresse)} - Superficie : {v(info.terrainSurface)}</li><li>Architecte / BET : {v(info.architecteBet)} - Études : {v(info.etudesStatut)} - Permis / autorisation : {v(info.permisStatut)} - Date : {v(info.permisDate)}</li><li>Entreprise de construction / mise en place : {v(info.entrepriseConstruction)} - Cahier des charges / contrat : À confirmer</li><li>Planning d'exécution des travaux : {v(info.travauxDebut)} - Durée : {v(info.travauxDuree)}</li><li>Planning de décaissement du crédit : À confirmer</li><li>Commercialisateur : {v(info.commercialisateur)} - Pré-commercialisation : {v(info.preCommercialisation)}</li>{isDistribution && <li>Contrat cadre partenariat / franchise : À confirmer - Redevance : À confirmer</li>}</ul></span>) },
    { left: "SURETES/GARANTIES/ SUPPORTS", right: (<span><ul className="list-disc pl-5 space-y-1"><li>Garanties proposées : {v(info.garantiesProposees)}</li><li>Sûretés en place : {v(info.suretesEnPlace)}</li><li>Hypothèque en premier rang et sans concurrence sur une partie du domaine à hauteur d'une valeur de 120 % du montant à accorder (soit environ {fmt(hypotheque120)}) - À confirmer selon titre foncier</li><li>Domiciliation des recettes issues des ventes - CA annuel : {fmt(fiche.caAnnuel)}</li><li>Assurance multirisque sur le domaine à aménager - À confirmer</li></ul></span>) },
    { left: "FRAIS ET DEBOURS", right: (<span>Tous frais et débours relatifs aux opérations courantes dans le cadre de la Facilité seront à la charge de l'Emprunteur. Les frais de formalisation des garanties (honoraires des huissiers, notaires, tierce détention, ...) liées à la facilité et ceux de conservation desdites sûretés seront supportés par l'Emprunteur.<br />Les honoraires de tous conseils extérieurs appelés en consultation dans le cadre du montage de la Facilité et/ou de quelque procédure de recouvrement seront supportés par l'emprunteur.</span>) },
    { left: "LOI APPLICABLE", right: (<span><strong>Droit OHADA, droit béninois</strong></span>) },
  ];
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        Termes et conditions proposés pour le projet <strong>{emprunteur}</strong>, à <strong>{v(info.location)}</strong>, {v(pays)}.
        Montant : <strong>{fmt(fiche.montantFinancement)}</strong> - Durée : <strong>{fiche.dureeMois} mois</strong> - Taux : <strong>{fiche.taux} %</strong>.
        Colonne de gauche figée selon le modèle term-sheet. Colonne de droite remplie avec les informations à jour depuis Infos Générales + Financement + Investissements. Tout champ manquant est indiqué À confirmer, jamais inventé.
      </p>
      <div className="overflow-x-auto border rounded">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-white">
            <tr><th className="text-left px-4 py-2 w-[28%]">Termes</th><th className="text-left px-4 py-2">Conditions proposées - Informations à jour</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.left} className="border-t border-slate-100 align-top">
                <td className="px-4 py-3 font-bold bg-slate-50 whitespace-nowrap">{r.left}</td>
                <td className="px-4 py-3">{r.right}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">Cohérence</h3>
        <p>Les chiffres ci-dessus sont les mêmes que dans le Résumé, section 1, et dans la section 8, Projections. Fiscalité : {fiche.fiscalite} - TRI cible : {fiche.triCible} %. Toute différence est une incohérence à corriger dans le modèle, pas dans la Note.</p>
      </div>
    </div>
  );
}

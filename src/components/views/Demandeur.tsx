import { useProjectStore } from "../../store/projectStore";
export default function Demandeur(props: any) {
  const { info, fiche } = props;
  const sectorCode = useProjectStore((s: any) => s.sectorCode);
  const pays = (info as any).pays || (typeof fiche !== "undefined" && fiche?.pays) || "Bénin";
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  const totalParts = (info.shareholders || []).reduce((sum: number, s: any) => sum + (s.percent || 0), 0);
  const isDistribution = sectorCode === "distribution-supermarche";
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        Le demandeur est la société <strong>{v(info.projectName)}</strong>, société véhicule du projet, immatriculée à <strong>{v(info.location)}</strong>, {v(pays)},
        dans le secteur <strong>{fiche.secteur}</strong>. Elle porte le projet <strong>{v(info.programmeType)}</strong> et sollicite un financement de <strong>{fmt(fiche.montantFinancement)}</strong>.
      </p>
      {isDistribution && (
        <div className="border-2 border-blue-200 rounded p-3 bg-blue-50">
          <h3 className="font-bold text-base mb-2">1. Architecture à 2 sociétés - Benin Petro</h3>
          <p className="mb-3">Le projet repose sur 2 sociétés distinctes. Les dénominations exactes sont à préciser dans Infos Générales. Tant qu'elles ne sont pas renseignées, on affiche le nom du projet + le rôle.</p>
          <div className="grid md:grid-cols-2 gap-3">
            <div className="bg-white border rounded p-3">
              <h4 className="font-bold">1A. Société Immobilière</h4>
              <p>Dénomination : {v(info.projectName)} - Immobilière - À confirmer</p>
              <p>Rôle : achète le terrain, construit et aménage, loue les points de vente à la société d'exploitation.</p>
              <p>Investissement par magasin : {fmt(730000000)} - Foncier 214 M + Viabilisation 50 M + Coque 500 M + Aménagements 150 M - Consultants inclus selon détail Investissements.</p>
              <p>Revenus : loyers supermarché + loyers boutiques galerie + droit d'entrée.</p>
              <p>Forme : {v(info.legalForm)} - RCCM : {v(info.rccm)} - IFU : {v(info.ifu)}</p>
            </div>
            <div className="bg-white border rounded p-3">
              <h4 className="font-bold">1B. Société d'Exploitation</h4>
              <p>Dénomination : {v(info.projectName)} - Exploitation - À confirmer</p>
              <p>Rôle : ne finance que les équipements du magasin. Quand le magasin est en coque louée chez un tiers, c'est elle qui signe le bail.</p>
              <p>Investissement par magasin : {fmt(125000000)} - Équipements.</p>
              <p>Revenus : ventes magasin, marge commerciale 21% vers 23%.</p>
              <p>Loyer coque payé : {fmt(134900000)} / an par magasin en coque louée.</p>
              <p>Adresse : {v(info.address)} - {v(info.location)}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Cohérence : la somme des 2 sociétés = le Groupe. Le loyer interne entre les 2 sociétés est éliminé en consolidation.</p>
        </div>
      )}
      <div>
        <h3 className="font-bold text-base mb-1">{isDistribution ? "2. La société véhicule - Groupe" : "1. La société véhicule"}</h3>
        <p>Dénomination : {v(info.projectName)} - Forme juridique OHADA : {v(info.legalForm)} - Capital social : {fmt(info.capital || 0)}</p>
        <p>RCCM : {v(info.rccm)} - IFU : {v(info.ifu)} - Adresse : {v(info.address)}</p>
        <p>Date de création : {v(info.companyCreationDate)} - Activité : {v(info.companyActivity)}</p>
        <p>Présentation : {v(info.summary)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">{isDistribution ? "3. Actionnariat" : "2. Actionnariat"}</h3>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          {(info.shareholders || []).map((s: any) => (
            <li key={s.id}>{v(s.name)} - Parts : {v(String(s.parts || ""))} - {s.percent || 0} % - Montant : {fmt(s.amount || 0)}</li>
          ))}
          {(!info.shareholders || info.shareholders.length === 0) && <li>À confirmer - Aucun associé renseigné</li>}
        </ul>
        <p className="mt-2">Total : {totalParts} % - Le total doit être de 100 %. Si ce n'est pas le cas, corriger dans Infos Générales, section Actionnariat.</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">{isDistribution ? "4. L'équipe et le promoteur" : "3. L'équipe et le promoteur"}</h3>
        <p>Promoteur : {v(info.promoterName)} - Date de naissance : {v(info.birthDate)}</p>
        <p>Email : {v(info.email)} - Téléphone : {v(info.phone)}</p>
        <p>Rôle actuel : {v(info.currentRole)}</p>
        <p>Expérience : {v(info.experience)}</p>
        {isDistribution && <p>Siège : 28 personnes - Coût environ {fmt(217000000)} / an - Magasin : 47 personnes - Coût environ {fmt(74000000)} / an par magasin.</p>}
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">Documents</h3>
        <p>Documents disponibles : {v(info.documentsDisponibles)}</p>
        <p className="text-xs text-slate-500 mt-2">Cohérence : les mêmes informations que dans le Résumé, section 1. Toute différence est une incohérence à corriger dans Infos Générales.</p>
      </div>
    </div>
  );
}

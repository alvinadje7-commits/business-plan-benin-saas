export default function Demandeur(props: any) {
  const { info, fiche } = props;
  const v = (s: any) => (s && String(s).trim() ? String(s) : "À confirmer");
  const fmt = (n: number) => (n || 0).toLocaleString("fr-FR") + " FCFA";
  const totalParts = (info.shareholders || []).reduce((sum: number, s: any) => sum + (s.percent || 0), 0);
  return (
    <div className="space-y-5 text-sm text-slate-800 leading-relaxed">
      <p>
        Le demandeur est la société <strong>{v(info.projectName)}</strong>, société véhicule du projet, immatriculée à <strong>{v(info.location)}</strong>, Bénin,
        dans le secteur <strong>{fiche.secteur}</strong>. Elle porte le projet <strong>{v(info.programmeType)}</strong> et sollicite un financement de <strong>{fmt(fiche.montantFinancement)}</strong>.
      </p>
      <div>
        <h3 className="font-bold text-base mb-1">1. La société véhicule</h3>
        <p>Dénomination : {v(info.projectName)} - Forme juridique OHADA : {v(info.legalForm)} - Capital social : {fmt(info.capital || 0)}</p>
        <p>RCCM : {v(info.rccm)} - IFU : {v(info.ifu)} - Adresse : {v(info.address)}</p>
        <p>Date de création : {v(info.companyCreationDate)} - Activité : {v(info.companyActivity)}</p>
        <p>Présentation : {v(info.summary)}</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">2. Actionnariat</h3>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          {(info.shareholders || []).map((s: any) => (
            <li key={s.id}>{v(s.name)} - Parts : {v(String(s.parts || ""))} - {s.percent || 0} % - Montant : {fmt(s.amount || 0)}</li>
          ))}
          {(!info.shareholders || info.shareholders.length === 0) && <li>À confirmer - Aucun associé renseigné</li>}
        </ul>
        <p className="mt-2">Total : {totalParts} % - Le total doit être de 100 %. Si ce n'est pas le cas, corriger dans Infos Générales, section Actionnariat.</p>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">3. L'équipe et le promoteur</h3>
        <p>Promoteur : {v(info.promoterName)} - Date de naissance : {v(info.birthDate)}</p>
        <p>Email : {v(info.email)} - Téléphone : {v(info.phone)}</p>
        <p>Rôle actuel : {v(info.currentRole)}</p>
        <p>Expérience : {v(info.experience)}</p>
      </div>
      <div className="bg-slate-50 border rounded p-3">
        <h3 className="font-bold text-base mb-1">Documents</h3>
        <p>Documents disponibles : {v(info.documentsDisponibles)}</p>
        <p className="text-xs text-slate-500 mt-2">Cohérence : les mêmes informations que dans le Résumé, section 1. Toute différence est une incohérence à corriger dans Infos Générales.</p>
      </div>
    </div>
  );
}

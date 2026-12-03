import { useMemo, useState } from "react";
import { NOTE_SECTIONS } from "../../lib/note-information/types";
import { buildFicheCoherence, buildFicheTexte, checkCoherenceFiche } from "../../lib/note-information/fiche-coherence";
export default function NoteInformationView() {
  const [secteur, setSecteur] = useState("Immobilier - Complexe");
  const [pays, setPays] = useState("Bénin");
  const [sectionActive, setSectionActive] = useState("resume");
  const fiche = useMemo(() => buildFicheCoherence({ nomProjet: "ACCLANGE SARL", secteur: secteur, variante: "Complexe", pays: pays, ville: "Cotonou", caAnnuel: 479880000, investissementTotal: 1400000000, montantFinancement: 1100000000, dureeMois: 120, differeMois: 12, taux: 7.5, apport: 300000000, triCible: 15 }), [secteur, pays]);
  const erreurs = useMemo(() => checkCoherenceFiche(fiche), [fiche]);
  const section = NOTE_SECTIONS.find((s) => s.id === sectionActive) || NOTE_SECTIONS[0];
  const fmt = (n: number) => n.toLocaleString("fr-FR") + " FCFA";
  return (
    <div className="p-4 bg-[#F8F9FB] min-h-screen">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Note d information - ACCLANGE SARL</h1>
          <p className="text-sm text-slate-600">Dynamique : Secteur + Pays | Résumé exécutif en étape 1</p>
        </div>
        <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded">Lot 1 : fondations</span>
      </div>
      <div className="bg-white border rounded p-3 mb-4">
        <div className="flex flex-wrap gap-3 items-end">
          <label className="text-sm">Secteur
            <select className="block border rounded px-2 py-1 mt-1" value={secteur} onChange={(e) => setSecteur(e.target.value)}>
              <option>Immobilier - Complexe</option>
              <option>Immobilier - Logements</option>
              <option>Aviculture - Chair</option>
              <option>Anacarde</option>
              <option>Restauration</option>
              <option>Commerce</option>
            </select>
          </label>
          <label className="text-sm">Pays
            <select className="block border rounded px-2 py-1 mt-1" value={pays} onChange={(e) => setPays(e.target.value)}>
              <option>Bénin</option>
              <option>Sénégal</option>
              <option>Côte d Ivoire</option>
              <option>Togo</option>
            </select>
          </label>
          <span className="text-sm bg-blue-50 text-blue-800 px-2 py-1 rounded">Contenu recalculé pour {secteur} / {pays}</span>
        </div>
        <p className="text-xs text-slate-600 mt-2">Fiche de cohérence : {buildFicheTexte(fiche)}</p>
        <p className="text-xs mt-1">Fiscalité : {fiche.fiscalite}</p>
        {erreurs.length > 0 && <p className="text-xs text-red-600 mt-1">Incohérences : {erreurs.join(" | ")}</p>}
      </div>
      <div className="flex gap-4">
        <div className="w-72 bg-white border rounded p-3">
          <h2 className="font-bold text-sm mb-2">Sommaire - 10 rubriques</h2>
          {NOTE_SECTIONS.map((s) => (
            <button key={s.id} onClick={() => setSectionActive(s.id)} className={s.id === sectionActive ? "w-full text-left px-2 py-2 mb-1 rounded bg-[#0F172A] text-white text-sm" : "w-full text-left px-2 py-2 mb-1 rounded hover:bg-slate-100 text-sm"}>
              <span className="font-bold">{s.numero}. </span>{s.titre}
              <span className="block text- opacity-70">{s.source} | Génération {s.ordreGeneration}</span>
            </button>
          ))}
        </div>
        <div className="flex-1 bg-white border rounded p-4">
          <div className="flex items-center gap-2 mb-2">
            <h2 className="font-bold text-lg">{section.numero}. {section.titre}</h2>
            <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded">{section.source}</span>
            {section.chiffresVerrouilles && <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded">Chiffres verrouillés modèle</span>}
          </div>
          <p className="text-sm text-slate-700 mb-3">{section.description}</p>
          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="border rounded p-2"><p className="text-xs text-slate-500">CA annuel</p><p className="font-bold">{fmt(fiche.caAnnuel)}</p></div>
            <div className="border rounded p-2"><p className="text-xs text-slate-500">Investissement</p><p className="font-bold">{fmt(fiche.investissementTotal)}</p></div>
            <div className="border rounded p-2"><p className="text-xs text-slate-500">Financement</p><p className="font-bold">{fmt(fiche.montantFinancement)}</p></div>
          </div>
          <p className="text-sm">Lot 1 : fondations et fiche de cohérence. La génération IA section par section arrive en Lot 2, avec la même fiche pour toutes les IA.</p>
        </div>
      </div>
    </div>
  );
}

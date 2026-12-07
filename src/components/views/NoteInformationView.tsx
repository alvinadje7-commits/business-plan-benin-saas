import { useMemo, useState } from "react";
import { useProjectStore } from "../../store/projectStore";
import { getSectorConfig } from "../../lib/sectors-config";
import ResumeExecutif from "./ResumeExecutif";
import BesoinFinancement from "./BesoinFinancement";
import Demandeur from "./Demandeur";
import TransactionModele from "./TransactionModele";
import Partenaires from "./Partenaires";
import MarcheContexte from "./MarcheContexte";
import Risques from "./Risques";
import Projections from "./Projections";
import TermesConditions from "./TermesConditions";
import { NOTE_SECTIONS } from "../../lib/note-information/types";
import { useSettingsStore } from "../../store/settingsStore";
import { buildFicheCoherence, buildFicheTexte, checkCoherenceFiche } from "../../lib/note-information/fiche-coherence";
export default function NoteInformationView() {
  const info = useProjectStore((s) => s.info);
  const hypotheses = useProjectStore((s) => s.hypotheses);
  const investments = useProjectStore((s) => s.investments);
  const financement = useProjectStore((s) => s.financement);
  const sectorCode = useProjectStore((s) => s.sectorCode);
  const sectorVariant = useProjectStore((s) => s.sectorVariant);
  const [sectionActive, setSectionActive] = useState("resume");
  const triCibleGlobal = useSettingsStore((s: any) => (s as any).triCible ?? 15);
  const montages = useProjectStore((s) => (s as any).montages || []);
  const secteurLabel = getSectorConfig(sectorCode).name || sectorCode;
  const pays = (info as any).pays || "Bénin";
  const fiche = useMemo(() => buildFicheCoherence({ nomProjet: info.projectName || "Projet sans nom", secteur: secteurLabel, variante: sectorVariant || info.programmeType || "Standard", pays: pays, ville: info.location || "Cotonou", caAnnuel: (hypotheses.caMensuel || 0) * 12, investissementTotal: investments.reduce((sum, inv) => sum + (inv.cost || 0), 0), montantFinancement: financement.empruntMontant || 0, dureeMois: (financement.empruntDuree || 0) * 12, differeMois: financement.empruntDiffere || 0, taux: financement.empruntTaux || 0, apport: financement.apportCompteCourant || info.capital || 0, triCible: triCibleGlobal }), [info, hypotheses, investments, financement, sectorCode, sectorVariant, secteurLabel, pays, triCibleGlobal]);
  const erreurs = useMemo(() => checkCoherenceFiche(fiche), [fiche]);
  const section = NOTE_SECTIONS.find((s) => s.id === sectionActive) || NOTE_SECTIONS[0];
  const fmt = (n: number) => n.toLocaleString("fr-FR") + " FCFA";
  return (
    <div className="p-4 bg-[#F8F9FB] min-h-screen">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Note d information - {info.projectName || "Projet sans nom"}</h1>
          <p className="text-sm text-slate-600">Source unique : Infos Générales + autres feuilles | Résumé exécutif en étape 1</p>
        </div>
        <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded">Lot 1 : fondations</span>
      </div>
      <div className="bg-white border rounded p-3 mb-4">
        <div className="flex flex-wrap gap-3 items-end">
          <span className="text-sm bg-blue-50 text-blue-800 px-2 py-1 rounded">Source : Infos Générales + Hypothèses + Investissements + Financement | {secteurLabel} / {pays} | {info.location}</span>
      {montages.length > 0 && (
        <div className="bg-violet-50 border border-violet-200 rounded p-3 mt-3">
          <h3 className="text-sm font-semibold text-violet-900">🎯 TRI - Cohérence avec l'onglet TRI (D)</h3>
          <p className="text- text-violet-700">TRI cible global (onglet TRI) : <b>{triCibleGlobal} %</b> - C'est le même chiffre que dans l'onglet TRI. La fiche de cohérence utilise ce TRI, pas un 15 en dur.</p>
          <div className="grid md:grid-cols-3 gap-2 mt-2">
            {montages.map((m: any) => (
              <div key={m.id} className="bg-white border rounded p-2 text-">
                <div className="font-semibold">{m.label}</div>
                <div>TRI cible montage : <b>{m.triCible ?? 15} %</b></div>
                <div>Financement : Apport {fmt(m.apportCompteCourant)} · Dette {fmt(m.empruntMontant)} {m.empruntMontant > 0 ? `à ${m.empruntTaux}% / ${m.empruntDuree} ans` : ''}</div>
              </div>
            ))}
          </div>
        </div>
      )}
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
          {section.id === "resume" ? <ResumeExecutif info={info} fiche={fiche} hypotheses={hypotheses} financement={financement} investments={investments} /> : section.id === "besoin" ? <BesoinFinancement info={info} fiche={fiche} hypotheses={hypotheses} financement={financement} investments={investments} /> : section.id === "demandeur" ? <Demandeur info={info} fiche={fiche} hypotheses={hypotheses} financement={financement} investments={investments} /> : section.id === "transaction" ? <TransactionModele info={info} fiche={fiche} hypotheses={hypotheses} financement={financement} investments={investments} /> : section.id === "partenaires" ? <Partenaires info={info} fiche={fiche} hypotheses={hypotheses} financement={financement} investments={investments} /> : section.id === "marche" ? <MarcheContexte info={info} fiche={fiche} hypotheses={hypotheses} financement={financement} investments={investments} /> : section.id === "risques" ? <Risques info={info} fiche={fiche} hypotheses={hypotheses} financement={financement} investments={investments} /> : section.id === "projections" ? <Projections info={info} fiche={fiche} hypotheses={hypotheses} financement={financement} investments={investments} /> : section.id === "termes" ? <TermesConditions info={info} fiche={fiche} hypotheses={hypotheses} financement={financement} investments={investments} /> : <p className="text-sm">Contenu de la section à générer avec la même fiche de cohérence. Le Résumé exécutif reste la référence.</p>}
        </div>
      </div>
    </div>
  );
}

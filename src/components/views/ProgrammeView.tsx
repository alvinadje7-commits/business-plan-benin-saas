import { useState, useEffect, useRef } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { DonneesCarrefour } from './DonneesCarrefour';
import { fmtFCFA } from '../../lib/financial-statements-engine';

type TabKey = 'programme' | 'spv' | 'exploitation' | 'consolide';

export function ProgrammeView() {
  const info = useProjectStore((s) => s.info);
  const [tab, setTab] = useState<TabKey>('programme');
  const programme = useProjectStore((s: any) => s.programme) ?? { loyerParMagasin: 134900000, indexation: 3, nbMagasinsTour1: 5, caParMagasin: 2000000000, margePct: 21 };
  const updateProgramme = useProjectStore((s: any) => s.updateProgramme);
  const updateHypothese = useProjectStore((s) => s.updateHypothese);
  const hypotheses = useProjectStore((s) => s.hypotheses);
  const { loyerParMagasin, indexation, nbMagasinsTour1, caParMagasin, margePct } = programme;
  const setLoyerParMagasin = (v: number) => updateProgramme({ loyerParMagasin: v });
  const setIndexation = (v: number) => updateProgramme({ indexation: v });
  const setNbMagasinsTour1 = (v: number) => updateProgramme({ nbMagasinsTour1: v });
  const setCaParMagasin = (v: number) => updateProgramme({ caParMagasin: v });
  const setMargePct = (v: number) => updateProgramme({ margePct: v });
  const syncRef = useRef(false);
  useEffect(() => {
    if (syncRef.current) { syncRef.current = false; return; }
    const caMensuelCible = Math.round((caParMagasin * nbMagasinsTour1) / 12);
    const pctAchatsCible = Math.round((100 - margePct) * 10) / 10;
    if (hypotheses.caMensuel !== caMensuelCible || hypotheses.pctAchats !== pctAchatsCible) {
      syncRef.current = true;
      if (hypotheses.caMensuel !== caMensuelCible) updateHypothese('caMensuel', caMensuelCible);
      if (hypotheses.pctAchats !== pctAchatsCible) updateHypothese('pctAchats', pctAchatsCible);
    }
  }, [caParMagasin, nbMagasinsTour1, margePct]);

  const goNext = () => { const btn = document.querySelector('footer button:last-child') as HTMLButtonElement | null; if (btn) btn.click(); };

  const magasins = [
    { nom: 'Magasin 1', site: 'Cotonou', ouverture: '2027', statut: 'En financement' },
    { nom: 'Magasin 2', site: 'Abomey-Calavi', ouverture: '2027', statut: 'En financement' },
    { nom: 'Magasin 3', site: 'Porto-Novo', ouverture: '2028', statut: 'A ouvrir' },
    { nom: 'Magasin 4-5', site: 'Grand Nokoue', ouverture: '2028', statut: 'A ouvrir' },
    { nom: 'Magasins 6-14', site: 'Grand Nokoue', ouverture: '2029-2031', statut: 'Programme' },
  ];

  const loyersTour1 = loyerParMagasin * nbMagasinsTour1;
  const caTour1 = caParMagasin * nbMagasinsTour1;
  const margeTour1 = caTour1 * (margePct / 100);
  const couvertureAn1 = 0.6;
  const couvertureAn2 = 1.1;
  const couvertureAn10 = 2.2;

  return (
    <div>
      <DonneesCarrefour />
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 lg:p-5 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2"><span className="text-xs font-bold tracking-wide px-2 py-1 rounded-full bg-[#0F172A] text-white">PROGRAMME</span><span className="text-xs text-slate-500">BI-ENTITE - 14 MAGASINS</span></div>
          <h2 className="text-xl leading-tight font-bold text-[#0F172A] mt-2">Programme {info.projectName || "Benin Petro"} - 14 magasins</h2>
          <p className="text-sm text-slate-600 mt-1">SPV Immobiliere (Immobilier commercial) + Colis Distribution (Grande distribution) - Grand Nokoue</p>
        </div>
        <button onClick={goNext} className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold shrink-0">Etape suivante -&gt; Montages</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold text-slate-500">ENTITE 1 - SPV IMMOBILIERE</div>
          <div className="mt-2"><span className="text-xs font-bold px-2 py-1 rounded-full bg-[#0F172A] text-white">Secteur : Immobilier commercial</span></div>
          <div className="space-y-2 mt-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-600">Loyer par magasin</span><input type="number" value={loyerParMagasin} onChange={(e) => setLoyerParMagasin(Number(e.target.value))} className="w-36 text-right border border-slate-200 rounded-lg px-2 py-1 bg-yellow-50" /></div>
            <div className="flex justify-between"><span className="text-slate-600">Indexation loyer % / an</span><input type="number" value={indexation} onChange={(e) => setIndexation(Number(e.target.value))} className="w-36 text-right border border-slate-200 rounded-lg px-2 py-1 bg-yellow-50" /></div>
            <div className="flex justify-between"><span className="text-slate-600">Nb magasins 1er tour</span><input type="number" value={nbMagasinsTour1} onChange={(e) => setNbMagasinsTour1(Number(e.target.value))} className="w-36 text-right border border-slate-200 rounded-lg px-2 py-1 bg-yellow-50" /></div>
          </div>
          <div className="text-xs text-slate-500 mt-3">Foncier, Coque, Loyer - toutes les cellules en jaune sont modifiables.</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold text-slate-500">ENTITE 2 - COLIS DISTRIBUTION</div>
          <div className="mt-2"><span className="text-xs font-bold px-2 py-1 rounded-full bg-emerald-600 text-white">Secteur : Grande distribution</span></div>
          <div className="space-y-2 mt-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-600">CA par magasin Annee 2</span><input type="number" value={caParMagasin} onChange={(e) => setCaParMagasin(Number(e.target.value))} className="w-36 text-right border border-slate-200 rounded-lg px-2 py-1 bg-yellow-50" /></div>
            <div className="flex justify-between"><span className="text-slate-600">Marge commerciale %</span><input type="number" value={margePct} onChange={(e) => setMargePct(Number(e.target.value))} className="w-36 text-right border border-slate-200 rounded-lg px-2 py-1 bg-yellow-50" /></div>
            <div className="flex justify-between"><span className="text-slate-600">Panier moyen FCFA</span><span className="font-semibold">6 900</span></div>
            <div className="flex justify-between"><span className="text-slate-600">Tickets / an</span><span className="font-semibold">290 000</span></div>
          </div>
          <div className="text-xs text-slate-500 mt-3">Panier, Tickets, Marge, Galerie, Frais de siege - secteur Grande distribution.</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex gap-2 overflow-x-auto">
        {([{ key: 'programme', label: 'Programme' }, { key: 'spv', label: 'SPV' }, { key: 'exploitation', label: 'Exploitation' }, { key: 'consolide', label: 'Consolide' }] as { key: TabKey; label: string }[]).map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`px-4 py-2 text-sm font-medium rounded-full whitespace-nowrap ${tab === t.key ? 'bg-[#0F172A] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{t.label}</button>
        ))}
      </div>

      {tab === 'programme' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200"><h3 className="text-base font-bold text-[#0F172A]">Calendrier d ouverture - 14 magasins</h3><p className="text-xs text-slate-500">1er tour 5 magasins, 2e tour apres 12-18 mois de resultats reels</p></div>
          <table className="w-full text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="text-left px-5 py-2.5 text-xs font-semibold uppercase">Magasin</th><th className="text-left px-5 py-2.5 text-xs font-semibold uppercase">Site</th><th className="text-left px-5 py-2.5 text-xs font-semibold uppercase">Ouverture</th><th className="text-left px-5 py-2.5 text-xs font-semibold uppercase">Statut</th></tr></thead><tbody>{magasins.map((m) => (<tr key={m.nom} className="border-t border-slate-100"><td className="px-5 py-2 font-medium">{m.nom}</td><td className="px-5 py-2 text-slate-600">{m.site}</td><td className="px-5 py-2">{m.ouverture}</td><td className="px-5 py-2"><span className="text-xs px-2 py-0.5 rounded-full bg-slate-100">{m.statut}</span></td></tr>))}</tbody></table>
          <div className="px-5 py-3 bg-slate-50 text-sm text-slate-600">Capacite 1er tour : 5 magasins avec 5 Md, 6-7 si terrain apporte en nature.</div>
        </div>
      )}

      {tab === 'spv' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-4"><div className="text-xs text-slate-500">Loyers 1er tour</div><div className="font-bold text-sm mt-1">{fmtFCFA(loyersTour1)}</div><div className="text-xs mt-1">{nbMagasinsTour1} magasins x {fmtFCFA(loyerParMagasin)}</div></div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4"><div className="text-xs text-slate-500">Dette 1er tour</div><div className="font-bold text-sm mt-1">{fmtFCFA(3500000000)}</div><div className="text-xs mt-1">70% de 5 Md</div></div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4"><div className="text-xs text-slate-500">Couverture dette</div><div className="font-bold text-sm mt-1">1.3x</div><div className="text-xs mt-1">Loyers / Annuite</div></div>
        </div>
      )}

      {tab === 'exploitation' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-4"><div className="text-xs text-slate-500">CA 1er tour Annee 2</div><div className="font-bold text-sm mt-1">{fmtFCFA(caTour1)}</div><div className="text-xs mt-1">{nbMagasinsTour1} magasins</div></div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4"><div className="text-xs text-slate-500">Marge commerciale</div><div className="font-bold text-sm mt-1">{fmtFCFA(margeTour1)}</div><div className="text-xs mt-1">{margePct}% du CA</div></div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4"><div className="text-xs text-slate-500">Couverture loyer</div><div className="font-bold text-sm mt-1">Annee 1 : {couvertureAn1}x - Annee 2 : {couvertureAn2}x - Annee 10 : {couvertureAn10}x</div><div className="text-xs mt-1">Loyer non couvert en Annee 1</div></div>
        </div>
      )}

      {tab === 'consolide' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4"><h3 className="text-base font-bold text-[#0F172A]">Consolide - 1er tour</h3><p className="text-sm text-slate-600 mt-1">Loyers {fmtFCFA(loyersTour1)} - CA exploitation {fmtFCFA(caTour1)} - Le consolide ne s additionne pas, le loyer est interne au programme.</p></div>
      )}

      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
        <p className="font-semibold text-sm text-blue-900">Loyer progressif - Lien entre les 2 entites</p>
        <p className="text-sm text-blue-900 mt-1">Loyer SPV = Revenu SPV / Charge Exploitation - Indexation {indexation}% par an - Franchise / soutien groupe en Annee 1 - a definir - Loyer {fmtFCFA(loyerParMagasin)} par magasin en plein regime.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <h3 className="text-base font-bold text-[#0F172A]">Ce que cela veut dire</h3>
        <div className="space-y-2 mt-3 text-sm text-slate-700">
          <div className="bg-slate-50 rounded-xl p-3"><span className="font-semibold text-[#0F172A]">SPV : </span>Rentable seule si loyer paye.</div>
          <div className="bg-slate-50 rounded-xl p-3"><span className="font-semibold text-[#0F172A]">Exploitation : </span>Ne couvre le loyer qu a partir de l Annee 2 - besoin de soutien en Annee 1.</div>
        </div>
      </div>
    </div>
    </div>
  );
}

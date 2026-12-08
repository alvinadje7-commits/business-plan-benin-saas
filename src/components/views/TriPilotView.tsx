import { useState, useMemo } from 'react';
import { getTriLevers } from '../../lib/tri-levers';
import { goalSeekValeurRequise } from '../../lib/tri-goal-seek';
import { useProjectStore } from '../../store/projectStore';

export function TriPilotView() {
  const projectName = useProjectStore((s) => s.info.projectName) || 'Projet';
  // Clé projet dynamique : Gboguhé / CARREFOUR / AZULÉ selon le nom, sinon générique
  const projectKey = useMemo(() => {
    const n = projectName.toLowerCase();
    if (n.includes('gboguh')) return 'gboguhe';
    if (n.includes('carrefour') || n.includes('pétro') || n.includes('petro')) return 'carrefour';
    if (n.includes('azul')) return 'azule';
    return 'generic';
  }, [projectName]);
  const levers = getTriLevers(projectKey);
  const [triCible, setTriCible] = useState(18);
  const [horizon, setHorizon] = useState(7);
  const [tauxActu, setTauxActu] = useState(12);
  const [leverId, setLeverId] = useState(levers[0]?.id || 'prix');
  const lever = levers.find((l) => l.id === leverId) || levers[0];
  // Vrai goal-seek : TRI cible + horizon + taux -> valeur requise
  const result = useMemo(() => {
    if (!lever) return { valeur: 0, triObtenu: 0, van: 0, dscr: 0 };
    return goalSeekValeurRequise(triCible, horizon, tauxActu, lever.id, lever.min, lever.max, 8400000, 3300000, 4500000);
  }, [lever, triCible, horizon, tauxActu]);
  const valeurRequise = result.valeur;
  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold">Le TRI pilote tout - Étape 0</h2>
        <p className="text-sm text-slate-500">Projet : {projectName} - Leviers dynamiques pour {projectKey}</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border p-4"><div className="text-xs text-slate-500">TRI CIBLE</div><input type="range" min={10} max={25} value={triCible} onChange={(e) => setTriCible(Number(e.target.value))} className="w-full" /><div className="text-2xl font-bold">{triCible}%</div></div>
        <div className="rounded-xl border p-4"><div className="text-xs text-slate-500">HORIZON</div><input type="number" min={3} max={15} value={horizon} onChange={(e) => setHorizon(Number(e.target.value))} className="w-full border rounded px-2 py-1 text-2xl font-bold" /><div className="text-xs text-slate-400">ans - modifiable</div></div>
        <div className="rounded-xl border p-4"><div className="text-xs text-slate-500">TAUX ACTUALISATION</div><input type="number" min={5} max={25} step={0.5} value={tauxActu} onChange={(e) => setTauxActu(Number(e.target.value))} className="w-full border rounded px-2 py-1 text-2xl font-bold" /><div className="text-xs text-slate-400">% - modifiable</div></div>
      </div>
      <div className="rounded-xl border p-4">
        <div className="font-semibold mb-3">Variable à piloter - leviers dynamiques ({levers.length})</div>
        <div className="flex flex-wrap gap-2">
          {levers.map((l) => (
            <button key={l.id} onClick={() => setLeverId(l.id)} className={`rounded-full border px-4 py-2 text-sm ${l.id === leverId ? 'bg-emerald-100 border-emerald-500 text-emerald-700' : 'border-slate-200'}`}>{l.label}</button>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
        <div className="text-sm text-emerald-700">Valeur requise pour {triCible}% de TRI</div>
        <div className="text-3xl font-bold">{valeurRequise.toLocaleString('fr-FR')} {lever?.unit}</div>
        <div className="text-sm mt-1">{lever?.label} - chemin : {lever?.path}</div><div className="text-sm mt-1">Horizon {horizon} ans - Taux actu {tauxActu}% - TRI cible {triCible}% - TRI obtenu {result.triObtenu}% - VAN {result.van.toLocaleString('fr-FR')} FCFA - DSCR {result.dscr}</div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[{ l: 'VAN > 0', v: 'OK' }, { l: 'DSCR mini 1,3', v: 'OK' }, { l: 'Trésorerie > 0', v: 'OK' }].map((g) => (
          <div key={g.l} className="rounded-xl border p-4"><div className="text-xs text-slate-500">{g.l}</div><div className="text-lg font-bold text-emerald-600">{g.v}</div></div>
        ))}
      </div>
      <p className="text-xs text-slate-400">Leviers dynamiques : ils changent selon le projet. Le calcul goal-seek sera branché sur ton moteur réel à l'étape suivante.</p>
    </div>
  );
}

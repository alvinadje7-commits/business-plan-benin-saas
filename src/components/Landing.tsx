import { useState } from 'react';
import { SECTORS } from '../lib/mockup-data';

interface Props {
  onEnter: () => void;
  planCount: number;
  error: string | null;
  onDismissError: () => void;
}

export function Landing({ onEnter, planCount, error, onDismissError }: Props) {
  const [demoSector, setDemoSector] = useState<any>(SECTORS[0]);
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      {error && (
        <div className="fixed top-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-red-800 bg-red-950 px-4 py-3 text-sm text-red-100 shadow-xl">
          <span>{error}</span>
          <button onClick={onDismissError} className="rounded p-1 hover:bg-red-900">X</button>
        </div>
      )}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500"><span className="text-lg">🏛</span></div>
          <span className="text-lg font-bold tracking-tight">PlanBénin</span>
        </div>
        <button onClick={onEnter} className="rounded-lg border border-neutral-700 px-4 py-2 text-sm font-medium text-neutral-200 hover:border-neutral-500 hover:bg-neutral-900">Mes projets</button>
      </header>
      <section className="mx-auto max-w-6xl px-6 pt-10 pb-16 text-center">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-800/60 bg-emerald-950/60 px-4 py-1.5 text-xs font-medium text-emerald-300">Normes SYSCOHADA - Fiscalité du Bénin</div>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Votre business plan bancaire, prêt en <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">quelques minutes</span></h1>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button onClick={onEnter} className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-neutral-950 hover:bg-emerald-400">Créer mon business plan →</button>
          {planCount > 0 && <span className="text-sm text-neutral-400">{planCount} projet{planCount > 1 ? 's' : ''} enregistré{planCount > 1 ? 's' : ''}</span>}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { title: 'Prévisions 3 ans', text: "Compte de résultat, trésorerie et rentabilité calculés automatiquement, année par année." },
            { title: 'Dossier bancaire', text: 'Un document structuré que votre banque comprend : investissements, financement, seuil de rentabilité.' },
            { title: 'Secteurs locaux', text: "Modèles adaptés à l'aviculture, l'anacarde, la restauration, le BTP et bien d'autres." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6"><h3 className="mb-2 font-semibold text-white">{f.title}</h3><p className="text-sm leading-relaxed text-neutral-400">{f.text}</p></div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <h2 className="mb-6 text-center text-sm font-semibold uppercase tracking-widest text-neutral-500">{SECTORS.length} secteurs couverts</h2>
        <div className="flex flex-wrap justify-center gap-2.5">
          {SECTORS.map((s: any) => (
            <button key={s.id} onClick={() => setDemoSector(s)} className={`rounded-full border px-4 py-2 text-sm ${demoSector.id === s.id ? 'border-emerald-500 bg-emerald-950/60 text-emerald-300' : 'border-neutral-800 text-neutral-400 hover:border-neutral-600 hover:text-neutral-200'}`}><span className="mr-1.5">{s.icon}</span>{s.label}</button>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 pb-16 text-center">
        <h2 className="text-lg font-bold mb-2">Comment ça marche</h2>
        <p className="text-sm text-neutral-400">1. Créez votre projet &nbsp; 2. Remplissez les 6 onglets &nbsp; 3. Obtenez vos prévisions et votre dossier bancaire</p>
      </section>
      <footer className="border-t border-neutral-900 py-8 text-center text-xs text-neutral-600">PlanBénin - Business plans aux normes SYSCOHADA pour le Bénin</footer>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { useProjectStore } from '../../store/projectStore';

const LIGNES: { groupe: string; key: string; label: string; val2023: number; page: string; unite: string }[] = [
  { groupe: 'IMMOBILIER', key: 'surfaceVente', label: 'Surface de vente', val2023: 800, page: 'Page 7', unite: 'm²' },
  { groupe: 'IMMOBILIER', key: 'surfaceFoncier', label: 'Surface foncier', val2023: 2500, page: 'Page 7', unite: 'm²' },
  { groupe: 'IMMOBILIER', key: 'prixFoncierM2', label: 'Prix foncier / m²', val2023: 85743, page: 'Page 21', unite: 'FCFA' },
  { groupe: 'IMMOBILIER', key: 'coutFoncier', label: 'Coût foncier', val2023: 214000000, page: 'Page 21', unite: 'FCFA' },
  { groupe: 'IMMOBILIER', key: 'construction', label: 'Construction coque', val2023: 580000000, page: 'Page 21', unite: 'FCFA' },
  { groupe: 'IMMOBILIER', key: 'amenagements', label: 'Aménagements intérieurs', val2023: 150000000, page: 'Page 21', unite: 'FCFA' },
  { groupe: 'IMMOBILIER', key: 'totalImmoAvecTerrain', label: 'Total immo avec terrain', val2023: 944000000, page: 'Page 21', unite: 'FCFA' },
  { groupe: 'EXPLOITATION', key: 'equipements', label: 'Équipements supermarché', val2023: 125000000, page: 'Page 25', unite: 'FCFA' },
  { groupe: 'EXPLOITATION', key: 'preOuverture', label: 'Frais pré-ouverture', val2023: 25000000, page: 'Page 26', unite: 'FCFA' },
  { groupe: 'EXPLOITATION', key: 'stockInitial', label: 'Stock initial', val2023: 38000000, page: 'Page 26', unite: 'FCFA' },
  { groupe: 'EXPLOITATION', key: 'loyerAnnuel', label: 'Loyer coque chaude / an', val2023: 134900000, page: 'Page 25', unite: 'FCFA' },
  { groupe: 'EXPLOITATION', key: 'indexationLoyer', label: 'Indexation loyer', val2023: 3, page: 'Page 11', unite: '%' },
  { groupe: 'GALERIE', key: 'nbBoutiques', label: 'Nb boutiques', val2023: 4, page: 'Page 7', unite: '' },
  { groupe: 'GALERIE', key: 'surfaceBoutiques', label: 'Surface boutiques', val2023: 260, page: 'Page 7', unite: 'm²' },
  { groupe: 'GALERIE', key: 'loyerBoutiqueM2', label: 'Loyer boutique / m² / mois', val2023: 20000, page: 'Page 25', unite: 'FCFA' },
  { groupe: 'GALERIE', key: 'revenusBoutiques', label: 'Revenus boutiques / an', val2023: 62000000, page: 'Page 25', unite: 'FCFA' },
  { groupe: 'GALERIE', key: 'droitEntreeBoutiques', label: "Droit d'entrée boutiques", val2023: 31000000, page: 'Page 25', unite: 'FCFA' },
  { groupe: 'GALERIE', key: 'fraisSiegePct', label: 'Frais de siège Y1-Y3', val2023: 2, page: 'Page 11', unite: '% CA' },
  { groupe: 'COMMERCIAL', key: 'caAnnee1', label: 'CA Année 1', val2023: 1660000000, page: 'Page 26', unite: 'FCFA' },
  { groupe: 'COMMERCIAL', key: 'caAnnee2', label: 'CA Année 2', val2023: 2000000000, page: 'Page 26', unite: 'FCFA' },
  { groupe: 'COMMERCIAL', key: 'panierMoyen', label: 'Panier moyen', val2023: 6900, page: 'Page 11', unite: 'FCFA' },
  { groupe: 'COMMERCIAL', key: 'ticketsAn', label: 'Tickets par an', val2023: 290000, page: 'Page 11', unite: '' },
  { groupe: 'COMMERCIAL', key: 'margeAnnee1', label: 'Marge Année 1', val2023: 21, page: 'Page 11', unite: '%' },
  { groupe: 'PARAMETRES', key: 'inflation', label: 'Inflation', val2023: 3, page: 'Page 11', unite: '%' },
  { groupe: 'PARAMETRES', key: 'tva', label: 'TVA', val2023: 18, page: 'Page 11', unite: '%' },
  { groupe: 'PARAMETRES', key: 'is', label: 'IS', val2023: 30, page: 'Page 11', unite: '%' },
  { groupe: 'PARAMETRES', key: 'actualisation', label: 'Taux actualisation', val2023: 14, page: 'Page 11', unite: '%' },
];

function fmt(n: number, unite: string) {
  if (unite === 'FCFA') return Math.round(n).toLocaleString('fr-FR') + ' FCFA';
  if (unite === '%' || unite === '% CA') return n + ' %';
  return Math.round(n).toLocaleString('fr-FR') + ' ' + unite;
}

export function DonneesCarrefour() {
  const donnees = useProjectStore((s: any) => s.donneesCarrefour) ?? {};
  const programme = useProjectStore((s: any) => s.programme);
  const updateProgramme = useProjectStore((s: any) => s.updateProgramme);
  const syncRef = useRef(false);
  useEffect(() => {
    if (syncRef.current) { syncRef.current = false; return; }
    const loyerCible = (donnees as any).loyerAnnuel ?? 134900000;
    const caCible = (donnees as any).caAnnee1 ?? 1660000000;
    const margeCible = (donnees as any).margeAnnee1 ?? 21;
    if (!programme) return;
    if (programme.loyerParMagasin !== loyerCible || programme.caParMagasin !== caCible || programme.margePct !== margeCible) {
      syncRef.current = true;
      updateProgramme({ loyerParMagasin: loyerCible, caParMagasin: caCible, margePct: margeCible });
    }
  }, [(donnees as any).loyerAnnuel, (donnees as any).caAnnee1, (donnees as any).margeAnnee1]);
  const investments = useProjectStore((s: any) => s.investments) ?? [];
  const addInv = useProjectStore((s: any) => s.addInvestment);
  const updateInv = useProjectStore((s: any) => s.updateInvestment);
  const invSyncRef = useRef(false);
  useEffect(() => {
    if (invSyncRef.current) { invSyncRef.current = false; return; }
    const mapping: { label: string; key: string; category: string; duration: number; mode: string }[] = [
      { label: 'Foncier', key: 'coutFoncier', category: 'Corporel', duration: 20, mode: 'Linéaire' },
      { label: 'Construction coque', key: 'construction', category: 'Corporel', duration: 10, mode: 'Linéaire' },
      { label: 'Aménagements intérieurs', key: 'amenagements', category: 'Corporel', duration: 7, mode: 'Linéaire' },
      { label: 'Équipements supermarché', key: 'equipements', category: 'Corporel', duration: 8, mode: 'Linéaire' },
      { label: 'Frais pré-ouverture', key: 'preOuverture', category: 'Incorporel', duration: 5, mode: 'Linéaire' },
    ];
    let changed = false;
    for (const m of mapping) {
      const cible = (donnees as any)[m.key];
      if (cible == null) continue;
      const exist = (investments as any[]).find((inv: any) => (inv.label || '').toLowerCase() === m.label.toLowerCase());
      if (!exist) {
        changed = true;
        invSyncRef.current = true;
        addInv({ id: 'inv-' + m.key + '-' + Date.now(), label: m.label, category: m.category, cost: cible, startDate: '2026-01-01', duration: m.duration, mode: m.mode } as any);
      } else if (exist.cost !== cible) {
        changed = true;
        invSyncRef.current = true;
        updateInv(exist.id, { cost: cible });
      }
    }
  }, [(donnees as any).coutFoncier, (donnees as any).construction, (donnees as any).amenagements, (donnees as any).equipements, (donnees as any).preOuverture]);

  const update = useProjectStore((s: any) => s.updateDonneeCarrefour);

  const externalCharges = useProjectStore((s: any) => s.externalCharges) ?? [];
  const updateExternalCharges = useProjectStore((s: any) => s.updateExternalCharges);
  useEffect(() => {
    const loyerMensuel = Math.round(((donnees as any).loyerAnnuel ?? 134900000) / 12);
    const fraisSiegeMensuel = Math.round(((donnees as any).caAnnee1 ?? 1660000000) * (((donnees as any).fraisSiegePct ?? 2) / 100) / 12);
    const mapping = [
      { label: 'Loyer coque chaude', monthly: loyerMensuel },
      { label: 'Frais de siège', monthly: fraisSiegeMensuel },
    ];
    let next = [...(externalCharges as any[])];
    let changed = false;
    for (const m of mapping) {
      const idx = next.findIndex((c: any) => (c.label || '').toLowerCase() === m.label.toLowerCase());
      if (idx === -1) { next.push({ id: 'ch-' + m.label.replace(/\s/g, '-') + '-' + Date.now(), label: m.label, monthly: m.monthly }); changed = true; }
      else if (next[idx].monthly !== m.monthly) { next[idx] = { ...next[idx], monthly: m.monthly }; changed = true; }
    }
    if (changed && updateExternalCharges) updateExternalCharges(next);
  }, [(donnees as any).loyerAnnuel, (donnees as any).caAnnee1, (donnees as any).fraisSiegePct]);


  const appliquerSync = () => {
    const st: any = (useProjectStore as any).getState();
    const d = st.donneesCarrefour ?? {};
    // Programme
    const prog = st.programme;
    if (prog) {
      const loyerCible = d.loyerAnnuel ?? 134900000;
      const caCible = d.caAnnee1 ?? 1660000000;
      const margeCible = d.margeAnnee1 ?? 21;
      if (prog.loyerParMagasin !== loyerCible || prog.caParMagasin !== caCible || prog.margePct !== margeCible) {
        st.updateProgramme({ loyerParMagasin: loyerCible, caParMagasin: caCible, margePct: margeCible });
      }
    }
    // Investissements
    const invs = st.investments ?? [];
    const mapInv = [
      { label: 'Foncier', key: 'coutFoncier', category: 'Corporel', duration: 20, mode: 'Linéaire' },
      { label: 'Construction coque', key: 'construction', category: 'Corporel', duration: 10, mode: 'Linéaire' },
      { label: 'Aménagements intérieurs', key: 'amenagements', category: 'Corporel', duration: 7, mode: 'Linéaire' },
      { label: 'Équipements supermarché', key: 'equipements', category: 'Corporel', duration: 8, mode: 'Linéaire' },
      { label: 'Frais pré-ouverture', key: 'preOuverture', category: 'Incorporel', duration: 5, mode: 'Linéaire' },
    ];
    for (const m of mapInv) {
      const cible = d[m.key]; if (cible == null) continue;
      const exist = (invs as any[]).find((x: any) => (x.label || '').toLowerCase() === m.label.toLowerCase());
      if (!exist) st.addInvestment({ id: 'inv-' + m.key + '-' + Date.now(), label: m.label, category: m.category, cost: cible, startDate: '2026-01-01', duration: m.duration, mode: m.mode });
      else if (exist.cost !== cible) st.updateInvestment(exist.id, { cost: cible });
    }
    // Charges Externes - lecture en direct
    const ext = (useProjectStore as any).getState().externalCharges ?? [];
    const loyerMensuel = Math.round((d.loyerAnnuel ?? 134900000) / 12);
    const fraisSiegeMensuel = Math.round((d.caAnnee1 ?? 1660000000) * ((d.fraisSiegePct ?? 2) / 100) / 12);
    const mapCh = [
      { label: 'Loyer coque chaude', monthly: loyerMensuel },
      { label: 'Frais de siège', monthly: fraisSiegeMensuel },
    ];
    let next = [...ext];
    let changed = false;
    for (const m of mapCh) {
      const idx = next.findIndex((c: any) => (c.label || '').toLowerCase() === m.label.toLowerCase());
      if (idx === -1) { next.push({ id: 'ch-' + m.label.replace(/\s/g, '-') + '-' + Date.now(), label: m.label, monthly: m.monthly }); changed = true; }
      else if (next[idx].monthly !== m.monthly) { next[idx] = { ...next[idx], monthly: m.monthly }; changed = true; }
    }
    if (changed) (useProjectStore as any).getState().updateExternalCharges(next);
    alert('Synchro appliquée : Programme + Investissements + Charges Externes mis à jour depuis les données 2026. Va dans Assistant > Hypothèses, descends en bas, onglet Externes.');
  };

  let lastGroupe = '';
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
      <h2 className="text-base font-bold text-[#0F172A]">Dossier 【entity-CARREFOUR¦canonical_name=CARREFOUR】 - Données modifiables - Plan 2023 vers 2026</h2>
      <p className="text-sm text-slate-600 mt-1">Valeur 2023 verrouillée - source LUGAXIS Déc 2023. Valeur 2026 en jaune = celle qui alimente les calculs. Tu changes une fois ici, ça se met à jour partout.</p>
      <button onClick={appliquerSync} className="mt-2 px-4 py-2 rounded-xl bg-[#0F172A] text-white text-sm font-medium">Appliquer les données 2026 à Programme + Investissements + Charges</button>
      <div className="overflow-x-auto mt-3">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="text-left px-3 py-2">Donnée</th><th className="text-right px-3 py-2">2023 - Source</th><th className="text-right px-3 py-2">2026 - Modifiable</th><th className="text-left px-3 py-2">Source</th></tr>
          </thead>
          <tbody>
            {LIGNES.map((l) => {
              const header = l.groupe !== lastGroupe ? (() => { lastGroupe = l.groupe; return true; })() : false;
              const val2026 = (donnees as any)[l.key] ?? l.val2023;
              return (
                <>
                  {header && <tr className="bg-slate-100"><td colSpan={4} className="px-3 py-1.5 font-bold text-xs uppercase tracking-wide text-[#0F172A]">{l.groupe}</td></tr>}
                  <tr key={l.key} className="border-t border-slate-100">
                    <td className="px-3 py-1.5">{l.label}</td>
                    <td className="px-3 py-1.5 text-right text-slate-500">{fmt(l.val2023, l.unite)}</td>
                    <td className="px-3 py-1.5 text-right"><input type="number" value={val2026} onChange={(e) => update(l.key, Number(e.target.value))} className="w-36 text-right border border-amber-300 rounded-lg px-2 py-1 bg-yellow-50" /></td>
                    <td className="px-3 py-1.5 text-xs text-slate-500">{l.page}</td>
                  </tr>
                </>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 mt-2">Stock 38 M = 188 M Capex - 125 M équipements - 25 M pré-ouverture. Ne pas confondre avec un autre stock de 550 M hors plan.</p>
    </div>
  );
}

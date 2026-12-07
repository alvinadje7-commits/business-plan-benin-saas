import { useEffect } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { fmtFCFA } from '../../lib/sig-engine';
import { SECTORS } from '../../lib/mockup-data';
import { PAYS_LIST, getVillesPourPays } from '../../lib/pays-villes';
import { FormSection, FormField, inputClass, grid2 } from './FormSection';
import {
  LEGAL_FORMS,
  BENIN_CITIES,
  CONTEXT_FISCAL,
  type GeneralInfo,
  type LegalForm,
  type Shareholder,
} from '../../types/project';

interface Props {
  onSave?: (data: GeneralInfo) => void;
}

export function InfosGenerales({ onSave }: Props) {
  const info = useProjectStore((s) => s.info);
  const updateInfo = useProjectStore((s) => s.updateInfo);
  const setSelectedSector = useProjectStore((s) => s.setSelectedSector);

  // Fiche dynamique par secteur
  const isImmobilier = info.sectorCode === 'immobilier';
  const isElevage = info.sectorCode === 'aviculture' || info.sectorCode === 'elevage_autre';
  const isAgro = ['agriculture', 'anacarde', 'agro_industrie', 'transformation_agro'].includes(info.sectorCode);
  const titreSection5 = isImmobilier ? "5. Terrain et localisation projet" : isElevage ? "5. Site d'elevage" : isAgro ? "5. Site de production" : "5. Local / Site";
  const titreSection6 = isImmobilier ? "6. Programme - Composition" : isElevage ? "6. Batiments et cheptel" : isAgro ? "6. Production / Transformation" : "6. Offre / Equipements";
  const titreSection7 = isImmobilier ? "7. Avancement et calendrier" : isElevage ? "7. Avancement et cycle" : isAgro ? "7. Avancement et saison" : "7. Avancement et mise en service";
  const labelTerrainAdresse = isImmobilier ? "Adresse exacte du terrain" : isElevage ? "Adresse exacte du site d'elevage" : isAgro ? "Adresse exacte du site de production" : "Adresse exacte du local / site";
  const labelProgrammeLogements = isImmobilier ? "Logements, nombre, types, surfaces" : isElevage ? "Batiments d'elevage, nombre, capacite, sujets" : isAgro ? "Plantation / Parcelles, superficie, rendement" : "Rayons / Offre, surfaces, produits";
  const labelProgrammeCommerces = isImmobilier ? "Commerces, surfaces" : isElevage ? "Equipements elevage, abreuvement, alimentation" : isAgro ? "Transformation, capacite, lignes" : "Equipements, materiels";
  const labelTerrainSurface = isImmobilier ? "Superficie terrain" : isElevage ? "Superficie site d'elevage" : isAgro ? "Superficie site de production" : "Superficie local / site";
  const labelTerrainStatut = isImmobilier ? "Statut foncier, TF / ACD, numero" : isElevage ? "Statut foncier, bail, autorisation elevage" : isAgro ? "Statut foncier, titre, bail, superficie exploitee" : "Statut, bail, autorisation";
  const labelTerrainPrix = isImmobilier ? "Prix acquisition terrain" : isElevage ? "Cout acquisition / amenagement site" : isAgro ? "Cout acquisition / amenagement site" : "Cout acquisition / amenagement local";
  const labelTerrainPaye = isImmobilier ? "Terrain deja paye, oui / non, montant" : isElevage ? "Site deja paye, oui / non, montant" : isAgro ? "Site deja paye, oui / non, montant" : "Local deja paye, oui / non, montant";
  const labelTerrainViabilisation = isImmobilier ? "Acces, viabilisation, eau, electricite, route" : isElevage ? "Acces, eau, electricite, cloture, biosecurite" : isAgro ? "Acces, eau, irrigation, electricite, stockage" : "Acces, eau, electricite, equipements";
  const labelProgrammeType = isImmobilier ? "Type de complexe, residentiel, commercial, mixte" : isElevage ? "Type d'elevage, poulets, pondeuses, autres" : isAgro ? "Type de production, culture, transformation" : "Type d'offre, produits / services";
  const labelProgrammeBureaux = isImmobilier ? "Bureaux, surfaces" : isElevage ? "Batiments annexes, stockage, bureaux" : isAgro ? "Batiments, hangars, stockage" : "Bureaux, surfaces annexes";
  const labelProgrammeParking = isImmobilier ? "Parking, nombre de places" : isElevage ? "Capacite, nombre de sujets / lots" : isAgro ? "Capacite, tonnes / ha / lots" : "Capacite, places / couverts / vehicules";
  const labelProgrammeSurfaceBatie = isImmobilier ? "Surface batie totale" : isElevage ? "Surface batie totale, batiments" : isAgro ? "Surface batie totale, batiments" : "Surface totale, local";
  const labelProgrammeStanding = isImmobilier ? "Standing, equipements distinctifs" : isElevage ? "Equipements, ventilation, abreuvement" : isAgro ? "Equipements, machines, lignes" : "Equipements distinctifs, standing";
  const labelPermisStatut = isImmobilier ? "Permis de construire, obtenu / en cours" : isElevage ? "Autorisations, agrement veterinaire, obtenu / en cours" : isAgro ? "Autorisations, agrement, obtenu / en cours" : "Autorisations, licences, obtenu / en cours";
  const labelPermisDate = isImmobilier ? "Date permis" : "Date autorisation";
  const labelEtudesStatut = isImmobilier ? "Etudes architecturales, techniques, environnementales" : isElevage ? "Etudes, plan biosecurite, veterinaire" : isAgro ? "Etudes, agronomiques, techniques, environnementales" : "Etudes, techniques, environnementales";
  const labelTravauxDebut = isImmobilier ? "Debut travaux prevu" : isElevage ? "Debut installation / mise en place prevu" : isAgro ? "Debut campagne / installation prevu" : "Debut mise en service prevu";
  const labelTravauxDuree = isImmobilier ? "Duree travaux" : isElevage ? "Duree cycle, jours" : isAgro ? "Duree campagne / cycle" : "Duree mise en service";
  const labelLivraisonPrevue = isImmobilier ? "Livraison prevue" : isElevage ? "Premiere livraison / vente prevue" : isAgro ? "Premiere recolte / livraison prevue" : "Ouverture / livraison prevue";
  const handleSectorChange = (code: string) => { setSelectedSector(code); };

  const update = <K extends keyof GeneralInfo>(key: K, value: GeneralInfo[K]) => {
    updateInfo(key, value);
  };

  const handleSave = () => {
    if (onSave) onSave(info);
    else alert('💾 Infos générales - sauvegardées automatiquement (store local)');
  };

  // --- Gestion des associés (store live) ---
  const updateShareholder = (id: string, patch: Partial<Shareholder>) => {
    const next = info.shareholders.map((sh) => (sh.id === id ? { ...sh, ...patch } : sh));
    updateInfo('shareholders', next);
  };
  const addShareholder = () => {
    const id = 'sh' + Date.now();
    updateInfo('shareholders', [...info.shareholders, { id, name: '', parts: 0, percent: 0, amount: 0 }]);
  };
  const removeShareholder = (id: string) => {
    updateInfo('shareholders', info.shareholders.filter((sh) => sh.id !== id));
  };

  const totalPercent = info.shareholders.reduce((sum, s) => sum + (s.percent || 0), 0);
  const percentOk = Math.abs(totalPercent - 100) < 0.01;

  // Auto-sync : montant = capital × percent / 100 (toujours cohérent)
  useEffect(() => {
    const c = info.capital || 0;
    const needsUpdate = info.shareholders.some((sh) => {
      const expected = Math.round(c * (sh.percent || 0) / 100);
      return sh.amount !== expected;
    });
    if (needsUpdate) {
      const next = info.shareholders.map((sh) => ({
        ...sh,
        amount: Math.round(c * (sh.percent || 0) / 100),
      }));
      updateInfo('shareholders', next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info.capital, info.shareholders.map((sh) => sh.percent + ':' + sh.id).join('|')]);

  return (
    <div className="space-y-5">
      {/* En-tête de carte */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900">📋 Infos générales</h2>
        <p className="text-sm text-slate-500 mt-1">
          Identité du projet, promoteur et cadre juridique OHADA
        </p>
      </div>

      {/* 1. Identité du projet */}
      <FormSection title="1. Identité du projet" icon="🎯">
        <div className={grid2}>
          <FormField label="Nom du projet" required>
            <input
              type="text"
              value={info.projectName}
              onChange={(e) => update('projectName', e.target.value)}
              className={inputClass}
              placeholder="Ex : Élevage Poulets 5000 sujets"
            />
          </FormField>
          <FormField label="Secteur d'activité" required>
            <select
              value={info.sectorCode}
              onChange={(e) => handleSectorChange(e.target.value)}
              className={inputClass}
            >
              {SECTORS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.icon} {s.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <div className={grid2}>
          <FormField label="Date de démarrage" required>
            <input
              type="date"
              value={info.startDate}
              onChange={(e) => update('startDate', e.target.value)}
              className={inputClass}
            />
          </FormField>
          <FormField label="Pays" required>
            <select
              value={info.pays || 'Bénin'}
              onChange={(e) => {
                const pays = e.target.value;
                update('pays', pays);
                const villes = getVillesPourPays(pays);
                if (villes.length > 0) update('location', villes[0]);
              }}
              className={inputClass}
            >
              {PAYS_LIST.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Ville / Localisation" required>
            <select
              value={getVillesPourPays(info.pays || 'Bénin').includes(info.location) ? info.location : 'Autre ville...'}
              onChange={(e) => {
                if (e.target.value === 'Autre ville...') { update('location', ''); return; }
                update('location', e.target.value);
              }}
              className={inputClass}
            >
              {getVillesPourPays(info.pays || 'Bénin').map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
              <option value="Autre ville...">Autre ville... - saisir</option>
            </select>
            {!getVillesPourPays(info.pays || 'Bénin').includes(info.location) && (
              <input type="text" value={info.location} onChange={(e) => update('location', e.target.value)} placeholder="Saisis ta ville - ex : Gboguhé" className={inputClass + ' mt-2'} />
            )}
          </FormField>
        </div>
        <FormField label="Résumé exécutif" hint="200 mots maximum - qui, quoi, combien, où, quand">
          <textarea
            rows={3}
            maxLength={1200}
            value={info.summary}
            onChange={(e) => update('summary', e.target.value)}
            className={inputClass}
            placeholder="Projet d'élevage avicole moderne à Parakou, capacité 5000 sujets/cycle…"
          />
        </FormField>
      </FormSection>

      {/* 2. Porteur / Promoteur */}
      <FormSection title="2. Porteur / Promoteur" icon="👤">
        <div className={grid2}>
          <FormField label="Nom & Prénom(s)" required>
            <input type="text" value={info.promoterName}
              onChange={(e) => update('promoterName', e.target.value)}
              className={inputClass} />
          </FormField>
          <FormField label="Date de naissance" required>
            <input type="date" value={info.birthDate}
              onChange={(e) => update('birthDate', e.target.value)}
              className={inputClass} />
          </FormField>
        </div>
        <div className={grid2}>
          <FormField label="Email" required>
            <input type="email" value={info.email}
              onChange={(e) => update('email', e.target.value)}
              className={inputClass} placeholder="vous@exemple.bj" />
          </FormField>
          <FormField label="Téléphone" required>
            <input type="tel" value={info.phone}
              onChange={(e) => update('phone', e.target.value)}
              className={inputClass} placeholder="+229 97 XX XX XX" />
          </FormField>
        </div>
        <div className={grid2}>
          <FormField label="Fonction actuelle">
            <input type="text" value={info.currentRole}
              onChange={(e) => update('currentRole', e.target.value)}
              className={inputClass} />
          </FormField>
          <FormField label="Expérience / CV synthétique">
            <input type="text" value={info.experience}
              onChange={(e) => update('experience', e.target.value)}
              className={inputClass} placeholder="Ex : 8 ans en agro-business" />
          </FormField>
        </div>
      </FormSection>

      {/* 3. Forme juridique */}
      <FormSection title="3. Forme juridique (OHADA)" icon="⚖️">
        <FormField label="Forme sociale" required>
          <div className="flex flex-wrap gap-2">
            {LEGAL_FORMS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => update('legalForm', f.value as LegalForm)}
                className={`px-4 py-2 rounded-xl border text-sm font-medium transition ${
                  info.legalForm === f.value
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
                title={f.note}
              >
                {f.label}
              </button>
            ))}
          </div>
        </FormField>

        <div className={grid2}>
          <FormField
            label="Capital social"
            required
            hint={
              LEGAL_FORMS.find((f) => f.value === info.legalForm)?.note
            }
          >
            <div className="relative">
              <input
                type="number"
                value={info.capital}
                onChange={(e) => update('capital', Number(e.target.value))}
                className={inputClass}
                min={0}
                step={100000}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">FCFA</span>
            </div>
          </FormField>
          <FormField label="Total réparti">
            <div className={`${inputClass} bg-slate-50 flex items-center justify-between`}>
              <span className="text-sm font-medium">{totalPercent.toFixed(1)} % - {fmtFCFA(Math.round((info.capital || 0) * totalPercent / 100))}</span>
              {percentOk ? (
                <span className="text-xs text-emerald-600 font-medium">✅ 100 %</span>
              ) : (
                <span className="text-xs text-amber-600 font-medium">⚠️ doit faire 100 %</span>
              )}
            </div>
          </FormField>
        </div>

        {/* Tableau des associés */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-slate-700">Répartition du capital</label>
            <button
              type="button"
              onClick={addShareholder}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
            >
              + Ajouter un associé
            </button>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-xs uppercase">Associé</th>
                  <th className="text-right px-3 py-2 font-medium text-xs uppercase w-24">Parts</th>
                  <th className="text-right px-3 py-2 font-medium text-xs uppercase w-24">%</th>
                  <th className="text-right px-3 py-2 font-medium text-xs uppercase w-40">Montant (FCFA)</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody>
                {info.shareholders.map((s) => (
                  <tr key={s.id} className="border-t border-slate-100">
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={s.name}
                        onChange={(e) => updateShareholder(s.id, { name: e.target.value })}
                        className="w-full px-2 py-1 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-slate-400"
                        placeholder="Nom de l'associé"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={s.parts}
                        onChange={(e) => updateShareholder(s.id, { parts: Number(e.target.value) })}
                        className="w-full px-2 py-1 rounded-lg border border-slate-200 text-sm text-right focus:outline-none focus:border-slate-400"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={s.percent}
                        onChange={(e) => updateShareholder(s.id, { percent: Number(e.target.value) })}
                        className="w-full px-2 py-1 rounded-lg border border-slate-200 text-sm text-right focus:outline-none focus:border-slate-400"
                      />
                    </td>
                    <td className="px-3 py-2 text-right text-sm font-medium text-slate-700 tabular-nums">
                      {fmtFCFA(Math.round((info.capital || 0) * (s.percent || 0) / 100))}
                    </td>
                    <td className="px-2 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => removeShareholder(s.id)}
                        className="text-red-400 hover:text-red-600 text-sm"
                        title="Supprimer"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </FormSection>

      {/* 4. Identifiants officiels */}
      <FormSection title={`4. Identifiants officiels (${info.pays || "Bénin"})`} icon="📇">
        <div className={grid2}>
          <FormField label="RCCM">
            <input type="text" value={info.rccm}
              onChange={(e) => update('rccm', e.target.value)}
              className={inputClass} placeholder="RB/COT/26 B 12345" />
          </FormField>
          <FormField label="IFU">
            <input type="text" value={info.ifu}
              onChange={(e) => update('ifu', e.target.value)}
              className={inputClass} placeholder="3202312345678" />
          </FormField>
        </div>
        <FormField label="Adresse du siège social">
          <input type="text" value={info.address}
            onChange={(e) => update('address', e.target.value)}
            className={inputClass} />
        </FormField>
      </FormSection>

            {/* 5. Terrain et localisation projet */}
      <FormSection title={titreSection5} icon="📍">
        <div className={grid2}>
          <FormField label={labelTerrainAdresse}>
            <input type="text" value={info.terrainAdresse} onChange={(e) => update('terrainAdresse', e.target.value)} className={inputClass} />
          </FormField>
          <FormField label={labelTerrainSurface}>
            <input type="text" value={info.terrainSurface} onChange={(e) => update('terrainSurface', e.target.value)} className={inputClass} placeholder="Ex : 1 200 m2" />
          </FormField>
        </div>
        <FormField label={labelTerrainStatut}>
          <input type="text" value={info.terrainStatut} onChange={(e) => update('terrainStatut', e.target.value)} className={inputClass} />
        </FormField>
        <div className={grid2}>
          <FormField label={labelTerrainPrix}>
            <input type="text" value={info.terrainPrix} onChange={(e) => update('terrainPrix', e.target.value)} className={inputClass} />
          </FormField>
          <FormField label={labelTerrainPaye}>
            <input type="text" value={info.terrainPaye} onChange={(e) => update('terrainPaye', e.target.value)} className={inputClass} />
          </FormField>
        </div>
        <FormField label={labelTerrainViabilisation}>
          <textarea rows={2} value={info.terrainViabilisation} onChange={(e) => update('terrainViabilisation', e.target.value)} className={inputClass} />
        </FormField>
      </FormSection>

      {/* 6. Programme - Composition */}
      <FormSection title={titreSection6} icon="🏗">
        <FormField label={labelProgrammeType}>
          <input type="text" value={info.programmeType} onChange={(e) => update('programmeType', e.target.value)} className={inputClass} />
        </FormField>
        <FormField label={labelProgrammeLogements}>
          <textarea rows={2} value={info.programmeLogements} onChange={(e) => update('programmeLogements', e.target.value)} className={inputClass} />
        </FormField>
        <FormField label={labelProgrammeCommerces}>
          <textarea rows={2} value={info.programmeCommerces} onChange={(e) => update('programmeCommerces', e.target.value)} className={inputClass} />
        </FormField>
        <div className={grid2}>
          <FormField label={labelProgrammeBureaux}>
            <input type="text" value={info.programmeBureaux} onChange={(e) => update('programmeBureaux', e.target.value)} className={inputClass} />
          </FormField>
          <FormField label={labelProgrammeParking}>
            <input type="text" value={info.programmeParking} onChange={(e) => update('programmeParking', e.target.value)} className={inputClass} />
          </FormField>
        </div>
        <div className={grid2}>
          <FormField label={labelProgrammeSurfaceBatie}>
            <input type="text" value={info.programmeSurfaceBatie} onChange={(e) => update('programmeSurfaceBatie', e.target.value)} className={inputClass} />
          </FormField>
          <FormField label={labelProgrammeStanding}>
            <input type="text" value={info.programmeStanding} onChange={(e) => update('programmeStanding', e.target.value)} className={inputClass} />
          </FormField>
        </div>
      </FormSection>

      {/* 7. Avancement et calendrier */}
      <FormSection title={titreSection7} icon="📅">
        <div className={grid2}>
          <FormField label={labelPermisStatut}>
            <input type="text" value={info.permisStatut} onChange={(e) => update('permisStatut', e.target.value)} className={inputClass} />
          </FormField>
          <FormField label={labelPermisDate}>
            <input type="text" value={info.permisDate} onChange={(e) => update('permisDate', e.target.value)} className={inputClass} />
          </FormField>
        </div>
        <FormField label={labelEtudesStatut}>
          <textarea rows={2} value={info.etudesStatut} onChange={(e) => update('etudesStatut', e.target.value)} className={inputClass} />
        </FormField>
        <div className={grid2}>
          <FormField label={labelTravauxDebut}>
            <input type="text" value={info.travauxDebut} onChange={(e) => update('travauxDebut', e.target.value)} className={inputClass} />
          </FormField>
          <FormField label={labelTravauxDuree}>
            <input type="text" value={info.travauxDuree} onChange={(e) => update('travauxDuree', e.target.value)} className={inputClass} />
          </FormField>
        </div>
        <div className={grid2}>
          <FormField label={labelLivraisonPrevue}>
            <input type="text" value={info.livraisonPrevue} onChange={(e) => update('livraisonPrevue', e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="% avancement actuel">
            <input type="text" value={info.avancementPct} onChange={(e) => update('avancementPct', e.target.value)} className={inputClass} />
          </FormField>
        </div>
      </FormSection>

      {/* 8. Marche et commercialisation */}
      <FormSection title="8. Marche et commercialisation" icon="📈">
        <FormField label="Clients cibles">
          <textarea rows={2} value={info.clientsCibles} onChange={(e) => update('clientsCibles', e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Prix de vente / location par type">
          <textarea rows={2} value={info.prixVenteLocation} onChange={(e) => update('prixVenteLocation', e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Pre-commercialisation deja faite">
          <textarea rows={2} value={info.preCommercialisation} onChange={(e) => update('preCommercialisation', e.target.value)} className={inputClass} />
        </FormField>
        <FormField label={`Concurrents directs à ${info.location || "Cotonou"}`}>
          <textarea rows={2} value={info.concurrents} onChange={(e) => update('concurrents', e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Avantage distinctif du projet">
          <textarea rows={2} value={info.avantageDistinctif} onChange={(e) => update('avantageDistinctif', e.target.value)} className={inputClass} />
        </FormField>
      </FormSection>

      {/* 9. Partenaires et execution */}
      <FormSection title="9. Partenaires et execution" icon="🤝">
        <div className={grid2}>
          <FormField label="Architecte / BET">
            <input type="text" value={info.architecteBet} onChange={(e) => update('architecteBet', e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Entreprise de construction">
            <input type="text" value={info.entrepriseConstruction} onChange={(e) => update('entrepriseConstruction', e.target.value)} className={inputClass} />
          </FormField>
        </div>
        <div className={grid2}>
          <FormField label="Commercialisateur / gestionnaire">
            <input type="text" value={info.commercialisateur} onChange={(e) => update('commercialisateur', e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Banque / autres partenaires">
            <input type="text" value={info.banquePartenaire} onChange={(e) => update('banquePartenaire', e.target.value)} className={inputClass} />
          </FormField>
        </div>
      </FormSection>

      {/* 10. Exploitation et revenus */}
      <FormSection title="10. Exploitation et revenus" icon="💰">
        <FormField label="Detail du CA par pole">
          <textarea rows={3} value={info.revenusParPole} onChange={(e) => update('revenusParPole', e.target.value)} className={inputClass} placeholder="Ex : Logements 300 M, Commerces 120 M, Parking 59 M" />
        </FormField>
        <FormField label="Hypothese taux occupation / remplissage">
          <input type="text" value={info.tauxOccupation} onChange={(e) => update('tauxOccupation', e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Charges principales">
          <textarea rows={2} value={info.chargesPrincipales} onChange={(e) => update('chargesPrincipales', e.target.value)} className={inputClass} />
        </FormField>
      </FormSection>

      {/* 11. Financement et garanties */}
      <FormSection title="11. Financement et garanties" icon="🛡">
        <FormField label="Apport, deja mobilise / a mobiliser, detail">
          <textarea rows={2} value={info.apportDetail} onChange={(e) => update('apportDetail', e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Autres financements deja obtenus">
          <textarea rows={2} value={info.autresFinancements} onChange={(e) => update('autresFinancements', e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Garanties proposees, hypotheque, nantissement, caution">
          <textarea rows={2} value={info.garantiesProposees} onChange={(e) => update('garantiesProposees', e.target.value)} className={inputClass} />
        </FormField>
        <FormField label="Suretes deja en place">
          <textarea rows={2} value={info.suretesEnPlace} onChange={(e) => update('suretesEnPlace', e.target.value)} className={inputClass} />
        </FormField>
      </FormSection>

      {/* 12. Societe et documents */}
      <FormSection title="12. Societe et documents" icon="📁">
        <div className={grid2}>
          <FormField label="Date de creation societe">
            <input type="date" value={info.companyCreationDate} onChange={(e) => update('companyCreationDate', e.target.value)} className={inputClass} />
          </FormField>
          <FormField label="Activite principale societe">
            <input type="text" value={info.companyActivity} onChange={(e) => update('companyActivity', e.target.value)} className={inputClass} />
          </FormField>
        </div>
        <FormField label="Documents disponibles, statuts, RCCM, TF, permis, etudes, plans">
          <textarea rows={3} value={info.documentsDisponibles} onChange={(e) => update('documentsDisponibles', e.target.value)} className={inputClass} />
        </FormField>
      </FormSection>

{/* Contexte fiscal */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wide mb-2">
          ⓘ Contexte fiscal (pré-rempli, modifiable)
        </p>
        <div className="flex flex-wrap gap-3 text-sm text-emerald-900">
          <span className="px-3 py-1 rounded-lg bg-white border border-emerald-200">
            Devise : <b>{CONTEXT_FISCAL.currency}</b>
          </span>
          <span className="px-3 py-1 rounded-lg bg-white border border-emerald-200">
            IS : <b>{CONTEXT_FISCAL.taxRate} %</b>
          </span>
          <span className="px-3 py-1 rounded-lg bg-white border border-emerald-200">
            TVA : <b>{CONTEXT_FISCAL.vatRate} %</b>
          </span>
          <span className="px-3 py-1 rounded-lg bg-white border border-emerald-200">
            CNSS : <b>{CONTEXT_FISCAL.socialRate} %</b>
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium hover:bg-slate-50"
        >
          💾 Enregistrer le brouillon
        </button>
      </div>
    </div>
  );
}

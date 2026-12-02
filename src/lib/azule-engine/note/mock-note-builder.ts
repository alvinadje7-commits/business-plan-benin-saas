import type { NoteGenerationRequest, NoteGenerationResponse } from "./types";
import type { NoteSection } from "../../../app/azule/types";

function fmtFCFA(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "N/A";
  const abs = Math.abs(n);
  if (abs >= 1e9) return (n / 1e9).toFixed(2).replace(".", ",") + " Md FCFA";
  if (abs >= 1e6) return (n / 1e6).toFixed(2).replace(".", ",") + " M FCFA";
  return Math.round(n).toLocaleString("fr-FR").replace(/\u202f/g, " ") + " FCFA";
}

function fmtPct(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "N/A";
  return (n * 100).toFixed(2).replace(".", ",") + " %";
}

function fmtRatio(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "N/A";
  return n.toFixed(2).replace(".", ",") + "×";
}

const VERDICT_LABEL: Record<string, string> = {
  bancable: "Bancable",
  sous_conditions: "Bancable sous conditions",
  non_bancable: "Non bancable en l'état",
};

/**
 * Construit une note de démonstration côté client (fallback dev / no-key).
 * Tous les chiffres proviennent des agrégats → la consistency check passe.
 */
export function buildMockNote(req: NoteGenerationRequest): NoteGenerationResponse {
  const ag = req.aggregates;
  const meta = req.projectMeta;

  const sections: NoteSection[] = [
    {
      numero: 1,
      titre: "Page de garde",
      pageNumber: 1,
      contenu:
        "# " + meta.name + "\n\n**" + meta.location + "**\n\nVersion " + meta.version + " · Scénario **" + req.scenario + "**\n\n_Strictement confidentiel_ - destinataire : " + req.destinataire + "\n\nGénéré le " + new Date().toLocaleDateString("fr-FR"),
    },
    {
      numero: 2,
      titre: "Avis de bancabilité",
      pageNumber: 1,
      contenu:
        "## Verdict : " + (VERDICT_LABEL[req.verdictPreCalcule] || req.verdictPreCalcule) + "\n\n" +
        (req.verdictRaisons || []).map((r) => "- " + r).join("\n") +
        "\n\n_Le verdict est calculé par règles déterministes, l'IA ne le modifie pas._",
    },
    {
      numero: 3,
      titre: "Le projet en bref",
      pageNumber: 2,
      contenu:
        "## Programme\n\nProjet hôtelier et parc aquatique à Assinie-Mafia : 90 clés, parc aquatique, événementiel, restauration.\n\n" +
        "- **Coût total TTC** : " + fmtFCFA(ag.coutTotalTTC) + "\n" +
        "- **Coût par clé** : " + fmtFCFA(ag.coutParCle) + "\n" +
        "- **Coût par m²** : " + fmtFCFA(ag.coutParM2),
    },
    {
      numero: 4,
      titre: "Plan de financement",
      pageNumber: 2,
      contenu:
        "## Sources et emplois\n\n" +
        "- **Dette totale** : " + fmtFCFA(ag.detteTotale) + "\n" +
        "- **Fonds propres** : " + fmtFCFA(ag.fondsPropresTotal) + "\n" +
        "- **Intérêts intercalaires** : " + fmtFCFA(ag.interetsIntercalaires) + "\n\n" +
        "_Écart sources/emplois_ : " + (ag.ecartSourcesEmplois * 100).toFixed(3) + " %",
    },
    {
      numero: 5,
      titre: "Agrégats clés",
      pageNumber: 3,
      contenu:
        "## Indicateurs financiers\n\n" +
        "- **VAN projet** : " + fmtFCFA(ag.vanProjet) + "\n" +
        "- **TRI projet** : " + fmtPct(ag.triProjet) + "\n" +
        "- **Payback simple** : " + (ag.paybackSimple === Infinity ? "N/A" : ag.paybackSimple.toFixed(1) + " ans") + "\n" +
        "- **DSCR min** : " + fmtRatio(ag.dscrMin) + "\n" +
        "- **DSCR moyen** : " + fmtRatio(ag.dscrMoyen) + "\n" +
        "- **LLCR** : " + fmtRatio(ag.llcr) + "\n" +
        "- **Valeur terminale** : " + fmtFCFA(ag.valeurTerminale),
    },
    {
      numero: 6,
      titre: "Rentabilité et capacité de remboursement",
      pageNumber: 3,
      contenu:
        "## Exploitation\n\n" +
        "- **CA année 1** : " + fmtFCFA(ag.caTotalA1) + "\n" +
        "- **EBITDA année 1** : " + fmtFCFA(ag.ebitdaA1) + "\n" +
        "- **Marge EBITDA** : " + fmtPct(ag.margeEbitdaA1) + "\n" +
        "- **Année de bascule** : " + (ag.anneeBascule > 0 ? "A" + ag.anneeBascule : "N/A") + "\n\n" +
        "_Dette / EBITDA en année 1_ : " + fmtRatio(ag.detteSurEbitdaY1),
    },
    {
      numero: 7,
      titre: "Sensibilités et scénarios",
      pageNumber: 4,
      contenu:
        "## Sensibilités\n\nLes scénarios Prudent, Base et Optimiste, le diagramme en tornade et la dette maximale compatible DSCR cible sont disponibles dans l'onglet **Scénarios**.\n\n" +
        "_Cible prudentielle_ : le ratio dette/EBITDA an 1 doit rester sous le seuil réglementaire (voir section 5).",
    },
    {
      numero: 8,
      titre: "Risques et mesures d'atténuation",
      pageNumber: 4,
      contenu:
        "## Risques identifiés\n\n" +
        "- Foncier et permis de construire\n" +
        "- Dérive des coûts de construction sur 24 mois\n" +
        "- Saisonnalité des revenus hôteliers et du parc aquatique\n" +
        "- Montée en charge commerciale\n" +
        "- Taux d'intérêt et change EUR/XOF\n\n" +
        "**Mesures d'atténuation** : garantie d'achèvement, comptes séquestres, fonds propres injectés en premier, assurances TRC et dommages-ouvrage.",
    },
    {
      numero: 9,
      titre: "Conditions suspensives et garanties",
      pageNumber: 5,
      contenu:
        "## Conditions recommandées\n\n" +
        "- Hypothèque sur le site et les constructions\n" +
        "- Nantissement du fonds de commerce\n" +
        "- Cession de créances sur les exploitants\n" +
        "- Comptes séquestres pour les recettes\n" +
        "- Garantie d'achèvement (GFA)\n" +
        "- Assurances TRC + dommages-ouvrage + perte d'exploitation",
    },
    {
      numero: 10,
      titre: "Points ouverts et hypothèses à valider",
      pageNumber: 5,
      contenu:
        "## À valider avec les parties prenantes\n\n" +
        "- Hypothèses d'exploitation (badges orange dans l'interface - statut « à valider »)\n" +
        "- Prix du foncier (paramétrable dans l'interface)\n" +
        "- Taux d'occupation hôtelière (courbe de montée en charge)\n" +
        "- Fréquentation du parc aquatique\n" +
        "- Taux d'intérêt des tranches DFI et banques locales",
    },
    {
      numero: 11,
      titre: "Annexes",
      pageNumber: 6,
      contenu:
        "## Sources et références\n\n" +
        "- Estimation sommaire **V7** - Koffi & Diabaté Architectes, nov. 2026\n" +
        "- Tableau des surfaces **V4** - Koffi & Diabaté, nov. 2026\n" +
        "- Modèle financier AZULÉ version " + meta.version + " - scénario " + req.scenario + "\n\n" +
        "_Le présent document est strictement confidentiel et ne peut être diffusé sans autorisation écrite du promoteur._",
    },
  ];

  return {
    verdict: req.verdictPreCalcule,
    verdictRaisons: req.verdictRaisons,
    sections,
    model: "mock",
    tokensIn: 0,
    tokensOut: 0,
    contentHash: "mock-" + Date.now(),
  };
}

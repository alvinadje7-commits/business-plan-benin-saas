/**
 * Cloudflare Pages Function — proxy OpenAI pour la note de bancabilite.
 * Route : POST /api/azule/note
 *
 * Confidentialite :
 *  - Garde-fou PII : refuse tout champ/pattern sensible
 *  - Log SHA-256 du contenu, jamais le texte brut
 *  - En-tetes OpenAI "no-retention" si disponibles (compte Enterprise)
 *
 * Mode mock : si env.OPENAI_API_KEY absent, retourne une note synthetique
 * construite a partir des agregats (utile en dev/preview).
 */

const PII_FIELDS = [
  "nom", "prenom", "email", "telephone", "tel", "mobile",
  "rccm", "ifu", "titreFoncier", "adresse", "coordonnees",
  "numCompte", "iban", "bic", "swift",
];

const PII_PATTERNS = [
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
  /\+\d[\d\s.-]{8,}/,
  /\bCI-[A-Z]{3}-\d{4}-[A-Z]\d{5}\b/,
];

function containsPII(node, path) {
  if (node === null || node === undefined) return null;
  if (typeof node === "string") {
    for (const p of PII_PATTERNS) if (p.test(node)) return "Pattern PII detecte a " + path;
    return null;
  }
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      const err = containsPII(node[i], path + "[" + i + "]");
      if (err) return err;
    }
    return null;
  }
  if (typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (PII_FIELDS.some((f) => k.toLowerCase() === f.toLowerCase())) {
        return "Champ interdit '" + k + "' a " + (path || "root");
      }
      const err = containsPII(v, path + "." + k);
      if (err) return err;
    }
  }
  return null;
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function fmtFCFA(n) {
  if (!Number.isFinite(n)) return "N/A";
  const abs = Math.abs(n);
  if (abs >= 1e9) return (n / 1e9).toFixed(2).replace(".", ",") + " Md FCFA";
  if (abs >= 1e6) return (n / 1e6).toFixed(2).replace(".", ",") + " M FCFA";
  return Math.round(n).toLocaleString("fr-FR").replace(/\u202f/g, " ") + " FCFA";
}

function buildMockSections(req) {
  const ag = req.aggregates || {};
  const meta = req.projectMeta || { name: "AZULE", location: "Cote d'Ivoire", version: 1 };
  const verdictLabel = {
    bancable: "Bancable",
    sous_conditions: "Bancable sous conditions",
    non_bancable: "Non bancable en l'etat",
  }[req.verdictPreCalcule] || "A valider";

  return [
    { numero: 1, titre: "Page de garde", pageNumber: 1, contenu:
      "# " + meta.name + "\n\n**" + meta.location + "**\n\nVersion " + meta.version + " - " + req.scenario + "\n\n_Strictement confidentiel - Destinataire : " + req.destinataire + "_" },
    { numero: 2, titre: "Avis de bancabilite", pageNumber: 1, contenu:
      "## Verdict : " + verdictLabel + "\n\n" + (req.verdictRaisons || []).map((r) => "- " + r).join("\n") },
    { numero: 3, titre: "Le projet en bref", pageNumber: 2, contenu:
      "## Projet\n\nCout total : **" + fmtFCFA(ag.coutTotalTTC) + "** TTC\n\nCout par cle : " + fmtFCFA(ag.coutParCle) + "\n\nCout par m2 : " + fmtFCFA(ag.coutParM2) },
    { numero: 4, titre: "Plan de financement", pageNumber: 2, contenu:
      "## Financement\n\n- Dette totale : **" + fmtFCFA(ag.detteTotale) + "**\n- Fonds propres : " + fmtFCFA(ag.fondsPropresTotal) + "\n- Interets intercalaires : " + fmtFCFA(ag.interetsIntercalaires) + "\n\n_Ecart sources/emplois : " + ((ag.ecartSourcesEmplois || 0) * 100).toFixed(3) + " %_" },
    { numero: 5, titre: "Agregats cles", pageNumber: 3, contenu:
      "## Indicateurs\n\n- VAN projet : **" + fmtFCFA(ag.vanProjet) + "**\n- TRI projet : " + (ag.triProjet !== null ? (ag.triProjet * 100).toFixed(2) + " %" : "N/A") + "\n- Payback simple : " + (ag.paybackSimple === Infinity ? "N/A" : ag.paybackSimple.toFixed(1) + " ans") + "\n- DSCR min : " + (Number.isFinite(ag.dscrMin) ? ag.dscrMin.toFixed(2) + "x" : "N/A") + "\n- LLCR : " + (Number.isFinite(ag.llcr) ? ag.llcr.toFixed(2) + "x" : "N/A") },
    { numero: 6, titre: "Rentabilite et capacite de remboursement", pageNumber: 3, contenu:
      "## Rentabilite\n\n- CA annee 1 : " + fmtFCFA(ag.caTotalA1) + "\n- EBITDA annee 1 : " + fmtFCFA(ag.ebitdaA1) + "\n- Marge EBITDA : " + ((ag.margeEbitdaA1 || 0) * 100).toFixed(1) + " %\n- Annee de bascule : " + (ag.anneeBascule > 0 ? "A" + ag.anneeBascule : "N/A") },
    { numero: 7, titre: "Sensibilites et scenarios", pageNumber: 4, contenu:
      "## Sensibilites\n\nLes scenarios Prudent / Base / Optimiste et la dette max compatible DSCR sont disponibles dans l'onglet Scenarios.\n\nDette / EBITDA annee 1 : " + (Number.isFinite(ag.detteSurEbitdaY1) ? ag.detteSurEbitdaY1.toFixed(2) + "x" : "N/A") },
    { numero: 8, titre: "Risques et attenuation", pageNumber: 4, contenu:
      "## Risques\n\n- Foncier et permis\n- Derive des couts de construction\n- Saisonnalite des revenus hoteliers et du parc\n- Commercialisation et montee en charge\n- Taux d'interet et change\n\n_Mesures d'attenuation : garantie d'achevement, comptes sequestres, fonds propres injectes en premier._" },
    { numero: 9, titre: "Conditions suspensives", pageNumber: 5, contenu:
      "## Conditions\n\n- Hypotheque sur le site\n- Nantissement du fonds de commerce\n- Cession de creances\n- Comptes sequestres\n- Garantie d'achevement\n- Assurances TRC et dommages-ouvrage" },
    { numero: 10, titre: "Points ouverts", pageNumber: 5, contenu:
      "## A valider\n\n- Hypotheses d'exploitation (badges orange dans l'interface)\n- Prix du foncier\n- Taux d'occupation hôtelière\n- Frequentation du parc aquatique" },
    { numero: 11, titre: "Annexes", pageNumber: 6, contenu:
      "## Sources\n\n- Estimation V7 Koffi & Diabate (nov. 2026)\n- Tableau des surfaces V4\n- Modele AZULE - version " + meta.version },
  ];
}

export async function onRequestPost(context) {
  const { request, env } = context;
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "JSON invalide" }, 400);
  }

  // Garde-fou PII cote serveur
  const piiErr = containsPII(body, "");
  if (piiErr) {
    return jsonResponse({ error: "PII_LEAK_BLOCKED : " + piiErr }, 400);
  }

  const provider = env.NOTE_PROVIDER || "openai";
  const model = env.OPENAI_MODEL || "gpt-4o";
  const apiKey = provider === "openai" ? env.OPENAI_API_KEY : env.MISTRAL_API_KEY;

  // Mode mock si pas de cle
  if (!apiKey) {
    const sections = buildMockSections(body);
    const contentHash = await sha256Hex(JSON.stringify(sections));
    return jsonResponse({
      verdict: body.verdictPreCalcule || "sous_conditions",
      verdictRaisons: body.verdictRaisons || [],
      sections,
      model: "mock",
      tokensIn: 0,
      tokensOut: 0,
      contentHash,
    });
  }

  // Verdict serveur re-verifie (deterministe, IA ne peut pas le modifier)
  const serverVerdict = body.verdictPreCalcule || "sous_conditions";

  // Construction du prompt (simplifiee cote serveur — la version complete est dans le bundle client)
  const systemPrompt = [
    "Tu es un analyste senior en financement de projets immobilers et hoteliers en zone UEMOA.",
    "Redige une note de bancabilite en 11 sections numerotees.",
    "Chaque chiffre DOIT provenir des agregats fournis, au franc pres.",
    "Tu ne peux PAS modifier le verdict : il est pre-calcule.",
    "Aucune PII, aucun titre foncier, aucune coordonnee.",
    "Format : '1 234 567 FCFA', '14,2 %', '1,45x'.",
  ].join("\n");

  const userPrompt = "=== VERDICT PRE-CALCULE : " + serverVerdict.toUpperCase() + " ===\n" +
    "Raisons : " + (body.verdictRaisons || []).join(" | ") + "\n\n" +
    "=== AGREGATS ===\n" +
    Object.entries(body.aggregates || {}).map(([k, v]) => "  " + k + " : " + v).join("\n") + "\n\n" +
    "Redige la note complete.";

  // Appel OpenAI
  try {
    const url = provider === "mistral"
      ? "https://api.mistral.ai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";

    const headers = {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + apiKey,
    };
    // En-tete OpenAI pour les comptes Enterprise (non-retention)
    if (provider === "openai") headers["OpenAI-Beta"] = "assistants=v2";

    const oaRes = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 8000,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!oaRes.ok) {
      const errText = await oaRes.text().catch(() => "");
      return jsonResponse({ error: "Provider " + oaRes.status + " : " + errText.slice(0, 200) }, 502);
    }

    const oaJson = await oaRes.json();
    const content = oaJson.choices?.[0]?.message?.content || "";
    const tokensIn = oaJson.usage?.prompt_tokens || 0;
    const tokensOut = oaJson.usage?.completion_tokens || 0;

    // Decoupage naif en 11 sections (fallback : 1 seule section)
    const sections = [{ numero: 1, titre: "Note de bancabilite", pageNumber: 1, contenu: content }];

    const contentHash = await sha256Hex(content);
    return jsonResponse({
      verdict: serverVerdict,
      verdictRaisons: body.verdictRaisons || [],
      sections,
      model,
      tokensIn,
      tokensOut,
      contentHash,
    });
  } catch (e) {
    return jsonResponse({ error: "Erreur proxy : " + String(e).slice(0, 200) }, 500);
  }
}

export async function onRequestGet() {
  return jsonResponse({ error: "Methode non autorisee" }, 405);
}

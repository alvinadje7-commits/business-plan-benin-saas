import type { NoteAggregates } from "./types";

interface ExtractedNumber {
  raw: string;
  value: number;
  kind: "fcfa" | "md" | "m" | "pct" | "ratio" | "annee" | "abs";
  position: number;
}

const NUMBER_REGEX = /(-?\d[\d\s.,]*)\s*(Md|M|%|×|x|FCFA)?/g;

function parseRawToNumber(raw: string, kind: string): number {
  const cleaned = raw.replace(/\s/g, "").replace(/,/g, ".");
  const base = parseFloat(cleaned);
  if (isNaN(base)) return NaN;
  if (kind === "Md") return base * 1_000_000_000;
  if (kind === "M") return base * 1_000_000;
  return base;
}

function extractNumbers(text: string): ExtractedNumber[] {
  const results: ExtractedNumber[] = [];
  let match: RegExpExecArray | null;
  const re = new RegExp(NUMBER_REGEX.source, "g");
  while ((match = re.exec(text)) !== null) {
    const raw = match[1].trim();
    const suffix = match[2] || "";
    const value = parseRawToNumber(raw, suffix);
    if (isNaN(value)) continue;
    if (raw.replace(/\D/g, "").length === 0) continue;

    let kind: ExtractedNumber["kind"] = "abs";
    if (suffix === "Md") kind = "md";
    else if (suffix === "M") kind = "m";
    else if (suffix === "%") kind = "pct";
    else if (suffix === "×" || suffix === "x") kind = "ratio";
    else if (Math.abs(value) >= 2020 && Math.abs(value) <= 2100 && Number.isInteger(value)) kind = "annee";

    results.push({ raw, value, kind, position: match.index });
  }
  return results;
}

export interface ConsistencyEcart {
  raw: string;
  value: number;
  nearestKey: string | null;
  nearestValue: number | null;
  relativeError: number | null;
  reason: string;
}

export interface ConsistencyResult {
  passed: boolean;
  totalExtracted: number;
  tracedCount: number;
  ecarts: ConsistencyEcart[];
}

/**
 * Vérifie que chaque nombre significatif du texte correspond à un agrégat du modèle (à ±tolerance).
 * Ignore : années (2020-2100), numéros < 100 (sections, pagination).
 * Échoue si : un nombre > 1000 n'a pas de correspondance OU si écart > tolérance.
 */
export function checkConsistency(
  text: string,
  aggregates: NoteAggregates,
  tolerance: number = 0.001,
): ConsistencyResult {
  const numbers = extractNumbers(text);
  const ecarts: ConsistencyEcart[] = [];
  let tracedCount = 0;
  let significantCount = 0;

  const aggregateEntries = Object.entries(aggregates)
    .filter(([, v]) => typeof v === "number" && v !== null)
    .map(([k, v]) => ({ key: k, value: v as number }));

  for (const num of numbers) {
    if (num.kind === "annee") continue;
    if (num.kind === "abs" && Math.abs(num.value) < 100) continue;

    significantCount++;

    let bestKey: string | null = null;
    let bestValue: number | null = null;
    let bestRelErr = Infinity;

    for (const { key, value } of aggregateEntries) {
      if (value === 0) continue;
      let relErr = Math.abs(num.value - value) / Math.abs(value);

      if (num.kind === "pct") {
        const relErrPct = Math.abs(num.value - value * 100) / Math.max(Math.abs(value * 100), 1);
        if (relErrPct < bestRelErr) { bestKey = key + " (en %)"; bestValue = value * 100; bestRelErr = relErrPct; }
      } else {
        if (relErr < bestRelErr) { bestKey = key; bestValue = value; bestRelErr = relErr; }
      }
    }

    if (bestKey === null || bestRelErr > tolerance) {
      ecarts.push({
        raw: num.raw,
        value: num.value,
        nearestKey: bestKey,
        nearestValue: bestValue,
        relativeError: Number.isFinite(bestRelErr) ? bestRelErr : null,
        reason: bestKey === null
          ? "Aucun agrégat correspondant"
          : "Écart relatif " + (bestRelErr * 100).toFixed(3) + " % > tolérance " + (tolerance * 100).toFixed(1) + " %",
      });
    } else {
      tracedCount++;
    }
  }

  return {
    passed: ecarts.length === 0,
    totalExtracted: significantCount,
    tracedCount,
    ecarts,
  };
}

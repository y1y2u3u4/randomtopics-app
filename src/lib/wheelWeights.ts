import { fromBase64Url, parseNames, toBase64Url } from "@/lib/randomGenerators";

export interface WheelWeightState {
  weights: Record<string, number>;
  useWeights: boolean;
}

export function encodeWeights(names: string[], weights: Record<string, number>): string {
  return [...new Set(names)]
    .filter((n) => (weights[n] ?? 1) !== 1)
    .map((n) => `${n.replace(/[\t\n]/g, " ")}\t${weights[n]}`)
    .join("\n");
}

export function decodeWeights(raw: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const line of raw.split("\n")) {
    const [n, w] = line.split("\t");
    const v = Math.round(Number(w));
    if (n && v >= 1 && v <= 100) out[n] = v;
  }
  return out;
}

export function effectiveWeight(name: string, weights: Record<string, number>, useWeights: boolean): number {
  return useWeights ? Math.max(1, Math.min(100, Math.round(weights[name] ?? 1))) : 1;
}

/**
 * Replacing a wheel roster (via CSV/TXT import, preset, saved list, reset, or clear)
 * must never inherit weights from the previous roster.
 */
export function resolveImportedWeights(importedWeights: Record<string, number>): WheelWeightState {
  const hasWeights = Object.keys(importedWeights).length > 0;
  return hasWeights ? { weights: { ...importedWeights }, useWeights: true } : { weights: {}, useWeights: false };
}

export function buildWheelShareParams(
  names: string[],
  opts: { pro: boolean; useWeights: boolean; weights: Record<string, number>; removeWinner: boolean }
): string {
  let query = `?names=${toBase64Url(names.join("\n"))}`;
  if (opts.pro) {
    const w = opts.useWeights ? encodeWeights(names, opts.weights) : "";
    if (w) query += `&w=${toBase64Url(w)}`;
    if (opts.removeWinner) query += "&el=1";
  }
  return query;
}

export function parseWheelShareParams(search: string): {
  text: string;
  weights: Record<string, number>;
  useWeights: boolean;
  removeWinner: boolean;
} | null {
  const params = new URLSearchParams(search);
  const raw = params.get("names");
  const decoded = raw ? fromBase64Url(raw) : null;
  if (!decoded || parseNames(decoded).length < 2) return null;
  const wRaw = params.get("w");
  const wDec = wRaw ? fromBase64Url(wRaw) : null;
  const w = wDec ? decodeWeights(wDec) : {};
  const hasWeights = Object.keys(w).length > 0;
  return {
    text: decoded.slice(0, 8000),
    weights: hasWeights ? w : {},
    useWeights: hasWeights,
    removeWinner: params.get("el") === "1",
  };
}

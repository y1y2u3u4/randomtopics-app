// Pure helpers for the single-elimination bracket maker. Slots hold entrant
// indexes (or -1 for a bye); picks[r][m] holds the chosen winner's index.

export const BRACKET_SIZES = [4, 8, 16, 32, 64] as const;

export function bracketSizeFor(n: number): number {
  for (const s of BRACKET_SIZES) if (n <= s) return s;
  return BRACKET_SIZES[BRACKET_SIZES.length - 1];
}

/** First-round slots with byes spread so no match is bye vs bye. */
export function buildSlots(order: readonly number[], size: number): number[] {
  const byes = Math.max(0, size - order.length);
  const slots: number[] = [];
  let k = 0;
  for (let m = 0; m < size / 2; m += 1) {
    if (m < byes) slots.push(order[k++] ?? -1, -1);
    else slots.push(order[k++] ?? -1, order[k++] ?? -1);
  }
  return slots;
}

export function roundCount(size: number): number {
  return Math.round(Math.log2(size));
}

/** Resolve every match: who plays and who (if anyone yet) wins. */
export function resolveBracket(slots: readonly number[], picks: readonly (readonly number[])[]) {
  const rounds: { a: number; b: number; winner: number }[][] = [];
  const total = roundCount(slots.length);
  for (let r = 0; r < total; r += 1) {
    const matches: { a: number; b: number; winner: number }[] = [];
    const count = slots.length / 2 ** (r + 1);
    for (let m = 0; m < count; m += 1) {
      const a = r === 0 ? slots[2 * m] : rounds[r - 1][2 * m].winner;
      const b = r === 0 ? slots[2 * m + 1] : rounds[r - 1][2 * m + 1].winner;
      const pick = picks[r]?.[m] ?? -1;
      let winner = -1;
      if (r === 0 && a >= 0 && b < 0) winner = a;
      else if (r === 0 && b >= 0 && a < 0) winner = b;
      else if (pick >= 0 && (pick === a || pick === b) && a >= 0 && b >= 0) winner = pick;
      matches.push({ a, b, winner });
    }
    rounds.push(matches);
  }
  return rounds;
}

export function roundName(r: number, total: number): string {
  const left = total - r;
  if (left === 1) return "Final";
  if (left === 2) return "Semifinals";
  if (left === 3) return "Quarterfinals";
  return `Round ${r + 1}`;
}

// Single-Round Cup Draw helpers (generic single-round pairing by input index).
export const CUP_DRAW_BOARD_KEY = "2026-12-04/randomtopics/single-round-cup-draw";

export interface CupTie {
  home: number;
  away: number;
}

export interface CupDrawResult {
  ties: CupTie[];
  bye: number | null;
}

export interface SharedCupDraw {
  m: "cup";
  t: string;
  n: string[];
  ties: [number, number][];
  bye: number | null;
}

/**
 * Pair entrant position indices into a single round of Home vs Away ties.
 * Even count -> N/2 ties, bye = null.
 * Odd count -> (N-1)/2 ties, bye = last entrant index.
 * Operates strictly on input indices so duplicate names are never merged or lost.
 */
export function buildCupDraw(order: readonly number[]): CupDrawResult {
  const ties: CupTie[] = [];
  const pairLimit = Math.floor(order.length / 2) * 2;
  for (let i = 0; i < pairLimit; i += 2) {
    ties.push({ home: order[i], away: order[i + 1] });
  }
  const bye = order.length % 2 === 1 ? order[order.length - 1] : null;
  return { ties, bye };
}

export function formatCupDrawText(
  title: string,
  names: readonly string[],
  draw: CupDrawResult,
): string {
  const lines = [title.trim() || "Single-Round Cup Draw", ""];
  draw.ties.forEach((tie, idx) => {
    const home = names[tie.home] ?? "";
    const away = names[tie.away] ?? "";
    lines.push(`Match ${idx + 1}: ${home} (Home) vs ${away} (Away)`);
  });
  if (draw.bye !== null) {
    lines.push("", `Bye: ${names[draw.bye] ?? ""}`);
  }
  return lines.join("\n");
}

export function serializeCupDraw(
  title: string,
  names: readonly string[],
  draw: CupDrawResult,
): SharedCupDraw {
  return {
    m: "cup",
    t: title.slice(0, 80),
    n: names.slice(0, 64),
    ties: draw.ties.map((tie) => [tie.home, tie.away]),
    bye: draw.bye,
  };
}

export function deserializeCupDraw(
  raw: unknown,
): { title: string; names: string[]; draw: CupDrawResult } | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (obj.m !== "cup" || !Array.isArray(obj.n) || !Array.isArray(obj.ties)) return null;
  const names = obj.n.slice(0, 64).map(String);
  if (names.length < 2) return null;

  const expectedTies = Math.floor(names.length / 2);
  const expectBye = names.length % 2 === 1;
  if (obj.ties.length !== expectedTies) return null;

  const seen = new Set<number>();
  const ties: CupTie[] = [];
  for (const pair of obj.ties) {
    if (!Array.isArray(pair) || pair.length !== 2) return null;
    const home = Number(pair[0]);
    const away = Number(pair[1]);
    if (!Number.isInteger(home) || !Number.isInteger(away)) return null;
    if (home < 0 || home >= names.length || away < 0 || away >= names.length) return null;
    if (seen.has(home) || seen.has(away) || home === away) return null;
    seen.add(home);
    seen.add(away);
    ties.push({ home, away });
  }

  let bye: number | null = null;
  if (expectBye) {
    if (typeof obj.bye !== "number" || !Number.isInteger(obj.bye)) return null;
    if (obj.bye < 0 || obj.bye >= names.length || seen.has(obj.bye)) return null;
    seen.add(obj.bye);
    bye = obj.bye;
  } else if (obj.bye !== null && obj.bye !== undefined) {
    return null;
  }

  if (seen.size !== names.length) return null;

  return {
    title: String(obj.t ?? "").slice(0, 80),
    names,
    draw: { ties, bye },
  };
}

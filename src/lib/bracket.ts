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

// Double-elimination bracket helpers (Winners Bracket + Losers Bracket + Grand Final + Reset).
export type BracketFormat = "single" | "double";

export interface DeMatch {
  a: number;
  b: number;
  winner: number;
  loser: number;
  aBye: boolean;
  bBye: boolean;
}

export interface DoubleEliminationResult {
  winners: DeMatch[][];
  losers: DeMatch[][];
  grandFinal: DeMatch;
  grandFinalReset: DeMatch | null;
  champion: number;
}

interface DeSlot {
  id: number;
  bye: boolean;
}

function resolveDeMatch(a: DeSlot, b: DeSlot, pick: number): DeMatch & { winnerBye: boolean; loserBye: boolean } {
  if (a.id >= 0 && b.id >= 0) {
    if (pick >= 0 && (pick === a.id || pick === b.id)) {
      const loser = pick === a.id ? b.id : a.id;
      return { a: a.id, b: b.id, winner: pick, loser, aBye: false, bBye: false, winnerBye: false, loserBye: false };
    }
    return { a: a.id, b: b.id, winner: -1, loser: -1, aBye: false, bBye: false, winnerBye: false, loserBye: false };
  }
  if (a.id >= 0 && b.bye) {
    return { a: a.id, b: -1, winner: a.id, loser: -1, aBye: false, bBye: true, winnerBye: false, loserBye: true };
  }
  if (b.id >= 0 && a.bye) {
    return { a: -1, b: b.id, winner: b.id, loser: -1, aBye: true, bBye: false, winnerBye: false, loserBye: true };
  }
  if (a.bye && b.bye) {
    return { a: -1, b: -1, winner: -1, loser: -1, aBye: true, bBye: true, winnerBye: true, loserBye: true };
  }
  return { a: a.id, b: b.id, winner: -1, loser: -1, aBye: a.bye, bBye: b.bye, winnerBye: false, loserBye: false };
}

export function resolveDoubleElimination(
  slots: readonly number[],
  wPicks: readonly (readonly number[])[],
  lPicks: readonly (readonly number[])[],
  gfPick = -1,
  gfResetPick = -1,
): DoubleEliminationResult {
  const total = roundCount(slots.length);
  const wFull: (DeMatch & { winnerBye: boolean; loserBye: boolean })[][] = [];
  for (let r = 0; r < total; r += 1) {
    const count = slots.length / 2 ** (r + 1);
    const matches: (DeMatch & { winnerBye: boolean; loserBye: boolean })[] = [];
    for (let m = 0; m < count; m += 1) {
      const a: DeSlot = r === 0
        ? { id: slots[2 * m], bye: slots[2 * m] < 0 }
        : { id: wFull[r - 1][2 * m].winner, bye: wFull[r - 1][2 * m].winnerBye };
      const b: DeSlot = r === 0
        ? { id: slots[2 * m + 1], bye: slots[2 * m + 1] < 0 }
        : { id: wFull[r - 1][2 * m + 1].winner, bye: wFull[r - 1][2 * m + 1].winnerBye };
      const pick = wPicks[r]?.[m] ?? -1;
      matches.push(resolveDeMatch(a, b, pick));
    }
    wFull.push(matches);
  }

  const lFull: (DeMatch & { winnerBye: boolean; loserBye: boolean })[][] = [];
  const totalLr = Math.max(0, 2 * (total - 1));
  for (let lr = 0; lr < totalLr; lr += 1) {
    const k = Math.floor(lr / 2);
    const isEven = lr % 2 === 0;
    const count = isEven
      ? (k === 0 ? slots.length / 4 : lFull[lr - 1].length / 2)
      : lFull[lr - 1].length;
    const matches: (DeMatch & { winnerBye: boolean; loserBye: boolean })[] = [];
    for (let m = 0; m < count; m += 1) {
      let a: DeSlot;
      let b: DeSlot;
      if (isEven && k === 0) {
        const srcA = wFull[0][2 * m];
        const srcB = wFull[0][2 * m + 1];
        a = { id: srcA.loser, bye: srcA.loserBye };
        b = { id: srcB.loser, bye: srcB.loserBye };
      } else if (isEven) {
        const srcA = lFull[lr - 1][2 * m];
        const srcB = lFull[lr - 1][2 * m + 1];
        a = { id: srcA.winner, bye: srcA.winnerBye };
        b = { id: srcB.winner, bye: srcB.winnerBye };
      } else {
        const srcA = lFull[lr - 1][m];
        const srcB = wFull[k + 1][m];
        a = { id: srcA.winner, bye: srcA.winnerBye };
        b = { id: srcB.loser, bye: srcB.loserBye };
      }
      const pick = lPicks[lr]?.[m] ?? -1;
      matches.push(resolveDeMatch(a, b, pick));
    }
    lFull.push(matches);
  }

  const wbFinal = wFull[total - 1][0];
  const lbFinal = lFull.length > 0 ? lFull[lFull.length - 1][0] : null;
  const gfA: DeSlot = { id: wbFinal.winner, bye: wbFinal.winnerBye };
  const gfB: DeSlot = lbFinal ? { id: lbFinal.winner, bye: lbFinal.winnerBye } : { id: -1, bye: true };
  const gf = resolveDeMatch(gfA, gfB, gfPick);

  let grandFinalReset: DeMatch | null = null;
  let champion = -1;
  if (gf.winner >= 0) {
    if (gf.winner === gfA.id || gfB.bye) {
      champion = gf.winner;
    } else if (gf.winner === gfB.id && gfA.id >= 0) {
      const reset = resolveDeMatch({ id: gfA.id, bye: false }, { id: gfB.id, bye: false }, gfResetPick);
      grandFinalReset = { a: reset.a, b: reset.b, winner: reset.winner, loser: reset.loser, aBye: false, bBye: false };
      if (reset.winner >= 0) champion = reset.winner;
    }
  }

  const strip = (m: DeMatch & { winnerBye: boolean; loserBye: boolean }): DeMatch => ({
    a: m.a,
    b: m.b,
    winner: m.winner,
    loser: m.loser,
    aBye: m.aBye,
    bBye: m.bBye,
  });

  return {
    winners: wFull.map((row) => row.map(strip)),
    losers: lFull.map((row) => row.map(strip)),
    grandFinal: strip(gf),
    grandFinalReset,
    champion,
  };
}

export function losersRoundName(lr: number, totalLr: number): string {
  if (lr === totalLr - 1) return "Losers Final";
  if (lr === totalLr - 2 && totalLr >= 2) return "Losers Semifinal";
  return `Losers R${lr + 1}`;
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

// 12-Team CFP Seeded Bracket helpers (official 11-game format, fixed bracket, NO reseeding).
export const CFP_BRACKET_BOARD_KEY = "2026-12-05/randomtopics/college-football-playoff-seeded-bracket";
export const CFP_TEAM_COUNT = 12;
export const CFP_TOTAL_GAMES = 11;

export type CfpGameId =
  | "fr0" | "fr1" | "fr2" | "fr3"
  | "qf0" | "qf1" | "qf2" | "qf3"
  | "sf0" | "sf1"
  | "final";

export const CFP_GAME_IDS: readonly CfpGameId[] = [
  "fr0", "fr1", "fr2", "fr3",
  "qf0", "qf1", "qf2", "qf3",
  "sf0", "sf1",
  "final",
] as const;

export const CFP_FIRST_ROUND_MATCHUPS: readonly [number, number][] = [
  [8, 9],
  [5, 12],
  [7, 10],
  [6, 11],
] as const;

export const CFP_QUARTERFINAL_BYE_SEEDS: readonly number[] = [1, 4, 2, 3] as const;

const CFP_DOWNSTREAM: Record<CfpGameId, readonly CfpGameId[]> = {
  fr0: ["qf0", "sf0", "final"],
  fr1: ["qf1", "sf0", "final"],
  fr2: ["qf2", "sf1", "final"],
  fr3: ["qf3", "sf1", "final"],
  qf0: ["sf0", "final"],
  qf1: ["sf0", "final"],
  qf2: ["sf1", "final"],
  qf3: ["sf1", "final"],
  sf0: ["final"],
  sf1: ["final"],
  final: [],
};

export type CfpPicks = Record<CfpGameId, number | null>;

export interface CfpMatch {
  id: CfpGameId;
  round: "first-round" | "quarterfinals" | "semifinals" | "championship";
  label: string;
  /** 1-based seed number (1..12), or null if awaiting upstream winner. */
  a: number | null;
  /** 1-based seed number (1..12), or null if awaiting upstream winner. */
  b: number | null;
  /** True when slot A is a First-Round Bye seed (Seeds 1–4 in Quarterfinals). */
  aIsBye?: boolean;
  aPlaceholder?: string;
  bPlaceholder?: string;
  /** 1-based winning seed number, or null if unpicked/invalid. */
  winner: number | null;
}

export interface CfpResolvedBracket {
  firstRound: [CfpMatch, CfpMatch, CfpMatch, CfpMatch];
  quarterfinals: [CfpMatch, CfpMatch, CfpMatch, CfpMatch];
  semifinals: [CfpMatch, CfpMatch];
  championship: CfpMatch;
  games: CfpMatch[];
  pickedCount: number;
  champion: number | null;
  isComplete: boolean;
}

export interface SharedCfpBracket {
  m: "cfp12";
  t: string;
  n: string[];
  p: number[];
}

export function emptyCfpPicks(): CfpPicks {
  return {
    fr0: null, fr1: null, fr2: null, fr3: null,
    qf0: null, qf1: null, qf2: null, qf3: null,
    sf0: null, sf1: null,
    final: null,
  };
}

export function defaultCfpSeedLabel(seed: number): string {
  return `Seed ${seed}`;
}

export function emptyCfpNames(): string[] {
  return Array.from({ length: CFP_TEAM_COUNT }, () => "");
}

export function cfpTeamLabel(names: readonly string[], seed: number): string {
  const custom = names[seed - 1]?.trim();
  return custom ? custom : defaultCfpSeedLabel(seed);
}

export function countCustomCfpNames(names: readonly string[]): number {
  let count = 0;
  for (let i = 0; i < CFP_TEAM_COUNT; i += 1) {
    if (names[i]?.trim()) count += 1;
  }
  return count;
}

function validCfpWinner(a: number | null, b: number | null, pick: number | null | undefined): number | null {
  if (a === null || b === null) return null;
  return pick === a || pick === b ? pick : null;
}

/**
 * Resolve the official 12-team CFP fixed bracket (11 games, NO reseeding):
 * - First Round (4 games): 8 vs 9, 5 vs 12, 7 vs 10, 6 vs 11 (Seeds 1–4 get Byes)
 * - Quarterfinals (4 games): 1 vs W(8/9), 4 vs W(5/12), 2 vs W(7/10), 3 vs W(6/11)
 * - Semifinals (2 games): W(1 vs 8/9) vs W(4 vs 5/12), W(2 vs 7/10) vs W(3 vs 6/11)
 * - Championship (1 game): W(Semi 1) vs W(Semi 2)
 */
export function resolveCfpBracket(picks: CfpPicks): CfpResolvedBracket {
  const fr0: CfpMatch = {
    id: "fr0", round: "first-round", label: "First Round 1",
    a: 8, b: 9,
    winner: validCfpWinner(8, 9, picks.fr0),
  };
  const fr1: CfpMatch = {
    id: "fr1", round: "first-round", label: "First Round 2",
    a: 5, b: 12,
    winner: validCfpWinner(5, 12, picks.fr1),
  };
  const fr2: CfpMatch = {
    id: "fr2", round: "first-round", label: "First Round 3",
    a: 7, b: 10,
    winner: validCfpWinner(7, 10, picks.fr2),
  };
  const fr3: CfpMatch = {
    id: "fr3", round: "first-round", label: "First Round 4",
    a: 6, b: 11,
    winner: validCfpWinner(6, 11, picks.fr3),
  };

  const qf0: CfpMatch = {
    id: "qf0", round: "quarterfinals", label: "Quarterfinal 1",
    a: 1, b: fr0.winner, aIsBye: true, bPlaceholder: "Winner of #8/#9",
    winner: validCfpWinner(1, fr0.winner, picks.qf0),
  };
  const qf1: CfpMatch = {
    id: "qf1", round: "quarterfinals", label: "Quarterfinal 2",
    a: 4, b: fr1.winner, aIsBye: true, bPlaceholder: "Winner of #5/#12",
    winner: validCfpWinner(4, fr1.winner, picks.qf1),
  };
  const qf2: CfpMatch = {
    id: "qf2", round: "quarterfinals", label: "Quarterfinal 3",
    a: 2, b: fr2.winner, aIsBye: true, bPlaceholder: "Winner of #7/#10",
    winner: validCfpWinner(2, fr2.winner, picks.qf2),
  };
  const qf3: CfpMatch = {
    id: "qf3", round: "quarterfinals", label: "Quarterfinal 4",
    a: 3, b: fr3.winner, aIsBye: true, bPlaceholder: "Winner of #6/#11",
    winner: validCfpWinner(3, fr3.winner, picks.qf3),
  };

  const sf0: CfpMatch = {
    id: "sf0", round: "semifinals", label: "Semifinal 1",
    a: qf0.winner, b: qf1.winner,
    aPlaceholder: "Winner of QF 1", bPlaceholder: "Winner of QF 2",
    winner: validCfpWinner(qf0.winner, qf1.winner, picks.sf0),
  };
  const sf1: CfpMatch = {
    id: "sf1", round: "semifinals", label: "Semifinal 2",
    a: qf2.winner, b: qf3.winner,
    aPlaceholder: "Winner of QF 3", bPlaceholder: "Winner of QF 4",
    winner: validCfpWinner(qf2.winner, qf3.winner, picks.sf1),
  };

  const championship: CfpMatch = {
    id: "final", round: "championship", label: "Championship",
    a: sf0.winner, b: sf1.winner,
    aPlaceholder: "Winner of Semi 1", bPlaceholder: "Winner of Semi 2",
    winner: validCfpWinner(sf0.winner, sf1.winner, picks.final),
  };

  const games = [fr0, fr1, fr2, fr3, qf0, qf1, qf2, qf3, sf0, sf1, championship];
  const pickedCount = games.filter((g) => g.winner !== null).length;
  const champion = championship.winner;
  const isComplete = pickedCount === CFP_TOTAL_GAMES && champion !== null;

  return {
    firstRound: [fr0, fr1, fr2, fr3],
    quarterfinals: [qf0, qf1, qf2, qf3],
    semifinals: [sf0, sf1],
    championship,
    games,
    pickedCount,
    champion,
    isComplete,
  };
}

/**
 * Toggle or select a winner for a CFP game and automatically invalidate all
 * affected downstream picks whenever an upstream winner changes or is undone.
 */
export function chooseCfpWinner(
  picks: CfpPicks,
  gameId: CfpGameId,
  winnerSeed: number,
): CfpPicks {
  const resolved = resolveCfpBracket(picks);
  const match = resolved.games.find((g) => g.id === gameId);
  if (!match || match.a === null || match.b === null) return picks;
  if (winnerSeed !== match.a && winnerSeed !== match.b) return picks;

  const nextWinner = match.winner === winnerSeed ? null : winnerSeed;
  const next: CfpPicks = { ...picks, [gameId]: nextWinner };
  if (nextWinner !== match.winner) {
    for (const downstreamId of CFP_DOWNSTREAM[gameId]) {
      next[downstreamId] = null;
    }
  }
  return next;
}

export function serializeCfpBracket(
  title: string,
  names: readonly string[],
  picks: CfpPicks,
): SharedCfpBracket {
  const normalizedNames = Array.from({ length: CFP_TEAM_COUNT }, (_, i) =>
    String(names[i] ?? "").trim().slice(0, 60),
  );
  const resolved = resolveCfpBracket(picks);
  const resolvedById = new Map(resolved.games.map((g) => [g.id, g.winner]));
  return {
    m: "cfp12",
    t: title.trim().slice(0, 80),
    n: normalizedNames,
    p: CFP_GAME_IDS.map((id) => resolvedById.get(id) ?? 0),
  };
}

export function deserializeCfpBracket(
  raw: unknown,
): { title: string; names: string[]; picks: CfpPicks } | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (obj.m !== "cfp12" || !Array.isArray(obj.n) || !Array.isArray(obj.p)) return null;
  if (obj.n.length !== CFP_TEAM_COUNT || obj.p.length !== CFP_TOTAL_GAMES) return null;

  const names = obj.n.map((v) => String(v ?? "").slice(0, 60));
  const rawPicks = emptyCfpPicks();
  for (let i = 0; i < CFP_GAME_IDS.length; i += 1) {
    const val = Number(obj.p[i]);
    if (!Number.isInteger(val) || val < 0 || val > CFP_TEAM_COUNT) return null;
    rawPicks[CFP_GAME_IDS[i]] = val === 0 ? null : val;
  }

  const resolved = resolveCfpBracket(rawPicks);
  const cleanPicks = emptyCfpPicks();
  for (const g of resolved.games) {
    cleanPicks[g.id] = g.winner;
  }

  return {
    title: String(obj.t ?? "").slice(0, 80),
    names,
    picks: cleanPicks,
  };
}

export function formatCfpBracketText(
  title: string,
  names: readonly string[],
  picks: CfpPicks,
): string {
  const resolved = resolveCfpBracket(picks);
  const fmtSeed = (seed: number | null, fallback: string) =>
    seed !== null ? `#${seed} ${cfpTeamLabel(names, seed)}` : fallback;

  const lines: string[] = [
    title.trim() || "12-Team CFP Seeded Bracket",
    `First-Round Byes: ${[1, 2, 3, 4].map((s) => `#${s} ${cfpTeamLabel(names, s)}`).join(", ")}`,
  ];

  const addRound = (heading: string, matches: readonly CfpMatch[]) => {
    lines.push("", heading);
    for (const m of matches) {
      const a = fmtSeed(m.a, m.aPlaceholder ?? "TBD");
      const b = fmtSeed(m.b, m.bPlaceholder ?? "TBD");
      const win = m.winner !== null ? ` → ${fmtSeed(m.winner, "")}` : "";
      lines.push(`${a} vs ${b}${win}`);
    }
  };

  addRound("First Round", resolved.firstRound);
  addRound("Quarterfinals", resolved.quarterfinals);
  addRound("Semifinals", resolved.semifinals);
  addRound("Championship", [resolved.championship]);

  if (resolved.champion !== null) {
    lines.push("", `Champion: #${resolved.champion} ${cfpTeamLabel(names, resolved.champion)}`);
  }
  return lines.join("\n");
}

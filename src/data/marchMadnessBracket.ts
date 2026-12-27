// Pure data & simulation engine for /march-madness-bracket-generator (2027 season).
// 100% browser-local, zero AI, zero server dependencies, zero official NCAA trademarks.

export type RegionId = "east" | "west" | "south" | "midwest";
export type StrategyMode = "chalk" | "historical" | "cinderella" | "coinflip";
export type TemplateMode = "seeds" | "mascots" | "custom";
export type RoundIndex = 0 | 1 | 2 | 3 | 4 | 5;
export type PickSide = "A" | "B";

export interface TeamSlot {
  id: string; // e.g. "east-1"
  region: RegionId;
  seed: number; // 1..16
  name: string;
}

export interface BracketGameDef {
  id: string;
  round: RoundIndex;
  region: RegionId | "final-four";
  slotIndex: number; // order within region/round
  sourceA: { type: "team"; teamId: string } | { type: "game"; gameId: string };
  sourceB: { type: "team"; teamId: string } | { type: "game"; gameId: string };
  nextGameId: string | null;
  nextSlot: PickSide | null;
}

export interface BracketState {
  title: string;
  template: TemplateMode;
  mode: StrategyMode;
  chaos: number; // 0..100
  teams: Record<string, string>; // teamId -> display name
  picks: Record<string, PickSide>; // gameId -> "A" | "B"
}

export interface ResolvedGame {
  def: BracketGameDef;
  teamA: TeamSlot | null;
  teamB: TeamSlot | null;
  pick: PickSide | null;
  winner: TeamSlot | null;
  isUpset: boolean;
  seedGap: number;
}

export interface UpsetHighlight {
  gameId: string;
  roundLabel: string;
  winner: TeamSlot;
  loser: TeamSlot;
  seedGap: number;
}

export interface BracketStats {
  totalGames: number;
  pickedCount: number;
  isComplete: boolean;
  upsetCount: number;
  doubleDigitR32: number;
  doubleDigitS16: number;
  doubleDigitFF: number;
  upsetScore: number; // 0..100
  upsetTier: string;
  biggestUpset: UpsetHighlight | null;
  finalFour: Record<RegionId, TeamSlot | null>;
  champion: TeamSlot | null;
  roundPickedCounts: [number, number, number, number, number, number];
}

export const BRACKET_STATUS_NOTICE =
  "2027 64-Team Seed Bracket (1–16 Seeds across 4 Regions · Selection Sunday March 14, 2027; edit any team name or load custom schools)";

export const NON_AFFILIATION_DISCLAIMER =
  "Independent entertainment bracket generator. Not affiliated with, endorsed by, or sponsored by the NCAA or any university or athletic conference. Purely for friendly bracket fun—no real-money pools.";

export const STORAGE_KEY = "rt_mm_bracket_2027_v1";

export const REGIONS: ReadonlyArray<{
  id: RegionId;
  label: string;
  short: string;
  accentHex: string;
  badgeBg: string;
  badgeText: string;
}> = [
  {
    id: "east",
    label: "East Region",
    short: "East",
    accentHex: "#00e5ff",
    badgeBg: "rgba(0,229,255,0.14)",
    badgeText: "#67e8f9",
  },
  {
    id: "west",
    label: "West Region",
    short: "West",
    accentHex: "#f59e0b",
    badgeBg: "rgba(245,158,11,0.16)",
    badgeText: "#fcd34d",
  },
  {
    id: "south",
    label: "South Region",
    short: "South",
    accentHex: "#34d399",
    badgeBg: "rgba(52,211,153,0.16)",
    badgeText: "#6ee7b7",
  },
  {
    id: "midwest",
    label: "Midwest Region",
    short: "Midwest",
    accentHex: "#f472b6",
    badgeBg: "rgba(244,114,182,0.16)",
    badgeText: "#f9a8d4",
  },
];

export const ROUND_META: ReadonlyArray<{
  round: RoundIndex;
  name: string;
  short: string;
  gameCount: number;
}> = [
  { round: 0, name: "Round of 64", short: "R64", gameCount: 32 },
  { round: 1, name: "Round of 32", short: "R32", gameCount: 16 },
  { round: 2, name: "Sweet 16", short: "S16", gameCount: 8 },
  { round: 3, name: "Elite 8", short: "E8", gameCount: 4 },
  { round: 4, name: "Final Four", short: "FF", gameCount: 2 },
  { round: 5, name: "Championship", short: "Title", gameCount: 1 },
];

// Standard 64-team tournament region bracket tree order (1v16 plays 8v9, 5v12 plays 4v13, etc.)
export const FIRST_ROUND_SEED_PAIRS: ReadonlyArray<readonly [number, number]> = [
  [1, 16],
  [8, 9],
  [5, 12],
  [4, 13],
  [6, 11],
  [3, 14],
  [7, 10],
  [2, 15],
];

// Historical 64-team men's Division I tournament first-round records (1985–2026: 41 tournaments, 164 games per pairing).
export interface SeedMatchupHistory {
  highSeed: number;
  lowSeed: number;
  highWins: number;
  lowWins: number;
  highWinRate: number; // 0..1
  upsetRatePct: number;
  note: string;
}

export const HISTORICAL_R64_SEED_STATS: ReadonlyArray<SeedMatchupHistory> = [
  {
    highSeed: 1,
    lowSeed: 16,
    highWins: 162,
    lowWins: 2,
    highWinRate: 162 / 164,
    upsetRatePct: 1.2,
    note: "Near-automatic advance; only two #16 upsets since 1985 (2018 & 2023).",
  },
  {
    highSeed: 2,
    lowSeed: 15,
    highWins: 153,
    lowWins: 11,
    highWinRate: 153 / 164,
    upsetRatePct: 6.7,
    note: "Roughly one #15 upset every 3–4 tournaments, often sparking deep runs.",
  },
  {
    highSeed: 3,
    lowSeed: 14,
    highWins: 141,
    lowWins: 23,
    highWinRate: 141 / 164,
    upsetRatePct: 14.0,
    note: "About 1 in 7 games produces a #14 seed first-round surprise.",
  },
  {
    highSeed: 4,
    lowSeed: 13,
    highWins: 131,
    lowWins: 33,
    highWinRate: 131 / 164,
    upsetRatePct: 20.1,
    note: "Classic Cinderella zone: averages nearly one #13 win per tournament.",
  },
  {
    highSeed: 5,
    lowSeed: 12,
    highWins: 106,
    lowWins: 58,
    highWinRate: 106 / 164,
    upsetRatePct: 35.4,
    note: "Famous 12-over-5 upset spot; #12 seeds win more than 1 in 3 matchups.",
  },
  {
    highSeed: 6,
    lowSeed: 11,
    highWins: 100,
    lowWins: 64,
    highWinRate: 100 / 164,
    upsetRatePct: 39.0,
    note: "Battle-tested #11 seeds advance almost 40% of the time in Round 1.",
  },
  {
    highSeed: 7,
    lowSeed: 10,
    highWins: 101,
    lowWins: 63,
    highWinRate: 101 / 164,
    upsetRatePct: 38.4,
    note: "Nearly as balanced as 6v11; #10 seeds frequently reach the Sweet 16.",
  },
  {
    highSeed: 8,
    lowSeed: 9,
    highWins: 77,
    lowWins: 87,
    highWinRate: 77 / 164,
    upsetRatePct: 53.0,
    note: "True coin-flip matchup where #9 seeds actually hold a slight historical edge.",
  },
];

export const STRATEGY_MODES: ReadonlyArray<{
  id: StrategyMode;
  label: string;
  short: string;
  defaultChaos: number;
  tagline: string;
  typicalUpsets: string;
  bestFor: string;
}> = [
  {
    id: "chalk",
    label: "Chalk Favorites",
    short: "Chalk",
    defaultChaos: 15,
    tagline: "Strongly favors #1–#4 seeds with minimal early shocks.",
    typicalUpsets: "4–9 upsets",
    bestFor: "Safe office pools & heavy-favorite Final Fours",
  },
  {
    id: "historical",
    label: "Realistic Historical",
    short: "Historical",
    defaultChaos: 40,
    tagline: "Weighted by 1985–2026 seed-vs-seed tournament win rates.",
    typicalUpsets: "11–18 upsets",
    bestFor: "Balanced brackets that mirror real March madness",
  },
  {
    id: "cinderella",
    label: "Cinderella Upset",
    short: "Cinderella",
    defaultChaos: 72,
    tagline: "Boosts 12-over-5, 11-over-6 & double-digit dark-horse runs.",
    typicalUpsets: "19–28 upsets",
    bestFor: "Large friend groups where picking Cinderellas stands out",
  },
  {
    id: "coinflip",
    label: "Pure Coin Flip",
    short: "Coin Flip",
    defaultChaos: 100,
    tagline: "Exact 50/50 random pick on every one of the 63 games.",
    typicalUpsets: "26–36 upsets",
    bestFor: "Total chaos entries & pure random bracket challenges",
  },
];

// 100% original fictional mascot names (ZERO real university or trademarked team names)
const FICTIONAL_MASCOTS: Record<RegionId, ReadonlyArray<string>> = {
  east: [
    "Harbor Hawks",
    "Beacon Bears",
    "Granite Griffins",
    "Tidewater Terriers",
    "Lighthouse Lions",
    "Cobblestone Cougars",
    "Pinecrest Panthers",
    "Boardwalk Bobcats",
    "Metro Mustangs",
    "Canal Comets",
    "Ironbridge Owls",
    "Cloverfield Foxes",
    "Seaport Pelicans",
    "Brickyard Badgers",
    "Foghorn Falcons",
    "Wharf Wolves",
  ],
  west: [
    "Redwood Raptors",
    "Canyon Coyotes",
    "Pacific Pelicans",
    "Summit Stags",
    "Sierra Scorpions",
    "Golden Mesa Eagles",
    "Cascade Condors",
    "Volcano Vipers",
    "Driftwood Dolphins",
    "Timberline Tigers",
    "Desert Roadrunners",
    "Glacier Grizzlies",
    "Sequoia Sharks",
    "Cactus Jackrabbits",
    "Geyser Geckos",
    "Horizon Hounds",
  ],
  south: [
    "Bayou Gators",
    "Magnolia Mustangs",
    "Palmetto Panthers",
    "Delta Dragons",
    "Peachstate Peacocks",
    "Cypress Cyclones",
    "Bluegrass Broncos",
    "Savannah Stallions",
    "Gulfstream Gulls",
    "Sunbelt Bobcats",
    "Oakridge Otters",
    "Riverbend Rams",
    "Saffron Scorpions",
    "Azalea Antelopes",
    "Tidepool Turtles",
    "Firefly Falcons",
  ],
  midwest: [
    "Prairie Pioneers",
    "Lakeshore Lynx",
    "Heartland Huskies",
    "Timberwolf Titans",
    "Cornbelt Cardinals",
    "Great Lakes Geese",
    "Windmill Wolverines",
    "Ironworks Bison",
    "Meadowlark Mavericks",
    "Tundra Timberwolves",
    "Riverfront Ravens",
    "Sandstone Stallions",
    "Frostbite Foxes",
    "Mapleleaf Moose",
    "Crossroads Cranes",
    "Grainbelt Gophers",
  ],
};

export function teamId(region: RegionId, seed: number): string {
  return `${region}-${seed}`;
}

export function getTemplateTeams(template: "seeds" | "mascots"): Record<string, string> {
  const out: Record<string, string> = {};
  for (const r of REGIONS) {
    for (let seed = 1; seed <= 16; seed++) {
      const id = teamId(r.id, seed);
      out[id] =
        template === "mascots"
          ? FICTIONAL_MASCOTS[r.id][seed - 1]
          : `${r.short} #${seed}`;
    }
  }
  return out;
}

// Build deterministic 63-game bracket graph once.
function buildBracketGames(): BracketGameDef[] {
  const games: BracketGameDef[] = [];

  for (const r of REGIONS) {
    // Round of 64 (8 games)
    for (let i = 0; i < 8; i++) {
      const [sA, sB] = FIRST_ROUND_SEED_PAIRS[i];
      games.push({
        id: `${r.id}-r64-${i}`,
        round: 0,
        region: r.id,
        slotIndex: i,
        sourceA: { type: "team", teamId: teamId(r.id, sA) },
        sourceB: { type: "team", teamId: teamId(r.id, sB) },
        nextGameId: `${r.id}-r32-${Math.floor(i / 2)}`,
        nextSlot: i % 2 === 0 ? "A" : "B",
      });
    }
    // Round of 32 (4 games)
    for (let i = 0; i < 4; i++) {
      games.push({
        id: `${r.id}-r32-${i}`,
        round: 1,
        region: r.id,
        slotIndex: i,
        sourceA: { type: "game", gameId: `${r.id}-r64-${i * 2}` },
        sourceB: { type: "game", gameId: `${r.id}-r64-${i * 2 + 1}` },
        nextGameId: `${r.id}-s16-${Math.floor(i / 2)}`,
        nextSlot: i % 2 === 0 ? "A" : "B",
      });
    }
    // Sweet 16 (2 games)
    for (let i = 0; i < 2; i++) {
      games.push({
        id: `${r.id}-s16-${i}`,
        round: 2,
        region: r.id,
        slotIndex: i,
        sourceA: { type: "game", gameId: `${r.id}-r32-${i * 2}` },
        sourceB: { type: "game", gameId: `${r.id}-r32-${i * 2 + 1}` },
        nextGameId: `${r.id}-e8-0`,
        nextSlot: i % 2 === 0 ? "A" : "B",
      });
    }
    // Elite 8 (1 game)
    const ffIndex = r.id === "east" || r.id === "west" ? 0 : 1;
    const ffSlot: PickSide = r.id === "east" || r.id === "south" ? "A" : "B";
    games.push({
      id: `${r.id}-e8-0`,
      round: 3,
      region: r.id,
      slotIndex: 0,
      sourceA: { type: "game", gameId: `${r.id}-s16-0` },
      sourceB: { type: "game", gameId: `${r.id}-s16-1` },
      nextGameId: `ff-${ffIndex}`,
      nextSlot: ffSlot,
    });
  }

  // Final Four (2 games): East vs West, South vs Midwest
  games.push({
    id: "ff-0",
    round: 4,
    region: "final-four",
    slotIndex: 0,
    sourceA: { type: "game", gameId: "east-e8-0" },
    sourceB: { type: "game", gameId: "west-e8-0" },
    nextGameId: "champ-0",
    nextSlot: "A",
  });
  games.push({
    id: "ff-1",
    round: 4,
    region: "final-four",
    slotIndex: 1,
    sourceA: { type: "game", gameId: "south-e8-0" },
    sourceB: { type: "game", gameId: "midwest-e8-0" },
    nextGameId: "champ-0",
    nextSlot: "B",
  });

  // National Championship (1 game)
  games.push({
    id: "champ-0",
    round: 5,
    region: "final-four",
    slotIndex: 0,
    sourceA: { type: "game", gameId: "ff-0" },
    sourceB: { type: "game", gameId: "ff-1" },
    nextGameId: null,
    nextSlot: null,
  });

  return games;
}

export const BRACKET_GAMES: ReadonlyArray<BracketGameDef> = buildBracketGames();
export const GAME_BY_ID: ReadonlyMap<string, BracketGameDef> = new Map(
  BRACKET_GAMES.map((g) => [g.id, g]),
);

const HISTORICAL_R64_LOOKUP = new Map<string, number>(
  HISTORICAL_R64_SEED_STATS.map((s) => [`${s.highSeed}-${s.lowSeed}`, s.highWinRate]),
);

export function createInitialBracketState(
  template: "seeds" | "mascots" = "seeds",
  mode: StrategyMode = "historical",
): BracketState {
  const modeMeta = STRATEGY_MODES.find((m) => m.id === mode) ?? STRATEGY_MODES[1];
  return {
    title: "My 2027 Bracket",
    template,
    mode,
    chaos: modeMeta.defaultChaos,
    teams: getTemplateTeams(template),
    picks: {},
  };
}

function getTeamSlot(teams: Record<string, string>, id: string): TeamSlot {
  const [regionStr, seedStr] = id.split("-");
  const region = (regionStr as RegionId) || "east";
  const seed = Number(seedStr) || 1;
  const fallback = `${REGIONS.find((r) => r.id === region)?.short ?? "East"} #${seed}`;
  return {
    id,
    region,
    seed,
    name: (teams[id] ?? "").trim() || fallback,
  };
}

/** Resolve all 63 games in topological round order. */
export function resolveBracket(state: BracketState): Record<string, ResolvedGame> {
  const resolved: Record<string, ResolvedGame> = {};
  const byRound = [...BRACKET_GAMES].sort((a, b) => a.round - b.round);

  for (const def of byRound) {
    const teamA =
      def.sourceA.type === "team"
        ? getTeamSlot(state.teams, def.sourceA.teamId)
        : (resolved[def.sourceA.gameId]?.winner ?? null);
    const teamB =
      def.sourceB.type === "team"
        ? getTeamSlot(state.teams, def.sourceB.teamId)
        : (resolved[def.sourceB.gameId]?.winner ?? null);

    const rawPick = state.picks[def.id] ?? null;
    const validPick: PickSide | null =
      rawPick === "A" && teamA ? "A" : rawPick === "B" && teamB ? "B" : null;
    const winner = validPick === "A" ? teamA : validPick === "B" ? teamB : null;
    const loser = validPick === "A" ? teamB : validPick === "B" ? teamA : null;

    const isUpset = Boolean(winner && loser && winner.seed > loser.seed);
    const seedGap = winner && loser ? Math.max(0, winner.seed - loser.seed) : 0;

    resolved[def.id] = {
      def,
      teamA,
      teamB,
      pick: validPick,
      winner,
      isUpset,
      seedGap,
    };
  }

  return resolved;
}

/**
 * Compute win probability for team A against team B (0..1) given strategy mode & chaos slider (0..100).
 * - chaos = 0 => deterministic heavy chalk (~99.5% better seed)
 * - chaos = 40 => realistic historical tournament baseline
 * - chaos = 72 => Cinderella / upset boost (strong 12-over-5, 11-over-6, 10-over-7, dark-horse runs)
 * - chaos = 100 => pure 50/50 coin flip
 */
export function computeTeamAWinProbability(
  seedA: number,
  seedB: number,
  round: RoundIndex,
  mode: StrategyMode,
  chaos: number,
): number {
  const clampedChaos = Math.max(0, Math.min(100, chaos));
  if (mode === "coinflip" || clampedChaos >= 100) return 0.5;
  if (seedA === seedB) return 0.5;

  const aIsHigherSeed = seedA < seedB;
  const highSeed = Math.min(seedA, seedB);
  const lowSeed = Math.max(seedA, seedB);

  // 1. Historical baseline win probability for the higher (better) seed.
  let baseHighProb: number;
  const r64Key = `${highSeed}-${lowSeed}`;
  if (round === 0 && HISTORICAL_R64_LOOKUP.has(r64Key)) {
    baseHighProb = HISTORICAL_R64_LOOKUP.get(r64Key)!;
  } else {
    // Smooth logistic seed-strength curve calibrated to tournament history
    const gap = lowSeed - highSeed;
    const slope = 0.215;
    baseHighProb = 1 / (1 + Math.exp(-gap * slope));
  }

  // 2. Apply mode flavor curve before chaos interpolation.
  let modeHighProb = baseHighProb;
  if (mode === "chalk") {
    // Pull closer to 1.0 for better seeds (except 8v9 stays near 55%)
    const push = highSeed === 8 && lowSeed === 9 ? 0.56 : Math.min(0.995, baseHighProb + (1 - baseHighProb) * 0.58);
    modeHighProb = push;
  } else if (mode === "cinderella") {
    // Amplify classic upset spots (5v12, 6v11, 7v10, 4v13) and lower-seed dark horses
    const classicSpot =
      (highSeed === 5 && lowSeed === 12) ||
      (highSeed === 6 && lowSeed === 11) ||
      (highSeed === 7 && lowSeed === 10) ||
      (highSeed === 4 && lowSeed === 13);
    const pullFactor = classicSpot ? 0.48 : 0.34;
    modeHighProb = 0.5 + (baseHighProb - 0.5) * (1 - pullFactor);
    if (highSeed === 5 && lowSeed === 12) modeHighProb = Math.min(modeHighProb, 0.52);
  }

  // 3. Chaos slider blending around the mode's natural anchor
  // Chaos 0 => pure chalk (0.995 for better seed, 0.55 for 8v9)
  // Chaos 40 => historical/mode baseline
  // Chaos 100 => 0.50 coin flip
  const pureChalkProb = highSeed === 8 && lowSeed === 9 ? 0.54 : 0.995;
  let finalHighProb: number;
  if (clampedChaos <= 40) {
    const t = clampedChaos / 40;
    finalHighProb = pureChalkProb + (modeHighProb - pureChalkProb) * t;
  } else {
    const t = (clampedChaos - 40) / 60;
    // If Cinderella mode is active at its default 72%, keep modeHighProb crisp without over-flattening 1v16
    const effectiveT = mode === "cinderella" ? t * 0.85 : t;
    finalHighProb = modeHighProb + (0.5 - modeHighProb) * effectiveT;
  }

  finalHighProb = Math.max(0.05, Math.min(0.995, finalHighProb));
  return aIsHigherSeed ? finalHighProb : 1 - finalHighProb;
}

/** Manually pick a winner for a game and cascade-clear any downstream picks that depended on the previous winner. */
export function pickGameWinner(
  state: BracketState,
  gameId: string,
  side: PickSide,
): BracketState {
  const resolvedBefore = resolveBracket(state);
  const target = resolvedBefore[gameId];
  if (!target) return state;
  const chosenTeam = side === "A" ? target.teamA : target.teamB;
  if (!chosenTeam) return state;

  const prevWinnerId = target.winner?.id ?? null;
  const nextPicks: Record<string, PickSide> = { ...state.picks, [gameId]: side };

  if (prevWinnerId && prevWinnerId !== chosenTeam.id) {
    // Walk downstream and clear picks where the old winner was advancing
    let cursor = target.def.nextGameId;
    while (cursor) {
      const downstream = resolvedBefore[cursor];
      if (!downstream) break;
      if (downstream.winner?.id === prevWinnerId) {
        delete nextPicks[cursor];
        cursor = downstream.def.nextGameId;
      } else {
        break;
      }
    }
  }

  return { ...state, picks: nextPicks };
}

/** Fill a single round (0..5). If overwrite=false, keeps existing valid picks in that round. */
export function fillRound(
  state: BracketState,
  round: RoundIndex,
  rng: () => number = Math.random,
  overwrite = true,
): BracketState {
  const resolved = resolveBracket(state);
  const nextPicks: Record<string, PickSide> = { ...state.picks };

  const roundGames = BRACKET_GAMES.filter((g) => g.round === round);
  let changed = false;

  for (const def of roundGames) {
    const g = resolved[def.id];
    if (!g?.teamA || !g?.teamB) continue;
    if (!overwrite && g.pick) continue;

    const probA = computeTeamAWinProbability(
      g.teamA.seed,
      g.teamB.seed,
      def.round,
      state.mode,
      state.chaos,
    );
    const side: PickSide = rng() < probA ? "A" : "B";
    nextPicks[def.id] = side;
    changed = true;
  }

  if (!changed) return state;

  // Clear downstream rounds if overwriting an earlier round so tree stays 100% consistent
  if (overwrite) {
    for (const def of BRACKET_GAMES) {
      if (def.round > round) {
        delete nextPicks[def.id];
      }
    }
  }

  return { ...state, picks: nextPicks };
}

/** Fill all 63 games from Round of 64 through Championship. */
export function fillFullBracket(
  state: BracketState,
  rng: () => number = Math.random,
): BracketState {
  let next: BracketState = { ...state, picks: {} };
  for (let r = 0; r <= 5; r++) {
    next = fillRound(next, r as RoundIndex, rng, true);
  }
  return next;
}

/** Deterministic PRNG for reproducible tests & share previews. */
export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Compute upsets, Cinderella counts, Upset Score (0-100), Final Four, and Champion. */
export function computeBracketStats(state: BracketState): BracketStats {
  const resolved = resolveBracket(state);
  const roundPickedCounts: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0];

  let pickedCount = 0;
  let upsetCount = 0;
  let doubleDigitR32 = 0;
  let doubleDigitS16 = 0;
  let doubleDigitFF = 0;
  let rawChaosPoints = 0;
  let biggestUpset: UpsetHighlight | null = null;

  for (const def of BRACKET_GAMES) {
    const g = resolved[def.id];
    if (!g?.winner) continue;
    pickedCount++;
    roundPickedCounts[def.round]++;

    if (def.round === 0 && g.winner.seed >= 10) doubleDigitR32++;
    if (def.round === 1 && g.winner.seed >= 10) doubleDigitS16++;
    if (def.round === 3 && g.winner.seed >= 10) doubleDigitFF++;

    if (g.isUpset && g.teamA && g.teamB) {
      const loser = g.pick === "A" ? g.teamB : g.teamA;
      upsetCount++;
      const roundMultiplier = 1 + def.round * 0.45;
      rawChaosPoints += g.seedGap * roundMultiplier;

      if (
        !biggestUpset ||
        g.seedGap > biggestUpset.seedGap ||
        (g.seedGap === biggestUpset.seedGap && def.round > (GAME_BY_ID.get(biggestUpset.gameId)?.round ?? 0))
      ) {
        biggestUpset = {
          gameId: def.id,
          roundLabel: ROUND_META[def.round].short,
          winner: g.winner,
          loser,
          seedGap: g.seedGap,
        };
      }
    }
  }

  // Normalize chaos score to 0..100 (typical historical ~38-55, pure chaos ~80-100)
  const upsetScore = pickedCount === 0 ? 0 : Math.min(100, Math.round((rawChaosPoints / 165) * 100));

  let upsetTier = "Unfilled";
  if (pickedCount > 0) {
    if (upsetScore < 20) upsetTier = "Pure Chalk";
    else if (upsetScore < 45) upsetTier = "Balanced Classic";
    else if (upsetScore < 72) upsetTier = "Bracket Buster";
    else upsetTier = "Total Chaos";
  }

  const finalFour: Record<RegionId, TeamSlot | null> = {
    east: resolved["east-e8-0"]?.winner ?? null,
    west: resolved["west-e8-0"]?.winner ?? null,
    south: resolved["south-e8-0"]?.winner ?? null,
    midwest: resolved["midwest-e8-0"]?.winner ?? null,
  };

  return {
    totalGames: 63,
    pickedCount,
    isComplete: pickedCount === 63,
    upsetCount,
    doubleDigitR32,
    doubleDigitS16,
    doubleDigitFF,
    upsetScore,
    upsetTier,
    biggestUpset,
    finalFour,
    champion: resolved["champ-0"]?.winner ?? null,
    roundPickedCounts,
  };
}

/**
 * Parse a pasted custom list of up to 64 schools/teams.
 * Supports either 64 lines in region order (East 1..16, West 1..16, South 1..16, Midwest 1..16)
 * or explicit region headings like "East:", "West:", "South:", "Midwest:".
 */
export function parseCustomTeamList(
  rawText: string,
  baseTeams: Record<string, string>,
): { teams: Record<string, string>; updatedCount: number } {
  const next = { ...baseTeams };
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return { teams: next, updatedCount: 0 };

  let currentRegion: RegionId | null = null;
  let regionSeedCursor = 1;
  let flatIndex = 0;
  let updatedCount = 0;

  const regionHeaderRegex = /^(east|west|south|midwest)(?:\s+region)?\s*:?$/i;

  for (const line of lines) {
    const headerMatch = line.match(regionHeaderRegex);
    if (headerMatch) {
      currentRegion = headerMatch[1].toLowerCase() as RegionId;
      regionSeedCursor = 1;
      continue;
    }

    // Strip optional seed prefix like "1.", "#1", "(1)", "1 -"
    const cleaned = line
      .replace(/^(?:#|\()?\d{1,2}(?:\)|\.|:|\s*[-–—])?\s+/, "")
      .trim()
      .slice(0, 32);
    if (!cleaned) continue;

    if (currentRegion) {
      if (regionSeedCursor <= 16) {
        next[teamId(currentRegion, regionSeedCursor)] = cleaned;
        regionSeedCursor++;
        updatedCount++;
      }
    } else if (flatIndex < 64) {
      const region = REGIONS[Math.floor(flatIndex / 16)].id;
      const seed = (flatIndex % 16) + 1;
      next[teamId(region, seed)] = cleaned;
      flatIndex++;
      updatedCount++;
    }
  }

  return { teams: next, updatedCount };
}

/** Export current 64 teams as an editable text block grouped by region. */
export function formatTeamsForEditor(teams: Record<string, string>): string {
  return REGIONS.map((r) => {
    const rows = Array.from({ length: 16 }, (_, i) => {
      const seed = i + 1;
      return `${seed}. ${teams[teamId(r.id, seed)] ?? `${r.short} #${seed}`}`;
    });
    return `${r.short}:\n${rows.join("\n")}`;
  }).join("\n\n");
}

// --- Compact Base64URL Hash Codec (#b=...) ---

interface CompactSharePayload {
  v: 1;
  t: string;
  m: StrategyMode;
  c: number;
  tpl: TemplateMode;
  p: string; // 63 chars of 'A' | 'B' | '.' in BRACKET_GAMES order
  n?: Record<string, string>; // only team names differing from base template
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (encoded.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function encodeBracketHash(state: BracketState): string {
  const baseTpl: "seeds" | "mascots" = state.template === "mascots" ? "mascots" : "seeds";
  const baseTeams = getTemplateTeams(baseTpl);
  const overrides: Record<string, string> = {};
  for (const [id, name] of Object.entries(state.teams)) {
    const trimmed = name.trim();
    if (trimmed && trimmed !== baseTeams[id]) {
      overrides[id] = trimmed.slice(0, 32);
    }
  }

  const pickChars = BRACKET_GAMES.map((g) => state.picks[g.id] ?? ".").join("");
  const payload: CompactSharePayload = {
    v: 1,
    t: (state.title || "My 2027 Bracket").slice(0, 48),
    m: state.mode,
    c: Math.max(0, Math.min(100, Math.round(state.chaos))),
    tpl: Object.keys(overrides).length > 0 ? "custom" : baseTpl,
    p: pickChars,
    ...(Object.keys(overrides).length > 0 ? { n: overrides } : {}),
  };

  return toBase64Url(JSON.stringify(payload));
}

export function decodeBracketHash(hashOrQuery: string): BracketState | null {
  try {
    const cleaned = hashOrQuery.trim();
    const match = cleaned.match(/(?:^|[#?&])b=([A-Za-z0-9_-]+)/);
    const token = match ? match[1] : /^[A-Za-z0-9_-]{12,}$/.test(cleaned) ? cleaned : null;
    if (!token) return null;

    const raw = JSON.parse(fromBase64Url(token)) as Partial<CompactSharePayload>;
    if (raw.v !== 1 || typeof raw.p !== "string" || raw.p.length !== 63) return null;

    const mode: StrategyMode =
      raw.m === "chalk" || raw.m === "historical" || raw.m === "cinderella" || raw.m === "coinflip"
        ? raw.m
        : "historical";
    const tpl: TemplateMode =
      raw.tpl === "mascots" || raw.tpl === "custom" || raw.tpl === "seeds" ? raw.tpl : "seeds";
    const baseTeams = getTemplateTeams(tpl === "mascots" ? "mascots" : "seeds");
    const teams: Record<string, string> = { ...baseTeams };

    if (raw.n && typeof raw.n === "object") {
      for (const [k, v] of Object.entries(raw.n)) {
        if (k in teams && typeof v === "string" && v.trim()) {
          teams[k] = v.trim().slice(0, 32);
        }
      }
    }

    const picks: Record<string, PickSide> = {};
    for (let i = 0; i < BRACKET_GAMES.length; i++) {
      const ch = raw.p[i];
      if (ch === "A" || ch === "B") {
        picks[BRACKET_GAMES[i].id] = ch;
      }
    }

    return {
      title: typeof raw.t === "string" && raw.t.trim() ? raw.t.trim().slice(0, 48) : "Shared 2027 Bracket",
      template: tpl,
      mode,
      chaos: typeof raw.c === "number" && Number.isFinite(raw.c) ? Math.max(0, Math.min(100, Math.round(raw.c))) : 40,
      teams,
      picks,
    };
  } catch {
    return null;
  }
}

/** Compare two brackets (shared vs user's own) for friend rematch fun. */
export function compareBrackets(
  a: BracketState,
  b: BracketState,
): { sharedGames: number; matchingWinners: number; matchPct: number; sameChampion: boolean } {
  const resA = resolveBracket(a);
  const resB = resolveBracket(b);
  let sharedGames = 0;
  let matchingWinners = 0;

  for (const def of BRACKET_GAMES) {
    const wA = resA[def.id]?.winner;
    const wB = resB[def.id]?.winner;
    if (wA && wB) {
      sharedGames++;
      if (wA.id === wB.id) matchingWinners++;
    }
  }

  const champA = resA["champ-0"]?.winner?.id ?? null;
  const champB = resB["champ-0"]?.winner?.id ?? null;

  return {
    sharedGames,
    matchingWinners,
    matchPct: sharedGames > 0 ? Math.round((matchingWinners / sharedGames) * 100) : 0,
    sameChampion: Boolean(champA && champB && champA === champB),
  };
}

/** Plain-text bracket summary for group chats & copy button. */
export function formatBracketPlainText(state: BracketState): string {
  const stats = computeBracketStats(state);
  const modeLabel = STRATEGY_MODES.find((m) => m.id === state.mode)?.label ?? state.mode;
  const lines: string[] = [
    `🏀 ${state.title || "My 2027 Bracket"} (${modeLabel} · ${state.chaos}% Chaos)`,
    BRACKET_STATUS_NOTICE,
    "",
    `🏆 Champion: ${stats.champion ? `#${stats.champion.seed} ${stats.champion.name} (${stats.champion.region.toUpperCase()})` : "Not picked yet"}`,
    "🏀 Final Four:",
    ...REGIONS.map((r) => {
      const team = stats.finalFour[r.id];
      return `  • ${r.short}: ${team ? `#${team.seed} ${team.name}` : "TBD"}`;
    }),
    "",
    `📊 Picks: ${stats.pickedCount}/63 | Upsets: ${stats.upsetCount} | Upset Score: ${stats.upsetScore}/100 (${stats.upsetTier})`,
  ];
  if (stats.biggestUpset) {
    lines.push(
      `🔥 Biggest Upset: #${stats.biggestUpset.winner.seed} ${stats.biggestUpset.winner.name} over #${stats.biggestUpset.loser.seed} ${stats.biggestUpset.loser.name} (${stats.biggestUpset.roundLabel})`,
    );
  }
  lines.push(
    "",
    "Build or remix your own: https://randomtopics.app/march-madness-bracket-generator",
    NON_AFFILIATION_DISCLAIMER,
  );
  return lines.join("\n");
}

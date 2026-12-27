// Zero-AI, browser-local data model, fictional demo ballot, scoring engine,
// and URL hash codec for /oscar-ballot (2027 / 99th Academy Awards season).
//
// Honesty policy: Official 2027 (99th Academy Awards) nominations are scheduled
// to be announced on January 21, 2027. Default templates contain ZERO pre-filled
// real nominees. The optional Sample Ballot Demo uses 100% fictional film titles
// and fictional people so users can preview picking, scoring, printing, and PNG
// cards ahead of nomination day.

export type BallotCategoryGroup = "major" | "writing-feature" | "craft" | "shorts";

export type ScoringMode = "weighted" | "equal";

export type CardThemeId = "midnight-gold" | "velvet-crimson" | "ivory-gala";

export type PngCardMode = "picks" | "leaderboard";

export interface BallotCategoryDef {
  id: string;
  name: string;
  shortName: string;
  group: BallotCategoryGroup;
  defaultSlots: number;
  weightedPoints: number;
  note: string;
}

export interface BallotPlayer {
  id: string;
  name: string;
  color: string;
  /** Picks keyed by categoryId -> nominee text */
  picks: Record<string, string>;
  /** Optional tiebreaker guess: ceremony broadcast length in minutes */
  tiebreakerMinutes: string;
}

export interface BallotPoolState {
  partyTitle: string;
  scoringMode: ScoringMode;
  isFictionalDemo: boolean;
  /** Nominee lists keyed by categoryId -> string[] (empty strings = blank write-in slots) */
  nominees: Record<string, string[]>;
  /** Official announced winners keyed by categoryId -> winning nominee text */
  winners: Record<string, string>;
  /** Actual broadcast runtime in minutes (optional, used to break ties) */
  actualRuntimeMinutes: string;
  players: BallotPlayer[];
  activePlayerId: string;
}

export interface PlayerScoreRow {
  playerId: string;
  name: string;
  color: string;
  points: number;
  maxRevealedPoints: number;
  correctCount: number;
  revealedCount: number;
  pickedCount: number;
  accuracyPct: number;
  tiebreakerMinutes: number | null;
  tiebreakerDelta: number | null;
  rank: number;
}

export const NOMINATIONS_ANNOUNCEMENT_ISO = "2027-01-21";
export const NOMINATIONS_STATUS_NOTICE =
  "2027 nominations pending — official nominees announced January 21, 2027";
export const NON_AFFILIATION_DISCLAIMER =
  "Independent fan-made awards ballot and party scoreboard. Not affiliated with, endorsed by, or sponsored by the Academy of Motion Picture Arts and Sciences (AMPAS).";

export const PLAYER_COLORS = [
  "#f5c451",
  "#00e5ff",
  "#ff4d8d",
  "#34d399",
  "#a78bfa",
  "#fb923c",
  "#38bdf8",
  "#f472b6",
] as const;

export const CATEGORY_GROUP_META: Record<
  BallotCategoryGroup,
  { label: string; badge: string; defaultPoints: number }
> = {
  major: { label: "Big Six", badge: "3 pts", defaultPoints: 3 },
  "writing-feature": { label: "Writing, Casting & Features", badge: "2 pts", defaultPoints: 2 },
  craft: { label: "Craft & Technical", badge: "1 pt", defaultPoints: 1 },
  shorts: { label: "Short Films", badge: "1 pt", defaultPoints: 1 },
};

export const BALLOT_CATEGORIES: BallotCategoryDef[] = [
  {
    id: "best-picture",
    name: "Best Picture",
    shortName: "Best Picture",
    group: "major",
    defaultSlots: 10,
    weightedPoints: 3,
    note: "Top feature film of the year (up to 10 nominee slots).",
  },
  {
    id: "best-director",
    name: "Best Director",
    shortName: "Director",
    group: "major",
    defaultSlots: 5,
    weightedPoints: 3,
    note: "Achievement in directing.",
  },
  {
    id: "best-actor",
    name: "Best Actor in a Leading Role",
    shortName: "Lead Actor",
    group: "major",
    defaultSlots: 5,
    weightedPoints: 3,
    note: "Leading performance by an actor.",
  },
  {
    id: "best-actress",
    name: "Best Actress in a Leading Role",
    shortName: "Lead Actress",
    group: "major",
    defaultSlots: 5,
    weightedPoints: 3,
    note: "Leading performance by an actress.",
  },
  {
    id: "best-supporting-actor",
    name: "Best Actor in a Supporting Role",
    shortName: "Supp. Actor",
    group: "major",
    defaultSlots: 5,
    weightedPoints: 3,
    note: "Supporting performance by an actor.",
  },
  {
    id: "best-supporting-actress",
    name: "Best Actress in a Supporting Role",
    shortName: "Supp. Actress",
    group: "major",
    defaultSlots: 5,
    weightedPoints: 3,
    note: "Supporting performance by an actress.",
  },
  {
    id: "best-original-screenplay",
    name: "Best Original Screenplay",
    shortName: "Orig. Screenplay",
    group: "writing-feature",
    defaultSlots: 5,
    weightedPoints: 2,
    note: "Script written directly for the screen.",
  },
  {
    id: "best-adapted-screenplay",
    name: "Best Adapted Screenplay",
    shortName: "Adap. Screenplay",
    group: "writing-feature",
    defaultSlots: 5,
    weightedPoints: 2,
    note: "Script adapted from previously published material.",
  },
  {
    id: "best-animated-feature",
    name: "Best Animated Feature",
    shortName: "Animated Feature",
    group: "writing-feature",
    defaultSlots: 5,
    weightedPoints: 2,
    note: "Feature-length animated motion picture.",
  },
  {
    id: "best-international-feature",
    name: "Best International Feature Film",
    shortName: "Int'l Feature",
    group: "writing-feature",
    defaultSlots: 5,
    weightedPoints: 2,
    note: "Feature film produced outside the US with predominantly non-English dialogue.",
  },
  {
    id: "best-documentary-feature",
    name: "Best Documentary Feature",
    shortName: "Doc. Feature",
    group: "writing-feature",
    defaultSlots: 5,
    weightedPoints: 2,
    note: "Feature-length nonfiction cinema.",
  },
  {
    id: "best-casting",
    name: "Best Casting",
    shortName: "Casting",
    group: "writing-feature",
    defaultSlots: 5,
    weightedPoints: 2,
    note: "Achievement in ensemble casting (introduced in the modern ceremony lineup).",
  },
  {
    id: "best-cinematography",
    name: "Best Cinematography",
    shortName: "Cinematography",
    group: "craft",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Camera work, framing, and lighting.",
  },
  {
    id: "best-film-editing",
    name: "Best Film Editing",
    shortName: "Film Editing",
    group: "craft",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Pacing, assembly, and narrative rhythm.",
  },
  {
    id: "best-production-design",
    name: "Best Production Design",
    shortName: "Prod. Design",
    group: "craft",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Sets, environments, and art direction.",
  },
  {
    id: "best-costume-design",
    name: "Best Costume Design",
    shortName: "Costume Design",
    group: "craft",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Wardrobe and character design.",
  },
  {
    id: "best-makeup-hairstyling",
    name: "Best Makeup and Hairstyling",
    shortName: "Makeup & Hair",
    group: "craft",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Prosthetics, grooming, and hair artistry.",
  },
  {
    id: "best-original-score",
    name: "Best Original Score",
    shortName: "Original Score",
    group: "craft",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Original orchestral or electronic film score.",
  },
  {
    id: "best-original-song",
    name: "Best Original Song",
    shortName: "Original Song",
    group: "craft",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Song written specifically for a motion picture.",
  },
  {
    id: "best-sound",
    name: "Best Sound",
    shortName: "Sound",
    group: "craft",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Sound design, mixing, and editing.",
  },
  {
    id: "best-visual-effects",
    name: "Best Visual Effects",
    shortName: "Visual Effects",
    group: "craft",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Digital and practical visual effects.",
  },
  {
    id: "best-live-action-short",
    name: "Best Live Action Short Film",
    shortName: "Live Action Short",
    group: "shorts",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Short narrative live-action cinema.",
  },
  {
    id: "best-animated-short",
    name: "Best Animated Short Film",
    shortName: "Animated Short",
    group: "shorts",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Short animated storytelling.",
  },
  {
    id: "best-documentary-short",
    name: "Best Documentary Short Film",
    shortName: "Doc. Short",
    group: "shorts",
    defaultSlots: 5,
    weightedPoints: 1,
    note: "Short nonfiction film.",
  },
];

export const CATEGORY_MAP: Record<string, BallotCategoryDef> = Object.fromEntries(
  BALLOT_CATEGORIES.map((c) => [c.id, c]),
);

/**
 * 100% fictional demo nominees used ONLY when the user opts into
 * "Try Sample Ballot Demo". Every film title, person, and song is invented
 * so it can never be confused with real 2027 Academy Award nominations.
 */
export const FICTIONAL_DEMO_NOMINEES: Record<string, string[]> = {
  "best-picture": [
    "The Brass Lighthouse (Demo)",
    "Glass Harbor (Demo)",
    "Midnight Telemetry (Demo)",
    "Paper Orchard (Demo)",
    "Velvet Meridian (Demo)",
    "Saltwater Elegy (Demo)",
    "The Clockmaker's Alibi (Demo)",
    "Cobalt Summer (Demo)",
    "Quiet Frequency (Demo)",
    "Amber Telegraph (Demo)",
  ],
  "best-director": [
    "Nadia Okafor — The Brass Lighthouse",
    "Tomas Lindholm — Glass Harbor",
    "Elena Morales — Midnight Telemetry",
    "Kenji Watanabe — Paper Orchard",
    "Claire Beaumont — Velvet Meridian",
  ],
  "best-actor": [
    "Julian Mercer — The Brass Lighthouse",
    "Mateo Delgado — Midnight Telemetry",
    "Arthur Pendelton — The Clockmaker's Alibi",
    "Darius Cole — Quiet Frequency",
    "Henrik Solberg — Glass Harbor",
  ],
  "best-actress": [
    "Clara Vance — Glass Harbor",
    "Amara Mensah — Paper Orchard",
    "Soraia Ferreira — Saltwater Elegy",
    "Lydia Novak — Velvet Meridian",
    "Tessa Hargrave — Amber Telegraph",
  ],
  "best-supporting-actor": [
    "Owen Gallagher — The Brass Lighthouse",
    "Rafi Al-Mansoor — Quiet Frequency",
    "Victor Chen — Midnight Telemetry",
    "Bram Vermeer — The Clockmaker's Alibi",
    "Gideon Brooks — Cobalt Summer",
  ],
  "best-supporting-actress": [
    "Miriam Sato — Paper Orchard",
    "Camille Laurent — Velvet Meridian",
    "Freya Lindqvist — Glass Harbor",
    "Paloma Reyes — Saltwater Elegy",
    "Nora Lind — Amber Telegraph",
  ],
  "best-original-screenplay": [
    "The Brass Lighthouse (Demo)",
    "Paper Orchard (Demo)",
    "Quiet Frequency (Demo)",
    "Cobalt Summer (Demo)",
    "Amber Telegraph (Demo)",
  ],
  "best-adapted-screenplay": [
    "Glass Harbor (Demo)",
    "Midnight Telemetry (Demo)",
    "Velvet Meridian (Demo)",
    "Saltwater Elegy (Demo)",
    "The Clockmaker's Alibi (Demo)",
  ],
  "best-animated-feature": [
    "Origami Express (Demo)",
    "Cloud Atlas of Mice (Demo)",
    "Lantern Keepers (Demo)",
    "The Clockwork Heron (Demo)",
    "Starlight Ferry (Demo)",
  ],
  "best-international-feature": [
    "Winter Tramway (Demo)",
    "The Cedar Balcony (Demo)",
    "Echoes of Valparaiso (Demo)",
    "Rain Over Kyoto Station (Demo)",
    "Nordic Postcard (Demo)",
  ],
  "best-documentary-feature": [
    "Voices of the Night Shift (Demo)",
    "Mapping the Deep Reef (Demo)",
    "Last Analog Printshop (Demo)",
    "Seeds of the High Steppe (Demo)",
    "Bridge Builders (Demo)",
  ],
  "best-casting": [
    "The Brass Lighthouse (Demo)",
    "Paper Orchard (Demo)",
    "Velvet Meridian (Demo)",
    "Cobalt Summer (Demo)",
    "Glass Harbor (Demo)",
  ],
  "best-cinematography": [
    "The Brass Lighthouse (Demo)",
    "Glass Harbor (Demo)",
    "Midnight Telemetry (Demo)",
    "Saltwater Elegy (Demo)",
    "Amber Telegraph (Demo)",
  ],
  "best-film-editing": [
    "Midnight Telemetry (Demo)",
    "The Brass Lighthouse (Demo)",
    "Quiet Frequency (Demo)",
    "The Clockmaker's Alibi (Demo)",
    "Paper Orchard (Demo)",
  ],
  "best-production-design": [
    "Velvet Meridian (Demo)",
    "The Clockmaker's Alibi (Demo)",
    "The Brass Lighthouse (Demo)",
    "Glass Harbor (Demo)",
    "Amber Telegraph (Demo)",
  ],
  "best-costume-design": [
    "Velvet Meridian (Demo)",
    "The Clockmaker's Alibi (Demo)",
    "Saltwater Elegy (Demo)",
    "Paper Orchard (Demo)",
    "Cobalt Summer (Demo)",
  ],
  "best-makeup-hairstyling": [
    "Velvet Meridian (Demo)",
    "The Clockmaker's Alibi (Demo)",
    "The Brass Lighthouse (Demo)",
    "Saltwater Elegy (Demo)",
    "Amber Telegraph (Demo)",
  ],
  "best-original-score": [
    "The Brass Lighthouse (Demo)",
    "Glass Harbor (Demo)",
    "Midnight Telemetry (Demo)",
    "Paper Orchard (Demo)",
    "Quiet Frequency (Demo)",
  ],
  "best-original-song": [
    "\"Harbor Lantern\" — Glass Harbor",
    "\"Signal at Dawn\" — Midnight Telemetry",
    "\"Paper Wings\" — Paper Orchard",
    "\"Gold Horizon\" — Cobalt Summer",
    "\"Echo Line\" — Quiet Frequency",
  ],
  "best-sound": [
    "Midnight Telemetry (Demo)",
    "The Brass Lighthouse (Demo)",
    "Quiet Frequency (Demo)",
    "Glass Harbor (Demo)",
    "Amber Telegraph (Demo)",
  ],
  "best-visual-effects": [
    "Midnight Telemetry (Demo)",
    "The Brass Lighthouse (Demo)",
    "Starlight Ferry (Demo)",
    "Quiet Frequency (Demo)",
    "The Clockmaker's Alibi (Demo)",
  ],
  "best-live-action-short": [
    "Platform 9B (Demo)",
    "The Umbrella Repairman (Demo)",
    "Two Tickets North (Demo)",
    "Sunday Bakery (Demo)",
    "Postmark 1984 (Demo)",
  ],
  "best-animated-short": [
    "Teacup Comet (Demo)",
    "Button Box Waltz (Demo)",
    "Pigeon Conductor (Demo)",
    "Paper Boat Harbor (Demo)",
    "Chalkboard Moon (Demo)",
  ],
  "best-documentary-short": [
    "The Piano Tuner of Lisbon (Demo)",
    "Rooftop Beekeepers (Demo)",
    "Night Ferry Radio (Demo)",
    "Handcrafted Violins (Demo)",
    "Subway Florist (Demo)",
  ],
};

export interface CardTheme {
  id: CardThemeId;
  label: string;
  bgTop: string;
  bgBottom: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  badgeBg: string;
  badgeText: string;
  titleText: string;
  bodyText: string;
  mutedText: string;
  rowBg: string;
  rowBorder: string;
  isDark: boolean;
}

export const CARD_THEMES: Record<CardThemeId, CardTheme> = {
  "midnight-gold": {
    id: "midnight-gold",
    label: "Midnight Gold",
    bgTop: "#090a14",
    bgBottom: "#171422",
    cardBg: "#11121f",
    cardBorder: "#d4af37",
    accent: "#f5c451",
    badgeBg: "rgba(245, 196, 81, 0.16)",
    badgeText: "#f8d477",
    titleText: "#fff9eb",
    bodyText: "#f3f4f6",
    mutedText: "#9ca3af",
    rowBg: "rgba(255, 255, 255, 0.045)",
    rowBorder: "rgba(212, 175, 55, 0.25)",
    isDark: true,
  },
  "velvet-crimson": {
    id: "velvet-crimson",
    label: "Red Carpet",
    bgTop: "#1f070d",
    bgBottom: "#380c18",
    cardBg: "#250911",
    cardBorder: "#e8b95b",
    accent: "#f7cd76",
    badgeBg: "rgba(247, 205, 118, 0.16)",
    badgeText: "#fde2a3",
    titleText: "#fff7ea",
    bodyText: "#fef2f2",
    mutedText: "#e5b8c0",
    rowBg: "rgba(255, 255, 255, 0.06)",
    rowBorder: "rgba(232, 185, 91, 0.28)",
    isDark: true,
  },
  "ivory-gala": {
    id: "ivory-gala",
    label: "Ivory Gala",
    bgTop: "#f7f2e7",
    bgBottom: "#ede3ce",
    cardBg: "#fffdf8",
    cardBorder: "#b58b2a",
    accent: "#9a6f14",
    badgeBg: "rgba(181, 139, 42, 0.14)",
    badgeText: "#7a560b",
    titleText: "#18181b",
    bodyText: "#1f2937",
    mutedText: "#6b7280",
    rowBg: "#faf6ec",
    rowBorder: "rgba(181, 139, 42, 0.28)",
    isDark: false,
  },
};

export const CARD_THEME_LIST: CardTheme[] = [
  CARD_THEMES["midnight-gold"],
  CARD_THEMES["velvet-crimson"],
  CARD_THEMES["ivory-gala"],
];

export function createBlankNominees(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const cat of BALLOT_CATEGORIES) {
    out[cat.id] = Array.from({ length: cat.defaultSlots }, () => "");
  }
  return out;
}

export function createBlankBallotState(): BallotPoolState {
  return {
    partyTitle: "2027 Watch Party Ballot",
    scoringMode: "weighted",
    isFictionalDemo: false,
    nominees: createBlankNominees(),
    winners: {},
    actualRuntimeMinutes: "",
    players: [
      {
        id: "p1",
        name: "You",
        color: PLAYER_COLORS[0],
        picks: {},
        tiebreakerMinutes: "",
      },
    ],
    activePlayerId: "p1",
  };
}

export function createFictionalDemoState(): BallotPoolState {
  const nominees: Record<string, string[]> = {};
  for (const cat of BALLOT_CATEGORIES) {
    nominees[cat.id] = [...(FICTIONAL_DEMO_NOMINEES[cat.id] ?? [])];
  }

  const pickAt = (catId: string, idx: number): string => {
    const list = nominees[catId] ?? [];
    return list[idx % Math.max(1, list.length)] ?? "";
  };

  const mayaPicks: Record<string, string> = {};
  const devonPicks: Record<string, string> = {};
  const priyaPicks: Record<string, string> = {};

  BALLOT_CATEGORIES.forEach((cat, i) => {
    mayaPicks[cat.id] = pickAt(cat.id, i % 2 === 0 ? 0 : 1);
    devonPicks[cat.id] = pickAt(cat.id, (i + 1) % 3);
    priyaPicks[cat.id] = pickAt(cat.id, i % 3 === 0 ? 0 : 2);
  });

  // Pre-mark 4 sample winners in Demo so users immediately experience live scoring
  const sampleWinners: Record<string, string> = {
    "best-picture": pickAt("best-picture", 0),
    "best-director": pickAt("best-director", 1),
    "best-actor": pickAt("best-actor", 0),
    "best-animated-feature": pickAt("best-animated-feature", 1),
  };

  return {
    partyTitle: "Sample Watch Party (Fictional Demo)",
    scoringMode: "weighted",
    isFictionalDemo: true,
    nominees,
    winners: sampleWinners,
    actualRuntimeMinutes: "214",
    players: [
      {
        id: "demo-maya",
        name: "Maya",
        color: PLAYER_COLORS[0],
        picks: mayaPicks,
        tiebreakerMinutes: "212",
      },
      {
        id: "demo-devon",
        name: "Devon",
        color: PLAYER_COLORS[1],
        picks: devonPicks,
        tiebreakerMinutes: "225",
      },
      {
        id: "demo-priya",
        name: "Priya",
        color: PLAYER_COLORS[2],
        picks: priyaPicks,
        tiebreakerMinutes: "205",
      },
    ],
    activePlayerId: "demo-maya",
  };
}

export function getCategoryPoints(cat: BallotCategoryDef, mode: ScoringMode): number {
  return mode === "weighted" ? cat.weightedPoints : 1;
}

export function getMaxPossiblePoints(mode: ScoringMode): number {
  return BALLOT_CATEGORIES.reduce((sum, cat) => sum + getCategoryPoints(cat, mode), 0);
}

function parseMinutes(raw: string): number | null {
  const n = Number(raw.trim());
  if (!raw.trim() || !Number.isFinite(n) || n <= 0) return null;
  return Math.round(n);
}

export function computeLeaderboard(state: BallotPoolState): PlayerScoreRow[] {
  const revealedCats = BALLOT_CATEGORIES.filter((cat) => {
    const w = state.winners[cat.id]?.trim();
    return Boolean(w);
  });
  const maxRevealedPoints = revealedCats.reduce(
    (sum, cat) => sum + getCategoryPoints(cat, state.scoringMode),
    0,
  );
  const actualRuntime = parseMinutes(state.actualRuntimeMinutes);

  const rows: PlayerScoreRow[] = state.players.map((player) => {
    let points = 0;
    let correctCount = 0;
    const pickedCount = BALLOT_CATEGORIES.filter((cat) => Boolean(player.picks[cat.id]?.trim())).length;

    for (const cat of revealedCats) {
      const winner = state.winners[cat.id]?.trim();
      const pick = player.picks[cat.id]?.trim();
      if (winner && pick && pick.toLowerCase() === winner.toLowerCase()) {
        correctCount += 1;
        points += getCategoryPoints(cat, state.scoringMode);
      }
    }

    const accuracyPct =
      revealedCats.length > 0 ? Math.round((correctCount / revealedCats.length) * 100) : 0;
    const tb = parseMinutes(player.tiebreakerMinutes);
    const tbDelta = actualRuntime !== null && tb !== null ? Math.abs(tb - actualRuntime) : null;

    return {
      playerId: player.id,
      name: player.name.trim() || "Player",
      color: player.color,
      points,
      maxRevealedPoints,
      correctCount,
      revealedCount: revealedCats.length,
      pickedCount,
      accuracyPct,
      tiebreakerMinutes: tb,
      tiebreakerDelta: tbDelta,
      rank: 1,
    };
  });

  rows.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    if (a.tiebreakerDelta !== null && b.tiebreakerDelta !== null && a.tiebreakerDelta !== b.tiebreakerDelta) {
      return a.tiebreakerDelta - b.tiebreakerDelta;
    }
    if (b.pickedCount !== a.pickedCount) return b.pickedCount - a.pickedCount;
    return a.name.localeCompare(b.name);
  });

  // Assign competition ranks (1, 1, 3...) when points + correct + tiebreakerDelta tie
  rows.forEach((row, idx) => {
    if (idx === 0) {
      row.rank = 1;
      return;
    }
    const prev = rows[idx - 1];
    const sameScore =
      row.points === prev.points &&
      row.correctCount === prev.correctCount &&
      row.tiebreakerDelta === prev.tiebreakerDelta;
    row.rank = sameScore ? prev.rank : idx + 1;
  });

  return rows;
}

export function daysUntilNominations(now: Date = new Date()): number {
  const targetUtc = Date.UTC(2027, 0, 21); // Jan 21, 2027
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const diffDays = Math.ceil((targetUtc - todayUtc) / 86400000);
  return Math.max(0, diffDays);
}

// Compact base64url encoder/decoder for URL hash state (#pool=...)
interface CompactPoolPayload {
  v: 1;
  t: string;
  m: "w" | "e";
  d?: 1;
  ar?: string;
  n?: Record<string, string[]>;
  w?: Record<string, string>;
  p: { i: string; n: string; c: string; k: Record<string, string>; tb?: string }[];
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = typeof btoa === "function" ? btoa(binary) : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
  if (typeof atob === "function") {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(padded, "base64").toString("utf8");
}

export function encodeBallotPoolHash(state: BallotPoolState): string {
  const compactNominees: Record<string, string[]> = {};
  if (!state.isFictionalDemo) {
    for (const cat of BALLOT_CATEGORIES) {
      const filled = (state.nominees[cat.id] ?? []).map((s) => s.trim()).filter(Boolean);
      if (filled.length > 0) {
        compactNominees[cat.id] = filled.slice(0, 10);
      }
    }
  }

  const compactWinners: Record<string, string> = {};
  for (const cat of BALLOT_CATEGORIES) {
    const w = state.winners[cat.id]?.trim();
    if (w) compactWinners[cat.id] = w;
  }

  const payload: CompactPoolPayload = {
    v: 1,
    t: state.partyTitle.trim().slice(0, 60) || "2027 Watch Party Ballot",
    m: state.scoringMode === "equal" ? "e" : "w",
    ...(state.isFictionalDemo ? { d: 1 } : {}),
    ...(state.actualRuntimeMinutes.trim() ? { ar: state.actualRuntimeMinutes.trim().slice(0, 5) } : {}),
    ...(Object.keys(compactNominees).length > 0 ? { n: compactNominees } : {}),
    ...(Object.keys(compactWinners).length > 0 ? { w: compactWinners } : {}),
    p: state.players.slice(0, 24).map((pl, idx) => {
      const cleanPicks: Record<string, string> = {};
      for (const cat of BALLOT_CATEGORIES) {
        const val = pl.picks[cat.id]?.trim();
        if (val) cleanPicks[cat.id] = val.slice(0, 90);
      }
      return {
        i: pl.id.slice(0, 16) || `p${idx + 1}`,
        n: (pl.name.trim() || `Player ${idx + 1}`).slice(0, 28),
        c: pl.color || PLAYER_COLORS[idx % PLAYER_COLORS.length],
        k: cleanPicks,
        ...(pl.tiebreakerMinutes.trim() ? { tb: pl.tiebreakerMinutes.trim().slice(0, 5) } : {}),
      };
    }),
  };

  return toBase64Url(JSON.stringify(payload));
}

export function decodeBallotPoolHash(rawHash: string): BallotPoolState | null {
  try {
    const cleaned = rawHash.replace(/^#/, "").replace(/^pool=/, "").trim();
    if (!cleaned || cleaned.length > 32000) return null;
    const parsed = JSON.parse(fromBase64Url(cleaned)) as Partial<CompactPoolPayload>;
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.p) || parsed.p.length === 0) {
      return null;
    }

    const isDemo = parsed.d === 1;
    const nominees = createBlankNominees();
    if (isDemo) {
      for (const cat of BALLOT_CATEGORIES) {
        nominees[cat.id] = [...(FICTIONAL_DEMO_NOMINEES[cat.id] ?? [])];
      }
    } else if (parsed.n && typeof parsed.n === "object") {
      for (const cat of BALLOT_CATEGORIES) {
        const list = parsed.n[cat.id];
        if (Array.isArray(list)) {
          const clean = list.map((x) => String(x ?? "").trim().slice(0, 90)).filter(Boolean);
          const padded = [...clean];
          while (padded.length < cat.defaultSlots) padded.push("");
          nominees[cat.id] = padded.slice(0, 10);
        }
      }
    }

    const winners: Record<string, string> = {};
    if (parsed.w && typeof parsed.w === "object") {
      for (const cat of BALLOT_CATEGORIES) {
        const w = parsed.w[cat.id];
        if (typeof w === "string" && w.trim()) {
          winners[cat.id] = w.trim().slice(0, 90);
        }
      }
    }

    const players: BallotPlayer[] = parsed.p.slice(0, 24).map((pl, idx) => {
      const picks: Record<string, string> = {};
      if (pl.k && typeof pl.k === "object") {
        for (const cat of BALLOT_CATEGORIES) {
          const val = pl.k[cat.id];
          if (typeof val === "string" && val.trim()) {
            picks[cat.id] = val.trim().slice(0, 90);
          }
        }
      }
      return {
        id: String(pl.i || `p${idx + 1}`).slice(0, 16),
        name: String(pl.n || `Player ${idx + 1}`).slice(0, 28),
        color: typeof pl.c === "string" && /^#[0-9a-fA-F]{6}$/.test(pl.c)
          ? pl.c
          : PLAYER_COLORS[idx % PLAYER_COLORS.length],
        picks,
        tiebreakerMinutes: typeof pl.tb === "string" ? pl.tb.slice(0, 5) : "",
      };
    });

    return {
      partyTitle: typeof parsed.t === "string" && parsed.t.trim()
        ? parsed.t.trim().slice(0, 60)
        : "2027 Watch Party Ballot",
      scoringMode: parsed.m === "e" ? "equal" : "weighted",
      isFictionalDemo: isDemo,
      nominees,
      winners,
      actualRuntimeMinutes: typeof parsed.ar === "string" ? parsed.ar.slice(0, 5) : "",
      players,
      activePlayerId: players[0].id,
    };
  } catch {
    return null;
  }
}

export function formatBallotPlainText(state: BallotPoolState, playerId?: string): string {
  const player =
    state.players.find((p) => p.id === (playerId ?? state.activePlayerId)) ?? state.players[0];
  const lines: string[] = [
    `${state.partyTitle} — ${player?.name ?? "My"} Picks`,
    state.isFictionalDemo
      ? "MODE: Sample Ballot Demo (fictional films & names for preview only)"
      : NOMINATIONS_STATUS_NOTICE,
    `Scoring: ${state.scoringMode === "weighted" ? "Weighted (3/2/1 pts, 42 max)" : "Equal (1 pt each, 24 max)"}`,
    "",
  ];

  for (const cat of BALLOT_CATEGORIES) {
    const pick = player?.picks[cat.id]?.trim() || "(open)";
    const winner = state.winners[cat.id]?.trim();
    const pts = getCategoryPoints(cat, state.scoringMode);
    let mark = "";
    if (winner) {
      mark = pick.toLowerCase() === winner.toLowerCase() ? ` [✓ +${pts}]` : ` [✗ Winner: ${winner}]`;
    }
    lines.push(`${cat.name} (${pts} pt${pts > 1 ? "s" : ""}): ${pick}${mark}`);
  }

  if (player?.tiebreakerMinutes.trim()) {
    lines.push("", `Tiebreaker (broadcast runtime): ${player.tiebreakerMinutes.trim()} min`);
  }

  const leaderboard = computeLeaderboard(state);
  if (state.players.length > 1) {
    lines.push("", "--- WATCH PARTY LEADERBOARD ---");
    for (const row of leaderboard) {
      lines.push(
        `#${row.rank} ${row.name}: ${row.points} pts (${row.correctCount}/${row.revealedCount} correct, ${row.pickedCount}/${BALLOT_CATEGORIES.length} picked)`,
      );
    }
  }

  lines.push(
    "",
    "Build or print your 2027 ballot free at https://randomtopics.app/oscar-ballot",
    NON_AFFILIATION_DISCLAIMER,
  );
  return lines.join("\n");
}

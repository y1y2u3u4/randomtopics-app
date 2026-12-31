// Pure, deterministic Circle-Method (Berger / round-table) round robin engine,
// live standings calculator, RFC 4180 CSV exporter, and lightweight URL share codec.
// 100% browser-local, zero external dependencies, zero AI.

import { createRng, fromBase64Url, newSeed, shuffle, toBase64Url } from "@/lib/randomGenerators";

export const MIN_TEAMS = 2;
export const MAX_TEAMS = 32;
export const MAX_TEAM_NAME_LEN = 40;
export const MAX_TITLE_LEN = 80;
export const BYE_INDEX = -1;

export type RoundRobinFormat = "single" | "double";
export type ScoringPresetId = "soccer" | "win2" | "custom";

export interface ScoringRules {
  win: number;
  draw: number;
  loss: number;
}

export const SCORING_PRESETS: Record<Exclude<ScoringPresetId, "custom">, { label: string; short: string; rules: ScoringRules }> = {
  soccer: {
    label: "3 / 1 / 0 · Soccer & League",
    short: "W 3 · D 1 · L 0",
    rules: { win: 3, draw: 1, loss: 0 },
  },
  win2: {
    label: "2 / 0 / 0 · Pickleball, Basketball & Tennis",
    short: "W 2 · D 0 · L 0",
    rules: { win: 2, draw: 0, loss: 0 },
  },
};

export interface RoundRobinMatch {
  /** Deterministic leg + matchup key so scores survive single↔double & court toggles. */
  id: string;
  round: number;
  leg: 1 | 2;
  slot: number;
  home: number;
  away: number;
  court: string | null;
}

export interface RoundRobinRound {
  round: number;
  leg: 1 | 2;
  bye: number | null;
  matches: RoundRobinMatch[];
  /** Exact Circle-Method seating order for this round (index 0 fixed, 1..M-1 rotated). */
  circleOrder: number[];
}

export interface RoundRobinScheduleOptions {
  format: RoundRobinFormat;
  courtEnabled?: boolean;
  courtLabel?: string;
  courtCount?: number;
}

export interface RoundRobinSchedule {
  teamCount: number;
  isOdd: boolean;
  format: RoundRobinFormat;
  roundsPerLeg: number;
  totalRounds: number;
  totalMatches: number;
  matchesPerTeam: number;
  rounds: RoundRobinRound[];
}

export interface MatchScore {
  home: string;
  away: string;
}

export type ScoreMap = Record<string, MatchScore>;

export interface StandingsRow {
  rank: number;
  teamIndex: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
}

export interface RoundRobinPreset {
  id: string;
  label: string;
  emoji: string;
  title: string;
  format: RoundRobinFormat;
  scoringPreset: Exclude<ScoringPresetId, "custom">;
  courtEnabled: boolean;
  courtLabel: string;
  courtCount: number;
  teams: readonly string[];
}

export const COURT_LABEL_OPTIONS = ["Court", "Field", "Table", "Pitch", "Board"] as const;

export const ROUND_ROBIN_PRESETS: readonly RoundRobinPreset[] = [
  {
    id: "league-8",
    label: "8-Team League",
    emoji: "⚽",
    title: "8-Team League",
    format: "single",
    scoringPreset: "soccer",
    courtEnabled: true,
    courtLabel: "Field",
    courtCount: 4,
    teams: [
      "Apex FC",
      "Harbor United",
      "Cedar Park",
      "Riverdale City",
      "Northside Rovers",
      "Summit Athletic",
      "Metro Stars",
      "Oakwood SC",
    ],
  },
  {
    id: "pickleball-6",
    label: "6-Player Pickleball",
    emoji: "🏓",
    title: "6-Player Pickleball",
    format: "single",
    scoringPreset: "win2",
    courtEnabled: true,
    courtLabel: "Court",
    courtCount: 3,
    teams: ["Maya", "Liam", "Chloe", "Noah", "Priya", "Devon"],
  },
  {
    id: "odd-5",
    label: "5-Team Odd (Auto BYE)",
    emoji: "🔄",
    title: "5-Team Odd (Auto BYE)",
    format: "single",
    scoringPreset: "soccer",
    courtEnabled: true,
    courtLabel: "Court",
    courtCount: 2,
    teams: ["Red Falcons", "Blue Waves", "Gold Sparks", "Green Pines", "Silver Owls"],
  },
  {
    id: "office-12",
    label: "12-Team Office Cup",
    emoji: "🏆",
    title: "12-Team Office Cup",
    format: "double",
    scoringPreset: "soccer",
    courtEnabled: true,
    courtLabel: "Table",
    courtCount: 6,
    teams: [
      "Design",
      "Frontend",
      "Backend",
      "Data",
      "Product",
      "QA",
      "Ops",
      "Support",
      "Marketing",
      "Sales",
      "People",
      "Finance",
    ],
  },
];

export const DEFAULT_PRESET = ROUND_ROBIN_PRESETS[0];

/** Parse multiline team text, stripping optional numbering/bullets and clamping to 32 teams. */
export function parseTeamLines(raw: string): { teams: string[]; totalNonEmpty: number; overLimitCount: number } {
  const cleaned = raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*•])\s+/, "").trim().slice(0, MAX_TEAM_NAME_LEN))
    .filter(Boolean);
  const teams = cleaned.slice(0, MAX_TEAMS);
  return {
    teams,
    totalNonEmpty: cleaned.length,
    overLimitCount: Math.max(0, cleaned.length - MAX_TEAMS),
  };
}

/** Immutable move helper for drag-and-drop or up/down seed adjustments. */
export function moveTeam(teams: readonly string[], fromIndex: number, toIndex: number): string[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= teams.length ||
    toIndex >= teams.length
  ) {
    return teams.slice();
  }
  const next = teams.slice();
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}

/** Deterministic-capable Fisher-Yates seed shuffle. */
export function shuffleTeams(teams: readonly string[], seed?: number): string[] {
  const rng = createRng(seed ?? newSeed());
  return shuffle(teams, rng);
}

/**
 * Generate a complete Single or Double Round Robin schedule via the Circle Method (Berger rotation).
 * - Even N: N-1 rounds per leg, N/2 matches per round, 0 BYEs.
 * - Odd N:  N rounds per leg, (N-1)/2 matches per round, 1 BYE per round (every team gets 1 BYE per leg).
 * - Double: Mirrors Leg 1 with Home & Away swapped for true home-and-away balance.
 */
export function generateRoundRobinSchedule(
  teams: readonly string[],
  options: RoundRobinScheduleOptions,
): RoundRobinSchedule {
  const clampedCount = Math.min(teams.length, MAX_TEAMS);
  if (clampedCount < MIN_TEAMS) {
    return {
      teamCount: clampedCount,
      isOdd: clampedCount % 2 === 1,
      format: options.format,
      roundsPerLeg: 0,
      totalRounds: 0,
      totalMatches: 0,
      matchesPerTeam: 0,
      rounds: [],
    };
  }

  const isOdd = clampedCount % 2 === 1;
  const slots: number[] = Array.from({ length: clampedCount }, (_, i) => i);
  if (isOdd) slots.push(BYE_INDEX);

  const m = slots.length; // Always even >= 2
  const roundsPerLeg = m - 1;
  const half = m / 2;
  const useCourts = Boolean(options.courtEnabled);
  const courtLabel = (options.courtLabel?.trim() || "Court").slice(0, 18);
  const courtCount = Math.max(1, Math.min(16, Math.floor(options.courtCount ?? half) || 1));

  const buildLeg = (leg: 1 | 2): RoundRobinRound[] => {
    const legRounds: RoundRobinRound[] = [];
    const rotating = slots.slice(1); // length m - 1

    for (let r = 0; r < roundsPerLeg; r++) {
      // Clockwise rotation of positions 1..m-1 while position 0 stays fixed.
      const shift = r % rotating.length;
      const rotated =
        shift === 0
          ? rotating.slice()
          : [...rotating.slice(rotating.length - shift), ...rotating.slice(0, rotating.length - shift)];
      const circleOrder = [slots[0], ...rotated];

      let bye: number | null = null;
      const matches: RoundRobinMatch[] = [];
      const roundNumber = leg === 1 ? r + 1 : roundsPerLeg + r + 1;

      for (let k = 0; k < half; k++) {
        const a = circleOrder[k];
        const b = circleOrder[m - 1 - k];
        if (a === BYE_INDEX) {
          bye = b;
          continue;
        }
        if (b === BYE_INDEX) {
          bye = a;
          continue;
        }

        // Balance home/away across rounds in Leg 1; mirror in Leg 2.
        const swapLeg1 = k === 0 ? r % 2 === 1 : (r + k) % 2 === 1;
        let home = swapLeg1 ? b : a;
        let away = swapLeg1 ? a : b;
        if (leg === 2) {
          [home, away] = [away, home];
        }

        const slotIndex = matches.length;
        const court = useCourts ? `${courtLabel} ${(slotIndex % courtCount) + 1}` : null;

        matches.push({
          id: `l${leg}-${home}-${away}`,
          round: roundNumber,
          leg,
          slot: slotIndex + 1,
          home,
          away,
          court,
        });
      }

      legRounds.push({
        round: roundNumber,
        leg,
        bye,
        matches,
        circleOrder,
      });
    }

    return legRounds;
  };

  const leg1 = buildLeg(1);
  const rounds = options.format === "double" ? [...leg1, ...buildLeg(2)] : leg1;
  const totalMatches = rounds.reduce((sum, rd) => sum + rd.matches.length, 0);
  const matchesPerTeam = (clampedCount - 1) * (options.format === "double" ? 2 : 1);

  return {
    teamCount: clampedCount,
    isOdd,
    format: options.format,
    roundsPerLeg,
    totalRounds: rounds.length,
    totalMatches,
    matchesPerTeam,
    rounds,
  };
}

/** Parse a score input string into a clean non-negative integer (0..999), or null if incomplete/invalid. */
export function parseScoreValue(raw: string | undefined): number | null {
  if (raw === undefined) return null;
  const trimmed = raw.trim();
  if (!/^\d{1,3}$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return Number.isInteger(n) && n >= 0 && n <= 999 ? n : null;
}

/** Sanitize user-typed score input to at most 3 digits. */
export function sanitizeScoreInput(raw: string): string {
  return raw.replace(/[^\d]/g, "").slice(0, 3);
}

/** Count how many matches in the schedule currently have complete, valid scores. */
export function countScoredMatches(rounds: readonly RoundRobinRound[], scores: ScoreMap): number {
  let count = 0;
  for (const round of rounds) {
    for (const match of round.matches) {
      const s = scores[match.id];
      if (s && parseScoreValue(s.home) !== null && parseScoreValue(s.away) !== null) {
        count += 1;
      }
    }
  }
  return count;
}

/**
 * Compute live sorted standings from entered match scores.
 * Tie-breakers: Pts DESC -> GD DESC -> GF DESC -> W DESC -> Team name ASC.
 */
export function computeStandings(
  teams: readonly string[],
  rounds: readonly RoundRobinRound[],
  scores: ScoreMap,
  rules: ScoringRules,
): StandingsRow[] {
  const rows: StandingsRow[] = teams.slice(0, MAX_TEAMS).map((team, idx) => ({
    rank: idx + 1,
    teamIndex: idx,
    team,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    gf: 0,
    ga: 0,
    gd: 0,
    pts: 0,
  }));

  for (const round of rounds) {
    for (const match of round.matches) {
      const entry = scores[match.id];
      if (!entry) continue;
      const hs = parseScoreValue(entry.home);
      const as = parseScoreValue(entry.away);
      if (hs === null || as === null) continue;

      const homeRow = rows[match.home];
      const awayRow = rows[match.away];
      if (!homeRow || !awayRow) continue;

      homeRow.played += 1;
      awayRow.played += 1;
      homeRow.gf += hs;
      homeRow.ga += as;
      awayRow.gf += as;
      awayRow.ga += hs;

      if (hs > as) {
        homeRow.won += 1;
        homeRow.pts += rules.win;
        awayRow.lost += 1;
        awayRow.pts += rules.loss;
      } else if (as > hs) {
        awayRow.won += 1;
        awayRow.pts += rules.win;
        homeRow.lost += 1;
        homeRow.pts += rules.loss;
      } else {
        homeRow.drawn += 1;
        awayRow.drawn += 1;
        homeRow.pts += rules.draw;
        awayRow.pts += rules.draw;
      }
    }
  }

  for (const row of rows) {
    row.gd = row.gf - row.ga;
  }

  rows.sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    if (b.won !== a.won) return b.won - a.won;
    return a.teamIndex - b.teamIndex;
  });

  rows.forEach((row, idx) => {
    row.rank = idx + 1;
  });

  return rows;
}

/** Escape a CSV text cell safely per RFC 4180 (guards spreadsheet formula characters on text). */
function csvCell(value: string | number, isText = false): string {
  let str = String(value);
  if (isText && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Build a clean, zero-watermark CSV containing Standings + full Round-by-Round Schedule. */
export function buildRoundRobinCsv(params: {
  title: string;
  teams: readonly string[];
  schedule: RoundRobinSchedule;
  scores: ScoreMap;
  standings: readonly StandingsRow[];
}): string {
  const { title, teams, schedule, scores, standings } = params;
  const lines: string[] = [];
  const formatLabel = schedule.format === "double" ? "Double Round Robin" : "Single Round Robin";

  lines.push([csvCell(title || "Round Robin Schedule", true), csvCell(formatLabel, true), csvCell(`${schedule.teamCount} Teams`), csvCell(`${schedule.totalRounds} Rounds`), csvCell(`${schedule.totalMatches} Matches`)].join(","));
  lines.push("");
  lines.push("STANDINGS");
  lines.push(["Rank", "Team", "P", "W", "D", "L", "GF", "GA", "GD", "Pts"].join(","));
  for (const row of standings) {
    lines.push(
      [
        row.rank,
        csvCell(row.team, true),
        row.played,
        row.won,
        row.drawn,
        row.lost,
        row.gf,
        row.ga,
        row.gd,
        row.pts,
      ].join(","),
    );
  }

  lines.push("");
  lines.push("SCHEDULE");
  lines.push(["Round", "Leg", "Court", "Home", "Home Score", "Away Score", "Away", "Bye"].join(","));
  for (const round of schedule.rounds) {
    const byeName = round.bye !== null ? teams[round.bye] ?? "" : "";
    for (let i = 0; i < round.matches.length; i++) {
      const m = round.matches[i];
      const sc = scores[m.id];
      const hs = sc ? parseScoreValue(sc.home) : null;
      const as = sc ? parseScoreValue(sc.away) : null;
      lines.push(
        [
          round.round,
          round.leg,
          csvCell(m.court ?? "", true),
          csvCell(teams[m.home] ?? "", true),
          hs === null ? "" : hs,
          as === null ? "" : as,
          csvCell(teams[m.away] ?? "", true),
          i === 0 ? csvCell(byeName, true) : "",
        ].join(","),
      );
    }
  }

  return `${lines.join("\r\n")}\r\n`;
}

export interface RoundRobinShareState {
  title: string;
  teams: string[];
  format: RoundRobinFormat;
  courtEnabled: boolean;
  courtLabel: string;
  courtCount: number;
  scoringPreset: ScoringPresetId;
  rules: ScoringRules;
}

interface CompactSharePayload {
  t?: string;
  n: string[];
  f?: "s" | "d";
  ce?: 0 | 1;
  cl?: string;
  cc?: number;
  sp?: ScoringPresetId;
  r?: [number, number, number];
}

/** Serialize tournament roster + settings into a compact base64url query string (?rr=...). */
export function serializeRoundRobinShare(state: RoundRobinShareState): string {
  const payload: CompactSharePayload = {
    t: state.title.slice(0, MAX_TITLE_LEN),
    n: state.teams.slice(0, MAX_TEAMS).map((name) => name.slice(0, MAX_TEAM_NAME_LEN)),
    f: state.format === "double" ? "d" : "s",
    ce: state.courtEnabled ? 1 : 0,
    cl: state.courtLabel.slice(0, 18),
    cc: state.courtCount,
    sp: state.scoringPreset,
    r: [state.rules.win, state.rules.draw, state.rules.loss],
  };
  return toBase64Url(JSON.stringify(payload));
}

/** Restore a shared tournament configuration from ?rr=... (returns null if invalid). */
export function deserializeRoundRobinShare(encoded: string | null | undefined): RoundRobinShareState | null {
  if (!encoded || encoded.length > 4000) return null;
  const raw = fromBase64Url(encoded);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CompactSharePayload>;
    if (!Array.isArray(parsed.n)) return null;
    const teams = parsed.n
      .map((item) => String(item ?? "").trim().slice(0, MAX_TEAM_NAME_LEN))
      .filter(Boolean)
      .slice(0, MAX_TEAMS);
    if (teams.length < MIN_TEAMS) return null;

    const format: RoundRobinFormat = parsed.f === "d" ? "double" : "single";
    const scoringPreset: ScoringPresetId =
      parsed.sp === "win2" || parsed.sp === "custom" ? parsed.sp : "soccer";
    const fallbackRules =
      scoringPreset === "win2" ? SCORING_PRESETS.win2.rules : SCORING_PRESETS.soccer.rules;
    const clampPts = (v: unknown, fallback: number): number => {
      const num = Number(v);
      return Number.isFinite(num) && num >= -10 && num <= 20 ? Math.round(num) : fallback;
    };
    const rules: ScoringRules =
      Array.isArray(parsed.r) && parsed.r.length === 3
        ? {
            win: clampPts(parsed.r[0], fallbackRules.win),
            draw: clampPts(parsed.r[1], fallbackRules.draw),
            loss: clampPts(parsed.r[2], fallbackRules.loss),
          }
        : fallbackRules;

    const courtCountRaw = Number(parsed.cc);
    const courtCount =
      Number.isInteger(courtCountRaw) && courtCountRaw >= 1 && courtCountRaw <= 16
        ? courtCountRaw
        : Math.max(1, Math.min(16, Math.floor(teams.length / 2)));

    return {
      title: String(parsed.t ?? "").trim().slice(0, MAX_TITLE_LEN) || `${teams.length}-Team Round Robin`,
      teams,
      format,
      courtEnabled: parsed.ce !== 0,
      courtLabel: String(parsed.cl ?? "Court").trim().slice(0, 18) || "Court",
      courtCount,
      scoringPreset,
      rules,
    };
  } catch {
    return null;
  }
}

/** Reference table data for SEO guide & quick tournament planning. */
export const QUICK_SIZE_REFERENCE: readonly {
  teams: number;
  singleRounds: number;
  singleMatches: number;
  doubleRounds: number;
  doubleMatches: number;
  byePerRound: string;
}[] = [4, 5, 6, 8, 10, 12, 16, 24, 32].map((n) => {
  const odd = n % 2 === 1;
  const singleRounds = odd ? n : n - 1;
  const singleMatches = (n * (n - 1)) / 2;
  return {
    teams: n,
    singleRounds,
    singleMatches,
    doubleRounds: singleRounds * 2,
    doubleMatches: singleMatches * 2,
    byePerRound: odd ? "1 BYE / round" : "None",
  };
});

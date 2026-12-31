// Pure browser-local state, scoring, undo stack, ranking, timer formatting, and text summary
// helpers for /online-scoreboard. Zero React, zero DOM, zero network/AI dependencies.

export const MIN_TEAMS = 2;
export const MAX_TEAMS = 8;
export const MAX_TEAM_NAME_LEN = 28;
export const MAX_TITLE_LEN = 48;
export const MAX_UNDO_HISTORY = 50;
export const MIN_SCORE = -9999;
export const MAX_SCORE = 99999;
export const DEFAULT_TIMER_SECONDS = 300; // 5:00
export const MAX_TIMER_SECONDS = 99 * 60 + 59; // 99:59

export interface TeamPalette {
  id: string;
  label: string;
  /** Bright high-contrast border/badge color on dark arena surfaces (>= 7:1 for digits/labels). */
  accent: string;
  /** Soft card tint background. */
  surface: string;
  /** Score digit color (verified >= 12:1 contrast on #0b1022 / dark flip tiles). */
  digit: string;
  /** Solid swatch color for picker dot & canvas bar. */
  swatch: string;
}

export const TEAM_PALETTES: readonly TeamPalette[] = [
  {
    id: "cyan",
    label: "Electric Cyan",
    accent: "#00e5ff",
    surface: "rgba(0, 229, 255, 0.10)",
    digit: "#f0fdff",
    swatch: "#00e5ff",
  },
  {
    id: "rose",
    label: "Arcade Rose",
    accent: "#ff4f93",
    surface: "rgba(255, 79, 147, 0.11)",
    digit: "#fff1f6",
    swatch: "#ff4f93",
  },
  {
    id: "gold",
    label: "Championship Gold",
    accent: "#ffd84d",
    surface: "rgba(255, 216, 77, 0.11)",
    digit: "#fffbeb",
    swatch: "#ffd84d",
  },
  {
    id: "emerald",
    label: "Turf Emerald",
    accent: "#34d399",
    surface: "rgba(52, 211, 153, 0.11)",
    digit: "#ecfdf5",
    swatch: "#34d399",
  },
  {
    id: "violet",
    label: "Neon Violet",
    accent: "#c084fc",
    surface: "rgba(192, 132, 252, 0.12)",
    digit: "#faf5ff",
    swatch: "#c084fc",
  },
  {
    id: "orange",
    label: "Court Orange",
    accent: "#fb923c",
    surface: "rgba(251, 146, 60, 0.12)",
    digit: "#fff7ed",
    swatch: "#fb923c",
  },
  {
    id: "sky",
    label: "Varsity Sky",
    accent: "#38bdf8",
    surface: "rgba(56, 189, 248, 0.11)",
    digit: "#f0f9ff",
    swatch: "#38bdf8",
  },
  {
    id: "lime",
    label: "Court Lime",
    accent: "#a3e635",
    surface: "rgba(163, 230, 53, 0.11)",
    digit: "#f7fee7",
    swatch: "#a3e635",
  },
] as const;

export const PERIOD_LABELS = ["Round", "Period", "Quarter", "Set", "Inning"] as const;
export type PeriodLabel = (typeof PERIOD_LABELS)[number];

export interface TimerPreset {
  id: string;
  label: string;
  seconds: number;
}

export const TIMER_PRESETS: readonly TimerPreset[] = [
  { id: "1m", label: "1:00", seconds: 60 },
  { id: "2m", label: "2:00", seconds: 120 },
  { id: "5m", label: "5:00", seconds: 300 },
  { id: "10m", label: "10:00", seconds: 600 },
  { id: "12m", label: "12:00", seconds: 720 },
] as const;

export interface ScoreboardTeam {
  id: string;
  name: string;
  score: number;
  colorId: string;
}

export interface ScoreboardSnapshot {
  teams: ScoreboardTeam[];
  period: number;
  periodLabel: PeriodLabel;
  label: string;
}

export interface ScoreboardCoreState {
  title: string;
  teams: ScoreboardTeam[];
  period: number;
  periodLabel: PeriodLabel;
  customStep: number;
}

export interface PersistedScoreboardState extends ScoreboardCoreState {
  timerDurationSec: number;
  timerRemainingMs: number;
}

export interface RankedTeam extends ScoreboardTeam {
  rank: number;
  isLeader: boolean;
  isTiedLeader: boolean;
}

export function getPaletteById(colorId: string): TeamPalette {
  return TEAM_PALETTES.find((p) => p.id === colorId) ?? TEAM_PALETTES[0];
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(MIN_SCORE, Math.min(MAX_SCORE, Math.trunc(value)));
}

export function clampCustomStep(value: number): number {
  if (!Number.isFinite(value)) return 5;
  return Math.max(1, Math.min(100, Math.trunc(value)));
}

export function clampTimerSeconds(minutes: number, seconds: number): number {
  const safeMin = Number.isFinite(minutes) ? Math.max(0, Math.min(99, Math.trunc(minutes))) : 0;
  const safeSec = Number.isFinite(seconds) ? Math.max(0, Math.min(59, Math.trunc(seconds))) : 0;
  const total = safeMin * 60 + safeSec;
  return Math.max(1, Math.min(MAX_TIMER_SECONDS, total));
}

export function formatClockMs(ms: number): string {
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function createInitialScoreboard(): ScoreboardCoreState {
  return {
    title: "Game Night Scoreboard",
    teams: [
      { id: "team-1", name: "Home", score: 0, colorId: "cyan" },
      { id: "team-2", name: "Away", score: 0, colorId: "rose" },
    ],
    period: 1,
    periodLabel: "Round",
    customStep: 5,
  };
}

export function cloneTeams(teams: readonly ScoreboardTeam[]): ScoreboardTeam[] {
  return teams.map((t) => ({ ...t }));
}

export function createSnapshot(
  state: Pick<ScoreboardCoreState, "teams" | "period" | "periodLabel">,
  label: string,
): ScoreboardSnapshot {
  return {
    teams: cloneTeams(state.teams),
    period: state.period,
    periodLabel: state.periodLabel,
    label,
  };
}

export function pushUndoSnapshot(
  history: readonly ScoreboardSnapshot[],
  snapshot: ScoreboardSnapshot,
): ScoreboardSnapshot[] {
  const next = [...history, snapshot];
  return next.length > MAX_UNDO_HISTORY ? next.slice(next.length - MAX_UNDO_HISTORY) : next;
}

export function popUndoSnapshot(history: readonly ScoreboardSnapshot[]): {
  snapshot: ScoreboardSnapshot | null;
  remaining: ScoreboardSnapshot[];
} {
  if (history.length === 0) return { snapshot: null, remaining: [] };
  return {
    snapshot: history[history.length - 1],
    remaining: history.slice(0, -1),
  };
}

export function applyScoreDelta(
  teams: readonly ScoreboardTeam[],
  teamId: string,
  delta: number,
): ScoreboardTeam[] {
  return teams.map((t) =>
    t.id === teamId ? { ...t, score: clampScore(t.score + delta) } : t,
  );
}

export function setTeamScore(
  teams: readonly ScoreboardTeam[],
  teamId: string,
  nextScore: number,
): ScoreboardTeam[] {
  return teams.map((t) =>
    t.id === teamId ? { ...t, score: clampScore(nextScore) } : t,
  );
}

export function updateTeamName(
  teams: readonly ScoreboardTeam[],
  teamId: string,
  rawName: string,
): ScoreboardTeam[] {
  const safe = rawName.slice(0, MAX_TEAM_NAME_LEN);
  return teams.map((t) => (t.id === teamId ? { ...t, name: safe } : t));
}

export function finalizeTeamName(
  teams: readonly ScoreboardTeam[],
  teamId: string,
): ScoreboardTeam[] {
  return teams.map((t, idx) =>
    t.id === teamId
      ? { ...t, name: t.name.trim().slice(0, MAX_TEAM_NAME_LEN) || `Team ${idx + 1}` }
      : t,
  );
}

export function updateTeamColor(
  teams: readonly ScoreboardTeam[],
  teamId: string,
  colorId: string,
): ScoreboardTeam[] {
  const valid = getPaletteById(colorId).id;
  return teams.map((t) => (t.id === teamId ? { ...t, colorId: valid } : t));
}

export function addTeam(teams: readonly ScoreboardTeam[]): ScoreboardTeam[] {
  if (teams.length >= MAX_TEAMS) return cloneTeams(teams);
  const usedIds = new Set(teams.map((t) => t.id));
  let seq = teams.length + 1;
  while (usedIds.has(`team-${seq}`)) seq += 1;

  const usedColors = new Set(teams.map((t) => t.colorId));
  const nextPalette =
    TEAM_PALETTES.find((p) => !usedColors.has(p.id)) ??
    TEAM_PALETTES[teams.length % TEAM_PALETTES.length];

  return [
    ...cloneTeams(teams),
    {
      id: `team-${seq}`,
      name: `Team ${teams.length + 1}`,
      score: 0,
      colorId: nextPalette.id,
    },
  ];
}

export function removeTeam(
  teams: readonly ScoreboardTeam[],
  teamId: string,
): ScoreboardTeam[] {
  if (teams.length <= MIN_TEAMS) return cloneTeams(teams);
  const filtered = teams.filter((t) => t.id !== teamId);
  return filtered.length >= MIN_TEAMS ? cloneTeams(filtered) : cloneTeams(teams);
}

export function resetAllScores(teams: readonly ScoreboardTeam[]): ScoreboardTeam[] {
  return teams.map((t) => ({ ...t, score: 0 }));
}

export function stepPeriod(current: number, delta: number): number {
  return Math.max(1, Math.min(99, Math.trunc(current) + Math.trunc(delta)));
}

/**
 * Standard competition ranking (1, 1, 3 for ties). Preserves team order on ties.
 */
export function rankTeams(teams: readonly ScoreboardTeam[]): RankedTeam[] {
  const indexed = teams.map((team, index) => ({ team, index }));
  indexed.sort((a, b) => b.team.score - a.team.score || a.index - b.index);

  const topScore = indexed[0]?.team.score ?? 0;
  const anyPositiveDiff = indexed.some((item) => item.team.score !== 0);
  const topCount = indexed.filter((item) => item.team.score === topScore).length;

  let prevScore: number | null = null;
  let currentRank = 0;

  return indexed.map(({ team }, idx) => {
    if (prevScore === null || team.score < prevScore) {
      currentRank = idx + 1;
      prevScore = team.score;
    }
    const isTop = anyPositiveDiff && team.score === topScore;
    return {
      ...team,
      rank: currentRank,
      isLeader: isTop && topCount === 1,
      isTiedLeader: isTop && topCount > 1,
    };
  });
}

export function buildScoreboardTextSummary(input: {
  title: string;
  teams: readonly ScoreboardTeam[];
  period: number;
  periodLabel: PeriodLabel;
  clockRemainingMs?: number;
}): string {
  const ranked = rankTeams(input.teams);
  const title = input.title.trim() || "Online Scoreboard";
  const lines: string[] = [
    `${title} — ${input.periodLabel} ${input.period}`,
    ...(typeof input.clockRemainingMs === "number"
      ? [`Clock: ${formatClockMs(input.clockRemainingMs)}`]
      : []),
    "",
  ];

  ranked.forEach((team) => {
    const badge = team.isLeader ? " 🏆" : team.isTiedLeader ? " 🤝" : "";
    lines.push(`#${team.rank} ${team.name}: ${team.score}${badge}`);
  });

  return lines.join("\n");
}

export function sanitizePersistedState(raw: unknown): PersistedScoreboardState | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.teams)) return null;

  const validTeams: ScoreboardTeam[] = [];
  const seenIds = new Set<string>();
  for (let i = 0; i < obj.teams.length && validTeams.length < MAX_TEAMS; i++) {
    const item = obj.teams[i];
    if (!item || typeof item !== "object") continue;
    const t = item as Record<string, unknown>;
    const rawId = typeof t.id === "string" && t.id.trim() ? t.id.trim().slice(0, 24) : `team-${i + 1}`;
    const id = seenIds.has(rawId) ? `team-${i + 1}-${validTeams.length}` : rawId;
    seenIds.add(id);
    const name =
      typeof t.name === "string" && t.name.trim()
        ? t.name.trim().slice(0, MAX_TEAM_NAME_LEN)
        : `Team ${validTeams.length + 1}`;
    const score = typeof t.score === "number" ? clampScore(t.score) : 0;
    const colorId =
      typeof t.colorId === "string"
        ? getPaletteById(t.colorId).id
        : TEAM_PALETTES[validTeams.length % TEAM_PALETTES.length].id;
    validTeams.push({ id, name, score, colorId });
  }

  if (validTeams.length < MIN_TEAMS) return null;

  const title =
    typeof obj.title === "string" && obj.title.trim()
      ? obj.title.trim().slice(0, MAX_TITLE_LEN)
      : "Game Night Scoreboard";
  const period =
    typeof obj.period === "number" && Number.isFinite(obj.period)
      ? Math.max(1, Math.min(99, Math.trunc(obj.period)))
      : 1;
  const periodLabel: PeriodLabel = PERIOD_LABELS.includes(obj.periodLabel as PeriodLabel)
    ? (obj.periodLabel as PeriodLabel)
    : "Round";
  const customStep =
    typeof obj.customStep === "number" ? clampCustomStep(obj.customStep) : 5;
  const timerDurationSec =
    typeof obj.timerDurationSec === "number" && Number.isFinite(obj.timerDurationSec)
      ? Math.max(1, Math.min(MAX_TIMER_SECONDS, Math.trunc(obj.timerDurationSec)))
      : DEFAULT_TIMER_SECONDS;
  const timerRemainingMs =
    typeof obj.timerRemainingMs === "number" && Number.isFinite(obj.timerRemainingMs)
      ? Math.max(0, Math.min(timerDurationSec * 1000, Math.trunc(obj.timerRemainingMs)))
      : timerDurationSec * 1000;

  return {
    title,
    teams: validTeams,
    period,
    periodLabel,
    customStep,
    timerDurationSec,
    timerRemainingMs,
  };
}

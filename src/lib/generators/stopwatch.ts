export type PrecisionMode = "centiseconds" | "milliseconds";

export interface StopwatchState {
  running: boolean;
  accumulatedMs: number;
  startedMonoMs: number | null;
  startedEpochMs: number | null;
  elapsedMs: number;
}

export interface StopwatchLap {
  id: string;
  lapNumber: number;
  lapMs: number;
  splitMs: number;
  note: string;
}

export interface LapStats {
  count: number;
  fastestLapId: string | null;
  slowestLapId: string | null;
  fastestMs: number | null;
  slowestMs: number | null;
  averageMs: number | null;
  totalLapMs: number;
}

export interface StopwatchParts {
  hours: string;
  minutes: string;
  seconds: string;
  fraction: string;
}

export interface StopwatchComparisonRow {
  dimension: string;
  stopwatch: string;
  countdownTimer: string;
}

export interface StopwatchScenarioRow {
  scenario: string;
  precision: string;
  lapStrategy: string;
  exportUse: string;
}

export const MAX_LAP_NOTE_LENGTH = 40;
export const MAX_LAPS = 500;
export const CLOCK_DRIFT_FALLBACK_THRESHOLD_MS = 1500;

export const QUICK_LAP_NOTE_PRESETS: readonly string[] = [
  "Warmup",
  "Lap 1",
  "Sprint",
  "Recovery",
  "Slide 1",
  "Trial A",
] as const;

export const STOPWATCH_VS_TIMER_TABLE: readonly StopwatchComparisonRow[] = [
  {
    dimension: "Direction",
    stopwatch: "Counts UP from 00:00:00.000",
    countdownTimer: "Counts DOWN from a set duration or date",
  },
  {
    dimension: "Precision",
    stopwatch: "Centisecond (.00) & millisecond (.000)",
    countdownTimer: "Whole seconds (HH:MM:SS) + event days",
  },
  {
    dimension: "Core Action",
    stopwatch: "Record unlimited laps, splits, fastest/slowest stats",
    countdownTimer: "Alert with an alarm sound when time hits zero",
  },
  {
    dimension: "Data Output",
    stopwatch: "1-click Copy Laps & RFC 4180 CSV spreadsheet export",
    countdownTimer: "Live progress ring + up to 4 parallel named timers",
  },
  {
    dimension: "Best For",
    stopwatch: "Track splits, lab trials, speech pacing, speedcubing",
    countdownTimer: "Pomodoro sprints, cooking, exams, HIIT intervals",
  },
] as const;

export const STOPWATCH_SCENARIO_TABLE: readonly StopwatchScenarioRow[] = [
  {
    scenario: "Track & Running Splits",
    precision: ".00 (10ms)",
    lapStrategy: "Hit L every 400m or 1km; label 'Warmup', '400m #1', 'Kick'",
    exportUse: "Export CSV to log split pacing trends in Google Sheets or Excel",
  },
  {
    scenario: "Science & Lab Experiments",
    precision: ".000 (1ms)",
    lapStrategy: "Record each reaction trial or pendulum swing with Trial A/B/C notes",
    exportUse: "Download RFC 4180 CSV with raw Lap (ms) & Split (ms) columns",
  },
  {
    scenario: "Speech & Presentation Rehearsal",
    precision: ".00 (10ms)",
    lapStrategy: "Press L at each slide transition ('Intro', 'Demo', 'Q&A')",
    exportUse: "Spot your slowest section via red highlight and tighten pacing",
  },
  {
    scenario: "Classroom & Drill Timing",
    precision: ".00 (10ms)",
    lapStrategy: "Launch Fullscreen (F) on the board and tap Space between students",
    exportUse: "Copy Laps summary directly into lesson notes or grading sheets",
  },
  {
    scenario: "HIIT, Workouts & Speedcubing",
    precision: ".000 (1ms)",
    lapStrategy: "Track consecutive sets or solves with instant Fastest (green) PR badge",
    exportUse: "Compare Average Lap against your fastest solve across a session",
  },
] as const;

export function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

export function pad3(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(3, "0");
}

export function sanitizeLapNote(raw: string): string {
  return raw
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_LAP_NOTE_LENGTH);
}

export function createInitialStopwatchState(): StopwatchState {
  return {
    running: false,
    accumulatedMs: 0,
    startedMonoMs: null,
    startedEpochMs: null,
    elapsedMs: 0,
  };
}

/**
 * Drift-free elapsed time calculation calibrated with performance.now()
 * monotonic clock, seamlessly falling back to Date.now() if the device slept
 * or suspended the monotonic timer.
 */
export function computeElapsedMs(params: {
  running: boolean;
  accumulatedMs: number;
  startedMonoMs: number | null;
  startedEpochMs: number | null;
  nowMonoMs: number | null;
  nowEpochMs: number | null;
}): number {
  const base = Math.max(0, Number.isFinite(params.accumulatedMs) ? params.accumulatedMs : 0);
  if (!params.running) {
    return base;
  }

  const monoDelta =
    params.startedMonoMs !== null && params.nowMonoMs !== null
      ? Math.max(0, params.nowMonoMs - params.startedMonoMs)
      : null;

  const epochDelta =
    params.startedEpochMs !== null && params.nowEpochMs !== null
      ? Math.max(0, params.nowEpochMs - params.startedEpochMs)
      : null;

  if (monoDelta !== null && epochDelta !== null) {
    if (Math.abs(epochDelta - monoDelta) <= CLOCK_DRIFT_FALLBACK_THRESHOLD_MS) {
      return base + monoDelta;
    }
    return base + epochDelta;
  }

  if (monoDelta !== null) {
    return base + monoDelta;
  }

  if (epochDelta !== null) {
    return base + epochDelta;
  }

  return base;
}

export function startStopwatch(
  state: StopwatchState,
  nowMonoMs: number | null,
  nowEpochMs: number,
): StopwatchState {
  if (state.running) return state;
  return {
    running: true,
    accumulatedMs: state.accumulatedMs,
    startedMonoMs: nowMonoMs,
    startedEpochMs: nowEpochMs,
    elapsedMs: state.accumulatedMs,
  };
}

export function tickStopwatch(
  state: StopwatchState,
  nowMonoMs: number | null,
  nowEpochMs: number,
): StopwatchState {
  if (!state.running) return state;
  const elapsedMs = computeElapsedMs({
    running: true,
    accumulatedMs: state.accumulatedMs,
    startedMonoMs: state.startedMonoMs,
    startedEpochMs: state.startedEpochMs,
    nowMonoMs,
    nowEpochMs,
  });
  return {
    ...state,
    elapsedMs,
  };
}

export function pauseStopwatch(
  state: StopwatchState,
  nowMonoMs: number | null,
  nowEpochMs: number,
): StopwatchState {
  if (!state.running) return state;
  const elapsedMs = computeElapsedMs({
    running: true,
    accumulatedMs: state.accumulatedMs,
    startedMonoMs: state.startedMonoMs,
    startedEpochMs: state.startedEpochMs,
    nowMonoMs,
    nowEpochMs,
  });
  return {
    running: false,
    accumulatedMs: elapsedMs,
    startedMonoMs: null,
    startedEpochMs: null,
    elapsedMs,
  };
}

export function resetStopwatch(): StopwatchState {
  return createInitialStopwatchState();
}

export function recordLap(
  laps: readonly StopwatchLap[],
  currentElapsedMs: number,
  id: string,
  note = "",
): StopwatchLap[] {
  if (laps.length >= MAX_LAPS) {
    return [...laps];
  }
  const previousSplitMs = laps.length > 0 ? laps[laps.length - 1].splitMs : 0;
  const safeElapsed = Math.max(
    previousSplitMs,
    Number.isFinite(currentElapsedMs) ? currentElapsedMs : 0,
  );
  const lapMs = Math.max(0, safeElapsed - previousSplitMs);
  const nextLap: StopwatchLap = {
    id,
    lapNumber: laps.length + 1,
    lapMs,
    splitMs: safeElapsed,
    note: sanitizeLapNote(note),
  };
  return [...laps, nextLap];
}

export function updateLapNote(
  laps: readonly StopwatchLap[],
  lapId: string,
  rawNote: string,
): StopwatchLap[] {
  const cleaned = rawNote.replace(/[\r\n\t]+/g, " ").slice(0, MAX_LAP_NOTE_LENGTH);
  return laps.map((lap) => (lap.id === lapId ? { ...lap, note: cleaned } : lap));
}

export function computeLapStats(laps: readonly StopwatchLap[]): LapStats {
  const count = laps.length;
  if (count === 0) {
    return {
      count: 0,
      fastestLapId: null,
      slowestLapId: null,
      fastestMs: null,
      slowestMs: null,
      averageMs: null,
      totalLapMs: 0,
    };
  }

  let totalLapMs = 0;
  let fastest = laps[0];
  let slowest = laps[0];

  for (const lap of laps) {
    totalLapMs += lap.lapMs;
    if (lap.lapMs < fastest.lapMs) {
      fastest = lap;
    }
    if (lap.lapMs > slowest.lapMs) {
      slowest = lap;
    }
  }

  const averageMs = totalLapMs / count;

  if (count < 2) {
    return {
      count,
      fastestLapId: null,
      slowestLapId: null,
      fastestMs: null,
      slowestMs: null,
      averageMs,
      totalLapMs,
    };
  }

  // Highlight fastest & slowest from 2+ laps. If all laps have identical ms,
  // avoid tagging the same row as both fastest and slowest.
  const distinct = fastest.lapMs !== slowest.lapMs;
  return {
    count,
    fastestLapId: distinct ? fastest.id : null,
    slowestLapId: distinct ? slowest.id : null,
    fastestMs: fastest.lapMs,
    slowestMs: slowest.lapMs,
    averageMs,
    totalLapMs,
  };
}

export function formatStopwatchParts(
  ms: number,
  precision: PrecisionMode,
): StopwatchParts {
  const safeMs = Math.max(0, Math.floor(Number.isFinite(ms) ? ms : 0));
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const remainderMs = safeMs % 1000;

  const fraction =
    precision === "milliseconds"
      ? pad3(remainderMs)
      : pad2(Math.floor(remainderMs / 10));

  return {
    hours: pad2(hours),
    minutes: pad2(minutes),
    seconds: pad2(seconds),
    fraction,
  };
}

export function formatStopwatchDisplay(
  ms: number,
  precision: PrecisionMode,
): string {
  const p = formatStopwatchParts(ms, precision);
  return `${p.hours}:${p.minutes}:${p.seconds}.${p.fraction}`;
}

export function formatTabClock(ms: number): string {
  const safeMs = Math.max(0, Math.floor(Number.isFinite(ms) ? ms : 0));
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const tenths = Math.floor((safeMs % 1000) / 100);

  if (hours > 0) {
    return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}.${tenths}`;
  }
  return `${pad2(minutes)}:${pad2(seconds)}.${tenths}`;
}

export function formatStopwatchTabTitle(params: {
  running: boolean;
  elapsedMs: number;
  baseTitle: string;
}): string {
  if (!params.running) {
    return params.baseTitle;
  }
  return `${formatTabClock(params.elapsedMs)} — Stopwatch`;
}

/**
 * RFC 4180 compliant CSV field escaping.
 * Wraps fields containing commas, double quotes, CR, or LF in double quotes
 * and doubles any embedded double quotes.
 */
export function escapeCsvField(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Exports recorded laps as an RFC 4180 CSV string with CRLF line endings.
 */
export function formatLapsCsv(
  laps: readonly StopwatchLap[],
  precision: PrecisionMode,
): string {
  const stats = computeLapStats(laps);
  const header = [
    "Lap",
    "Note",
    "Lap Time",
    "Split Time",
    "Lap (ms)",
    "Split (ms)",
    "Status",
  ].join(",");

  const rows = laps.map((lap) => {
    const status =
      lap.id === stats.fastestLapId
        ? "Fastest"
        : lap.id === stats.slowestLapId
          ? "Slowest"
          : "";
    const fields = [
      String(lap.lapNumber),
      sanitizeLapNote(lap.note),
      formatStopwatchDisplay(lap.lapMs, precision),
      formatStopwatchDisplay(lap.splitMs, precision),
      String(Math.round(lap.lapMs)),
      String(Math.round(lap.splitMs)),
      status,
    ];
    return fields.map(escapeCsvField).join(",");
  });

  return [header, ...rows].join("\r\n") + "\r\n";
}

export function formatLapsPlainText(
  laps: readonly StopwatchLap[],
  precision: PrecisionMode,
  totalElapsedMs: number,
): string {
  const stats = computeLapStats(laps);
  const lines: string[] = [
    `Online Stopwatch Laps — Total: ${formatStopwatchDisplay(totalElapsedMs, precision)}`,
  ];

  if (stats.count >= 2 && stats.averageMs !== null) {
    const fastestStr =
      stats.fastestMs !== null
        ? formatStopwatchDisplay(stats.fastestMs, precision)
        : "—";
    const slowestStr =
      stats.slowestMs !== null
        ? formatStopwatchDisplay(stats.slowestMs, precision)
        : "—";
    lines.push(
      `Summary: ${stats.count} laps | Fastest: ${fastestStr} | Slowest: ${slowestStr} | Average: ${formatStopwatchDisplay(stats.averageMs, precision)}`,
    );
  }

  lines.push("");
  for (const lap of laps) {
    const note = sanitizeLapNote(lap.note);
    const badge =
      lap.id === stats.fastestLapId
        ? " [Fastest]"
        : lap.id === stats.slowestLapId
          ? " [Slowest]"
          : "";
    const notePart = note ? ` (${note})` : "";
    lines.push(
      `Lap ${lap.lapNumber}${notePart}: ${formatStopwatchDisplay(lap.lapMs, precision)} | Split: ${formatStopwatchDisplay(lap.splitMs, precision)}${badge}`,
    );
  }

  return lines.join("\n");
}

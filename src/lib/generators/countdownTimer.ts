export type TimerMode = "duration" | "event";

export type AlarmSoundId =
  | "soft-bell"
  | "digital-beep"
  | "warm-chime"
  | "gentle-gong";

export type EventPresetId = "new-year" | "christmas" | "next-monday";

export interface DurationPreset {
  id: string;
  label: string;
  defaultTitle: string;
  seconds: number;
}

export interface AlarmSoundOption {
  id: AlarmSoundId;
  label: string;
  description: string;
}

export interface TimerSlot {
  id: string;
  label: string;
  durationMs: number;
  remainingMs: number;
  running: boolean;
  finished: boolean;
  targetEpochMs: number | null;
  monoStartMs: number | null;
  startRemainingMs: number;
}

export interface EventCountdownBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isPast: boolean;
}

export interface TimerScenarioRow {
  scenario: string;
  recommendedDuration: string;
  intervalPattern: string;
  bestSound: string;
  tip: string;
}

export const MAX_MULTI_TIMERS = 4;
export const MAX_LABEL_LENGTH = 40;
export const MAX_HOURS = 99;
export const MAX_DURATION_MS =
  MAX_HOURS * 3_600_000 + 59 * 60_000 + 59 * 1_000;
export const DEFAULT_TIMER_SECONDS = 300; // 5m default

export const DURATION_PRESETS: readonly DurationPreset[] = [
  { id: "1m", label: "1m", defaultTitle: "1-Minute Sprint", seconds: 60 },
  { id: "3m", label: "3m", defaultTitle: "3-Minute Timer", seconds: 180 },
  { id: "5m", label: "5m", defaultTitle: "5-Minute Break", seconds: 300 },
  { id: "10m", label: "10m", defaultTitle: "10-Minute Task", seconds: 600 },
  { id: "15m", label: "15m", defaultTitle: "15-Minute Focus", seconds: 900 },
  {
    id: "25m",
    label: "25m Pomodoro",
    defaultTitle: "Pomodoro Focus",
    seconds: 1500,
  },
  { id: "30m", label: "30m", defaultTitle: "30-Minute Session", seconds: 1800 },
  { id: "60m", label: "60m", defaultTitle: "60-Minute Block", seconds: 3600 },
] as const;

export const QUICK_LABEL_CHIPS: readonly string[] = [
  "Presentation",
  "Pasta",
  "Study Sprint",
  "Pomodoro Focus",
  "HIIT Round",
  "Class Activity",
] as const;

export const MULTI_TIMER_TEMPLATES: readonly {
  label: string;
  seconds: number;
}[] = [
  { label: "Pasta", seconds: 600 },
  { label: "Study Sprint", seconds: 1500 },
  { label: "Break", seconds: 300 },
  { label: "Presentation", seconds: 180 },
] as const;

export const ALARM_SOUND_OPTIONS: readonly AlarmSoundOption[] = [
  {
    id: "soft-bell",
    label: "Soft Bell",
    description: "Warm harmonic bell with smooth decay",
  },
  {
    id: "digital-beep",
    label: "Digital Beep",
    description: "Crisp 3-pulse classic kitchen & sports beep",
  },
  {
    id: "warm-chime",
    label: "Warm Chime",
    description: "Ascending major-chord chime arpeggio",
  },
  {
    id: "gentle-gong",
    label: "Gentle Gong",
    description: "Deep resonant gong for focus & yoga",
  },
] as const;

export const TIMER_SCENARIO_TABLE: readonly TimerScenarioRow[] = [
  {
    scenario: "Pomodoro",
    recommendedDuration: "25 min work / 5 min break",
    intervalPattern: "4 rounds + 15–30 min long break",
    bestSound: "Soft Bell",
    tip: "Label each sprint (e.g. 'Study Sprint') and watch the browser tab countdown without switching windows.",
  },
  {
    scenario: "HIIT Workout",
    recommendedDuration: "1 min work / 1 min rest (or 3m rounds)",
    intervalPattern: "8–12 high-intensity intervals",
    bestSound: "Digital Beep",
    tip: "Use Fullscreen TV mode across the room and tap Spacebar between sets.",
  },
  {
    scenario: "Cooking",
    recommendedDuration: "3m eggs · 10m pasta · 15–30m bake",
    intervalPattern: "2–4 parallel dish timers",
    bestSound: "Digital Beep",
    tip: "Run up to 4 named timers simultaneously in the Multi-Timer Queue (Pasta, Sauce, Garlic Bread, Rest).",
  },
  {
    scenario: "Classroom",
    recommendedDuration: "1m think · 5m group · 15–30m quiz",
    intervalPattern: "Single visible countdown on projector",
    bestSound: "Warm Chime",
    tip: "Open Classroom Fullscreen Mode for giant high-contrast digits visible from the back row.",
  },
  {
    scenario: "Speaking & Presentations",
    recommendedDuration: "3m pitch · 5m lightning · 15m keynote",
    intervalPattern: "Talk block + 2–5m Q&A buffer",
    bestSound: "Gentle Gong",
    tip: "Watch the circular progress ring turn amber under 20% remaining so you stick your closing landing.",
  },
] as const;

export function sanitizeTimerLabel(raw: string, fallback = "Timer"): string {
  const cleaned = raw.replace(/\s+/g, " ").trim().slice(0, MAX_LABEL_LENGTH);
  return cleaned || fallback;
}

export function clampHms(
  hours: number,
  minutes: number,
  seconds: number,
): { hours: number; minutes: number; seconds: number; totalMs: number } {
  const h = Math.max(0, Math.min(MAX_HOURS, Math.floor(Number.isFinite(hours) ? hours : 0)));
  const m = Math.max(0, Math.min(59, Math.floor(Number.isFinite(minutes) ? minutes : 0)));
  const s = Math.max(0, Math.min(59, Math.floor(Number.isFinite(seconds) ? seconds : 0)));
  const totalMs = Math.min(MAX_DURATION_MS, (h * 3600 + m * 60 + s) * 1000);
  return { hours: h, minutes: m, seconds: s, totalMs };
}

export function msToHms(ms: number): {
  hours: number;
  minutes: number;
  seconds: number;
} {
  const safeMs = Math.max(0, Number.isFinite(ms) ? ms : 0);
  const totalSeconds = Math.ceil(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { hours, minutes, seconds };
}

export function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

export function formatDurationClock(ms: number): string {
  const { hours, minutes, seconds } = msToHms(ms);
  if (hours > 0) {
    return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  }
  return `${pad2(minutes)}:${pad2(seconds)}`;
}

/**
 * Pure wall-clock remaining calculation using Date.now() target epoch.
 * Immune to setInterval throttling in background browser tabs.
 */
export function computeRemainingMs(
  targetEpochMs: number,
  nowEpochMs: number,
): number {
  return Math.max(0, targetEpochMs - nowEpochMs);
}

/**
 * Hybrid Date.now() + performance.now() drift-free calibration.
 * Uses high-resolution monotonic performance.now() during normal execution
 * (immune to small wall-clock NTP adjustments), and seamlessly falls back to
 * Date.now() targetEpochMs if the device slept or suspended monotonic clocks.
 */
export function calibrateRemainingMs(params: {
  targetEpochMs: number;
  nowEpochMs: number;
  monoStartMs: number | null;
  monoNowMs: number | null;
  startRemainingMs: number;
}): number {
  const epochRemaining = computeRemainingMs(
    params.targetEpochMs,
    params.nowEpochMs,
  );
  if (params.monoStartMs === null || params.monoNowMs === null) {
    return epochRemaining;
  }
  const monoElapsed = Math.max(0, params.monoNowMs - params.monoStartMs);
  const monoRemaining = Math.max(0, params.startRemainingMs - monoElapsed);
  // If wall clock and monotonic clock agree within 1.5s, trust monotonic precision;
  // otherwise (e.g. laptop sleep / heavy suspension), trust Date.now() target epoch.
  if (Math.abs(epochRemaining - monoRemaining) <= 1500) {
    return monoRemaining;
  }
  return epochRemaining;
}

export function computeProgressRatio(
  remainingMs: number,
  durationMs: number,
): number {
  if (durationMs <= 0) return 0;
  return Math.max(0, Math.min(1, remainingMs / durationMs));
}

export function createTimerSlot(params: {
  id: string;
  label?: string;
  durationMs?: number;
}): TimerSlot {
  const durationMs = Math.max(
    1000,
    Math.min(MAX_DURATION_MS, params.durationMs ?? DEFAULT_TIMER_SECONDS * 1000),
  );
  return {
    id: params.id,
    label: sanitizeTimerLabel(params.label ?? "Focus Timer", "Focus Timer"),
    durationMs,
    remainingMs: durationMs,
    running: false,
    finished: false,
    targetEpochMs: null,
    monoStartMs: null,
    startRemainingMs: durationMs,
  };
}

export function startTimerSlot(
  slot: TimerSlot,
  nowEpochMs: number,
  monoNowMs: number | null,
): TimerSlot {
  const startRemainingMs =
    slot.remainingMs <= 0 ? slot.durationMs : slot.remainingMs;
  if (startRemainingMs <= 0) return slot;
  return {
    ...slot,
    remainingMs: startRemainingMs,
    running: true,
    finished: false,
    targetEpochMs: nowEpochMs + startRemainingMs,
    monoStartMs: monoNowMs,
    startRemainingMs,
  };
}

export function pauseTimerSlot(
  slot: TimerSlot,
  nowEpochMs: number,
  monoNowMs: number | null,
): TimerSlot {
  if (!slot.running || slot.targetEpochMs === null) return slot;
  const remainingMs = calibrateRemainingMs({
    targetEpochMs: slot.targetEpochMs,
    nowEpochMs,
    monoStartMs: slot.monoStartMs,
    monoNowMs,
    startRemainingMs: slot.startRemainingMs,
  });
  return {
    ...slot,
    remainingMs,
    running: false,
    finished: remainingMs <= 0,
    targetEpochMs: null,
    monoStartMs: null,
    startRemainingMs: remainingMs,
  };
}

export function resetTimerSlot(slot: TimerSlot): TimerSlot {
  return {
    ...slot,
    remainingMs: slot.durationMs,
    running: false,
    finished: false,
    targetEpochMs: null,
    monoStartMs: null,
    startRemainingMs: slot.durationMs,
  };
}

export function setTimerSlotDuration(
  slot: TimerSlot,
  durationMs: number,
  nextLabel?: string,
): TimerSlot {
  const clamped = Math.max(1000, Math.min(MAX_DURATION_MS, durationMs));
  return {
    ...slot,
    label:
      nextLabel !== undefined
        ? sanitizeTimerLabel(nextLabel, slot.label)
        : slot.label,
    durationMs: clamped,
    remainingMs: clamped,
    running: false,
    finished: false,
    targetEpochMs: null,
    monoStartMs: null,
    startRemainingMs: clamped,
  };
}

export function adjustTimerSlotMs(
  slot: TimerSlot,
  deltaMs: number,
  nowEpochMs: number,
  monoNowMs: number | null,
): TimerSlot {
  const currentRemaining =
    slot.running && slot.targetEpochMs !== null
      ? calibrateRemainingMs({
          targetEpochMs: slot.targetEpochMs,
          nowEpochMs,
          monoStartMs: slot.monoStartMs,
          monoNowMs,
          startRemainingMs: slot.startRemainingMs,
        })
      : slot.remainingMs;
  const nextRemaining = Math.max(
    1000,
    Math.min(MAX_DURATION_MS, currentRemaining + deltaMs),
  );
  const nextDuration = Math.max(slot.durationMs, nextRemaining);
  if (slot.running) {
    return {
      ...slot,
      durationMs: nextDuration,
      remainingMs: nextRemaining,
      finished: false,
      targetEpochMs: nowEpochMs + nextRemaining,
      monoStartMs: monoNowMs,
      startRemainingMs: nextRemaining,
    };
  }
  return {
    ...slot,
    durationMs: nextDuration,
    remainingMs: nextRemaining,
    finished: false,
    startRemainingMs: nextRemaining,
  };
}

export function tickTimerSlot(
  slot: TimerSlot,
  nowEpochMs: number,
  monoNowMs: number | null,
): { slot: TimerSlot; justFinished: boolean } {
  if (!slot.running || slot.targetEpochMs === null) {
    return { slot, justFinished: false };
  }
  const remainingMs = calibrateRemainingMs({
    targetEpochMs: slot.targetEpochMs,
    nowEpochMs,
    monoStartMs: slot.monoStartMs,
    monoNowMs,
    startRemainingMs: slot.startRemainingMs,
  });
  if (remainingMs <= 0) {
    return {
      slot: {
        ...slot,
        remainingMs: 0,
        running: false,
        finished: true,
        targetEpochMs: null,
        monoStartMs: null,
        startRemainingMs: 0,
      },
      justFinished: true,
    };
  }
  if (remainingMs === slot.remainingMs) {
    return { slot, justFinished: false };
  }
  return {
    slot: {
      ...slot,
      remainingMs,
    },
    justFinished: false,
  };
}

export function canAddMultiTimer(slots: readonly TimerSlot[]): boolean {
  return slots.length < MAX_MULTI_TIMERS;
}

export function selectTabTitleTimer(
  slots: readonly TimerSlot[],
  activeId: string,
): TimerSlot | null {
  const active = slots.find((s) => s.id === activeId);
  if (active && active.running && active.remainingMs > 0) {
    return active;
  }
  const running = slots
    .filter((s) => s.running && s.remainingMs > 0)
    .sort((a, b) => a.remainingMs - b.remainingMs);
  return running[0] ?? null;
}

export function toDateTimeLocalInput(date: Date): string {
  const y = date.getFullYear();
  const mo = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const h = pad2(date.getHours());
  const mi = pad2(date.getMinutes());
  return `${y}-${mo}-${d}T${h}:${mi}`;
}

export function parseDateTimeLocalInput(value: string): Date | null {
  const match = value
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = match[6] ? Number(match[6]) : 0;
  const parsed = new Date(year, month - 1, day, hour, minute, second, 0);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
}

export function computeEventPresetTarget(
  presetId: EventPresetId,
  now: Date = new Date(),
): { id: EventPresetId; label: string; targetDate: Date; isoLocal: string } {
  const year = now.getFullYear();
  if (presetId === "new-year") {
    const nextYear = year + 1;
    const targetDate = new Date(nextYear, 0, 1, 0, 0, 0, 0);
    return {
      id: presetId,
      label: `New Year ${nextYear}`,
      targetDate,
      isoLocal: toDateTimeLocalInput(targetDate),
    };
  }
  if (presetId === "christmas") {
    const thisXmas = new Date(year, 11, 25, 0, 0, 0, 0);
    const targetYear = thisXmas.getTime() > now.getTime() ? year : year + 1;
    const targetDate = new Date(targetYear, 11, 25, 0, 0, 0, 0);
    return {
      id: presetId,
      label: `Christmas ${targetYear}`,
      targetDate,
      isoLocal: toDateTimeLocalInput(targetDate),
    };
  }
  // next-monday at 09:00 local time
  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon, ...
  let daysUntilMonday = (8 - dayOfWeek) % 7;
  const candidate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + daysUntilMonday,
    9,
    0,
    0,
    0,
  );
  if (candidate.getTime() <= now.getTime()) {
    daysUntilMonday += 7;
  }
  const targetDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + daysUntilMonday,
    9,
    0,
    0,
    0,
  );
  return {
    id: presetId,
    label: "Next Monday",
    targetDate,
    isoLocal: toDateTimeLocalInput(targetDate),
  };
}

export function computeEventCountdown(
  targetEpochMs: number,
  nowEpochMs: number,
): EventCountdownBreakdown {
  const diff = targetEpochMs - nowEpochMs;
  if (!Number.isFinite(diff) || diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isPast: true,
    };
  }
  const totalSeconds = Math.ceil(diff / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;
  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs: diff,
    isPast: false,
  };
}

export function formatEventClockShort(
  breakdown: EventCountdownBreakdown,
): string {
  const hms = `${pad2(breakdown.hours)}:${pad2(breakdown.minutes)}:${pad2(breakdown.seconds)}`;
  return breakdown.days > 0 ? `${breakdown.days}d ${hms}` : hms;
}

export function formatTabTitle(params: {
  mode: TimerMode;
  baseTitle: string;
  runningSlot: TimerSlot | null;
  eventActive: boolean;
  eventLabel: string;
  eventBreakdown: EventCountdownBreakdown | null;
}): string {
  if (params.mode === "duration") {
    if (
      !params.runningSlot ||
      !params.runningSlot.running ||
      params.runningSlot.remainingMs <= 0
    ) {
      return params.baseTitle;
    }
    const clockText = formatDurationClock(params.runningSlot.remainingMs);
    const label = params.runningSlot.label.trim();
    const isGeneric =
      !label ||
      label === "Focus Timer" ||
      label === "Countdown Timer" ||
      /^\d+-Minute\b/i.test(label);
    return isGeneric
      ? `${clockText} — Countdown Timer`
      : `${clockText} — ${label} | Countdown Timer`;
  }

  if (
    params.eventActive &&
    params.eventBreakdown &&
    !params.eventBreakdown.isPast
  ) {
    const shortClock = formatEventClockShort(params.eventBreakdown);
    const label = params.eventLabel.trim() || "Event";
    return `${shortClock} — ${label} | Countdown Timer`;
  }

  return params.baseTitle;
}

export function formatEventShareSummary(params: {
  label: string;
  targetDate: Date;
  breakdown: EventCountdownBreakdown;
}): string {
  const name = params.label.trim() || "Target Event";
  if (params.breakdown.isPast) {
    return `${name} has arrived! (Countdown via randomtopics.app/countdown-timer)`;
  }
  const { days, hours, minutes, seconds } = params.breakdown;
  return `${name}: ${days}d ${pad2(hours)}h ${pad2(minutes)}m ${pad2(seconds)}s remaining (${params.targetDate.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}) — randomtopics.app/countdown-timer`;
}

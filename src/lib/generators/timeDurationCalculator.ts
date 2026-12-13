// Pure browser-side Time Duration, Work Hours & Time Add/Subtract engine.
// Zero network calls, zero AI costs, 100% deterministic second-precision math.

export type TimeCalcTab = "duration" | "add-subtract";
export type TimeFormat = "12h" | "24h";
export type Meridiem = "AM" | "PM";
export type TimeOperation = "add" | "subtract";

export interface TimeOfDay {
  hours24: number; // 0..23
  minutes: number; // 0..59
  seconds: number; // 0..59
}

export interface TimeDurationInput {
  start: TimeOfDay;
  end: TimeOfDay;
  breakMinutes?: number;
  forceNextDay?: boolean;
}

export interface TimeDurationResult {
  valid: boolean;
  error?: string;
  start: TimeOfDay;
  end: TimeOfDay;
  autoOvernight: boolean;
  crossedMidnight: boolean;
  rawSeconds: number;
  rawHMS: string;
  rawHuman: string;
  rawDecimalHours: number;
  breakMinutes: number;
  breakSeconds: number;
  breakExceedsDuration: boolean;
  netSeconds: number;
  netHours: number;
  netMinutesPart: number;
  netSecondsPart: number;
  netHMS: string;
  netHuman: string;
  decimalHours: number;
  decimalHoursFormatted: string;
  totalMinutes: number;
  totalMinutesFormatted: string;
  totalSeconds: number;
}

export interface TimeAddSubtractInput {
  base: TimeOfDay;
  operation: TimeOperation;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface TimeAddSubtractResult {
  valid: boolean;
  error?: string;
  base: TimeOfDay;
  operation: TimeOperation;
  deltaHours: number;
  deltaMinutes: number;
  deltaSeconds: number;
  totalDeltaSeconds: number;
  target: TimeOfDay;
  target12h: string;
  target24h: string;
  base12h: string;
  base24h: string;
  dayOffset: number;
  dayOffsetLabel: string;
}

export interface TimeDurationPreset {
  id: string;
  label: string;
  shortNote: string;
  start: TimeOfDay;
  end: TimeOfDay;
  breakMinutes: number;
  forceNextDay?: boolean;
}

export interface DecimalHoursReferenceRow {
  minutes: number;
  fraction: string;
  decimalHours: string;
  payrollExample: string;
}

const SECONDS_PER_DAY = 86_400;

export const QUICK_BREAK_MINUTES = [0, 15, 30, 45, 60] as const;

export const QUICK_SHIFT_DURATIONS: readonly {
  id: string;
  label: string;
  hours: number;
  minutes: number;
  seconds: number;
}[] = [
  { id: "30m", label: "30m", hours: 0, minutes: 30, seconds: 0 },
  { id: "1h30m", label: "1h 30m", hours: 1, minutes: 30, seconds: 0 },
  { id: "4h", label: "4h", hours: 4, minutes: 0, seconds: 0 },
  { id: "8h", label: "8h", hours: 8, minutes: 0, seconds: 0 },
  { id: "12h", label: "12h", hours: 12, minutes: 0, seconds: 0 },
];

export const TIME_DURATION_PRESETS: readonly TimeDurationPreset[] = [
  {
    id: "work-shift-9-to-5",
    label: "9-to-5 Work Shift (30m lunch)",
    shortNote: "9:00 AM → 5:00 PM minus 30m break = 7.50 hrs",
    start: { hours24: 9, minutes: 0, seconds: 0 },
    end: { hours24: 17, minutes: 0, seconds: 0 },
    breakMinutes: 30,
  },
  {
    id: "overnight-nurse-shift",
    label: "Overnight Nurse Shift (11 PM–7:30 AM)",
    shortNote: "Crosses midnight (+1 day) = 8.50 hrs",
    start: { hours24: 23, minutes: 0, seconds: 0 },
    end: { hours24: 7, minutes: 30, seconds: 0 },
    breakMinutes: 0,
  },
  {
    id: "flight-layover",
    label: "Flight Layover (2:15 PM–5:50 PM)",
    shortNote: "3h 35m airport connection = 3.58 hrs",
    start: { hours24: 14, minutes: 15, seconds: 0 },
    end: { hours24: 17, minutes: 50, seconds: 0 },
    breakMinutes: 0,
  },
  {
    id: "pomodoro-study-block",
    label: "Pomodoro Study Block (4 × 25m)",
    shortNote: "6:00 PM → 7:55 PM minus 15m breaks = 1.67 hrs",
    start: { hours24: 18, minutes: 0, seconds: 0 },
    end: { hours24: 19, minutes: 55, seconds: 0 },
    breakMinutes: 15,
  },
];

export const DECIMAL_HOURS_REFERENCE_TABLE: readonly DecimalHoursReferenceRow[] = [
  { minutes: 5, fraction: "1/12 hr", decimalHours: "0.08 hrs", payrollExample: "8h 05m = 8.08 hrs" },
  { minutes: 6, fraction: "1/10 hr", decimalHours: "0.10 hrs", payrollExample: "Legal 6-min billing unit" },
  { minutes: 10, fraction: "1/6 hr", decimalHours: "0.17 hrs", payrollExample: "8h 10m = 8.17 hrs" },
  { minutes: 12, fraction: "1/5 hr", decimalHours: "0.20 hrs", payrollExample: "8h 12m = 8.20 hrs" },
  { minutes: 15, fraction: "1/4 hr", decimalHours: "0.25 hrs", payrollExample: "Quarter-hour punch" },
  { minutes: 20, fraction: "1/3 hr", decimalHours: "0.33 hrs", payrollExample: "8h 20m = 8.33 hrs" },
  { minutes: 24, fraction: "2/5 hr", decimalHours: "0.40 hrs", payrollExample: "8h 24m = 8.40 hrs" },
  { minutes: 30, fraction: "1/2 hr", decimalHours: "0.50 hrs", payrollExample: "Half-hour / lunch break" },
  { minutes: 36, fraction: "3/5 hr", decimalHours: "0.60 hrs", payrollExample: "8h 36m = 8.60 hrs" },
  { minutes: 40, fraction: "2/3 hr", decimalHours: "0.67 hrs", payrollExample: "8h 40m = 8.67 hrs" },
  { minutes: 45, fraction: "3/4 hr", decimalHours: "0.75 hrs", payrollExample: "Three-quarter hour" },
  { minutes: 50, fraction: "5/6 hr", decimalHours: "0.83 hrs", payrollExample: "8h 50m = 8.83 hrs" },
  { minutes: 54, fraction: "9/10 hr", decimalHours: "0.90 hrs", payrollExample: "8h 54m = 8.90 hrs" },
  { minutes: 60, fraction: "1 hr", decimalHours: "1.00 hrs", payrollExample: "Full billable hour" },
];

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

export function isValidTimeOfDay(t: TimeOfDay): boolean {
  return (
    Number.isInteger(t.hours24) &&
    t.hours24 >= 0 &&
    t.hours24 <= 23 &&
    Number.isInteger(t.minutes) &&
    t.minutes >= 0 &&
    t.minutes <= 59 &&
    Number.isInteger(t.seconds) &&
    t.seconds >= 0 &&
    t.seconds <= 59
  );
}

export function to12Hour(hours24: number): { hour12: number; meridiem: Meridiem } {
  const normalized = ((Math.floor(hours24) % 24) + 24) % 24;
  const meridiem: Meridiem = normalized >= 12 ? "PM" : "AM";
  const mod = normalized % 12;
  return { hour12: mod === 0 ? 12 : mod, meridiem };
}

export function to24Hour(hour12: number, meridiem: Meridiem): number {
  const clamped = Math.min(12, Math.max(1, Math.floor(hour12)));
  if (meridiem === "AM") {
    return clamped === 12 ? 0 : clamped;
  }
  return clamped === 12 ? 12 : clamped + 12;
}

export function timeOfDayToSeconds(t: TimeOfDay): number {
  return t.hours24 * 3600 + t.minutes * 60 + t.seconds;
}

export function secondsToTimeOfDay(totalSeconds: number): TimeOfDay {
  const wrapped = ((Math.floor(totalSeconds) % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
  const hours24 = Math.floor(wrapped / 3600);
  const minutes = Math.floor((wrapped % 3600) / 60);
  const seconds = wrapped % 60;
  return { hours24, minutes, seconds };
}

export function formatTime12h(t: TimeOfDay, includeSeconds = false): string {
  const { hour12, meridiem } = to12Hour(t.hours24);
  const base = `${hour12}:${pad2(t.minutes)}`;
  return includeSeconds || t.seconds > 0
    ? `${base}:${pad2(t.seconds)} ${meridiem}`
    : `${base} ${meridiem}`;
}

export function formatTime24h(t: TimeOfDay, includeSeconds = false): string {
  const base = `${pad2(t.hours24)}:${pad2(t.minutes)}`;
  return includeSeconds || t.seconds > 0 ? `${base}:${pad2(t.seconds)}` : base;
}

export function formatTimeDisplay(t: TimeOfDay, format: TimeFormat, includeSeconds = false): string {
  return format === "12h" ? formatTime12h(t, includeSeconds) : formatTime24h(t, includeSeconds);
}

export function formatHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

export function formatHumanDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 || (hours > 0 && seconds > 0)) parts.push(`${minutes}m`);
  if (seconds > 0) parts.push(`${seconds}s`);
  return parts.length > 0 ? parts.join(" ") : "0m";
}

function roundTo(n: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((n + Number.EPSILON) * factor) / factor;
}

function formatTotalMinutes(totalSeconds: number): string {
  const mins = totalSeconds / 60;
  if (totalSeconds % 60 === 0) {
    return Math.round(mins).toLocaleString("en-US");
  }
  return roundTo(mins, 2).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function calculateTimeDuration(input: TimeDurationInput): TimeDurationResult {
  const fallback: TimeDurationResult = {
    valid: false,
    error: "Please enter valid start and end times.",
    start: input.start,
    end: input.end,
    autoOvernight: false,
    crossedMidnight: false,
    rawSeconds: 0,
    rawHMS: "00:00:00",
    rawHuman: "0m",
    rawDecimalHours: 0,
    breakMinutes: 0,
    breakSeconds: 0,
    breakExceedsDuration: false,
    netSeconds: 0,
    netHours: 0,
    netMinutesPart: 0,
    netSecondsPart: 0,
    netHMS: "00:00:00",
    netHuman: "0m",
    decimalHours: 0,
    decimalHoursFormatted: "0.00",
    totalMinutes: 0,
    totalMinutesFormatted: "0",
    totalSeconds: 0,
  };

  if (!isValidTimeOfDay(input.start) || !isValidTimeOfDay(input.end)) {
    return fallback;
  }

  const breakMinutes = input.breakMinutes ?? 0;
  if (!Number.isFinite(breakMinutes) || breakMinutes < 0 || breakMinutes > 1440) {
    return {
      ...fallback,
      error: "Break deduction must be between 0 and 1,440 minutes.",
    };
  }

  const startSec = timeOfDayToSeconds(input.start);
  const endSec = timeOfDayToSeconds(input.end);
  const autoOvernight = endSec < startSec;
  const crossedMidnight = autoOvernight || Boolean(input.forceNextDay);

  const rawSeconds = autoOvernight
    ? endSec - startSec + SECONDS_PER_DAY
    : input.forceNextDay
      ? endSec - startSec + SECONDS_PER_DAY
      : endSec - startSec;

  const breakSeconds = Math.round(breakMinutes * 60);
  const breakExceedsDuration = breakSeconds > rawSeconds;
  const netSeconds = Math.max(0, rawSeconds - breakSeconds);

  const netHours = Math.floor(netSeconds / 3600);
  const netMinutesPart = Math.floor((netSeconds % 3600) / 60);
  const netSecondsPart = netSeconds % 60;

  const rawDecimalHours = roundTo(rawSeconds / 3600, 4);
  const decimalHours = roundTo(netSeconds / 3600, 4);
  const totalMinutes = roundTo(netSeconds / 60, 2);

  return {
    valid: true,
    start: input.start,
    end: input.end,
    autoOvernight,
    crossedMidnight,
    rawSeconds,
    rawHMS: formatHMS(rawSeconds),
    rawHuman: formatHumanDuration(rawSeconds),
    rawDecimalHours,
    breakMinutes,
    breakSeconds,
    breakExceedsDuration,
    netSeconds,
    netHours,
    netMinutesPart,
    netSecondsPart,
    netHMS: formatHMS(netSeconds),
    netHuman: formatHumanDuration(netSeconds),
    decimalHours,
    decimalHoursFormatted: decimalHours.toFixed(2),
    totalMinutes,
    totalMinutesFormatted: formatTotalMinutes(netSeconds),
    totalSeconds: netSeconds,
  };
}

export function calculateTimeAddSubtract(input: TimeAddSubtractInput): TimeAddSubtractResult {
  const fallback: TimeAddSubtractResult = {
    valid: false,
    error: "Please enter a valid base time and non-negative hours, minutes, and seconds.",
    base: input.base,
    operation: input.operation,
    deltaHours: 0,
    deltaMinutes: 0,
    deltaSeconds: 0,
    totalDeltaSeconds: 0,
    target: input.base,
    target12h: "12:00 AM",
    target24h: "00:00",
    base12h: "12:00 AM",
    base24h: "00:00",
    dayOffset: 0,
    dayOffsetLabel: "Same day",
  };

  if (!isValidTimeOfDay(input.base)) {
    return fallback;
  }

  const { hours, minutes, seconds } = input;
  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    !Number.isFinite(seconds) ||
    hours < 0 ||
    minutes < 0 ||
    seconds < 0 ||
    hours > 100_000 ||
    minutes > 1_000_000 ||
    seconds > 10_000_000
  ) {
    return fallback;
  }

  const cleanHours = Math.floor(hours);
  const cleanMinutes = Math.floor(minutes);
  const cleanSeconds = Math.floor(seconds);
  const totalDeltaSeconds = cleanHours * 3600 + cleanMinutes * 60 + cleanSeconds;

  const baseSec = timeOfDayToSeconds(input.base);
  const signedDelta = input.operation === "add" ? totalDeltaSeconds : -totalDeltaSeconds;
  const totalRawSec = baseSec + signedDelta;

  const dayOffset = Math.floor(totalRawSec / SECONDS_PER_DAY);
  const target = secondsToTimeOfDay(totalRawSec);
  const showSeconds = input.base.seconds > 0 || cleanSeconds > 0;

  let dayOffsetLabel = "Same day";
  if (dayOffset > 0) {
    dayOffsetLabel = `+${dayOffset} ${dayOffset === 1 ? "day" : "days"}`;
  } else if (dayOffset < 0) {
    dayOffsetLabel = `${dayOffset} ${dayOffset === -1 ? "day" : "days"}`;
  }

  return {
    valid: true,
    base: input.base,
    operation: input.operation,
    deltaHours: cleanHours,
    deltaMinutes: cleanMinutes,
    deltaSeconds: cleanSeconds,
    totalDeltaSeconds,
    target,
    target12h: formatTime12h(target, showSeconds),
    target24h: formatTime24h(target, showSeconds),
    base12h: formatTime12h(input.base, showSeconds),
    base24h: formatTime24h(input.base, showSeconds),
    dayOffset,
    dayOffsetLabel,
  };
}

export function formatTimeDurationSummary(
  result: TimeDurationResult,
  format: TimeFormat = "12h",
): string {
  if (!result.valid) return "Invalid time duration.";
  const startLabel = formatTimeDisplay(result.start, format);
  const endLabel = formatTimeDisplay(result.end, format);
  const lines = [
    `Time Duration: ${startLabel} → ${endLabel}${result.crossedMidnight ? " (+1 day / overnight)" : ""}`,
    `Net Duration (HH:MM:SS): ${result.netHMS} (${result.netHuman})`,
    `Decimal Work Hours: ${result.decimalHoursFormatted} hrs`,
    `Total Minutes: ${result.totalMinutesFormatted} min`,
    `Total Seconds: ${result.totalSeconds.toLocaleString("en-US")} sec`,
  ];
  if (result.breakMinutes > 0) {
    lines.splice(
      1,
      0,
      `Raw Duration: ${result.rawHMS} | Break Deducted: ${result.breakMinutes} min`,
    );
  }
  lines.push("Calculated with https://randomtopics.app/time-duration-calculator");
  return lines.join("\n");
}

export function formatTimeAddSubtractSummary(
  result: TimeAddSubtractResult,
  format: TimeFormat = "12h",
): string {
  if (!result.valid) return "Invalid time calculation.";
  const opSign = result.operation === "add" ? "+" : "-";
  const baseLabel = format === "12h" ? result.base12h : result.base24h;
  const targetLabel = format === "12h" ? result.target12h : result.target24h;
  return [
    `Time Calculation: ${baseLabel} ${opSign} ${result.deltaHours}h ${result.deltaMinutes}m ${result.deltaSeconds}s`,
    `Resulting Time: ${targetLabel} (${result.dayOffsetLabel})`,
    `12-Hour Format: ${result.target12h} | 24-Hour Format: ${result.target24h}`,
    "Calculated with https://randomtopics.app/time-duration-calculator",
  ].join("\n");
}

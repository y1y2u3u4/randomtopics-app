// Pure logic for /hours-from-now-calculator. No DOM access, so it is unit-tested
// by scripts/hours-inches-calc-389-regression.mjs.
//
// "N hours from now" is elapsed time: we add N × 3,600,000 ms to the current
// instant and only then format the result in the visitor's time zone. That is
// why a 24-hour jump across a DST change lands on 23:00 or 01:00 wall-clock
// time — we report that shift instead of hiding it.

export const MS_PER_MINUTE = 60_000;
export const MS_PER_HOUR = 3_600_000;
export const MAX_ABS_HOURS = 100_000; // ≈ 11.4 years, keeps Date in range

export type Direction = "from-now" | "ago";

export interface HoursInput {
  hours: number;
  minutes: number;
  direction: Direction;
}

export interface HoursResult {
  valid: boolean;
  error?: string;
  /** Signed total offset in minutes (negative = in the past). */
  totalMinutes: number;
  targetMs: number;
  /** Calendar-day difference between now and target in the given zone. */
  dayDelta: number;
  dayLabel: string;
  /** Minutes the UTC offset changed between now and target (DST). */
  dstShiftMinutes: number;
  /** Equivalent duration broken down, always positive. */
  breakdown: { days: number; hours: number; minutes: number };
  totalHoursDecimal: number;
}

export const QUICK_HOURS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 18, 24, 36, 48, 72, 96, 120, 168] as const;
export const QUICK_CHIPS = [8, 12, 24, 48, 72] as const;

/**
 * Parse an hours field. Accepts integers, decimals ("1.5"), negative values
 * ("-6" = 6 hours ago) and an "h:mm" shorthand ("2:30").
 */
export function parseHoursField(raw: string): number | null {
  const s = raw.trim();
  if (!s) return 0;
  const hm = /^(-)?(\d{1,6}):(\d{1,2})$/.exec(s);
  if (hm) {
    const m = Number(hm[3]);
    if (m >= 60) return null;
    const v = Number(hm[2]) + m / 60;
    return hm[1] ? -v : v;
  }
  if (!/^-?\d*(\.\d+)?$/.test(s) || s === "-" || s === ".") return null;
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

export function parseMinutesField(raw: string): number | null {
  const s = raw.trim();
  if (!s) return 0;
  if (!/^-?\d{1,7}(\.\d+)?$/.test(s)) return null;
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

/** Signed offset in whole minutes. "ago" flips the sign of the whole amount. */
export function signedOffsetMinutes(input: HoursInput): number {
  const raw = input.hours * 60 + input.minutes;
  const signed = input.direction === "ago" ? -raw : raw;
  return Math.round(signed);
}

/** Y-M-D of an instant in a time zone, as a day number for diffing. */
export function zonedDayNumber(ms: number, timeZone?: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return Math.round(Date.UTC(get("year"), get("month") - 1, get("day")) / 86_400_000);
}

/** UTC offset of a zone at an instant, in minutes (e.g. New York EST = -300). */
export function zoneOffsetMinutes(ms: number, timeZone?: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  const flooredMs = Math.floor(ms / 1000) * 1000;
  return Math.round((asUtc - flooredMs) / MS_PER_MINUTE);
}

export function dayLabelFor(delta: number): string {
  if (delta === 0) return "Today";
  if (delta === 1) return "Tomorrow";
  if (delta === -1) return "Yesterday";
  if (delta > 1) return `In ${delta} days`;
  return `${-delta} days ago`;
}

export function calculateHoursFromNow(input: HoursInput, nowMs: number, timeZone?: string): HoursResult {
  const empty: HoursResult = {
    valid: false,
    totalMinutes: 0,
    targetMs: nowMs,
    dayDelta: 0,
    dayLabel: "Today",
    dstShiftMinutes: 0,
    breakdown: { days: 0, hours: 0, minutes: 0 },
    totalHoursDecimal: 0,
  };
  if (!Number.isFinite(input.hours) || !Number.isFinite(input.minutes)) {
    return { ...empty, error: "Enter a number of hours (decimals like 1.5 work too)." };
  }
  const totalMinutes = signedOffsetMinutes(input);
  if (Math.abs(totalMinutes) > MAX_ABS_HOURS * 60) {
    return { ...empty, error: `Keep it within ±${MAX_ABS_HOURS.toLocaleString("en-US")} hours.` };
  }
  const targetMs = nowMs + totalMinutes * MS_PER_MINUTE;
  const dayDelta = zonedDayNumber(targetMs, timeZone) - zonedDayNumber(nowMs, timeZone);
  const abs = Math.abs(totalMinutes);
  return {
    valid: true,
    totalMinutes,
    targetMs,
    dayDelta,
    dayLabel: dayLabelFor(dayDelta),
    dstShiftMinutes: zoneOffsetMinutes(targetMs, timeZone) - zoneOffsetMinutes(nowMs, timeZone),
    breakdown: {
      days: Math.floor(abs / 1440),
      hours: Math.floor((abs % 1440) / 60),
      minutes: abs % 60,
    },
    totalHoursDecimal: Math.round((totalMinutes / 60) * 100) / 100,
  };
}

export function formatTime(ms: number, timeZone?: string, hour12 = true): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12,
  }).format(new Date(ms));
}

export function formatDate(ms: number, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(ms));
}

export function formatShortDate(ms: number, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(ms));
}

export function zoneAbbreviation(ms: number, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "short" }).formatToParts(new Date(ms));
  return parts.find((p) => p.type === "timeZoneName")?.value ?? "";
}

/** Minutes since local midnight in the zone, for the 24-hour dial. */
export function minutesOfDay(ms: number, timeZone?: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(new Date(ms));
  const h = Number(parts.find((p) => p.type === "hour")?.value);
  const m = Number(parts.find((p) => p.type === "minute")?.value);
  return h * 60 + m;
}

export function describeOffset(totalMinutes: number): string {
  const abs = Math.abs(totalMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const amount = [h ? `${h.toLocaleString("en-US")} hour${h === 1 ? "" : "s"}` : "", m ? `${m} minute${m === 1 ? "" : "s"}` : ""]
    .filter(Boolean)
    .join(" ") || "0 hours";
  return totalMinutes < 0 ? `${amount} ago` : `${amount} from now`;
}

export function formatHoursSummary(result: HoursResult, timeZone?: string): string {
  if (!result.valid) return result.error ?? "";
  return `${describeOffset(result.totalMinutes)} = ${formatTime(result.targetMs, timeZone)} ${zoneAbbreviation(result.targetMs, timeZone)}, ${formatDate(result.targetMs, timeZone)} (${result.dayLabel.toLowerCase()})`;
}

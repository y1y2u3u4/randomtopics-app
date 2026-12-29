// Time zone converter + meeting planner math (queue #390).
// All offsets and daylight saving rules come from the browser's Intl time zone
// database. Nothing here hard-codes an offset, so DST changes stay correct.
import { MS_PER_HOUR, MS_PER_MINUTE, zoneOffsetMinutes, zonedDayNumber } from "./hoursFromNow";

export interface ZoneDef {
  id: string;
  city: string;
  region: string;
}

export const ZONES: ZoneDef[] = [
  { id: "UTC", city: "UTC", region: "Coordinated Universal Time" },
  { id: "America/Los_Angeles", city: "Los Angeles", region: "Pacific Time" },
  { id: "America/Denver", city: "Denver", region: "Mountain Time" },
  { id: "America/Phoenix", city: "Phoenix", region: "Arizona (no DST)" },
  { id: "America/Chicago", city: "Chicago", region: "Central Time" },
  { id: "America/New_York", city: "New York", region: "Eastern Time" },
  { id: "America/Anchorage", city: "Anchorage", region: "Alaska Time" },
  { id: "Pacific/Honolulu", city: "Honolulu", region: "Hawaii Time" },
  { id: "America/Toronto", city: "Toronto", region: "Canada Eastern" },
  { id: "America/Vancouver", city: "Vancouver", region: "Canada Pacific" },
  { id: "America/Mexico_City", city: "Mexico City", region: "Mexico" },
  { id: "America/Sao_Paulo", city: "São Paulo", region: "Brazil" },
  { id: "America/Argentina/Buenos_Aires", city: "Buenos Aires", region: "Argentina" },
  { id: "Europe/London", city: "London", region: "UK" },
  { id: "Europe/Dublin", city: "Dublin", region: "Ireland" },
  { id: "Europe/Lisbon", city: "Lisbon", region: "Portugal" },
  { id: "Europe/Paris", city: "Paris", region: "Central Europe" },
  { id: "Europe/Berlin", city: "Berlin", region: "Germany" },
  { id: "Europe/Madrid", city: "Madrid", region: "Spain" },
  { id: "Europe/Amsterdam", city: "Amsterdam", region: "Netherlands" },
  { id: "Europe/Athens", city: "Athens", region: "Eastern Europe" },
  { id: "Europe/Istanbul", city: "Istanbul", region: "Turkey" },
  { id: "Europe/Moscow", city: "Moscow", region: "Russia" },
  { id: "Africa/Lagos", city: "Lagos", region: "Nigeria" },
  { id: "Africa/Johannesburg", city: "Johannesburg", region: "South Africa" },
  { id: "Africa/Cairo", city: "Cairo", region: "Egypt" },
  { id: "Asia/Dubai", city: "Dubai", region: "UAE" },
  { id: "Asia/Karachi", city: "Karachi", region: "Pakistan" },
  { id: "Asia/Kolkata", city: "India", region: "India Standard Time" },
  { id: "Asia/Dhaka", city: "Dhaka", region: "Bangladesh" },
  { id: "Asia/Bangkok", city: "Bangkok", region: "Thailand" },
  { id: "Asia/Jakarta", city: "Jakarta", region: "Indonesia" },
  { id: "Asia/Singapore", city: "Singapore", region: "Singapore" },
  { id: "Asia/Manila", city: "Manila", region: "Philippines" },
  { id: "Asia/Shanghai", city: "Beijing", region: "China" },
  { id: "Asia/Hong_Kong", city: "Hong Kong", region: "Hong Kong" },
  { id: "Asia/Seoul", city: "Seoul", region: "South Korea" },
  { id: "Asia/Tokyo", city: "Tokyo", region: "Japan" },
  { id: "Australia/Perth", city: "Perth", region: "Western Australia" },
  { id: "Australia/Sydney", city: "Sydney", region: "Eastern Australia" },
  { id: "Pacific/Auckland", city: "Auckland", region: "New Zealand" },
];

// Intl's "short" names are only letters for North America; elsewhere it prints
// "GMT+5:30". These are the abbreviations people actually search for, keyed by
// the live offset so summer/winter names switch with the real rules.
const ABBR: Record<string, Record<number, string>> = {
  UTC: { 0: "UTC" },
  "Europe/London": { 0: "GMT", 60: "BST" },
  "Europe/Dublin": { 0: "GMT", 60: "IST" },
  "Europe/Lisbon": { 0: "WET", 60: "WEST" },
  "Europe/Paris": { 60: "CET", 120: "CEST" },
  "Europe/Berlin": { 60: "CET", 120: "CEST" },
  "Europe/Madrid": { 60: "CET", 120: "CEST" },
  "Europe/Amsterdam": { 60: "CET", 120: "CEST" },
  "Europe/Athens": { 120: "EET", 180: "EEST" },
  "Europe/Moscow": { 180: "MSK" },
  "Africa/Lagos": { 60: "WAT" },
  "Africa/Johannesburg": { 120: "SAST" },
  "Africa/Cairo": { 120: "EET", 180: "EEST" },
  "Asia/Dubai": { 240: "GST" },
  "Asia/Karachi": { 300: "PKT" },
  "Asia/Kolkata": { 330: "IST" },
  "Asia/Dhaka": { 360: "BST" },
  "Asia/Bangkok": { 420: "ICT" },
  "Asia/Jakarta": { 420: "WIB" },
  "Asia/Singapore": { 480: "SGT" },
  "Asia/Manila": { 480: "PHT" },
  "Asia/Shanghai": { 480: "CST" },
  "Asia/Hong_Kong": { 480: "HKT" },
  "Asia/Seoul": { 540: "KST" },
  "Asia/Tokyo": { 540: "JST" },
  "Australia/Perth": { 480: "AWST" },
  "Australia/Sydney": { 600: "AEST", 660: "AEDT" },
  "Pacific/Auckland": { 720: "NZST", 780: "NZDT" },
  "America/Sao_Paulo": { [-180]: "BRT" },
  "America/Argentina/Buenos_Aires": { [-180]: "ART" },
};

export interface Wall {
  year: number;
  month: number; // 1–12
  day: number;
  hour: number; // 0–23
  minute: number;
}

export function isValidZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function zoneById(id: string): ZoneDef {
  return (
    ZONES.find((z) => z.id === id) ?? {
      id,
      city: (id.split("/").pop() ?? id).replace(/_/g, " "),
      region: id.split("/")[0] ?? "",
    }
  );
}

export function wallParts(ms: number, tz: string): Wall {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour") % 24, minute: get("minute") };
}

export interface WallToUtc {
  ms: number;
  /** The wall time does not exist (clocks sprang forward); ms is pushed past the gap. */
  gap: boolean;
  /** The wall time happens twice (clocks fell back); ms is the first occurrence. */
  ambiguous: boolean;
}

/** Convert a clock reading in `tz` to a UTC instant, handling DST gaps and overlaps. */
export function wallToUtc(w: Wall, tz: string): WallToUtc {
  const naive = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute);
  const before = zoneOffsetMinutes(naive - 86_400_000, tz);
  const offsets = [...new Set([before, zoneOffsetMinutes(naive, tz), zoneOffsetMinutes(naive + 86_400_000, tz)])];
  const valid = offsets
    .map((o) => naive - o * MS_PER_MINUTE)
    .filter((ms) => {
      const p = wallParts(ms, tz);
      return p.hour === w.hour && p.minute === w.minute && p.day === w.day;
    })
    .sort((a, b) => a - b);
  if (valid.length === 0) return { ms: naive - before * MS_PER_MINUTE, gap: true, ambiguous: false };
  return { ms: valid[0], gap: false, ambiguous: valid.length > 1 };
}

export function formatOffset(totalMinutes: number): string {
  if (totalMinutes === 0) return "UTC±0";
  const sign = totalMinutes > 0 ? "+" : "−";
  const abs = Math.abs(totalMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

export function zoneAbbr(ms: number, tz: string): string {
  const offset = zoneOffsetMinutes(ms, tz);
  const known = ABBR[tz]?.[offset];
  if (known) return known;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" }).formatToParts(new Date(ms));
  const name = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
  return /^[A-Z]{2,5}$/.test(name) ? name : formatOffset(offset);
}

export function formatClock(w: Pick<Wall, "hour" | "minute">, h12 = true): string {
  const mm = String(w.minute).padStart(2, "0");
  if (!h12) return `${String(w.hour).padStart(2, "0")}:${mm}`;
  const h = w.hour % 12 === 0 ? 12 : w.hour % 12;
  return `${h}:${mm} ${w.hour < 12 ? "AM" : "PM"}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function formatWallDate(w: Pick<Wall, "year" | "month" | "day">): string {
  const wd = new Date(Date.UTC(w.year, w.month - 1, w.day)).getUTCDay();
  return `${WEEKDAYS[wd]}, ${MONTHS[w.month - 1]} ${w.day}`;
}

export function dayNumber(w: Pick<Wall, "year" | "month" | "day">): number {
  return Math.round(Date.UTC(w.year, w.month - 1, w.day) / 86_400_000);
}

/** Difference of `b` relative to `a` at an instant, e.g. LA vs NY = -180. */
export function offsetDifference(ms: number, a: string, b: string): number {
  return zoneOffsetMinutes(ms, b) - zoneOffsetMinutes(ms, a);
}

export function describeDifference(minutes: number, aName: string, bName: string): string {
  if (minutes === 0) return `${bName} and ${aName} show the same time`;
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const span = `${h} hour${h === 1 ? "" : "s"}${m ? ` ${m} minutes` : ""}`;
  return `${bName} is ${span} ${minutes > 0 ? "ahead of" : "behind"} ${aName}`;
}

export interface Conversion {
  ms: number;
  from: Wall;
  to: Wall;
  /** Calendar days the destination date is ahead (+) or behind (−) the source date. */
  dayDelta: number;
  gap: boolean;
  ambiguous: boolean;
}

export function convertWall(w: Wall, fromTz: string, toTz: string): Conversion {
  const { ms, gap, ambiguous } = wallToUtc(w, fromTz);
  const from = wallParts(ms, fromTz);
  const to = wallParts(ms, toTz);
  return { ms, from, to, dayDelta: dayNumber(to) - dayNumber(from), gap, ambiguous };
}

export type HourKind = "night" | "morning" | "work" | "evening";

export function hourKind(hour: number, minute = 0, workStart = 9, workEnd = 17): HourKind {
  const t = hour + minute / 60;
  if (t >= workStart && t < workEnd) return "work";
  if (t < 6 || t >= 22) return "night";
  return t < workStart ? "morning" : "evening";
}

export interface StripCell {
  ms: number;
  wall: Wall;
  /** Calendar day of this cell relative to the base zone's chosen date. */
  dayDelta: number;
  kind: HourKind;
}

/** Start of the chosen day in the base zone (handles days that start inside a DST gap). */
export function dayStartMs(date: Pick<Wall, "year" | "month" | "day">, baseTz: string): number {
  return wallToUtc({ ...date, hour: 0, minute: 0 }, baseTz).ms;
}

/** 24 one-hour cells per zone, all aligned to real elapsed hours from the base day's midnight. */
export function buildStrips(
  date: Pick<Wall, "year" | "month" | "day">,
  baseTz: string,
  zones: string[],
  workStart = 9,
  workEnd = 17,
): StripCell[][] {
  const start = dayStartMs(date, baseTz);
  const baseDay = dayNumber(date);
  return zones.map((tz) =>
    Array.from({ length: 24 }, (_, i) => {
      const ms = start + i * MS_PER_HOUR;
      const wall = wallParts(ms, tz);
      return { ms, wall, dayDelta: dayNumber(wall) - baseDay, kind: hourKind(wall.hour, wall.minute, workStart, workEnd) };
    }),
  );
}

export interface OverlapResult {
  /** Indexes (0–23) of hours where every zone is inside working hours. */
  shared: number[];
  /** When nobody fully overlaps: the hours where the most zones are working. */
  best: number[];
  bestCount: number;
}

export function findOverlap(strips: StripCell[][]): OverlapResult {
  if (strips.length === 0) return { shared: [], best: [], bestCount: 0 };
  const counts = Array.from({ length: 24 }, (_, i) => strips.filter((row) => row[i].kind === "work").length);
  const shared = counts.flatMap((c, i) => (c === strips.length ? [i] : []));
  const bestCount = Math.max(...counts);
  const best = counts.flatMap((c, i) => (c === bestCount && bestCount > 0 ? [i] : []));
  return { shared, best, bestCount };
}

/** Group consecutive hour indexes into [start, endExclusive) ranges. */
export function toRanges(idx: number[]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const i of idx) {
    const last = out[out.length - 1];
    if (last && last[1] === i) last[1] = i + 1;
    else out.push([i, i + 1]);
  }
  return out;
}

export interface Transition {
  ms: number;
  fromOffset: number;
  toOffset: number;
}

/** Next UTC offset change for a zone (a DST switch), searching ~14 months ahead. */
export function nextTransition(tz: string, fromMs: number, days = 430): Transition | null {
  const DAY = 86_400_000;
  const start = zoneOffsetMinutes(fromMs, tz);
  let lo = fromMs;
  for (let d = 1; d <= days; d++) {
    const t = fromMs + d * DAY;
    if (zoneOffsetMinutes(t, tz) !== start) {
      let hi = t;
      while (hi - lo > MS_PER_MINUTE) {
        const mid = Math.floor((lo + hi) / 2 / MS_PER_MINUTE) * MS_PER_MINUTE;
        if (mid <= lo || mid >= hi) break;
        if (zoneOffsetMinutes(mid, tz) === start) lo = mid;
        else hi = mid;
      }
      return { ms: hi, fromOffset: start, toOffset: zoneOffsetMinutes(hi, tz) };
    }
    lo = t;
  }
  return null;
}

export interface PairRow {
  from: Wall;
  to: Wall;
  dayDelta: number;
}

/** Each whole hour of a date in the source zone, converted to the destination zone. */
export function pairTable(date: Pick<Wall, "year" | "month" | "day">, fromTz: string, toTz: string): PairRow[] {
  return Array.from({ length: 24 }, (_, hour) => {
    const c = convertWall({ ...date, hour, minute: 0 }, fromTz, toTz);
    return { from: c.from, to: c.to, dayDelta: c.dayDelta };
  });
}

export function dayDeltaLabel(delta: number): string {
  if (delta === 0) return "";
  if (delta === 1) return "next day";
  if (delta === -1) return "previous day";
  return delta > 0 ? `+${delta} days` : `${delta} days`;
}

// ── Share links ──────────────────────────────────────────────────────────────
export interface PlannerState {
  zones: string[];
  date: Pick<Wall, "year" | "month" | "day">;
  /** Minutes after the base zone's midnight (elapsed, 0–1439). */
  minutes: number;
}

export const MAX_ZONES = 8;

export function parseDateParam(raw: string | null): Pick<Wall, "year" | "month" | "day"> | null {
  const m = raw?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  return { year, month, day };
}

export function parseTimeParam(raw: string | null): number | null {
  const m = raw?.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

export function parseZonesParam(raw: string | null): string[] {
  if (!raw) return [];
  const out: string[] = [];
  for (const z of raw.split(",")) {
    const tz = z.trim();
    if (tz && !out.includes(tz) && isValidZone(tz)) out.push(tz);
    if (out.length >= MAX_ZONES) break;
  }
  return out;
}

export function isoDate(d: Pick<Wall, "year" | "month" | "day">): string {
  return `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
}

export function buildShareQuery(state: PlannerState, baseWall: Pick<Wall, "hour" | "minute">): string {
  const q = new URLSearchParams();
  q.set("z", state.zones.join(","));
  q.set("d", isoDate(state.date));
  q.set("t", formatClock(baseWall, false));
  return q.toString();
}

export { zonedDayNumber, zoneOffsetMinutes };

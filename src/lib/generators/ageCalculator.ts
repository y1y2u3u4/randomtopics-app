// Pure chronological age calculation engine for /age-calculator.
// Uses pure UTC calendar arithmetic so daylight saving time and local timezone
// offsets never produce off-by-one errors across leap years or variable month lengths.

export interface CalendarDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface AgePreset {
  id: string;
  label: string;
  emoji: string;
  dobIso: string;
  note: string;
}

export interface WesternZodiac {
  name: string;
  symbol: string;
  element: "Fire" | "Earth" | "Air" | "Water";
  dateRange: string;
}

export interface ChineseZodiac {
  animal: string;
  emoji: string;
  element: "Wood" | "Fire" | "Earth" | "Metal" | "Water";
}

export interface AgeMilestone {
  id: string;
  label: string;
  daysOffset: number;
  date: CalendarDate;
  dateIso: string;
  dateFormatted: string;
  weekday: string;
  status: "passed" | "today" | "upcoming";
  daysDelta: number; // absolute days from targetDate
  highlight: boolean;
}

export interface NextBirthdayInfo {
  isToday: boolean;
  turningAge: number;
  monthsUntil: number;
  daysUntil: number;
  totalDaysUntil: number;
  nextDate: CalendarDate;
  nextDateIso: string;
  nextDateFormatted: string;
  nextWeekday: string;
  observedLeapFallback: boolean;
}

export interface AgeCalculationResult {
  valid: true;
  birth: CalendarDate;
  target: CalendarDate;
  birthFormatted: string;
  targetFormatted: string;
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  remainingDaysAfterMonths: number;
  totalWeeks: number;
  remainingDaysAfterWeeks: number;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  birthWeekday: string;
  isLeapDayBorn: boolean;
  westernZodiac: WesternZodiac;
  chineseZodiac: ChineseZodiac;
  nextBirthday: NextBirthdayInfo;
  milestones: AgeMilestone[];
}

export interface AgeCalculationError {
  valid: false;
  error: string;
}

export type AgeCalculationOutput = AgeCalculationResult | AgeCalculationError;

export interface AgeMilestoneGuideRow {
  milestone: string;
  daysCount: string;
  approxAge: string;
  whyPeopleCelebrate: string;
}

export const DEFAULT_DOB_ISO = "1995-06-15";
export const DEFAULT_TARGET_ISO = "2026-12-13";

export const AGE_PRESETS: AgePreset[] = [
  {
    id: "millennial-1995",
    label: "Jun 15, 1995",
    emoji: "🎂",
    dobIso: "1995-06-15",
    note: "Past 10,000 days, nearing 1B seconds",
  },
  {
    id: "genz-2004",
    label: "Mar 22, 2004",
    emoji: "✨",
    dobIso: "2004-03-22",
    note: "Upcoming 10,000-day milestone",
  },
  {
    id: "leap-2000",
    label: "Feb 29, 2000 (Leap Day)",
    emoji: "🗓️",
    dobIso: "2000-02-29",
    note: "Leap-year birthday edge case",
  },
];

export const AGE_MILESTONES_TABLE: AgeMilestoneGuideRow[] = [
  {
    milestone: "1,000 Days Old",
    daysCount: "1,000 days",
    approxAge: "2 years, 8 months",
    whyPeopleCelebrate: "Popular toddler milestone card & family keepsake photo",
  },
  {
    milestone: "5,000 Days Old",
    daysCount: "5,000 days",
    approxAge: "13 years, 8 months",
    whyPeopleCelebrate: "First big teen day-count milestone in middle school",
  },
  {
    milestone: "10,000 Days Old",
    daysCount: "10,000 days",
    approxAge: "27 years, 4 months",
    whyPeopleCelebrate: "The famous five-digit day anniversary celebrated worldwide",
  },
  {
    milestone: "1 Billion Seconds Old",
    daysCount: "11,574 days",
    approxAge: "31 years, 8 months",
    whyPeopleCelebrate: "Once-in-a-lifetime nerdy gigasecond birthday party",
  },
  {
    milestone: "15,000 Days Old",
    daysCount: "15,000 days",
    approxAge: "41 years, 1 month",
    whyPeopleCelebrate: "Mid-life checkpoint shortly after turning 41",
  },
  {
    milestone: "20,000 Days Old",
    daysCount: "20,000 days",
    approxAge: "54 years, 9 months",
    whyPeopleCelebrate: "Double 10k-day anniversary celebrated in your mid-50s",
  },
  {
    milestone: "25,000 Days Old",
    daysCount: "25,000 days",
    approxAge: "68 years, 5 months",
    whyPeopleCelebrate: "Quarter-100k days milestone around retirement age",
  },
  {
    milestone: "30,000 Days Old",
    daysCount: "30,000 days",
    approxAge: "82 years, 1 month",
    whyPeopleCelebrate: "Remarkable longevity milestone in your early 80s",
  },
];

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const MS_PER_DAY = 86_400_000;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30;
  return 31;
}

export function isValidCalendarDate(d: CalendarDate): boolean {
  if (!Number.isInteger(d.year) || !Number.isInteger(d.month) || !Number.isInteger(d.day)) {
    return false;
  }
  if (d.year < 1 || d.year > 9999) return false;
  if (d.month < 1 || d.month > 12) return false;
  const maxDay = daysInMonth(d.year, d.month);
  return d.day >= 1 && d.day <= maxDay;
}

export function parseIsoDate(iso: string): CalendarDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const d: CalendarDate = {
    year: Number(m[1]),
    month: Number(m[2]),
    day: Number(m[3]),
  };
  return isValidCalendarDate(d) ? d : null;
}

export function formatIsoDate(d: CalendarDate): string {
  const y = String(d.year).padStart(4, "0");
  const m = String(d.month).padStart(2, "0");
  const day = String(d.day).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDisplayDate(d: CalendarDate): string {
  return `${MONTHS_LONG[d.month - 1]} ${d.day}, ${d.year}`;
}

export function getLocalTodayIso(now: Date = new Date()): string {
  return formatIsoDate({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
}

function toUtcDayNumber(d: CalendarDate): number {
  return Math.floor(Date.UTC(d.year, d.month - 1, d.day) / MS_PER_DAY);
}

function fromUtcDayNumber(dayNum: number): CalendarDate {
  const dt = new Date(dayNum * MS_PER_DAY);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

export function compareDates(a: CalendarDate, b: CalendarDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function diffInDays(start: CalendarDate, end: CalendarDate): number {
  return toUtcDayNumber(end) - toUtcDayNumber(start);
}

export function addDays(d: CalendarDate, deltaDays: number): CalendarDate {
  return fromUtcDayNumber(toUtcDayNumber(d) + deltaDays);
}

export function getWeekdayName(d: CalendarDate): string {
  const dt = new Date(Date.UTC(d.year, d.month - 1, d.day));
  return WEEKDAYS[dt.getUTCDay()];
}

/**
 * Exact calendar difference (years, months, days) from `start` to `end` (where end >= start).
 * Anchors to month anniversaries with day clamped to the target month's length
 * so leap days (Feb 29) and 31st-of-month dates never produce negative days.
 */
export function diffCalendarYMD(
  start: CalendarDate,
  end: CalendarDate,
): { years: number; months: number; days: number; totalMonths: number } {
  let totalMonths = (end.year - start.year) * 12 + (end.month - start.month);

  const anniversaryForMonths = (mOffset: number): CalendarDate => {
    const absMonth = start.month - 1 + mOffset;
    const year = start.year + Math.floor(absMonth / 12);
    const month = ((absMonth % 12) + 12) % 12 + 1;
    const day = Math.min(start.day, daysInMonth(year, month));
    return { year, month, day };
  };

  let anniv = anniversaryForMonths(totalMonths);
  if (compareDates(anniv, end) > 0) {
    totalMonths -= 1;
    anniv = anniversaryForMonths(totalMonths);
  }

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const days = diffInDays(anniv, end);
  return { years, months, days, totalMonths };
}

export function getWesternZodiac(month: number, day: number): WesternZodiac {
  const md = month * 100 + day;
  if (md >= 321 && md <= 419) return { name: "Aries", symbol: "♈", element: "Fire", dateRange: "Mar 21 – Apr 19" };
  if (md >= 420 && md <= 520) return { name: "Taurus", symbol: "♉", element: "Earth", dateRange: "Apr 20 – May 20" };
  if (md >= 521 && md <= 620) return { name: "Gemini", symbol: "♊", element: "Air", dateRange: "May 21 – Jun 20" };
  if (md >= 621 && md <= 722) return { name: "Cancer", symbol: "♋", element: "Water", dateRange: "Jun 21 – Jul 22" };
  if (md >= 723 && md <= 822) return { name: "Leo", symbol: "♌", element: "Fire", dateRange: "Jul 23 – Aug 22" };
  if (md >= 823 && md <= 922) return { name: "Virgo", symbol: "♍", element: "Earth", dateRange: "Aug 23 – Sep 22" };
  if (md >= 923 && md <= 1022) return { name: "Libra", symbol: "♎", element: "Air", dateRange: "Sep 23 – Oct 22" };
  if (md >= 1023 && md <= 1121) return { name: "Scorpio", symbol: "♏", element: "Water", dateRange: "Oct 23 – Nov 21" };
  if (md >= 1122 && md <= 1221) return { name: "Sagittarius", symbol: "♐", element: "Fire", dateRange: "Nov 22 – Dec 21" };
  if (md >= 1222 || md <= 119) return { name: "Capricorn", symbol: "♑", element: "Earth", dateRange: "Dec 22 – Jan 19" };
  if (md >= 120 && md <= 218) return { name: "Aquarius", symbol: "♒", element: "Air", dateRange: "Jan 20 – Feb 18" };
  return { name: "Pisces", symbol: "♓", element: "Water", dateRange: "Feb 19 – Mar 20" };
}

const CHINESE_ANIMALS = [
  { animal: "Rat", emoji: "🐀" },
  { animal: "Ox", emoji: "🐂" },
  { animal: "Tiger", emoji: "🐅" },
  { animal: "Rabbit", emoji: "🐇" },
  { animal: "Dragon", emoji: "🐉" },
  { animal: "Snake", emoji: "🐍" },
  { animal: "Horse", emoji: "🐎" },
  { animal: "Goat", emoji: "🐐" },
  { animal: "Monkey", emoji: "🐒" },
  { animal: "Rooster", emoji: "🐓" },
  { animal: "Dog", emoji: "🐕" },
  { animal: "Pig", emoji: "🐖" },
] as const;

const CHINESE_ELEMENTS: readonly ChineseZodiac["element"][] = [
  "Wood",
  "Fire",
  "Earth",
  "Metal",
  "Water",
];

export function getChineseZodiac(year: number): ChineseZodiac {
  const animalIdx = (((year - 4) % 12) + 12) % 12;
  const elementIdx = Math.floor(((((year - 4) % 10) + 10) % 10) / 2);
  const picked = CHINESE_ANIMALS[animalIdx];
  return {
    animal: picked.animal,
    emoji: picked.emoji,
    element: CHINESE_ELEMENTS[elementIdx],
  };
}

function observedBirthdayInYear(birth: CalendarDate, year: number): { date: CalendarDate; fallback: boolean } {
  const isLeapDay = birth.month === 2 && birth.day === 29;
  if (isLeapDay && !isLeapYear(year)) {
    return { date: { year, month: 2, day: 28 }, fallback: true };
  }
  return {
    date: { year, month: birth.month, day: Math.min(birth.day, daysInMonth(year, birth.month)) },
    fallback: false,
  };
}

const MILESTONE_DEFINITIONS = [
  { id: "1k-days", label: "1,000 Days Old", daysOffset: 1_000, highlight: false },
  { id: "5k-days", label: "5,000 Days Old", daysOffset: 5_000, highlight: false },
  { id: "10k-days", label: "10,000 Days Old", daysOffset: 10_000, highlight: true },
  { id: "1b-seconds", label: "1 Billion Seconds Old", daysOffset: 11_574, highlight: true },
  { id: "15k-days", label: "15,000 Days Old", daysOffset: 15_000, highlight: false },
  { id: "20k-days", label: "20,000 Days Old", daysOffset: 20_000, highlight: true },
  { id: "25k-days", label: "25,000 Days Old", daysOffset: 25_000, highlight: false },
  { id: "30k-days", label: "30,000 Days Old", daysOffset: 30_000, highlight: false },
] as const;

export function calculateAgeFromIso(dobIso: string, targetIso: string): AgeCalculationOutput {
  const birth = parseIsoDate(dobIso);
  if (!birth) {
    return { valid: false, error: "Please enter a valid Date of Birth (YYYY-MM-DD)." };
  }
  const target = parseIsoDate(targetIso);
  if (!target) {
    return { valid: false, error: "Please enter a valid Target Date (YYYY-MM-DD)." };
  }
  return calculateExactAge(birth, target);
}

export function calculateExactAge(birth: CalendarDate, target: CalendarDate): AgeCalculationOutput {
  if (!isValidCalendarDate(birth)) {
    return { valid: false, error: "Date of Birth is not a valid calendar date." };
  }
  if (!isValidCalendarDate(target)) {
    return { valid: false, error: "Target Date is not a valid calendar date." };
  }
  if (compareDates(target, birth) < 0) {
    return {
      valid: false,
      error: "Target Date must be on or after the Date of Birth.",
    };
  }

  const ymd = diffCalendarYMD(birth, target);
  const totalDays = diffInDays(birth, target);
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingDaysAfterWeeks = totalDays % 7;
  const totalHours = totalDays * 24;
  const totalMinutes = totalHours * 60;
  const totalSeconds = totalMinutes * 60;

  // Next birthday countdown
  const thisYearObs = observedBirthdayInYear(birth, target.year);
  const cmpThisYear = compareDates(thisYearObs.date, target);
  const isToday = cmpThisYear === 0;
  const nextObs =
    cmpThisYear > 0
      ? thisYearObs
      : observedBirthdayInYear(birth, target.year + 1);

  const nextDiff = diffCalendarYMD(target, nextObs.date);
  const totalDaysUntil = diffInDays(target, nextObs.date);
  const turningAge = nextObs.date.year - birth.year;

  const nextBirthday: NextBirthdayInfo = {
    isToday,
    turningAge,
    monthsUntil: nextDiff.years * 12 + nextDiff.months,
    daysUntil: nextDiff.days,
    totalDaysUntil,
    nextDate: nextObs.date,
    nextDateIso: formatIsoDate(nextObs.date),
    nextDateFormatted: formatDisplayDate(nextObs.date),
    nextWeekday: getWeekdayName(nextObs.date),
    observedLeapFallback: nextObs.fallback,
  };

  // Milestones
  const milestones: AgeMilestone[] = MILESTONE_DEFINITIONS.map((m) => {
    const mDate = addDays(birth, m.daysOffset);
    const delta = diffInDays(target, mDate);
    const status: AgeMilestone["status"] =
      delta === 0 ? "today" : delta > 0 ? "upcoming" : "passed";
    return {
      id: m.id,
      label: m.label,
      daysOffset: m.daysOffset,
      date: mDate,
      dateIso: formatIsoDate(mDate),
      dateFormatted: formatDisplayDate(mDate),
      weekday: getWeekdayName(mDate),
      status,
      daysDelta: Math.abs(delta),
      highlight: m.highlight,
    };
  });

  return {
    valid: true,
    birth,
    target,
    birthFormatted: formatDisplayDate(birth),
    targetFormatted: formatDisplayDate(target),
    years: ymd.years,
    months: ymd.months,
    days: ymd.days,
    totalMonths: ymd.totalMonths,
    remainingDaysAfterMonths: ymd.days,
    totalWeeks,
    remainingDaysAfterWeeks,
    totalDays,
    totalHours,
    totalMinutes,
    totalSeconds,
    birthWeekday: getWeekdayName(birth),
    isLeapDayBorn: birth.month === 2 && birth.day === 29,
    westernZodiac: getWesternZodiac(birth.month, birth.day),
    chineseZodiac: getChineseZodiac(birth.year),
    nextBirthday,
    milestones,
  };
}

export function formatAgeSummary(res: AgeCalculationResult): string {
  const fmt = (n: number) => n.toLocaleString("en-US");
  const nextMilestone = res.milestones.find((m) => m.status === "upcoming" || m.status === "today");
  const lines = [
    `Exact Age Summary (${res.birthFormatted} → ${res.targetFormatted})`,
    `• Age: ${res.years} years, ${res.months} months, ${res.days} days`,
    `• Total Months: ${fmt(res.totalMonths)} months, ${res.remainingDaysAfterMonths} days`,
    `• Total Weeks: ${fmt(res.totalWeeks)} weeks, ${res.remainingDaysAfterWeeks} days`,
    `• Total Days: ${fmt(res.totalDays)} days`,
    `• Total Hours: ${fmt(res.totalHours)} hours (${fmt(res.totalMinutes)} minutes)`,
    res.nextBirthday.isToday
      ? `• Birthday: Happy ${res.years}th Birthday today! Next birthday is ${res.nextBirthday.nextWeekday}, ${res.nextBirthday.nextDateFormatted} (in ${fmt(res.nextBirthday.totalDaysUntil)} days).`
      : `• Next Birthday (#${res.nextBirthday.turningAge}): ${res.nextBirthday.monthsUntil} months, ${res.nextBirthday.daysUntil} days (${fmt(res.nextBirthday.totalDaysUntil)} days) — ${res.nextBirthday.nextWeekday}, ${res.nextBirthday.nextDateFormatted}`,
    `• Born on: ${res.birthWeekday} · ${res.westernZodiac.symbol} ${res.westernZodiac.name} (${res.westernZodiac.element}) · ${res.chineseZodiac.emoji} Year of the ${res.chineseZodiac.element} ${res.chineseZodiac.animal}`,
  ];
  if (nextMilestone) {
    lines.push(
      `• Next Milestone: ${nextMilestone.label} on ${nextMilestone.weekday}, ${nextMilestone.dateFormatted} (${nextMilestone.status === "today" ? "today!" : `in ${fmt(nextMilestone.daysDelta)} days`})`,
    );
  }
  lines.push("Calculated on https://randomtopics.app/age-calculator");
  return lines.join("\n");
}

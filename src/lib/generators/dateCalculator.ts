// Pure UTC date difference, business-day counting, and date add/subtract engine
// for /date-calculator (Item #1422). Zero external dependencies, zero AI cost,
// immune to local timezone & daylight saving time off-by-one drift.

export interface CalendarDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export type DateCalcTab = "between" | "add-subtract";
export type DateShiftOperation = "add" | "subtract";
export type DateShiftUnit = "days" | "business-days" | "weeks" | "months" | "years";

export interface DateBetweenPreset {
  id: string;
  label: string;
  description: string;
  startIso: string;
  endIso: string;
  includeEndDate: boolean;
}

export interface DateBetweenResult {
  valid: true;
  start: CalendarDate;
  end: CalendarDate;
  startIso: string;
  endIso: string;
  startFormatted: string;
  endFormatted: string;
  startWeekday: string;
  endWeekday: string;
  includeEndDate: boolean;
  isReversed: boolean;
  totalDays: number;
  businessDays: number;
  weekendDays: number;
  weeks: number;
  remainingDays: number;
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalHours: number;
  leapDaysInSpan: number;
}

export interface DateCalcError {
  valid: false;
  error: string;
}

export type DateBetweenOutput = DateBetweenResult | DateCalcError;

export interface DateShiftResult {
  valid: true;
  base: CalendarDate;
  baseIso: string;
  baseFormatted: string;
  baseWeekday: string;
  operation: DateShiftOperation;
  amount: number;
  unit: DateShiftUnit;
  target: CalendarDate;
  targetIso: string;
  targetFormatted: string;
  targetWeekday: string;
  calendarDaysDelta: number; // signed calendar days from base to target
  absCalendarDays: number;
  weekendDaysSkipped: number;
  isTargetLeapYear: boolean;
}

export type DateShiftOutput = DateShiftResult | DateCalcError;

export interface WorkdayReferenceRow {
  spanLabel: string;
  calendarDays: string;
  businessDays: string;
  weekendDays: string;
  commonUseCase: string;
}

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

export const DEFAULT_START_ISO = "2026-12-13";
export const DEFAULT_END_ISO = "2027-03-13";
export const DEFAULT_BASE_ISO = "2026-12-13";

export const DATE_SHIFT_UNITS: readonly { id: DateShiftUnit; label: string; shortLabel: string }[] = [
  { id: "days", label: "Days", shortLabel: "days" },
  { id: "business-days", label: "Business Days", shortLabel: "business days" },
  { id: "weeks", label: "Weeks", shortLabel: "weeks" },
  { id: "months", label: "Months", shortLabel: "months" },
  { id: "years", label: "Years", shortLabel: "years" },
] as const;

export const QUICK_SHIFT_AMOUNTS: readonly number[] = [7, 14, 30, 60, 90, 180] as const;

export const WORKDAY_REFERENCE_TABLE: readonly WorkdayReferenceRow[] = [
  {
    spanLabel: "1 Week",
    calendarDays: "7 days",
    businessDays: "5 workdays",
    weekendDays: "2 days",
    commonUseCase: "Weekly sprint, shipping notice, or notice check",
  },
  {
    spanLabel: "2 Weeks (Bi-Weekly)",
    calendarDays: "14 days",
    businessDays: "10 workdays",
    weekendDays: "4 days",
    commonUseCase: "Standard US payroll cycle & 2-week job notice",
  },
  {
    spanLabel: "30 Calendar Days",
    calendarDays: "30 days",
    businessDays: "21–22 workdays",
    weekendDays: "8–9 days",
    commonUseCase: "Net-30 invoice payment terms & 30-day return window",
  },
  {
    spanLabel: "60 Calendar Days",
    calendarDays: "60 days",
    businessDays: "42–44 workdays",
    weekendDays: "16–18 days",
    commonUseCase: "Lease renewal notice & 60-day onboarding review",
  },
  {
    spanLabel: "90-Day Sprint / Quarter",
    calendarDays: "90 days",
    businessDays: "64–65 workdays",
    weekendDays: "25–26 days",
    commonUseCase: "Quarterly OKRs, probation period, or 90-day visa stay",
  },
  {
    spanLabel: "1 Standard Year",
    calendarDays: "365 days",
    businessDays: "260–261 workdays",
    weekendDays: "104–105 days",
    commonUseCase: "Annual contract, PTO planning (excluding public holidays)",
  },
  {
    spanLabel: "1 Leap Year (e.g. 2024, 2028)",
    calendarDays: "366 days",
    businessDays: "261–262 workdays",
    weekendDays: "104–105 days",
    commonUseCase: "Full leap-year span including February 29",
  },
] as const;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30;
  return 31;
}

export function parseIsoDate(iso: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || year < 1 || year > 9999) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  const maxDay = daysInMonth(year, month);
  if (!Number.isInteger(day) || day < 1 || day > maxDay) return null;
  return { year, month, day };
}

export function formatIsoDate(date: CalendarDate): string {
  const y = String(date.year).padStart(4, "0");
  const m = String(date.month).padStart(2, "0");
  const d = String(date.day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function toEpochDay(date: CalendarDate): number {
  return Math.floor(Date.UTC(date.year, date.month - 1, date.day) / MS_PER_DAY);
}

export function fromEpochDay(epochDay: number): CalendarDate {
  const dt = new Date(epochDay * MS_PER_DAY);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

/** 0 = Sunday, 1 = Monday, ..., 6 = Saturday */
export function weekdayIndexFromEpochDay(epochDay: number): number {
  // 1970-01-01 (epochDay 0) was Thursday (4)
  return (((epochDay + 4) % 7) + 7) % 7;
}

export function weekdayIndex(date: CalendarDate): number {
  return weekdayIndexFromEpochDay(toEpochDay(date));
}

export function weekdayName(date: CalendarDate): string {
  return WEEKDAYS[weekdayIndex(date)];
}

export function isBusinessDayIndex(dayIndex: number): boolean {
  return dayIndex >= 1 && dayIndex <= 5;
}

export function formatLongDate(date: CalendarDate): string {
  return `${MONTHS_LONG[date.month - 1]} ${date.day}, ${date.year}`;
}

export function getTodayIso(): string {
  const now = new Date();
  return formatIsoDate({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
}

export function buildBetweenPresets(todayIso: string): DateBetweenPreset[] {
  const parsed = parseIsoDate(todayIso) ?? parseIsoDate(DEFAULT_START_ISO)!;
  const todayEpoch = toEpochDay(parsed);
  const nextYear = parsed.year + 1;
  const newYearIso = `${String(nextYear).padStart(4, "0")}-01-01`;
  const sprint90Iso = formatIsoDate(fromEpochDay(todayEpoch + 90));
  const month30Iso = formatIsoDate(fromEpochDay(todayEpoch + 30));
  const year1Date = addCalendarMonths(parsed, 12);

  return [
    {
      id: "until-new-year",
      label: `Until New Year (${nextYear})`,
      description: `Days left until Jan 1, ${nextYear}`,
      startIso: formatIsoDate(parsed),
      endIso: newYearIso,
      includeEndDate: false,
    },
    {
      id: "90-day-sprint",
      label: "90-Day Sprint",
      description: "90 calendar days from today",
      startIso: formatIsoDate(parsed),
      endIso: sprint90Iso,
      includeEndDate: false,
    },
    {
      id: "30-day-window",
      label: "30-Day Window",
      description: "30 calendar days from today",
      startIso: formatIsoDate(parsed),
      endIso: month30Iso,
      includeEndDate: false,
    },
    {
      id: "full-year",
      label: "1-Year Span",
      description: "12 calendar months ahead",
      startIso: formatIsoDate(parsed),
      endIso: formatIsoDate(year1Date),
      includeEndDate: false,
    },
  ];
}

/**
 * Counts Mon–Fri business days and Sat–Sun weekend days across the half-open
 * UTC epoch-day range [startEpochDay, endEpochDay) in O(1) time.
 */
export function countBusinessAndWeekendDays(
  startEpochDay: number,
  endEpochDay: number,
): { businessDays: number; weekendDays: number } {
  const totalDays = Math.max(0, endEpochDay - startEpochDay);
  const fullWeeks = Math.floor(totalDays / 7);
  let businessDays = fullWeeks * 5;
  const remainder = totalDays % 7;
  const startWd = weekdayIndexFromEpochDay(startEpochDay);
  for (let i = 0; i < remainder; i++) {
    if (isBusinessDayIndex((startWd + i) % 7)) {
      businessDays += 1;
    }
  }
  return {
    businessDays,
    weekendDays: totalDays - businessDays,
  };
}

/**
 * Counts exact leap days (Feb 29) occurring in the half-open UTC range
 * [startEpochDay, endEpochDay).
 */
export function countLeapDaysInHalfOpenRange(
  start: CalendarDate,
  end: CalendarDate,
): number {
  const startEpoch = toEpochDay(start);
  const endEpoch = toEpochDay(end);
  if (endEpoch <= startEpoch) return 0;

  let count = 0;
  for (let y = start.year; y <= end.year; y++) {
    if (!isLeapYear(y)) continue;
    const feb29Epoch = toEpochDay({ year: y, month: 2, day: 29 });
    if (feb29Epoch >= startEpoch && feb29Epoch < endEpoch) {
      count += 1;
    }
  }
  return count;
}

/**
 * Adds signed calendar months to a date, clamping the day to the target month's
 * maximum length (e.g., Jan 31 + 1 month -> Feb 28 or Feb 29 in a leap year).
 */
export function addCalendarMonths(date: CalendarDate, signedMonths: number): CalendarDate {
  const zeroBasedMonth = date.year * 12 + (date.month - 1) + signedMonths;
  const targetYear = Math.floor(zeroBasedMonth / 12);
  const targetMonth = ((zeroBasedMonth % 12) + 12) % 12 + 1;
  const maxDay = daysInMonth(targetYear, targetMonth);
  return {
    year: targetYear,
    month: targetMonth,
    day: Math.min(date.day, maxDay),
  };
}

/**
 * Computes exact calendar breakdown (years, months, days) between `earlier` and
 * `later` (where earlier <= later), anchoring to monthly anniversaries and
 * clamping shorter months cleanly without negative borrows.
 */
export function computeYearsMonthsDays(
  earlier: CalendarDate,
  later: CalendarDate,
): { years: number; months: number; days: number; totalMonths: number } {
  const earlierEpoch = toEpochDay(earlier);
  const laterEpoch = toEpochDay(later);
  if (laterEpoch <= earlierEpoch) {
    return { years: 0, months: 0, days: 0, totalMonths: 0 };
  }

  let totalMonths = (later.year - earlier.year) * 12 + (later.month - earlier.month);
  let anchor = addCalendarMonths(earlier, totalMonths);
  if (toEpochDay(anchor) > laterEpoch) {
    totalMonths -= 1;
    anchor = addCalendarMonths(earlier, totalMonths);
  }

  const days = laterEpoch - toEpochDay(anchor);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  return { years, months, days, totalMonths };
}

/**
 * Calculates exact Days Between Two Dates with optional Include End Date (+1 day).
 * Reversed dates (end < start) are computed cleanly over the absolute span with
 * `isReversed: true`.
 */
export function calculateDateBetween(params: {
  startIso: string;
  endIso: string;
  includeEndDate?: boolean;
}): DateBetweenOutput {
  const start = parseIsoDate(params.startIso);
  if (!start) {
    return { valid: false, error: "Please enter a valid Start Date (YYYY-MM-DD)." };
  }
  const end = parseIsoDate(params.endIso);
  if (!end) {
    return { valid: false, error: "Please enter a valid End Date (YYYY-MM-DD)." };
  }

  const includeEndDate = Boolean(params.includeEndDate);
  const rawStartEpoch = toEpochDay(start);
  const rawEndEpoch = toEpochDay(end);
  const isReversed = rawEndEpoch < rawStartEpoch;

  const earlier = isReversed ? end : start;
  const later = isReversed ? start : end;
  const earlierEpoch = isReversed ? rawEndEpoch : rawStartEpoch;
  const laterEpoch = isReversed ? rawStartEpoch : rawEndEpoch;

  // Half-open effective end: [earlier, effectiveEnd)
  // When includeEndDate is true, add 1 calendar day so [earlier, later] inclusive
  // maps cleanly to [earlier, later + 1 day) for Total Days, Business Days,
  // Weekend Days, Weeks+Days, and Years/Months/Days simultaneously.
  const effectiveEndEpoch = includeEndDate ? laterEpoch + 1 : laterEpoch;
  const effectiveEnd = includeEndDate ? fromEpochDay(effectiveEndEpoch) : later;

  const totalDays = effectiveEndEpoch - earlierEpoch;
  const { businessDays, weekendDays } = countBusinessAndWeekendDays(
    earlierEpoch,
    effectiveEndEpoch,
  );
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;
  const { years, months, days, totalMonths } = computeYearsMonthsDays(earlier, effectiveEnd);
  const leapDaysInSpan = countLeapDaysInHalfOpenRange(earlier, effectiveEnd);

  return {
    valid: true,
    start,
    end,
    startIso: formatIsoDate(start),
    endIso: formatIsoDate(end),
    startFormatted: formatLongDate(start),
    endFormatted: formatLongDate(end),
    startWeekday: weekdayName(start),
    endWeekday: weekdayName(end),
    includeEndDate,
    isReversed,
    totalDays,
    businessDays,
    weekendDays,
    weeks,
    remainingDays,
    years,
    months,
    days,
    totalMonths,
    totalHours: totalDays * 24,
    leapDaysInSpan,
  };
}

/**
 * Adds or subtracts business days (Mon–Fri, skipping Sat/Sun) in O(1) time.
 */
export function shiftBusinessDays(baseEpochDay: number, signedBusinessDays: number): number {
  if (signedBusinessDays === 0) return baseEpochDay;
  const direction = signedBusinessDays > 0 ? 1 : -1;
  let remaining = Math.abs(signedBusinessDays);
  let cursor = baseEpochDay;

  // Step 1 business day first to guarantee cursor lands on a Mon–Fri weekday.
  while (remaining > 0) {
    cursor += direction;
    if (isBusinessDayIndex(weekdayIndexFromEpochDay(cursor))) {
      remaining -= 1;
      break;
    }
  }

  // Jump full 5-business-day weeks in O(1).
  if (remaining >= 5) {
    const fullWeeks = Math.floor(remaining / 5);
    cursor += fullWeeks * 7 * direction;
    remaining %= 5;
  }

  // Step final 0..4 business days.
  while (remaining > 0) {
    cursor += direction;
    if (isBusinessDayIndex(weekdayIndexFromEpochDay(cursor))) {
      remaining -= 1;
    }
  }

  return cursor;
}

/**
 * Adds or subtracts N Days, Business Days, Weeks, Months, or Years from a base date.
 */
export function calculateDateShift(params: {
  baseIso: string;
  operation: DateShiftOperation;
  amount: number;
  unit: DateShiftUnit;
}): DateShiftOutput {
  const base = parseIsoDate(params.baseIso);
  if (!base) {
    return { valid: false, error: "Please enter a valid Base Date (YYYY-MM-DD)." };
  }
  const safeAmount = Math.trunc(params.amount);
  if (!Number.isFinite(safeAmount) || safeAmount < 0 || safeAmount > 100_000) {
    return { valid: false, error: "Enter an amount between 0 and 100,000." };
  }

  const sign = params.operation === "add" ? 1 : -1;
  const signedAmount = sign * safeAmount;
  const baseEpoch = toEpochDay(base);
  let target: CalendarDate;
  let targetEpoch: number;

  if (params.unit === "days") {
    targetEpoch = baseEpoch + signedAmount;
    target = fromEpochDay(targetEpoch);
  } else if (params.unit === "weeks") {
    targetEpoch = baseEpoch + signedAmount * 7;
    target = fromEpochDay(targetEpoch);
  } else if (params.unit === "business-days") {
    targetEpoch = shiftBusinessDays(baseEpoch, signedAmount);
    target = fromEpochDay(targetEpoch);
  } else if (params.unit === "months") {
    target = addCalendarMonths(base, signedAmount);
    targetEpoch = toEpochDay(target);
  } else {
    target = addCalendarMonths(base, signedAmount * 12);
    targetEpoch = toEpochDay(target);
  }

  if (target.year < 1 || target.year > 9999) {
    return { valid: false, error: "Resulting date is outside the supported calendar range (0001–9999)." };
  }

  const calendarDaysDelta = targetEpoch - baseEpoch;
  const absCalendarDays = Math.abs(calendarDaysDelta);
  const weekendDaysSkipped =
    params.unit === "business-days" ? Math.max(0, absCalendarDays - safeAmount) : 0;

  return {
    valid: true,
    base,
    baseIso: formatIsoDate(base),
    baseFormatted: formatLongDate(base),
    baseWeekday: weekdayName(base),
    operation: params.operation,
    amount: safeAmount,
    unit: params.unit,
    target,
    targetIso: formatIsoDate(target),
    targetFormatted: formatLongDate(target),
    targetWeekday: weekdayName(target),
    calendarDaysDelta,
    absCalendarDays,
    weekendDaysSkipped,
    isTargetLeapYear: isLeapYear(target.year),
  };
}

export function formatYearsMonthsDaysLabel(years: number, months: number, days: number): string {
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? "month" : "months"}`);
  if (days > 0 || parts.length === 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  return parts.join(", ");
}

export function formatWeeksDaysLabel(weeks: number, remainingDays: number): string {
  const wLabel = `${weeks.toLocaleString("en-US")} ${weeks === 1 ? "week" : "weeks"}`;
  if (remainingDays === 0) return wLabel;
  return `${wLabel}, ${remainingDays} ${remainingDays === 1 ? "day" : "days"}`;
}

export function formatDateBetweenSummary(result: DateBetweenOutput): string {
  if (!result.valid) {
    return "Date Calculator — Calculate days & business days at https://randomtopics.app/date-calculator";
  }
  const ymd = formatYearsMonthsDaysLabel(result.years, result.months, result.days);
  const wd = formatWeeksDaysLabel(result.weeks, result.remainingDays);
  return [
    "Date Difference Summary",
    `Range: ${result.startFormatted} (${result.startWeekday}) to ${result.endFormatted} (${result.endWeekday})${result.includeEndDate ? " [End date included]" : ""}`,
    `Total Days: ${result.totalDays.toLocaleString("en-US")} days`,
    `Business Days (Mon–Fri): ${result.businessDays.toLocaleString("en-US")} | Weekend Days: ${result.weekendDays.toLocaleString("en-US")}`,
    `Weeks + Days: ${wd}`,
    `Years / Months / Days: ${ymd}`,
    "Calculated at https://randomtopics.app/date-calculator",
  ].join("\n");
}

export function formatDateShiftSummary(result: DateShiftOutput): string {
  if (!result.valid) {
    return "Date Calculator — Add or subtract days & business days at https://randomtopics.app/date-calculator";
  }
  const opWord = result.operation === "add" ? "+" : "−";
  const unitLabel = DATE_SHIFT_UNITS.find((u) => u.id === result.unit)?.shortLabel ?? result.unit;
  const lines = [
    "Date Add / Subtract Summary",
    `Start Date: ${result.baseFormatted} (${result.baseWeekday})`,
    `Adjustment: ${opWord} ${result.amount.toLocaleString("en-US")} ${unitLabel}`,
    `Result Date: ${result.targetWeekday}, ${result.targetFormatted} (${result.targetIso})`,
    `Calendar Days Spanned: ${result.absCalendarDays.toLocaleString("en-US")} days`,
  ];
  if (result.unit === "business-days" && result.weekendDaysSkipped > 0) {
    lines.push(`Weekend Days Skipped: ${result.weekendDaysSkipped.toLocaleString("en-US")} days`);
  }
  lines.push("Calculated at https://randomtopics.app/date-calculator");
  return lines.join("\n");
}

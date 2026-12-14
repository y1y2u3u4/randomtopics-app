// Pure browser-side Bidirectional Salary <-> Hourly Converter math engine (Item #1497).
// Converts Annual Salary or Hourly Wage into all 7 US pay periods (Hourly, Daily, Weekly,
// Biweekly, Semi-Monthly, Monthly, Annual) with customizable Hours/Week, Working Weeks/Year
// (52 weeks or deducting unpaid vacation/holidays), and optional 1.5x FLSA Overtime estimation.

export type ConversionDirection = "annual-to-hourly" | "hourly-to-annual";

export interface SalaryToHourlyInput {
  direction: ConversionDirection;
  annualSalary: number;
  hourlyWage: number;
  hoursPerWeek: number;
  weeksPerYear: number;
  daysPerWeek: number;
  includeOvertime: boolean;
  overtimeHoursPerWeek: number;
}

export interface PayPeriodBreakdown {
  hourly: number;
  daily: number;
  weekly: number;
  biweekly: number;
  semiMonthly: number;
  monthly: number;
  annual: number;
}

export interface SalaryToHourlyResult {
  valid: boolean;
  error?: string;
  direction: ConversionDirection;
  hoursPerWeek: number;
  weeksPerYear: number;
  unpaidWeeksOff: number;
  daysPerWeek: number;
  totalWorkingHoursPerYear: number;
  base: PayPeriodBreakdown;
  fullYear52Weeks: PayPeriodBreakdown;
  unpaidWeeksAnnualDelta: number;
  overtimeRate15x: number;
  doubleTimeRate20x: number;
  includeOvertime: boolean;
  overtimeHoursPerWeek: number;
  weeklyOvertimePay: number;
  annualOvertimePay: number;
  totalAnnualWithOvertime: number;
  totalMonthlyWithOvertime: number;
  effectiveBlendedHourly: number;
  baseSharePercent: number;
  overtimeSharePercent: number;
}

export interface SalaryToHourlyPreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  annualSalary: number;
}

export const SALARY_TO_HOURLY_DISCLAIMER =
  "For informational estimates only — gross pre-tax wages only, not tax, legal, or financial advice.";

export const DEFAULT_SALARY_TO_HOURLY_INPUT: SalaryToHourlyInput = {
  direction: "annual-to-hourly",
  annualSalary: 85000,
  hourlyWage: 40.87,
  hoursPerWeek: 40,
  weeksPerYear: 52,
  daysPerWeek: 5,
  includeOvertime: false,
  overtimeHoursPerWeek: 5,
};

export const HOURS_PER_WEEK_CHIPS = [32, 35, 37.5, 40, 45, 50] as const;

export const WORKING_WEEKS_CHIPS: { weeks: number; label: string; hint: string }[] = [
  { weeks: 52, label: "52 wks", hint: "Full year (paid PTO)" },
  { weeks: 50, label: "50 wks", hint: "2 wks unpaid off" },
  { weeks: 48, label: "48 wks", hint: "4 wks unpaid off" },
  { weeks: 46, label: "46 wks", hint: "6 wks unpaid off" },
];

export const OVERTIME_HOURS_CHIPS = [0, 5, 10, 15, 20] as const;

export const SALARY_TO_HOURLY_PRESETS: SalaryToHourlyPreset[] = [
  {
    id: "us-50k",
    label: "$50k Salary",
    badge: "$24.04/hr",
    subtitle: "Entry-level US full-time offer (40h × 52w)",
    annualSalary: 50000,
  },
  {
    id: "us-85k",
    label: "$85k Salary",
    badge: "$40.87/hr",
    subtitle: "Mid-career US professional benchmark",
    annualSalary: 85000,
  },
  {
    id: "us-120k",
    label: "$120k Salary",
    badge: "$57.69/hr",
    subtitle: "Senior / six-figure US salary offer",
    annualSalary: 120000,
  },
];

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatSalaryUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

function buildBreakdown(
  hourly: number,
  hoursPerWeek: number,
  weeksPerYear: number,
  daysPerWeek: number,
): PayPeriodBreakdown {
  const weekly = hourly * hoursPerWeek;
  const daily = daysPerWeek > 0 ? weekly / daysPerWeek : 0;
  const annual = weekly * weeksPerYear;
  const monthly = annual / 12;
  const semiMonthly = annual / 24;
  const biweekly = annual / 26;

  return {
    hourly: round2(hourly),
    daily: round2(daily),
    weekly: round2(weekly),
    biweekly: round2(biweekly),
    semiMonthly: round2(semiMonthly),
    monthly: round2(monthly),
    annual: round2(annual),
  };
}

export function calculateSalaryToHourly(
  input: SalaryToHourlyInput,
): SalaryToHourlyResult {
  const hoursPerWeek = Number.isFinite(input.hoursPerWeek)
    ? Math.max(0, Math.min(168, input.hoursPerWeek))
    : 0;
  const weeksPerYear = Number.isFinite(input.weeksPerYear)
    ? Math.max(0, Math.min(52, input.weeksPerYear))
    : 0;
  const daysPerWeek = Number.isFinite(input.daysPerWeek)
    ? Math.max(1, Math.min(7, input.daysPerWeek))
    : 5;
  const overtimeHoursPerWeek =
    input.includeOvertime && Number.isFinite(input.overtimeHoursPerWeek)
      ? Math.max(0, Math.min(80, input.overtimeHoursPerWeek))
      : 0;

  if (hoursPerWeek <= 0) {
    return emptySalaryResult(
      input.direction,
      hoursPerWeek,
      weeksPerYear,
      daysPerWeek,
      input.includeOvertime,
      overtimeHoursPerWeek,
      "Enter Hours per Week greater than 0.",
    );
  }
  if (weeksPerYear <= 0) {
    return emptySalaryResult(
      input.direction,
      hoursPerWeek,
      weeksPerYear,
      daysPerWeek,
      input.includeOvertime,
      overtimeHoursPerWeek,
      "Enter Working Weeks per Year between 1 and 52.",
    );
  }

  const totalWorkingHoursPerYear = round2(hoursPerWeek * weeksPerYear);
  const fullYearHours = hoursPerWeek * 52;

  let exactHourly = 0;
  let exactFullYear52Hourly = 0;

  if (input.direction === "annual-to-hourly") {
    const annual = Number.isFinite(input.annualSalary) ? input.annualSalary : 0;
    if (annual <= 0) {
      return emptySalaryResult(
        input.direction,
        hoursPerWeek,
        weeksPerYear,
        daysPerWeek,
        input.includeOvertime,
        overtimeHoursPerWeek,
        "Enter an Annual Salary greater than $0.",
      );
    }
    exactHourly = annual / totalWorkingHoursPerYear;
    exactFullYear52Hourly = annual / fullYearHours;
  } else {
    const hourly = Number.isFinite(input.hourlyWage) ? input.hourlyWage : 0;
    if (hourly <= 0) {
      return emptySalaryResult(
        input.direction,
        hoursPerWeek,
        weeksPerYear,
        daysPerWeek,
        input.includeOvertime,
        overtimeHoursPerWeek,
        "Enter an Hourly Wage greater than $0.",
      );
    }
    exactHourly = hourly;
    exactFullYear52Hourly = hourly;
  }

  const base = buildBreakdown(exactHourly, hoursPerWeek, weeksPerYear, daysPerWeek);
  const fullYear52Weeks = buildBreakdown(
    exactFullYear52Hourly,
    hoursPerWeek,
    52,
    daysPerWeek,
  );

  // In hourly-to-annual mode, taking unpaid weeks off lowers annual earnings;
  // in annual-to-hourly mode, same salary over fewer working weeks raises effective hourly rate.
  const unpaidWeeksOff = round2(Math.max(0, 52 - weeksPerYear));
  const unpaidWeeksAnnualDelta = round2(base.annual - fullYear52Weeks.annual);

  const overtimeRate15x = round2(exactHourly * 1.5);
  const doubleTimeRate20x = round2(exactHourly * 2.0);
  const weeklyOvertimePay = round2(exactHourly * 1.5 * overtimeHoursPerWeek);
  const annualOvertimePay = round2(weeklyOvertimePay * weeksPerYear);
  const totalAnnualWithOvertime = round2(base.annual + annualOvertimePay);
  const totalMonthlyWithOvertime = round2(totalAnnualWithOvertime / 12);

  const totalHoursWithOt = totalWorkingHoursPerYear + overtimeHoursPerWeek * weeksPerYear;
  const effectiveBlendedHourly =
    totalHoursWithOt > 0 ? round2(totalAnnualWithOvertime / totalHoursWithOt) : base.hourly;

  const baseSharePercent =
    totalAnnualWithOvertime > 0
      ? round2((base.annual / totalAnnualWithOvertime) * 100)
      : 100;
  const overtimeSharePercent = round2(Math.max(0, 100 - baseSharePercent));

  return {
    valid: true,
    direction: input.direction,
    hoursPerWeek,
    weeksPerYear,
    unpaidWeeksOff,
    daysPerWeek,
    totalWorkingHoursPerYear,
    base,
    fullYear52Weeks,
    unpaidWeeksAnnualDelta,
    overtimeRate15x,
    doubleTimeRate20x,
    includeOvertime: input.includeOvertime,
    overtimeHoursPerWeek,
    weeklyOvertimePay,
    annualOvertimePay,
    totalAnnualWithOvertime,
    totalMonthlyWithOvertime,
    effectiveBlendedHourly,
    baseSharePercent,
    overtimeSharePercent,
  };
}

function emptySalaryResult(
  direction: ConversionDirection,
  hoursPerWeek: number,
  weeksPerYear: number,
  daysPerWeek: number,
  includeOvertime: boolean,
  overtimeHoursPerWeek: number,
  error: string,
): SalaryToHourlyResult {
  const zero: PayPeriodBreakdown = {
    hourly: 0,
    daily: 0,
    weekly: 0,
    biweekly: 0,
    semiMonthly: 0,
    monthly: 0,
    annual: 0,
  };
  return {
    valid: false,
    error,
    direction,
    hoursPerWeek,
    weeksPerYear,
    unpaidWeeksOff: Math.max(0, 52 - weeksPerYear),
    daysPerWeek,
    totalWorkingHoursPerYear: round2(hoursPerWeek * weeksPerYear),
    base: zero,
    fullYear52Weeks: zero,
    unpaidWeeksAnnualDelta: 0,
    overtimeRate15x: 0,
    doubleTimeRate20x: 0,
    includeOvertime,
    overtimeHoursPerWeek,
    weeklyOvertimePay: 0,
    annualOvertimePay: 0,
    totalAnnualWithOvertime: 0,
    totalMonthlyWithOvertime: 0,
    effectiveBlendedHourly: 0,
    baseSharePercent: 100,
    overtimeSharePercent: 0,
  };
}

export function formatSalaryToHourlySummary(
  result: SalaryToHourlyResult,
): string {
  if (!result.valid) return "Invalid salary-to-hourly inputs.";
  const lines = [
    "Salary <-> Hourly Conversion Summary",
    `Schedule: ${result.hoursPerWeek} hrs/week × ${result.weeksPerYear} weeks/year (${result.totalWorkingHoursPerYear.toLocaleString("en-US")} hrs/yr${result.unpaidWeeksOff > 0 ? `, ${result.unpaidWeeksOff} unpaid wks off` : ""})`,
    `Hourly: ${formatSalaryUsd(result.base.hourly)}/hr`,
    `Daily (${result.daysPerWeek}d/wk): ${formatSalaryUsd(result.base.daily)}`,
    `Weekly: ${formatSalaryUsd(result.base.weekly)}`,
    `Biweekly (26/yr): ${formatSalaryUsd(result.base.biweekly)}`,
    `Semi-Monthly (24/yr): ${formatSalaryUsd(result.base.semiMonthly)}`,
    `Monthly (12/yr): ${formatSalaryUsd(result.base.monthly)}`,
    `Annual: ${formatSalaryUsd(result.base.annual)}`,
    `1.5x Overtime Rate: ${formatSalaryUsd(result.overtimeRate15x)}/hr (2.0x: ${formatSalaryUsd(result.doubleTimeRate20x)}/hr)`,
  ];
  if (result.includeOvertime && result.overtimeHoursPerWeek > 0) {
    lines.push(
      `With +${result.overtimeHoursPerWeek}h/wk 1.5x OT: +${formatSalaryUsd(result.annualOvertimePay)}/yr -> Total ${formatSalaryUsd(result.totalAnnualWithOvertime)}/yr`,
    );
  }
  lines.push(SALARY_TO_HOURLY_DISCLAIMER);
  lines.push("Calculated on https://randomtopics.app/salary-to-hourly-calculator");
  return lines.join("\n");
}

export interface SalaryToHourlyReferenceRow {
  annualLabel: string;
  hourly: string;
  overtime15x: string;
  daily: string;
  weekly: string;
  biweekly: string;
  semiMonthly: string;
  monthly: string;
}

const REFERENCE_SALARIES = [
  35000, 45000, 50000, 65000, 75000, 85000, 100000, 120000, 150000, 200000,
];

export const SALARY_TO_HOURLY_REFERENCE_TABLE: SalaryToHourlyReferenceRow[] =
  REFERENCE_SALARIES.map((annualSalary) => {
    const r = calculateSalaryToHourly({
      direction: "annual-to-hourly",
      annualSalary,
      hourlyWage: 0,
      hoursPerWeek: 40,
      weeksPerYear: 52,
      daysPerWeek: 5,
      includeOvertime: false,
      overtimeHoursPerWeek: 0,
    });
    return {
      annualLabel: formatSalaryUsd(annualSalary, 0),
      hourly: formatSalaryUsd(r.base.hourly),
      overtime15x: formatSalaryUsd(r.overtimeRate15x),
      daily: formatSalaryUsd(r.base.daily),
      weekly: formatSalaryUsd(r.base.weekly),
      biweekly: formatSalaryUsd(r.base.biweekly),
      semiMonthly: formatSalaryUsd(r.base.semiMonthly),
      monthly: formatSalaryUsd(r.base.monthly),
    };
  });

export type PayPeriod =
  | "hourly"
  | "daily"
  | "weekly"
  | "biweekly"
  | "semimonthly"
  | "monthly"
  | "annual";

export type TimeOffMode = "unpaid" | "paid";

export const SALARY_DISCLAIMER =
  "For informational estimates only — not financial or tax advice.";

export const PAY_PERIOD_META: readonly {
  id: PayPeriod;
  label: string;
  shortLabel: string;
  cadenceNote: string;
}[] = [
  { id: "hourly", label: "Hourly", shortLabel: "/hr", cadenceNote: "Per hour worked" },
  { id: "daily", label: "Daily", shortLabel: "/day", cadenceNote: "Per workday" },
  { id: "weekly", label: "Weekly", shortLabel: "/wk", cadenceNote: "52 paychecks / yr" },
  { id: "biweekly", label: "Bi-Weekly", shortLabel: "/2 wks", cadenceNote: "26 paychecks / yr" },
  { id: "semimonthly", label: "Semi-Monthly", shortLabel: "/half-mo", cadenceNote: "24 paychecks / yr" },
  { id: "monthly", label: "Monthly", shortLabel: "/mo", cadenceNote: "12 paychecks / yr" },
  { id: "annual", label: "Annual", shortLabel: "/yr", cadenceNote: "52 weeks / yr" },
] as const;

export interface SalaryInput {
  amount: number;
  period: PayPeriod;
  hoursPerWeek: number;
  daysPerWeek: number;
  holidaysPerYear: number;
  vacationDaysPerYear: number;
  timeOffMode?: TimeOffMode;
  overtimeHoursPerWeek?: number;
}

export interface SalaryPreset {
  id: string;
  label: string;
  subtitle: string;
  amount: number;
  period: PayPeriod;
}

export const SALARY_PRESETS: readonly SalaryPreset[] = [
  {
    id: "hourly-25",
    label: "$25/hr",
    subtitle: "$52,000/yr · 2,080 hrs",
    amount: 25,
    period: "hourly",
  },
  {
    id: "hourly-50",
    label: "$50/hr",
    subtitle: "$104,000/yr · 2,080 hrs",
    amount: 50,
    period: "hourly",
  },
  {
    id: "annual-75k",
    label: "$75,000/yr",
    subtitle: "$36.06/hr · $6,250/mo",
    amount: 75000,
    period: "annual",
  },
  {
    id: "annual-120k",
    label: "$120,000/yr",
    subtitle: "$57.69/hr · $10,000/mo",
    amount: 120000,
    period: "annual",
  },
] as const;

export const DEFAULT_SALARY_INPUT: SalaryInput = {
  amount: 75000,
  period: "annual",
  hoursPerWeek: 40,
  daysPerWeek: 5,
  holidaysPerYear: 10,
  vacationDaysPerYear: 15,
  timeOffMode: "unpaid",
  overtimeHoursPerWeek: 0,
};

export const OVERTIME_HOUR_CHIPS = [0, 5, 10, 15] as const;

export interface SalaryPeriodBreakdown {
  hourly: number;
  daily: number;
  weekly: number;
  biweekly: number;
  semimonthly: number;
  monthly: number;
  annual: number;
}

export interface SalaryPeriodRow {
  id: PayPeriod;
  label: string;
  shortLabel: string;
  cadenceNote: string;
  unadjusted: number;
  adjusted: number;
  delta: number;
}

export interface SalaryResult {
  valid: boolean;
  inputAmount: number;
  inputPeriod: PayPeriod;
  hoursPerWeek: number;
  daysPerWeek: number;
  hoursPerDay: number;
  holidaysPerYear: number;
  vacationDaysPerYear: number;
  totalTimeOffDays: number;
  timeOffMode: TimeOffMode;
  standardWorkDaysPerYear: number;
  adjustedWorkDaysPerYear: number;
  standardWorkHoursPerYear: number;
  adjustedWorkHoursPerYear: number;
  adjustedFactor: number;
  unadjusted: SalaryPeriodBreakdown;
  adjusted: SalaryPeriodBreakdown;
  rows: SalaryPeriodRow[];
  overtimeRate15x: number;
  doubleTimeRate2x: number;
  overtimeHoursPerWeek: number;
  weeklyOvertimePay: number;
  annualOvertimePay: number;
  annualTotalWithOvertime: number;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function calculateSalary(raw: SalaryInput): SalaryResult {
  const amount = clamp(raw.amount, 0, 100_000_000);
  const hoursPerWeek = clamp(raw.hoursPerWeek, 1, 168);
  const daysPerWeek = clamp(raw.daysPerWeek, 1, 7);
  const hoursPerDay = hoursPerWeek / daysPerWeek;
  const standardWorkDaysPerYear = 52 * daysPerWeek;
  const standardWorkHoursPerYear = 52 * hoursPerWeek;

  const holidaysPerYear = clamp(Math.round(raw.holidaysPerYear), 0, 100);
  const vacationDaysPerYear = clamp(Math.round(raw.vacationDaysPerYear), 0, 200);
  const maxDaysOff = Math.max(0, Math.floor(standardWorkDaysPerYear - 1));
  const totalTimeOffDays = Math.min(
    holidaysPerYear + vacationDaysPerYear,
    maxDaysOff,
  );
  const adjustedWorkDaysPerYear = Math.max(
    1,
    standardWorkDaysPerYear - totalTimeOffDays,
  );
  const adjustedWorkHoursPerYear = adjustedWorkDaysPerYear * hoursPerDay;
  const adjustedFactor = adjustedWorkDaysPerYear / standardWorkDaysPerYear;
  const timeOffMode: TimeOffMode = raw.timeOffMode === "paid" ? "paid" : "unpaid";
  const overtimeHoursPerWeek = clamp(raw.overtimeHoursPerWeek ?? 0, 0, 80);

  const valid = amount > 0 && hoursPerWeek > 0 && daysPerWeek > 0;
  if (!valid) {
    const zero: SalaryPeriodBreakdown = {
      hourly: 0,
      daily: 0,
      weekly: 0,
      biweekly: 0,
      semimonthly: 0,
      monthly: 0,
      annual: 0,
    };
    return {
      valid: false,
      inputAmount: 0,
      inputPeriod: raw.period,
      hoursPerWeek: round2(hoursPerWeek),
      daysPerWeek: round2(daysPerWeek),
      hoursPerDay: round2(hoursPerDay),
      holidaysPerYear,
      vacationDaysPerYear,
      totalTimeOffDays,
      timeOffMode,
      standardWorkDaysPerYear: round2(standardWorkDaysPerYear),
      adjustedWorkDaysPerYear: round2(adjustedWorkDaysPerYear),
      standardWorkHoursPerYear: round2(standardWorkHoursPerYear),
      adjustedWorkHoursPerYear: round2(adjustedWorkHoursPerYear),
      adjustedFactor,
      unadjusted: zero,
      adjusted: zero,
      rows: PAY_PERIOD_META.map((m) => ({
        ...m,
        unadjusted: 0,
        adjusted: 0,
        delta: 0,
      })),
      overtimeRate15x: 0,
      doubleTimeRate2x: 0,
      overtimeHoursPerWeek,
      weeklyOvertimePay: 0,
      annualOvertimePay: 0,
      annualTotalWithOvertime: 0,
    };
  }

  let annualExact: number;
  switch (raw.period) {
    case "hourly":
      annualExact = amount * standardWorkHoursPerYear;
      break;
    case "daily":
      annualExact = amount * standardWorkDaysPerYear;
      break;
    case "weekly":
      annualExact = amount * 52;
      break;
    case "biweekly":
      annualExact = amount * 26;
      break;
    case "semimonthly":
      annualExact = amount * 24;
      break;
    case "monthly":
      annualExact = amount * 12;
      break;
    case "annual":
    default:
      annualExact = amount;
      break;
  }

  const unadjustedExact: SalaryPeriodBreakdown = {
    hourly: annualExact / standardWorkHoursPerYear,
    daily: annualExact / standardWorkDaysPerYear,
    weekly: annualExact / 52,
    biweekly: annualExact / 26,
    semimonthly: annualExact / 24,
    monthly: annualExact / 12,
    annual: annualExact,
  };

  let adjustedExact: SalaryPeriodBreakdown;
  if (timeOffMode === "paid") {
    // Paid PTO (Salaried): full annual salary is still paid across fewer actual worked days/hours,
    // raising effective earnings per worked hour/day/week while scheduled paychecks stay fixed.
    const workedWeeks = adjustedWorkDaysPerYear / daysPerWeek;
    adjustedExact = {
      hourly: annualExact / adjustedWorkHoursPerYear,
      daily: annualExact / adjustedWorkDaysPerYear,
      weekly: annualExact / workedWeeks,
      biweekly: unadjustedExact.biweekly,
      semimonthly: unadjustedExact.semimonthly,
      monthly: unadjustedExact.monthly,
      annual: unadjustedExact.annual,
    };
  } else {
    // Unpaid time off (Calculator.net standard): taking holidays/vacation reduces actual worked
    // hours and total annual earnings proportionally by (workedDays / standardWorkDays).
    const adjustedAnnual = annualExact * adjustedFactor;
    adjustedExact = {
      hourly: adjustedAnnual / standardWorkHoursPerYear,
      daily: adjustedAnnual / standardWorkDaysPerYear,
      weekly: adjustedAnnual / 52,
      biweekly: adjustedAnnual / 26,
      semimonthly: adjustedAnnual / 24,
      monthly: adjustedAnnual / 12,
      annual: adjustedAnnual,
    };
  }

  const unadjusted: SalaryPeriodBreakdown = {
    hourly: round2(unadjustedExact.hourly),
    daily: round2(unadjustedExact.daily),
    weekly: round2(unadjustedExact.weekly),
    biweekly: round2(unadjustedExact.biweekly),
    semimonthly: round2(unadjustedExact.semimonthly),
    monthly: round2(unadjustedExact.monthly),
    annual: round2(unadjustedExact.annual),
  };

  const adjusted: SalaryPeriodBreakdown = {
    hourly: round2(adjustedExact.hourly),
    daily: round2(adjustedExact.daily),
    weekly: round2(adjustedExact.weekly),
    biweekly: round2(adjustedExact.biweekly),
    semimonthly: round2(adjustedExact.semimonthly),
    monthly: round2(adjustedExact.monthly),
    annual: round2(adjustedExact.annual),
  };

  const rows: SalaryPeriodRow[] = PAY_PERIOD_META.map((meta) => ({
    ...meta,
    unadjusted: unadjusted[meta.id],
    adjusted: adjusted[meta.id],
    delta: round2(adjusted[meta.id] - unadjusted[meta.id]),
  }));

  const overtimeRate15x = round2(unadjustedExact.hourly * 1.5);
  const doubleTimeRate2x = round2(unadjustedExact.hourly * 2.0);
  const weeklyOvertimePay = round2(unadjustedExact.hourly * 1.5 * overtimeHoursPerWeek);
  const annualOvertimePay = round2(weeklyOvertimePay * 52);
  const annualTotalWithOvertime = round2(unadjustedExact.annual + annualOvertimePay);

  return {
    valid: true,
    inputAmount: round2(amount),
    inputPeriod: raw.period,
    hoursPerWeek: round2(hoursPerWeek),
    daysPerWeek: round2(daysPerWeek),
    hoursPerDay: round2(hoursPerDay),
    holidaysPerYear,
    vacationDaysPerYear,
    totalTimeOffDays,
    timeOffMode,
    standardWorkDaysPerYear: round2(standardWorkDaysPerYear),
    adjustedWorkDaysPerYear: round2(adjustedWorkDaysPerYear),
    standardWorkHoursPerYear: round2(standardWorkHoursPerYear),
    adjustedWorkHoursPerYear: round2(adjustedWorkHoursPerYear),
    adjustedFactor,
    unadjusted,
    adjusted,
    rows,
    overtimeRate15x,
    doubleTimeRate2x,
    overtimeHoursPerWeek,
    weeklyOvertimePay,
    annualOvertimePay,
    annualTotalWithOvertime,
  };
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

export function formatSalaryBreakdownSummary(result: SalaryResult): string {
  const modeLabel =
    result.timeOffMode === "paid"
      ? "Paid PTO (Effective Rate / Worked Time)"
      : "Unpaid Time Off Adjusted";

  const lines = [
    "US Salary & Paycheck Conversion Breakdown",
    `Work Schedule: ${result.hoursPerWeek} hrs/wk · ${result.daysPerWeek} days/wk (${result.standardWorkHoursPerYear.toLocaleString("en-US")} std hrs/yr)`,
    `Holidays & Vacation: ${result.holidaysPerYear} holidays + ${result.vacationDaysPerYear} vacation days = ${result.totalTimeOffDays} days off (${result.adjustedWorkHoursPerYear.toLocaleString("en-US")} worked hrs/yr)`,
    `Adjustment Mode: ${modeLabel}`,
    "---",
    ...result.rows.map(
      (r) =>
        `${r.label}: ${formatSalaryUsd(r.unadjusted)} unadjusted | ${formatSalaryUsd(r.adjusted)} adjusted`,
    ),
    "---",
    `Overtime Rate (1.5x FLSA): ${formatSalaryUsd(result.overtimeRate15x)}/hr`,
    `Double-Time Rate (2.0x): ${formatSalaryUsd(result.doubleTimeRate2x)}/hr`,
  ];

  if (result.overtimeHoursPerWeek > 0) {
    lines.push(
      `With +${result.overtimeHoursPerWeek} OT hrs/wk: +${formatSalaryUsd(result.weeklyOvertimePay)}/wk (+${formatSalaryUsd(result.annualOvertimePay)}/yr) → ${formatSalaryUsd(result.annualTotalWithOvertime)}/yr gross`,
    );
  }

  lines.push(
    "",
    SALARY_DISCLAIMER,
    "https://randomtopics.app/salary-calculator",
  );
  return lines.join("\n");
}

export interface HourlyAnnualReferenceRow {
  hourly: string;
  overtime15x: string;
  weekly: string;
  biweekly: string;
  monthly: string;
  annual: string;
}

const REFERENCE_HOURLY_RATES = [15, 18, 20, 25, 30, 35, 40, 50, 60, 75, 100];

/**
 * Standard US 2,080-hour (40 hrs/wk × 52 wks) hourly-to-annual conversion quick reference table.
 */
export const HOURLY_TO_ANNUAL_REFERENCE_TABLE: readonly HourlyAnnualReferenceRow[] =
  REFERENCE_HOURLY_RATES.map((rate) => {
    const res = calculateSalary({
      amount: rate,
      period: "hourly",
      hoursPerWeek: 40,
      daysPerWeek: 5,
      holidaysPerYear: 0,
      vacationDaysPerYear: 0,
    });
    return {
      hourly: `${formatSalaryUsd(rate, 2)}/hr`,
      overtime15x: `${formatSalaryUsd(res.overtimeRate15x, 2)}/hr`,
      weekly: formatSalaryUsd(res.unadjusted.weekly, 0),
      biweekly: formatSalaryUsd(res.unadjusted.biweekly, 0),
      monthly: formatSalaryUsd(res.unadjusted.monthly, 2),
      annual: formatSalaryUsd(res.unadjusted.annual, 0),
    };
  });

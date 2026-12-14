// Pure browser-side Hourly to Salary Calculator math engine (Item #1521).
// Purpose-built for hourly employees, shift workers, and contractors:
// Converts Hourly Wage, Hours/Week, Working Weeks/Year, optional 1.5x Weekly Overtime Hours,
// and optional Estimated Effective Tax Rate % into Annual, Monthly, Biweekly, Weekly, and Daily
// gross & estimated after-tax take-home income.

export interface HourlyToSalaryInput {
  hourlyWage: number;
  hoursPerWeek: number;
  weeksPerYear: number;
  overtimeHoursPerWeek: number;
  effectiveTaxRatePercent: number;
}

export interface PeriodPayPair {
  gross: number;
  net: number;
}

export interface HourlyToSalaryResult {
  valid: boolean;
  error?: string;
  hourlyWage: number;
  overtimeHourlyRate15x: number;
  hoursPerWeek: number;
  overtimeHoursPerWeek: number;
  totalHoursPerWeek: number;
  weeksPerYear: number;
  unpaidWeeksOff: number;
  regularAnnualHours: number;
  overtimeAnnualHours: number;
  totalAnnualHours: number;
  effectiveTaxRatePercent: number;
  blendedHourlyGross: number;
  regularAnnualGross: number;
  overtimeAnnualGross: number;
  estimatedAnnualTax: number;
  annual: PeriodPayPair;
  monthly: PeriodPayPair;
  biweekly: PeriodPayPair;
  weekly: PeriodPayPair;
  daily: PeriodPayPair;
  regularSharePercent: number;
  overtimeSharePercent: number;
}

export interface HourlyToSalaryPreset {
  id: "hourly-20" | "hourly-35" | "hourly-65";
  label: string;
  badge: string;
  tagline: string;
  input: HourlyToSalaryInput;
}

export interface HourlyReferenceRow {
  hourlyLabel: string;
  overtime15x: string;
  weekly: string;
  biweekly: string;
  monthly: string;
  annualGross: string;
  annualNet22: string;
}

export const HOURLY_TO_SALARY_DISCLAIMER =
  "For informational estimates only — after-tax figures use your chosen flat effective tax rate and are not official payroll or tax advice.";

export const HOURLY_HOURS_CHIPS = [20, 30, 35, 40, 45] as const;
export const HOURLY_WEEKS_CHIPS = [
  { weeks: 52, label: "52 wks", hint: "Full year / paid PTO" },
  { weeks: 50, label: "50 wks", hint: "2 unpaid wks off" },
  { weeks: 48, label: "48 wks", hint: "4 unpaid wks off" },
  { weeks: 46, label: "46 wks", hint: "6 unpaid wks off" },
] as const;
export const HOURLY_OVERTIME_CHIPS = [0, 5, 10, 15] as const;
export const HOURLY_TAX_RATE_CHIPS = [
  { rate: 0, label: "0% (Gross)" },
  { rate: 18, label: "18%" },
  { rate: 22, label: "22%" },
  { rate: 28, label: "28%" },
] as const;

export const HOURLY_TO_SALARY_PRESETS: readonly HourlyToSalaryPreset[] = [
  {
    id: "hourly-20",
    label: "$20/hr",
    badge: "$41,600/yr gross",
    tagline: "Entry / Retail / Support · 40h/wk × 52 wks · ~18% est. tax",
    input: {
      hourlyWage: 20,
      hoursPerWeek: 40,
      weeksPerYear: 52,
      overtimeHoursPerWeek: 0,
      effectiveTaxRatePercent: 18,
    },
  },
  {
    id: "hourly-35",
    label: "$35/hr",
    badge: "$72,800/yr gross",
    tagline: "Skilled Trades / RN / Analyst · 40h/wk × 52 wks · ~22% est. tax",
    input: {
      hourlyWage: 35,
      hoursPerWeek: 40,
      weeksPerYear: 52,
      overtimeHoursPerWeek: 0,
      effectiveTaxRatePercent: 22,
    },
  },
  {
    id: "hourly-65",
    label: "$65/hr",
    badge: "$135,200/yr gross",
    tagline: "Senior Engineer / Specialist · 40h/wk × 52 wks · ~27% est. tax",
    input: {
      hourlyWage: 65,
      hoursPerWeek: 40,
      weeksPerYear: 52,
      overtimeHoursPerWeek: 0,
      effectiveTaxRatePercent: 27,
    },
  },
] as const;

export const DEFAULT_HOURLY_TO_SALARY_INPUT: HourlyToSalaryInput = {
  ...HOURLY_TO_SALARY_PRESETS[1].input,
};

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatHourlyUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function calculateHourlyToSalary(
  input: HourlyToSalaryInput,
): HourlyToSalaryResult {
  const hourlyWage = Number.isFinite(input.hourlyWage) ? input.hourlyWage : NaN;
  const hoursPerWeek = Number.isFinite(input.hoursPerWeek) ? input.hoursPerWeek : NaN;
  const weeksPerYear = Number.isFinite(input.weeksPerYear) ? input.weeksPerYear : NaN;
  const overtimeHoursPerWeek = Number.isFinite(input.overtimeHoursPerWeek)
    ? input.overtimeHoursPerWeek
    : 0;
  const effectiveTaxRatePercent = Number.isFinite(input.effectiveTaxRatePercent)
    ? input.effectiveTaxRatePercent
    : 0;

  const zeroPair: PeriodPayPair = { gross: 0, net: 0 };
  const empty = (error: string): HourlyToSalaryResult => ({
    valid: false,
    error,
    hourlyWage: Math.max(0, Number.isFinite(hourlyWage) ? hourlyWage : 0),
    overtimeHourlyRate15x: 0,
    hoursPerWeek: Math.max(0, Number.isFinite(hoursPerWeek) ? hoursPerWeek : 0),
    overtimeHoursPerWeek: Math.max(
      0,
      Number.isFinite(overtimeHoursPerWeek) ? overtimeHoursPerWeek : 0,
    ),
    totalHoursPerWeek: 0,
    weeksPerYear: Math.max(0, Number.isFinite(weeksPerYear) ? weeksPerYear : 0),
    unpaidWeeksOff: 0,
    regularAnnualHours: 0,
    overtimeAnnualHours: 0,
    totalAnnualHours: 0,
    effectiveTaxRatePercent: Math.max(
      0,
      Number.isFinite(effectiveTaxRatePercent) ? effectiveTaxRatePercent : 0,
    ),
    blendedHourlyGross: 0,
    regularAnnualGross: 0,
    overtimeAnnualGross: 0,
    estimatedAnnualTax: 0,
    annual: zeroPair,
    monthly: zeroPair,
    biweekly: zeroPair,
    weekly: zeroPair,
    daily: zeroPair,
    regularSharePercent: 0,
    overtimeSharePercent: 0,
  });

  if (!Number.isFinite(hourlyWage) || hourlyWage <= 0) {
    return empty("Enter an hourly wage greater than $0.");
  }
  if (!Number.isFinite(hoursPerWeek) || hoursPerWeek <= 0 || hoursPerWeek > 100) {
    return empty("Hours per week must be between 1 and 100.");
  }
  if (!Number.isFinite(weeksPerYear) || weeksPerYear <= 0 || weeksPerYear > 52) {
    return empty("Working weeks per year must be between 1 and 52.");
  }
  if (
    !Number.isFinite(overtimeHoursPerWeek) ||
    overtimeHoursPerWeek < 0 ||
    overtimeHoursPerWeek > 60
  ) {
    return empty("Weekly overtime hours must be between 0 and 60.");
  }
  if (
    !Number.isFinite(effectiveTaxRatePercent) ||
    effectiveTaxRatePercent < 0 ||
    effectiveTaxRatePercent > 60
  ) {
    return empty("Estimated tax rate must be between 0% and 60%.");
  }

  const overtimeHourlyRate15x = round2(hourlyWage * 1.5);
  const totalHoursPerWeek = round2(hoursPerWeek + overtimeHoursPerWeek);
  const unpaidWeeksOff = round2(Math.max(0, 52 - weeksPerYear));
  const regularAnnualHours = round2(hoursPerWeek * weeksPerYear);
  const overtimeAnnualHours = round2(overtimeHoursPerWeek * weeksPerYear);
  const totalAnnualHours = round2(regularAnnualHours + overtimeAnnualHours);

  const regularWeeklyGross = round2(hourlyWage * hoursPerWeek);
  const overtimeWeeklyGross = round2(overtimeHourlyRate15x * overtimeHoursPerWeek);
  const weeklyGross = round2(regularWeeklyGross + overtimeWeeklyGross);

  const regularAnnualGross = round2(regularWeeklyGross * weeksPerYear);
  const overtimeAnnualGross = round2(overtimeWeeklyGross * weeksPerYear);
  const annualGross = round2(regularAnnualGross + overtimeAnnualGross);

  const monthlyGross = round2(annualGross / 12);
  const biweeklyGross = round2(annualGross / 26);
  const dailyGross = round2(weeklyGross / 5);
  const blendedHourlyGross = round2(annualGross / totalAnnualHours);

  const netMultiplier = 1 - effectiveTaxRatePercent / 100;
  const annualNet = round2(annualGross * netMultiplier);
  const estimatedAnnualTax = round2(annualGross - annualNet);

  const regularSharePercent =
    annualGross > 0 ? round2((regularAnnualGross / annualGross) * 100) : 100;
  const overtimeSharePercent = round2(Math.max(0, 100 - regularSharePercent));

  return {
    valid: true,
    hourlyWage: round2(hourlyWage),
    overtimeHourlyRate15x,
    hoursPerWeek: round2(hoursPerWeek),
    overtimeHoursPerWeek: round2(overtimeHoursPerWeek),
    totalHoursPerWeek,
    weeksPerYear: round2(weeksPerYear),
    unpaidWeeksOff,
    regularAnnualHours,
    overtimeAnnualHours,
    totalAnnualHours,
    effectiveTaxRatePercent: round2(effectiveTaxRatePercent),
    blendedHourlyGross,
    regularAnnualGross,
    overtimeAnnualGross,
    estimatedAnnualTax,
    annual: { gross: annualGross, net: annualNet },
    monthly: { gross: monthlyGross, net: round2(monthlyGross * netMultiplier) },
    biweekly: { gross: biweeklyGross, net: round2(biweeklyGross * netMultiplier) },
    weekly: { gross: weeklyGross, net: round2(weeklyGross * netMultiplier) },
    daily: { gross: dailyGross, net: round2(dailyGross * netMultiplier) },
    regularSharePercent,
    overtimeSharePercent,
  };
}

export function formatHourlyToSalarySummary(result: HourlyToSalaryResult): string {
  if (!result.valid) {
    return `Hourly to Salary Calculator: ${result.error ?? "Invalid inputs"}`;
  }
  const otLine =
    result.overtimeHoursPerWeek > 0
      ? ` + ${result.overtimeHoursPerWeek}h/wk 1.5× OT (${formatHourlyUsd(result.overtimeHourlyRate15x)}/hr)`
      : "";
  return [
    "Hourly to Salary Calculator Summary",
    `Rate & Schedule: ${formatHourlyUsd(result.hourlyWage)}/hr × ${result.hoursPerWeek}h/wk × ${result.weeksPerYear} wks${otLine}`,
    `Annual Salary: ${formatHourlyUsd(result.annual.gross, 0)} gross | ${formatHourlyUsd(result.annual.net, 0)} est. net (@ ${result.effectiveTaxRatePercent}% tax)`,
    `Monthly: ${formatHourlyUsd(result.monthly.gross)} gross (${formatHourlyUsd(result.monthly.net)} net)`,
    `Biweekly (26/yr): ${formatHourlyUsd(result.biweekly.gross)} gross (${formatHourlyUsd(result.biweekly.net)} net)`,
    `Weekly: ${formatHourlyUsd(result.weekly.gross)} gross | Daily (5d/wk): ${formatHourlyUsd(result.daily.gross)} gross`,
    HOURLY_TO_SALARY_DISCLAIMER,
    "https://randomtopics.app/hourly-to-salary-calculator",
  ].join("\n");
}

function buildHourlyRow(hourlyWage: number): HourlyReferenceRow {
  const res = calculateHourlyToSalary({
    hourlyWage,
    hoursPerWeek: 40,
    weeksPerYear: 52,
    overtimeHoursPerWeek: 0,
    effectiveTaxRatePercent: 22,
  });
  return {
    hourlyLabel: `${formatHourlyUsd(hourlyWage, 0)}/hr`,
    overtime15x: `${formatHourlyUsd(res.overtimeHourlyRate15x)}/hr`,
    weekly: formatHourlyUsd(res.weekly.gross, 0),
    biweekly: formatHourlyUsd(res.biweekly.gross, 0),
    monthly: formatHourlyUsd(res.monthly.gross, 0),
    annualGross: formatHourlyUsd(res.annual.gross, 0),
    annualNet22: formatHourlyUsd(res.annual.net, 0),
  };
}

export const HOURLY_TO_SALARY_REFERENCE_TABLE: readonly HourlyReferenceRow[] = [
  15, 20, 25, 30, 35, 40, 50, 65, 80, 100,
].map(buildHourlyRow);

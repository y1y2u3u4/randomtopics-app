export type CompoundingFrequency = "daily" | "monthly" | "quarterly" | "annually";

export interface CompoundingOption {
  id: CompoundingFrequency;
  label: string;
  shortLabel: string;
  periodsPerYear: number;
}

export const COMPOUNDING_OPTIONS: readonly CompoundingOption[] = [
  { id: "daily", label: "Daily (365/yr)", shortLabel: "Daily", periodsPerYear: 365 },
  { id: "monthly", label: "Monthly (12/yr)", shortLabel: "Monthly", periodsPerYear: 12 },
  { id: "quarterly", label: "Quarterly (4/yr)", shortLabel: "Quarterly", periodsPerYear: 4 },
  { id: "annually", label: "Annually (1/yr)", shortLabel: "Annually", periodsPerYear: 1 },
] as const;

export const COMPOUND_DISCLAIMER =
  "For informational estimates only — not financial advice.";

export interface CompoundInterestInput {
  initialInvestment: number;
  monthlyContribution: number;
  annualRatePercent: number;
  years: number;
  compounding: CompoundingFrequency;
}

export interface CompoundPreset {
  id: string;
  label: string;
  subtitle: string;
  input: CompoundInterestInput;
}

export const DEFAULT_COMPOUND_INPUT: CompoundInterestInput = {
  initialInvestment: 10000,
  monthlyContribution: 500,
  annualRatePercent: 7,
  years: 20,
  compounding: "monthly",
};

export const COMPOUND_PRESETS: readonly CompoundPreset[] = [
  {
    id: "401k-30y",
    label: "401(k) 30-Year Growth",
    subtitle: "$15k + $600/mo · 7.5% · 30 yrs",
    input: {
      initialInvestment: 15000,
      monthlyContribution: 600,
      annualRatePercent: 7.5,
      years: 30,
      compounding: "monthly",
    },
  },
  {
    id: "hysa-5y",
    label: "High-Yield Savings 5-Year",
    subtitle: "$10k + $400/mo · 4.5% · 5 yrs",
    input: {
      initialInvestment: 10000,
      monthlyContribution: 400,
      annualRatePercent: 4.5,
      years: 5,
      compounding: "daily",
    },
  },
  {
    id: "college-18y",
    label: "College Fund 18-Year",
    subtitle: "$5k + $300/mo · 6.5% · 18 yrs",
    input: {
      initialInvestment: 5000,
      monthlyContribution: 300,
      annualRatePercent: 6.5,
      years: 18,
      compounding: "monthly",
    },
  },
] as const;

export interface CompoundYearRow {
  year: number;
  yearlyContributions: number;
  totalContributions: number;
  yearlyInterest: number;
  totalInterest: number;
  endingBalance: number;
}

export interface CompoundInterestResult {
  valid: boolean;
  initialInvestment: number;
  monthlyContribution: number;
  annualRatePercent: number;
  years: number;
  compounding: CompoundingFrequency;
  compoundingLabel: string;
  periodsPerYear: number;
  endingBalance: number;
  totalContributions: number;
  totalInterest: number;
  contributionsSharePercent: number;
  interestSharePercent: number;
  effectiveAnnualRatePercent: number;
  ruleOf72Years: number | null;
  exactDoublingYears: number | null;
  schedule: CompoundYearRow[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function getCompoundingOption(freq: CompoundingFrequency): CompoundingOption {
  return (
    COMPOUNDING_OPTIONS.find((opt) => opt.id === freq) ?? COMPOUNDING_OPTIONS[1]
  );
}

/**
 * Computes compound interest with end-of-month recurring contributions.
 * Uses the exact effective monthly rate r_m = (1 + r/n)^(n/12) - 1 so:
 * - Principal grows identically to P * (1 + r/n)^(n*t) for any compounding frequency n
 * - Monthly compounding (n=12) uses exact r/12
 * - 0% interest produces exact linear sum P + 12*t*PMT with $0 interest
 */
export function calculateCompoundInterest(
  raw: CompoundInterestInput,
): CompoundInterestResult {
  const initialInvestment = clamp(raw.initialInvestment, 0, 100_000_000);
  const monthlyContribution = clamp(raw.monthlyContribution, 0, 10_000_000);
  const annualRatePercent = clamp(raw.annualRatePercent, 0, 50);
  const years = Math.round(clamp(raw.years, 1, 50));
  const option = getCompoundingOption(raw.compounding);
  const n = option.periodsPerYear;
  const r = annualRatePercent / 100;

  const valid =
    years >= 1 && (initialInvestment > 0 || monthlyContribution > 0);

  const effectiveMonthlyRate =
    r === 0 ? 0 : Math.pow(1 + r / n, n / 12) - 1;
  const effectiveAnnualRatePercent =
    r === 0 ? 0 : (Math.pow(1 + r / n, n) - 1) * 100;

  const ruleOf72Years =
    annualRatePercent > 0 ? round2(72 / annualRatePercent) : null;
  const exactDoublingYears =
    r > 0 ? round2(Math.log(2) / (n * Math.log(1 + r / n))) : null;

  const schedule: CompoundYearRow[] = [];
  let balance = initialInvestment;
  let totalContributions = initialInvestment;
  let prevTotalInterest = 0;

  for (let year = 1; year <= years; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      if (effectiveMonthlyRate > 0) {
        balance = balance * (1 + effectiveMonthlyRate);
      }
      balance += monthlyContribution;
    }

    const yearlyContributions = monthlyContribution * 12;
    totalContributions += yearlyContributions;

    const roundedBalance = round2(balance);
    const roundedContrib = round2(totalContributions);
    const totalInterest = Math.max(0, round2(roundedBalance - roundedContrib));
    const yearlyInterest = Math.max(0, round2(totalInterest - prevTotalInterest));
    prevTotalInterest = totalInterest;

    schedule.push({
      year,
      yearlyContributions: round2(yearlyContributions),
      totalContributions: roundedContrib,
      yearlyInterest,
      totalInterest,
      endingBalance: roundedBalance,
    });
  }

  const last = schedule[schedule.length - 1];
  const endingBalance = last ? last.endingBalance : round2(initialInvestment);
  const finalContributions = last
    ? last.totalContributions
    : round2(initialInvestment);
  const finalInterest = last ? last.totalInterest : 0;

  const contributionsSharePercent =
    endingBalance > 0
      ? round2((finalContributions / endingBalance) * 100)
      : 0;
  const interestSharePercent =
    endingBalance > 0
      ? round2(Math.max(0, 100 - contributionsSharePercent))
      : 0;

  return {
    valid,
    initialInvestment: round2(initialInvestment),
    monthlyContribution: round2(monthlyContribution),
    annualRatePercent: round2(annualRatePercent),
    years,
    compounding: option.id,
    compoundingLabel: option.shortLabel,
    periodsPerYear: n,
    endingBalance,
    totalContributions: finalContributions,
    totalInterest: finalInterest,
    contributionsSharePercent,
    interestSharePercent,
    effectiveAnnualRatePercent: round2(effectiveAnnualRatePercent),
    ruleOf72Years,
    exactDoublingYears,
    schedule,
  };
}

export function formatUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatCompactUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 1_000_000) {
    return `$${(safe / 1_000_000).toFixed(safe >= 10_000_000 ? 0 : 1)}M`;
  }
  if (safe >= 1_000) {
    return `$${(safe / 1_000).toFixed(safe >= 100_000 ? 0 : 1)}k`;
  }
  return `$${Math.round(safe)}`;
}

export function buildCompoundInterestCsv(result: CompoundInterestResult): string {
  const header = [
    "Year",
    "Yearly Contributions ($)",
    "Total Contributions ($)",
    "Yearly Interest ($)",
    "Total Interest ($)",
    "Ending Balance ($)",
  ].join(",");

  const rows = result.schedule.map((row) =>
    [
      row.year,
      row.yearlyContributions.toFixed(2),
      row.totalContributions.toFixed(2),
      row.yearlyInterest.toFixed(2),
      row.totalInterest.toFixed(2),
      row.endingBalance.toFixed(2),
    ].join(","),
  );

  return [header, ...rows].join("\n") + "\n";
}

export function formatCompoundInterestSummary(
  result: CompoundInterestResult,
): string {
  const doublingLine =
    result.ruleOf72Years !== null
      ? `Rule of 72 Doubling Time: ~${result.ruleOf72Years.toFixed(1)} years (exact: ${result.exactDoublingYears?.toFixed(1)} yrs)`
      : "Rule of 72 Doubling Time: N/A (0% rate)";

  return [
    "Compound Interest Growth Summary",
    `Initial Investment: ${formatUsd(result.initialInvestment)}`,
    `Monthly Contribution: ${formatUsd(result.monthlyContribution)}/mo`,
    `Annual Rate: ${result.annualRatePercent}% (${result.compoundingLabel} compounding, ${result.effectiveAnnualRatePercent.toFixed(2)}% APY)`,
    `Time Horizon: ${result.years} ${result.years === 1 ? "year" : "years"}`,
    "---",
    `Ending Balance: ${formatUsd(result.endingBalance)}`,
    `Total Contributions: ${formatUsd(result.totalContributions)} (${result.contributionsSharePercent.toFixed(1)}%)`,
    `Total Interest Earned: ${formatUsd(result.totalInterest)} (${result.interestSharePercent.toFixed(1)}%)`,
    doublingLine,
    "",
    COMPOUND_DISCLAIMER,
    "https://randomtopics.app/compound-interest-calculator",
  ].join("\n");
}

export interface RuleOf72ReferenceRow {
  rateLabel: string;
  ruleOf72Years: string;
  exactAnnualYears: string;
  growth10kIn10Yrs: string;
  growth10kIn20Yrs: string;
  growth10kIn30Yrs: string;
}

const REFERENCE_RATES = [2, 4, 5, 6, 7, 8, 10, 12];

export const RULE_OF_72_TABLE: readonly RuleOf72ReferenceRow[] =
  REFERENCE_RATES.map((rate) => {
    const r = rate / 100;
    const exact = Math.log(2) / Math.log(1 + r);
    const grow = (yrs: number) => 10_000 * Math.pow(1 + r / 12, 12 * yrs);
    return {
      rateLabel: `${rate}%`,
      ruleOf72Years: `${(72 / rate).toFixed(1)} yrs`,
      exactAnnualYears: `${exact.toFixed(1)} yrs`,
      growth10kIn10Yrs: formatUsd(grow(10), 0),
      growth10kIn20Yrs: formatUsd(grow(20), 0),
      growth10kIn30Yrs: formatUsd(grow(30), 0),
    };
  });

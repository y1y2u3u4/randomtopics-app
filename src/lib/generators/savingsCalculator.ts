export type SavingsCompoundingFrequency =
  | "monthly"
  | "daily"
  | "quarterly"
  | "annually";

export interface SavingsCompoundingOption {
  id: SavingsCompoundingFrequency;
  label: string;
  shortLabel: string;
  periodsPerYear: number;
}

export const SAVINGS_COMPOUNDING_OPTIONS: readonly SavingsCompoundingOption[] = [
  { id: "monthly", label: "Monthly (12/yr)", shortLabel: "Monthly", periodsPerYear: 12 },
  { id: "daily", label: "Daily (365/yr)", shortLabel: "Daily", periodsPerYear: 365 },
  { id: "quarterly", label: "Quarterly (4/yr)", shortLabel: "Quarterly", periodsPerYear: 4 },
  { id: "annually", label: "Annually (1/yr)", shortLabel: "Annually", periodsPerYear: 1 },
] as const;

export const SAVINGS_DISCLAIMER =
  "For informational estimates only — not financial advice.";

export interface SavingsInput {
  initialDeposit: number;
  monthlyContribution: number;
  annualRatePercent: number;
  years: number;
  compounding: SavingsCompoundingFrequency;
}

export interface SavingsPreset {
  id: string;
  label: string;
  subtitle: string;
  input: SavingsInput;
}

export const DEFAULT_SAVINGS_INPUT: SavingsInput = {
  initialDeposit: 5000,
  monthlyContribution: 400,
  annualRatePercent: 4.5,
  years: 5,
  compounding: "monthly",
};

export const SAVINGS_PRESETS: readonly SavingsPreset[] = [
  {
    id: "emergency-fund",
    label: "6-Month Emergency Fund",
    subtitle: "$2k + $500/mo · 4.5% · 3 yrs (Daily)",
    input: {
      initialDeposit: 2000,
      monthlyContribution: 500,
      annualRatePercent: 4.5,
      years: 3,
      compounding: "daily",
    },
  },
  {
    id: "house-down-payment",
    label: "House Down Payment (5-Yr)",
    subtitle: "$10k + $1,000/mo · 4.5% · 5 yrs",
    input: {
      initialDeposit: 10000,
      monthlyContribution: 1000,
      annualRatePercent: 4.5,
      years: 5,
      compounding: "monthly",
    },
  },
  {
    id: "college-long-term",
    label: "College / Long-Term (15-Yr)",
    subtitle: "$5k + $350/mo · 5.0% · 15 yrs",
    input: {
      initialDeposit: 5000,
      monthlyContribution: 350,
      annualRatePercent: 5,
      years: 15,
      compounding: "monthly",
    },
  },
] as const;

export interface SavingsYearRow {
  year: number;
  yearlyDeposit: number;
  totalPrincipal: number;
  yearlyInterest: number;
  totalInterest: number;
  endingBalance: number;
}

export interface SavingsResult {
  valid: boolean;
  initialDeposit: number;
  monthlyContribution: number;
  annualRatePercent: number;
  years: number;
  compounding: SavingsCompoundingFrequency;
  compoundingLabel: string;
  periodsPerYear: number;
  finalBalance: number;
  totalPrincipal: number;
  totalInterestEarned: number;
  principalSharePercent: number;
  interestSharePercent: number;
  effectiveApyPercent: number;
  finalYearMonthlyInterest: number;
  schedule: SavingsYearRow[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function getSavingsCompoundingOption(
  freq: SavingsCompoundingFrequency,
): SavingsCompoundingOption {
  return (
    SAVINGS_COMPOUNDING_OPTIONS.find((opt) => opt.id === freq) ??
    SAVINGS_COMPOUNDING_OPTIONS[0]
  );
}

/**
 * Computes high-yield savings growth with end-of-month recurring deposits.
 * Uses the exact effective monthly rate r_m = (1 + r/n)^(n/12) - 1 so:
 * - Initial deposit compounds identically to P * (1 + r/n)^(n*t) for daily/monthly/quarterly/annual compounding
 * - Monthly compounding (n=12) uses exact r/12
 * - 0% rate produces exact linear sum P + 12*t*PMT with $0 interest
 */
export function calculateSavings(raw: SavingsInput): SavingsResult {
  const initialDeposit = clamp(raw.initialDeposit, 0, 100_000_000);
  const monthlyContribution = clamp(raw.monthlyContribution, 0, 10_000_000);
  const annualRatePercent = clamp(raw.annualRatePercent, 0, 30);
  const years = Math.round(clamp(raw.years, 1, 40));
  const option = getSavingsCompoundingOption(raw.compounding);
  const n = option.periodsPerYear;
  const r = annualRatePercent / 100;

  const valid = years >= 1 && (initialDeposit > 0 || monthlyContribution > 0);

  const effectiveMonthlyRate =
    r === 0 ? 0 : Math.pow(1 + r / n, n / 12) - 1;
  const effectiveApyPercent =
    r === 0 ? 0 : (Math.pow(1 + r / n, n) - 1) * 100;

  const schedule: SavingsYearRow[] = [];
  let balance = initialDeposit;
  let totalPrincipal = initialDeposit;
  let prevTotalInterest = 0;

  for (let year = 1; year <= years; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      if (effectiveMonthlyRate > 0) {
        balance = balance * (1 + effectiveMonthlyRate);
      }
      balance += monthlyContribution;
    }

    const yearlyDeposit = monthlyContribution * 12;
    totalPrincipal += yearlyDeposit;

    const roundedBalance = round2(balance);
    const roundedPrincipal = round2(totalPrincipal);
    const totalInterest = Math.max(0, round2(roundedBalance - roundedPrincipal));
    const yearlyInterest = Math.max(0, round2(totalInterest - prevTotalInterest));
    prevTotalInterest = totalInterest;

    schedule.push({
      year,
      yearlyDeposit: round2(yearlyDeposit),
      totalPrincipal: roundedPrincipal,
      yearlyInterest,
      totalInterest,
      endingBalance: roundedBalance,
    });
  }

  const last = schedule[schedule.length - 1];
  const finalBalance = last ? last.endingBalance : round2(initialDeposit);
  const finalPrincipal = last ? last.totalPrincipal : round2(initialDeposit);
  const totalInterestEarned = last ? last.totalInterest : 0;
  const finalYearMonthlyInterest = last ? round2(last.yearlyInterest / 12) : 0;

  const principalSharePercent =
    finalBalance > 0 ? round2((finalPrincipal / finalBalance) * 100) : 0;
  const interestSharePercent =
    finalBalance > 0
      ? round2(Math.max(0, 100 - principalSharePercent))
      : 0;

  return {
    valid,
    initialDeposit: round2(initialDeposit),
    monthlyContribution: round2(monthlyContribution),
    annualRatePercent: round2(annualRatePercent),
    years,
    compounding: option.id,
    compoundingLabel: option.shortLabel,
    periodsPerYear: n,
    finalBalance,
    totalPrincipal: finalPrincipal,
    totalInterestEarned,
    principalSharePercent,
    interestSharePercent,
    effectiveApyPercent: round2(effectiveApyPercent),
    finalYearMonthlyInterest,
    schedule,
  };
}

export function formatSavingsUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatSavingsCompactUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 1_000_000) {
    return `$${(safe / 1_000_000).toFixed(safe >= 10_000_000 ? 0 : 1)}M`;
  }
  if (safe >= 1_000) {
    return `$${(safe / 1_000).toFixed(safe >= 100_000 ? 0 : 1)}k`;
  }
  return `$${Math.round(safe)}`;
}

export function buildSavingsCsv(result: SavingsResult): string {
  const header = [
    "Year",
    "Yearly Deposits ($)",
    "Total Principal ($)",
    "Yearly Interest ($)",
    "Total Interest ($)",
    "Ending Balance ($)",
  ].join(",");

  const rows = result.schedule.map((row) =>
    [
      row.year,
      row.yearlyDeposit.toFixed(2),
      row.totalPrincipal.toFixed(2),
      row.yearlyInterest.toFixed(2),
      row.totalInterest.toFixed(2),
      row.endingBalance.toFixed(2),
    ].join(","),
  );

  return [header, ...rows].join("\n") + "\n";
}

export function formatSavingsSummary(result: SavingsResult): string {
  return [
    "High-Yield Savings & Goal Growth Summary",
    `Initial Deposit: ${formatSavingsUsd(result.initialDeposit)}`,
    `Monthly Contribution: ${formatSavingsUsd(result.monthlyContribution)}/mo`,
    `Annual Rate: ${result.annualRatePercent}% (${result.compoundingLabel} compounding · ${result.effectiveApyPercent.toFixed(2)}% Effective APY)`,
    `Time Period: ${result.years} ${result.years === 1 ? "year" : "years"}`,
    "---",
    `Final Savings Balance: ${formatSavingsUsd(result.finalBalance)}`,
    `Total Principal Contributed: ${formatSavingsUsd(result.totalPrincipal)} (${result.principalSharePercent.toFixed(1)}%)`,
    `Total Interest Earned: ${formatSavingsUsd(result.totalInterestEarned)} (${result.interestSharePercent.toFixed(1)}%)`,
    `Final-Year Avg Monthly Interest: ${formatSavingsUsd(result.finalYearMonthlyInterest)}/mo`,
    "",
    SAVINGS_DISCLAIMER,
    "https://randomtopics.app/savings-calculator",
  ].join("\n");
}

export interface SavingsApyReferenceRow {
  accountType: string;
  rateLabel: string;
  balance3Yr: string;
  balance5Yr: string;
  balance10Yr: string;
  interest10Yr: string;
}

const REFERENCE_ACCOUNTS: readonly { label: string; rate: number }[] = [
  { label: "National Avg Savings", rate: 0.45 },
  { label: "Money Market Tier", rate: 3.5 },
  { label: "Online HYSA (Standard)", rate: 4.0 },
  { label: "Top High-Yield Savings", rate: 4.5 },
  { label: "Promotional HYSA / CD", rate: 5.0 },
  { label: "High-Rate CD / T-Bill", rate: 5.5 },
];

export const SAVINGS_APY_REFERENCE_TABLE: readonly SavingsApyReferenceRow[] =
  REFERENCE_ACCOUNTS.map((tier) => {
    const r3 = calculateSavings({
      initialDeposit: 10000,
      monthlyContribution: 300,
      annualRatePercent: tier.rate,
      years: 3,
      compounding: "monthly",
    });
    const r5 = calculateSavings({
      initialDeposit: 10000,
      monthlyContribution: 300,
      annualRatePercent: tier.rate,
      years: 5,
      compounding: "monthly",
    });
    const r10 = calculateSavings({
      initialDeposit: 10000,
      monthlyContribution: 300,
      annualRatePercent: tier.rate,
      years: 10,
      compounding: "monthly",
    });
    return {
      accountType: tier.label,
      rateLabel: `${tier.rate.toFixed(2)}%`,
      balance3Yr: formatSavingsUsd(r3.finalBalance, 0),
      balance5Yr: formatSavingsUsd(r5.finalBalance, 0),
      balance10Yr: formatSavingsUsd(r10.finalBalance, 0),
      interest10Yr: formatSavingsUsd(r10.totalInterestEarned, 0),
    };
  });

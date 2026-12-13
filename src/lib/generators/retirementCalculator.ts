export const RETIREMENT_DISCLAIMER =
  "For informational estimates only — not financial, tax, or retirement planning advice.";

export interface RetirementInput {
  currentAge: number;
  retirementAge: number;
  currentSavings: number;
  monthlyContribution: number;
  expectedReturnPercent: number;
  inflationRatePercent: number;
  withdrawalRatePercent: number;
}

export interface RetirementPreset {
  id: string;
  label: string;
  subtitle: string;
  input: RetirementInput;
}

export const DEFAULT_RETIREMENT_INPUT: RetirementInput = {
  currentAge: 30,
  retirementAge: 65,
  currentSavings: 35000,
  monthlyContribution: 750,
  expectedReturnPercent: 7,
  inflationRatePercent: 2.5,
  withdrawalRatePercent: 4,
};

export const RETIREMENT_PRESETS: readonly RetirementPreset[] = [
  {
    id: "starter-30",
    label: "30-Yr-Old 401(k) Starter",
    subtitle: "Age 30 → 65 · $25k + $700/mo · 7% / 4% Rule",
    input: {
      currentAge: 30,
      retirementAge: 65,
      currentSavings: 25000,
      monthlyContribution: 700,
      expectedReturnPercent: 7,
      inflationRatePercent: 2.5,
      withdrawalRatePercent: 4,
    },
  },
  {
    id: "catch-up-45",
    label: "45-Yr-Old Catch-Up Plan",
    subtitle: "Age 45 → 65 · $180k + $2,000/mo · 7% / 4% Rule",
    input: {
      currentAge: 45,
      retirementAge: 65,
      currentSavings: 180000,
      monthlyContribution: 2000,
      expectedReturnPercent: 7,
      inflationRatePercent: 2.5,
      withdrawalRatePercent: 4,
    },
  },
  {
    id: "fire-50",
    label: "Early Retirement FIRE Age 50",
    subtitle: "Age 30 → 50 · $60k + $3,000/mo · 7.5% / 3.5% SWR",
    input: {
      currentAge: 30,
      retirementAge: 50,
      currentSavings: 60000,
      monthlyContribution: 3000,
      expectedReturnPercent: 7.5,
      inflationRatePercent: 2.5,
      withdrawalRatePercent: 3.5,
    },
  },
] as const;

export interface RetirementYearRow {
  year: number;
  age: number;
  yearlyContribution: number;
  totalPrincipal: number;
  yearlyGrowth: number;
  totalGrowth: number;
  nominalBalance: number;
  inflationAdjustedBalance: number;
}

export interface RetirementResult {
  valid: boolean;
  alreadyAtRetirement: boolean;
  currentAge: number;
  retirementAge: number;
  yearsToRetirement: number;
  currentSavings: number;
  monthlyContribution: number;
  expectedReturnPercent: number;
  inflationRatePercent: number;
  withdrawalRatePercent: number;
  realAnnualReturnPercent: number;
  projectedNestEgg: number;
  inflationAdjustedNestEgg: number;
  totalPrincipal: number;
  totalGrowth: number;
  principalSharePercent: number;
  growthSharePercent: number;
  annualIncomeNominal: number;
  monthlyIncomeNominal: number;
  annualIncomeReal: number;
  monthlyIncomeReal: number;
  schedule: RetirementYearRow[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Projects US 401(k) / IRA retirement savings with monthly compounding,
 * inflation-adjusted purchasing power in today's dollars, and Safe Withdrawal
 * Rate (default 4% Rule) monthly & annual income estimates.
 */
export function calculateRetirement(raw: RetirementInput): RetirementResult {
  const currentAge = Math.round(clamp(raw.currentAge, 18, 85));
  const retirementAge = Math.round(clamp(raw.retirementAge, 18, 95));
  const currentSavings = clamp(raw.currentSavings, 0, 100_000_000);
  const monthlyContribution = clamp(raw.monthlyContribution, 0, 500_000);
  const expectedReturnPercent = clamp(raw.expectedReturnPercent, 0, 25);
  const inflationRatePercent = clamp(raw.inflationRatePercent, 0, 15);
  const withdrawalRatePercent = clamp(raw.withdrawalRatePercent, 0, 15);

  const yearsToRetirement = Math.max(0, retirementAge - currentAge);
  const alreadyAtRetirement = retirementAge <= currentAge;
  const valid = currentSavings > 0 || monthlyContribution > 0;

  const nominalAnnual = expectedReturnPercent / 100;
  const monthlyRate = nominalAnnual / 12;
  const inflationAnnual = inflationRatePercent / 100;
  const swr = withdrawalRatePercent / 100;

  // Exact Fisher real annual return: ((1 + r) / (1 + i)) - 1
  const realAnnualReturnPercent = round2(
    ((1 + nominalAnnual) / (1 + inflationAnnual) - 1) * 100,
  );

  const schedule: RetirementYearRow[] = [];

  if (yearsToRetirement === 0) {
    const roundedBalance = round2(currentSavings);
    schedule.push({
      year: 0,
      age: currentAge,
      yearlyContribution: 0,
      totalPrincipal: roundedBalance,
      yearlyGrowth: 0,
      totalGrowth: 0,
      nominalBalance: roundedBalance,
      inflationAdjustedBalance: roundedBalance,
    });
  } else {
    let balance = currentSavings;
    let totalPrincipal = currentSavings;
    let prevTotalGrowth = 0;

    for (let year = 1; year <= yearsToRetirement; year += 1) {
      for (let month = 1; month <= 12; month += 1) {
        if (monthlyRate > 0) {
          balance = balance * (1 + monthlyRate);
        }
        balance += monthlyContribution;
      }

      const yearlyContribution = monthlyContribution * 12;
      totalPrincipal += yearlyContribution;

      const nominalBalance = round2(balance);
      const roundedPrincipal = round2(totalPrincipal);
      const totalGrowth = Math.max(0, round2(nominalBalance - roundedPrincipal));
      const yearlyGrowth = Math.max(0, round2(totalGrowth - prevTotalGrowth));
      prevTotalGrowth = totalGrowth;

      const discountFactor =
        inflationAnnual === 0 ? 1 : Math.pow(1 + inflationAnnual, year);
      const inflationAdjustedBalance = round2(nominalBalance / discountFactor);

      schedule.push({
        year,
        age: currentAge + year,
        yearlyContribution: round2(yearlyContribution),
        totalPrincipal: roundedPrincipal,
        yearlyGrowth,
        totalGrowth,
        nominalBalance,
        inflationAdjustedBalance,
      });
    }
  }

  const last = schedule[schedule.length - 1];
  const projectedNestEgg = last ? last.nominalBalance : round2(currentSavings);
  const inflationAdjustedNestEgg = last
    ? last.inflationAdjustedBalance
    : round2(currentSavings);
  const finalPrincipal = last ? last.totalPrincipal : round2(currentSavings);
  const totalGrowth = last ? last.totalGrowth : 0;

  const principalSharePercent =
    projectedNestEgg > 0 ? round2((finalPrincipal / projectedNestEgg) * 100) : 0;
  const growthSharePercent =
    projectedNestEgg > 0
      ? round2(Math.max(0, 100 - principalSharePercent))
      : 0;

  const annualIncomeNominal = round2(projectedNestEgg * swr);
  const monthlyIncomeNominal = round2(annualIncomeNominal / 12);
  const annualIncomeReal = round2(inflationAdjustedNestEgg * swr);
  const monthlyIncomeReal = round2(annualIncomeReal / 12);

  return {
    valid,
    alreadyAtRetirement,
    currentAge,
    retirementAge,
    yearsToRetirement,
    currentSavings: round2(currentSavings),
    monthlyContribution: round2(monthlyContribution),
    expectedReturnPercent: round2(expectedReturnPercent),
    inflationRatePercent: round2(inflationRatePercent),
    withdrawalRatePercent: round2(withdrawalRatePercent),
    realAnnualReturnPercent,
    projectedNestEgg,
    inflationAdjustedNestEgg,
    totalPrincipal: finalPrincipal,
    totalGrowth,
    principalSharePercent,
    growthSharePercent,
    annualIncomeNominal,
    monthlyIncomeNominal,
    annualIncomeReal,
    monthlyIncomeReal,
    schedule,
  };
}

export function formatRetirementUsd(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatRetirementCompactUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 1_000_000) {
    return `$${(safe / 1_000_000).toFixed(safe >= 10_000_000 ? 0 : 1)}M`;
  }
  if (safe >= 1_000) {
    return `$${(safe / 1_000).toFixed(safe >= 100_000 ? 0 : 1)}k`;
  }
  return `$${Math.round(safe)}`;
}

export function buildRetirementCsv(result: RetirementResult): string {
  const header = [
    "Year",
    "Age",
    "Yearly Contribution ($)",
    "Total Principal ($)",
    "Yearly Growth ($)",
    "Total Growth ($)",
    "Nominal Nest Egg ($)",
    "Today's Dollars ($)",
  ].join(",");

  const rows = result.schedule.map((row) =>
    [
      row.year,
      row.age,
      row.yearlyContribution.toFixed(2),
      row.totalPrincipal.toFixed(2),
      row.yearlyGrowth.toFixed(2),
      row.totalGrowth.toFixed(2),
      row.nominalBalance.toFixed(2),
      row.inflationAdjustedBalance.toFixed(2),
    ].join(","),
  );

  return [header, ...rows].join("\n") + "\n";
}

export function formatRetirementSummary(result: RetirementResult): string {
  return [
    "US 401(k) & Retirement Savings Summary",
    `Age Plan: ${result.currentAge} → ${result.retirementAge} (${result.yearsToRetirement} ${result.yearsToRetirement === 1 ? "year" : "years"} to grow)`,
    `Starting Savings: ${formatRetirementUsd(result.currentSavings)}`,
    `Monthly Contribution (incl. match): ${formatRetirementUsd(result.monthlyContribution)}/mo`,
    `Assumptions: ${result.expectedReturnPercent}% Return · ${result.inflationRatePercent}% Inflation · ${result.withdrawalRatePercent}% Safe Withdrawal Rate`,
    "---",
    `Projected Nest Egg (Nominal): ${formatRetirementUsd(result.projectedNestEgg)}`,
    `Inflation-Adjusted (Today's Dollars): ${formatRetirementUsd(result.inflationAdjustedNestEgg)}`,
    `Total Contributions (Principal): ${formatRetirementUsd(result.totalPrincipal)} (${result.principalSharePercent.toFixed(1)}%)`,
    `Compound Investment Growth: ${formatRetirementUsd(result.totalGrowth)} (${result.growthSharePercent.toFixed(1)}%)`,
    `Est. Monthly Income (${result.withdrawalRatePercent}% Rule): ${formatRetirementUsd(result.monthlyIncomeNominal)}/mo nominal (${formatRetirementUsd(result.monthlyIncomeReal)}/mo in today's dollars)`,
    "",
    RETIREMENT_DISCLAIMER,
    "https://randomtopics.app/retirement-calculator",
  ].join("\n");
}

export interface RetirementAgeBenchmarkRow {
  startAge: number;
  yearsGrowing: number;
  totalContributed: string;
  nominalNestEgg: string;
  todaysDollars: string;
  monthlyIncomeReal: string;
}

const BENCHMARK_AGES = [25, 30, 35, 40, 45, 50] as const;

export const RETIREMENT_AGE_REFERENCE_TABLE: readonly RetirementAgeBenchmarkRow[] =
  BENCHMARK_AGES.map((startAge) => {
    const r = calculateRetirement({
      currentAge: startAge,
      retirementAge: 65,
      currentSavings: 0,
      monthlyContribution: 1000,
      expectedReturnPercent: 7,
      inflationRatePercent: 2.5,
      withdrawalRatePercent: 4,
    });
    return {
      startAge,
      yearsGrowing: r.yearsToRetirement,
      totalContributed: formatRetirementUsd(r.totalPrincipal, 0),
      nominalNestEgg: formatRetirementUsd(r.projectedNestEgg, 0),
      todaysDollars: formatRetirementUsd(r.inflationAdjustedNestEgg, 0),
      monthlyIncomeReal: `${formatRetirementUsd(r.monthlyIncomeReal, 0)}/mo`,
    };
  });

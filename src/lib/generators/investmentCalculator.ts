export const INVESTMENT_DISCLAIMER =
  "For informational estimates only — not financial, investment, or tax advice.";

export type ContributionFrequency =
  | "monthly"
  | "biweekly"
  | "quarterly"
  | "annually";

export type CompoundFrequency = "monthly" | "quarterly" | "annually";

export interface InvestmentInput {
  startingAmount: number;
  additionalContribution: number;
  contributionFrequency: ContributionFrequency;
  expectedReturnPercent: number;
  years: number;
  compoundFrequency: CompoundFrequency;
}

export interface InvestmentPreset {
  id: string;
  label: string;
  subtitle: string;
  input: InvestmentInput;
}

export const CONTRIBUTION_PERIODS_PER_YEAR: Record<
  ContributionFrequency,
  number
> = {
  monthly: 12,
  biweekly: 26,
  quarterly: 4,
  annually: 1,
};

export const CONTRIBUTION_FREQUENCY_LABELS: Record<
  ContributionFrequency,
  string
> = {
  monthly: "Monthly",
  biweekly: "Biweekly",
  quarterly: "Quarterly",
  annually: "Annually",
};

export const COMPOUND_PERIODS_PER_YEAR: Record<CompoundFrequency, number> = {
  monthly: 12,
  quarterly: 4,
  annually: 1,
};

export const COMPOUND_FREQUENCY_LABELS: Record<CompoundFrequency, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  annually: "Annually",
};

export const DEFAULT_INVESTMENT_INPUT: InvestmentInput = {
  startingAmount: 10000,
  additionalContribution: 500,
  contributionFrequency: "monthly",
  expectedReturnPercent: 8,
  years: 20,
  compoundFrequency: "monthly",
};

export const INVESTMENT_PRESETS: readonly InvestmentPreset[] = [
  {
    id: "sp500-20yr-dca",
    label: "S&P 500 20-Yr DCA",
    subtitle: "$5k start + $500/mo · 8% · 20 yrs",
    input: {
      startingAmount: 5000,
      additionalContribution: 500,
      contributionFrequency: "monthly",
      expectedReturnPercent: 8,
      years: 20,
      compoundFrequency: "monthly",
    },
  },
  {
    id: "lump-sum-10yr",
    label: "$10k Lump Sum 10-Yr",
    subtitle: "$10k start + $0 · 8% · 10 yrs",
    input: {
      startingAmount: 10000,
      additionalContribution: 0,
      contributionFrequency: "monthly",
      expectedReturnPercent: 8,
      years: 10,
      compoundFrequency: "monthly",
    },
  },
  {
    id: "high-growth-30yr",
    label: "High-Growth 30-Yr",
    subtitle: "$15k start + $1,000/mo · 10% · 30 yrs",
    input: {
      startingAmount: 15000,
      additionalContribution: 1000,
      contributionFrequency: "monthly",
      expectedReturnPercent: 10,
      years: 30,
      compoundFrequency: "monthly",
    },
  },
] as const;

export interface InvestmentYearRow {
  year: number;
  yearlyContribution: number;
  totalContributions: number;
  yearlyReturn: number;
  totalReturn: number;
  endingBalance: number;
}

export type ScenarioId = "conservative" | "base" | "optimistic";

export interface InvestmentScenario {
  id: ScenarioId;
  label: string;
  deltaLabel: string;
  ratePercent: number;
  endingBalance: number;
  totalContributions: number;
  totalReturnEarned: number;
  roiPercent: number;
  deltaVsBase: number;
}

export interface InvestmentResult {
  valid: boolean;
  startingAmount: number;
  additionalContribution: number;
  contributionFrequency: ContributionFrequency;
  contributionPeriodsPerYear: number;
  annualContribution: number;
  expectedReturnPercent: number;
  years: number;
  compoundFrequency: CompoundFrequency;
  compoundPeriodsPerYear: number;
  effectiveAnnualRatePercent: number;
  endingBalance: number;
  totalContributions: number;
  totalAdditions: number;
  totalReturnEarned: number;
  roiPercent: number;
  contributionsSharePercent: number;
  returnSharePercent: number;
  schedule: InvestmentYearRow[];
  scenarios: InvestmentScenario[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function projectBalanceAtYear(params: {
  startingAmount: number;
  additionalContribution: number;
  contribPeriods: number;
  compoundPeriods: number;
  annualRate: number;
  year: number;
}): number {
  const {
    startingAmount,
    additionalContribution,
    contribPeriods,
    compoundPeriods,
    annualRate,
    year,
  } = params;

  if (annualRate <= 0) {
    return startingAmount + additionalContribution * contribPeriods * year;
  }

  const periodicCompoundRate = annualRate / compoundPeriods;
  const principalFV =
    startingAmount *
    Math.pow(1 + periodicCompoundRate, compoundPeriods * year);

  if (additionalContribution <= 0) {
    return principalFV;
  }

  // Exact equivalent effective rate per contribution period so monthly/quarterly/annual
  // compounding stays strictly consistent across monthly/biweekly/quarterly/annual DCA.
  const effectiveContribRate =
    Math.pow(1 + periodicCompoundRate, compoundPeriods / contribPeriods) - 1;
  const totalContribCount = contribPeriods * year;
  const contribFV =
    effectiveContribRate > 0
      ? additionalContribution *
        ((Math.pow(1 + effectiveContribRate, totalContribCount) - 1) /
          effectiveContribRate)
      : additionalContribution * totalContribCount;

  return principalFV + contribFV;
}

function buildScheduleForRate(params: {
  startingAmount: number;
  additionalContribution: number;
  contribPeriods: number;
  compoundPeriods: number;
  ratePercent: number;
  years: number;
}): {
  schedule: InvestmentYearRow[];
  endingBalance: number;
  totalContributions: number;
  totalReturnEarned: number;
  roiPercent: number;
} {
  const {
    startingAmount,
    additionalContribution,
    contribPeriods,
    compoundPeriods,
    ratePercent,
    years,
  } = params;

  const annualRate = ratePercent / 100;
  const yearlyContribution = round2(additionalContribution * contribPeriods);
  const schedule: InvestmentYearRow[] = [];
  let prevTotalReturn = 0;

  for (let year = 1; year <= years; year += 1) {
    const rawBalance = projectBalanceAtYear({
      startingAmount,
      additionalContribution,
      contribPeriods,
      compoundPeriods,
      annualRate,
      year,
    });
    const endingBalance = round2(rawBalance);
    const totalContributions = round2(
      startingAmount + additionalContribution * contribPeriods * year,
    );
    const totalReturn = Math.max(
      0,
      round2(endingBalance - totalContributions),
    );
    const yearlyReturn = Math.max(0, round2(totalReturn - prevTotalReturn));
    prevTotalReturn = totalReturn;

    schedule.push({
      year,
      yearlyContribution,
      totalContributions,
      yearlyReturn,
      totalReturn,
      endingBalance,
    });
  }

  const last = schedule[schedule.length - 1];
  const endingBalance = last ? last.endingBalance : round2(startingAmount);
  const totalContributions = last
    ? last.totalContributions
    : round2(startingAmount);
  const totalReturnEarned = last ? last.totalReturn : 0;
  const roiPercent =
    totalContributions > 0
      ? round2((totalReturnEarned / totalContributions) * 100)
      : 0;

  return {
    schedule,
    endingBalance,
    totalContributions,
    totalReturnEarned,
    roiPercent,
  };
}

/**
 * Calculates compound investment & index fund return projections with
 * flexible contribution/compounding frequencies and 3-scenario (-2% / Base / +2%) comparison.
 */
export function calculateInvestment(raw: InvestmentInput): InvestmentResult {
  const startingAmount = clamp(raw.startingAmount, 0, 100_000_000);
  const additionalContribution = clamp(
    raw.additionalContribution,
    0,
    1_000_000,
  );
  const contributionFrequency: ContributionFrequency =
    raw.contributionFrequency in CONTRIBUTION_PERIODS_PER_YEAR
      ? raw.contributionFrequency
      : "monthly";
  const compoundFrequency: CompoundFrequency =
    raw.compoundFrequency in COMPOUND_PERIODS_PER_YEAR
      ? raw.compoundFrequency
      : "monthly";
  const expectedReturnPercent = clamp(raw.expectedReturnPercent, 0, 30);
  const years = Math.round(clamp(raw.years, 1, 40));

  const contribPeriods = CONTRIBUTION_PERIODS_PER_YEAR[contributionFrequency];
  const compoundPeriods = COMPOUND_PERIODS_PER_YEAR[compoundFrequency];
  const annualContribution = round2(additionalContribution * contribPeriods);
  const valid = startingAmount > 0 || additionalContribution > 0;

  const nominalAnnual = expectedReturnPercent / 100;
  const effectiveAnnualRatePercent =
    nominalAnnual === 0
      ? 0
      : round2(
          (Math.pow(1 + nominalAnnual / compoundPeriods, compoundPeriods) - 1) *
            100,
        );

  const baseProjection = buildScheduleForRate({
    startingAmount,
    additionalContribution,
    contribPeriods,
    compoundPeriods,
    ratePercent: expectedReturnPercent,
    years,
  });

  const totalAdditions = round2(annualContribution * years);
  const contributionsSharePercent =
    baseProjection.endingBalance > 0
      ? round2(
          (baseProjection.totalContributions / baseProjection.endingBalance) *
            100,
        )
      : 0;
  const returnSharePercent =
    baseProjection.endingBalance > 0
      ? round2(Math.max(0, 100 - contributionsSharePercent))
      : 0;

  const conservativeRate = round2(Math.max(0, expectedReturnPercent - 2));
  const optimisticRate = round2(Math.min(30, expectedReturnPercent + 2));

  const conservativeProj = buildScheduleForRate({
    startingAmount,
    additionalContribution,
    contribPeriods,
    compoundPeriods,
    ratePercent: conservativeRate,
    years,
  });
  const optimisticProj = buildScheduleForRate({
    startingAmount,
    additionalContribution,
    contribPeriods,
    compoundPeriods,
    ratePercent: optimisticRate,
    years,
  });

  const scenarios: InvestmentScenario[] = [
    {
      id: "conservative",
      label: "Conservative",
      deltaLabel: "-2%",
      ratePercent: conservativeRate,
      endingBalance: conservativeProj.endingBalance,
      totalContributions: conservativeProj.totalContributions,
      totalReturnEarned: conservativeProj.totalReturnEarned,
      roiPercent: conservativeProj.roiPercent,
      deltaVsBase: round2(
        conservativeProj.endingBalance - baseProjection.endingBalance,
      ),
    },
    {
      id: "base",
      label: "Base Target",
      deltaLabel: "Base",
      ratePercent: round2(expectedReturnPercent),
      endingBalance: baseProjection.endingBalance,
      totalContributions: baseProjection.totalContributions,
      totalReturnEarned: baseProjection.totalReturnEarned,
      roiPercent: baseProjection.roiPercent,
      deltaVsBase: 0,
    },
    {
      id: "optimistic",
      label: "Optimistic",
      deltaLabel: "+2%",
      ratePercent: optimisticRate,
      endingBalance: optimisticProj.endingBalance,
      totalContributions: optimisticProj.totalContributions,
      totalReturnEarned: optimisticProj.totalReturnEarned,
      roiPercent: optimisticProj.roiPercent,
      deltaVsBase: round2(
        optimisticProj.endingBalance - baseProjection.endingBalance,
      ),
    },
  ];

  return {
    valid,
    startingAmount: round2(startingAmount),
    additionalContribution: round2(additionalContribution),
    contributionFrequency,
    contributionPeriodsPerYear: contribPeriods,
    annualContribution,
    expectedReturnPercent: round2(expectedReturnPercent),
    years,
    compoundFrequency,
    compoundPeriodsPerYear: compoundPeriods,
    effectiveAnnualRatePercent,
    endingBalance: baseProjection.endingBalance,
    totalContributions: baseProjection.totalContributions,
    totalAdditions,
    totalReturnEarned: baseProjection.totalReturnEarned,
    roiPercent: baseProjection.roiPercent,
    contributionsSharePercent,
    returnSharePercent,
    schedule: baseProjection.schedule,
    scenarios,
  };
}

export function formatInvestmentUsd(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatInvestmentCompactUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 1_000_000) {
    return `$${(safe / 1_000_000).toFixed(safe >= 10_000_000 ? 0 : 1)}M`;
  }
  if (safe >= 1_000) {
    return `$${(safe / 1_000).toFixed(safe >= 100_000 ? 0 : 1)}k`;
  }
  return `$${Math.round(safe)}`;
}

export function buildInvestmentCsv(result: InvestmentResult): string {
  const header = [
    "Year",
    "Yearly Contribution ($)",
    "Total Contributions ($)",
    "Yearly Return ($)",
    "Total Return Earned ($)",
    "Ending Balance ($)",
  ].join(",");

  const rows = result.schedule.map((row) =>
    [
      row.year,
      row.yearlyContribution.toFixed(2),
      row.totalContributions.toFixed(2),
      row.yearlyReturn.toFixed(2),
      row.totalReturn.toFixed(2),
      row.endingBalance.toFixed(2),
    ].join(","),
  );

  return [header, ...rows].join("\n") + "\n";
}

export function formatInvestmentSummary(result: InvestmentResult): string {
  const [cons, base, opt] = result.scenarios;
  return [
    "Investment & Index Fund Return Summary",
    `Starting Amount: ${formatInvestmentUsd(result.startingAmount)}`,
    `Additional Contribution: ${formatInvestmentUsd(result.additionalContribution)} (${CONTRIBUTION_FREQUENCY_LABELS[result.contributionFrequency]} · ${formatInvestmentUsd(result.annualContribution)}/yr)`,
    `Expected Return: ${result.expectedReturnPercent}% · Horizon: ${result.years} ${result.years === 1 ? "year" : "years"} · Compounding: ${COMPOUND_FREQUENCY_LABELS[result.compoundFrequency]}`,
    "---",
    `Ending Balance: ${formatInvestmentUsd(result.endingBalance)}`,
    `Total Contributions: ${formatInvestmentUsd(result.totalContributions)} (${result.contributionsSharePercent.toFixed(1)}%)`,
    `Total Return Earned: ${formatInvestmentUsd(result.totalReturnEarned)} (${result.returnSharePercent.toFixed(1)}%)`,
    `Total ROI: ${result.roiPercent.toFixed(1)}%`,
    "---",
    "3-Scenario Comparison:",
    `• Conservative (${cons.ratePercent}%): ${formatInvestmentUsd(cons.endingBalance)} (ROI ${cons.roiPercent.toFixed(1)}%)`,
    `• Base Target (${base.ratePercent}%): ${formatInvestmentUsd(base.endingBalance)} (ROI ${base.roiPercent.toFixed(1)}%)`,
    `• Optimistic (${opt.ratePercent}%): ${formatInvestmentUsd(opt.endingBalance)} (ROI ${opt.roiPercent.toFixed(1)}%)`,
    "",
    INVESTMENT_DISCLAIMER,
    "https://randomtopics.app/investment-calculator",
  ].join("\n");
}

export interface InvestmentBenchmarkRow {
  horizonLabel: string;
  totalContributed: string;
  conservative6: string;
  base8: string;
  optimistic10: string;
  baseRoi: string;
}

const BENCHMARK_HORIZONS = [5, 10, 15, 20, 25, 30] as const;

export const INVESTMENT_SCENARIO_REFERENCE_TABLE: readonly InvestmentBenchmarkRow[] =
  BENCHMARK_HORIZONS.map((years) => {
    const r = calculateInvestment({
      startingAmount: 10000,
      additionalContribution: 500,
      contributionFrequency: "monthly",
      expectedReturnPercent: 8,
      years,
      compoundFrequency: "monthly",
    });
    return {
      horizonLabel: `${years} Years`,
      totalContributed: formatInvestmentUsd(r.totalContributions, 0),
      conservative6: formatInvestmentUsd(r.scenarios[0].endingBalance, 0),
      base8: formatInvestmentUsd(r.scenarios[1].endingBalance, 0),
      optimistic10: formatInvestmentUsd(r.scenarios[2].endingBalance, 0),
      baseRoi: `${r.roiPercent.toFixed(0)}%`,
    };
  });

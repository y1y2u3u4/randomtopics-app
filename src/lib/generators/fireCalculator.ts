export interface FireInput {
  currentAge: number;
  annualSpending: number;
  annualSavings: number;
  currentInvestedAssets: number;
  expectedReturnPercent: number;
  withdrawalRatePercent: number;
}

export type FireTierId = "lean" | "regular" | "fat";

export interface FireTierSummary {
  id: FireTierId;
  label: string;
  multiplier: number;
  annualSpendingTarget: number;
  monthlyIncomeTarget: number;
  targetNumber: number;
  reachable: boolean;
  alreadyReached: boolean;
  yearsRemaining: number | null;
  targetAge: number | null;
  progressPercent: number;
}

export interface FireScheduleYear {
  yearIndex: number;
  age: number;
  startingBalance: number;
  annualContribution: number;
  investmentGrowth: number;
  endingBalance: number;
  annualSafeWithdrawal: number;
  reachedLean: boolean;
  reachedRegular: boolean;
  reachedFat: boolean;
}

export interface FireResult {
  valid: boolean;
  error?: string;
  currentAge: number;
  annualSpending: number;
  annualSavings: number;
  currentInvestedAssets: number;
  expectedReturnPercent: number;
  withdrawalRatePercent: number;
  /** Target portfolio multiplier (e.g. 25x at 4% SWR) */
  spendingMultiplier: number;
  /** Implied savings rate = annualSavings / (annualSpending + annualSavings) */
  impliedSavingsRatePercent: number;
  /** Annual income currently supported by invested assets at SWR */
  currentSafeWithdrawalAnnual: number;
  lean: FireTierSummary;
  regular: FireTierSummary;
  fat: FireTierSummary;
  schedule: FireScheduleYear[];
}

export interface FirePreset {
  id: "regular-fire" | "lean-fire-sprinter" | "fat-fire-household";
  label: string;
  tagline: string;
  input: FireInput;
}

export interface FireReferenceRow {
  annualSpending: string;
  monthlySpending: string;
  leanFireTarget: string;
  regularFireTarget: string;
  fatFireTarget: string;
}

export const FIRE_DISCLAIMER =
  "For informational estimates only — not financial, tax, or retirement advice. Projections assume steady returns and do not account for taxes, Social Security, healthcare inflation, or sequence-of-returns risk.";

export const FIRE_PRESETS: FirePreset[] = [
  {
    id: "regular-fire",
    label: "Regular FIRE (Age 32)",
    tagline: "$55k spend · $30k/yr saved · $150k start · 4%",
    input: {
      currentAge: 32,
      annualSpending: 55000,
      annualSavings: 30000,
      currentInvestedAssets: 150000,
      expectedReturnPercent: 7,
      withdrawalRatePercent: 4,
    },
  },
  {
    id: "lean-fire-sprinter",
    label: "Lean FIRE Sprinter (Age 27)",
    tagline: "$36k spend · $38k/yr saved · $65k start · 4%",
    input: {
      currentAge: 27,
      annualSpending: 36000,
      annualSavings: 38000,
      currentInvestedAssets: 65000,
      expectedReturnPercent: 7.5,
      withdrawalRatePercent: 4,
    },
  },
  {
    id: "fat-fire-household",
    label: "Fat FIRE Dual-Income (Age 38)",
    tagline: "$110k spend · $75k/yr saved · $520k start · 3.5%",
    input: {
      currentAge: 38,
      annualSpending: 110000,
      annualSavings: 75000,
      currentInvestedAssets: 520000,
      expectedReturnPercent: 7,
      withdrawalRatePercent: 3.5,
    },
  },
];

export const DEFAULT_FIRE_INPUT: FireInput = FIRE_PRESETS[0].input;

const MAX_PROJECTION_YEARS = 70;

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatUsd(amount: number, decimals = 0): string {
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
  const abs = Math.abs(safe);
  const sign = safe < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}k`;
  return formatUsd(safe, 0);
}

export function formatPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(decimals)}%`;
}

function solveYearsToTarget(
  currentAssets: number,
  annualSavings: number,
  returnRate: number,
  targetNumber: number,
): { reachable: boolean; alreadyReached: boolean; years: number | null } {
  if (targetNumber <= 0 || currentAssets >= targetNumber) {
    return { reachable: true, alreadyReached: true, years: 0 };
  }
  if (annualSavings <= 0 && (currentAssets <= 0 || returnRate <= 0)) {
    return { reachable: false, alreadyReached: false, years: null };
  }

  let balance = currentAssets;
  for (let year = 1; year <= MAX_PROJECTION_YEARS; year += 1) {
    const startBal = balance;
    const growth = startBal * returnRate;
    balance = startBal + growth + annualSavings;
    if (balance >= targetNumber) {
      // Linearly interpolate fractional year for intuitive 0.1-yr precision
      const delta = balance - startBal;
      const needed = targetNumber - startBal;
      const frac = delta > 0 ? Math.max(0, Math.min(1, needed / delta)) : 1;
      const exactYears = round2(year - 1 + frac);
      return { reachable: true, alreadyReached: false, years: exactYears };
    }
  }
  return { reachable: false, alreadyReached: false, years: null };
}

function buildTier(
  id: FireTierId,
  label: string,
  multiplier: number,
  input: FireInput,
): FireTierSummary {
  const annualSpendingTarget = round2(input.annualSpending * multiplier);
  const monthlyIncomeTarget = round2(annualSpendingTarget / 12);
  const swrFraction = input.withdrawalRatePercent / 100;
  const targetNumber = round2(annualSpendingTarget / swrFraction);
  const progressPercent =
    targetNumber > 0
      ? round2(Math.min(100, (input.currentInvestedAssets / targetNumber) * 100))
      : 100;

  const solved = solveYearsToTarget(
    input.currentInvestedAssets,
    input.annualSavings,
    input.expectedReturnPercent / 100,
    targetNumber,
  );

  return {
    id,
    label,
    multiplier,
    annualSpendingTarget,
    monthlyIncomeTarget,
    targetNumber,
    reachable: solved.reachable,
    alreadyReached: solved.alreadyReached,
    yearsRemaining: solved.years,
    targetAge:
      solved.years !== null ? round2(input.currentAge + solved.years) : null,
    progressPercent,
  };
}

export function calculateFire(input: FireInput): FireResult {
  const emptyTier = (
    id: FireTierId,
    label: string,
    multiplier: number,
  ): FireTierSummary => ({
    id,
    label,
    multiplier,
    annualSpendingTarget: 0,
    monthlyIncomeTarget: 0,
    targetNumber: 0,
    reachable: false,
    alreadyReached: false,
    yearsRemaining: null,
    targetAge: null,
    progressPercent: 0,
  });

  if (
    !Number.isFinite(input.currentAge) ||
    input.currentAge < 16 ||
    input.currentAge > 90
  ) {
    return {
      valid: false,
      error: "Current age must be between 16 and 90.",
      currentAge: input.currentAge,
      annualSpending: 0,
      annualSavings: 0,
      currentInvestedAssets: 0,
      expectedReturnPercent: input.expectedReturnPercent,
      withdrawalRatePercent: input.withdrawalRatePercent,
      spendingMultiplier: 25,
      impliedSavingsRatePercent: 0,
      currentSafeWithdrawalAnnual: 0,
      lean: emptyTier("lean", "Lean FIRE", 0.75),
      regular: emptyTier("regular", "Regular FIRE", 1),
      fat: emptyTier("fat", "Fat FIRE", 1.5),
      schedule: [],
    };
  }

  if (
    !Number.isFinite(input.annualSpending) ||
    input.annualSpending <= 0 ||
    !Number.isFinite(input.annualSavings) ||
    input.annualSavings < 0 ||
    !Number.isFinite(input.currentInvestedAssets) ||
    input.currentInvestedAssets < 0
  ) {
    return {
      valid: false,
      error:
        "Annual spending must be greater than $0, and savings/assets must be $0 or greater.",
      currentAge: input.currentAge,
      annualSpending: input.annualSpending,
      annualSavings: input.annualSavings,
      currentInvestedAssets: input.currentInvestedAssets,
      expectedReturnPercent: input.expectedReturnPercent,
      withdrawalRatePercent: input.withdrawalRatePercent,
      spendingMultiplier: 25,
      impliedSavingsRatePercent: 0,
      currentSafeWithdrawalAnnual: 0,
      lean: emptyTier("lean", "Lean FIRE", 0.75),
      regular: emptyTier("regular", "Regular FIRE", 1),
      fat: emptyTier("fat", "Fat FIRE", 1.5),
      schedule: [],
    };
  }

  if (
    !Number.isFinite(input.expectedReturnPercent) ||
    input.expectedReturnPercent < 0 ||
    input.expectedReturnPercent > 25 ||
    !Number.isFinite(input.withdrawalRatePercent) ||
    input.withdrawalRatePercent < 1 ||
    input.withdrawalRatePercent > 10
  ) {
    return {
      valid: false,
      error:
        "Expected annual return must be 0%–25% and withdrawal rate must be 1%–10%.",
      currentAge: input.currentAge,
      annualSpending: input.annualSpending,
      annualSavings: input.annualSavings,
      currentInvestedAssets: input.currentInvestedAssets,
      expectedReturnPercent: input.expectedReturnPercent,
      withdrawalRatePercent: input.withdrawalRatePercent,
      spendingMultiplier: 25,
      impliedSavingsRatePercent: 0,
      currentSafeWithdrawalAnnual: 0,
      lean: emptyTier("lean", "Lean FIRE", 0.75),
      regular: emptyTier("regular", "Regular FIRE", 1),
      fat: emptyTier("fat", "Fat FIRE", 1.5),
      schedule: [],
    };
  }

  const lean = buildTier("lean", "Lean FIRE (0.75×)", 0.75, input);
  const regular = buildTier("regular", "Regular FIRE (1×)", 1.0, input);
  const fat = buildTier("fat", "Fat FIRE (1.5×)", 1.5, input);

  const spendingMultiplier = round2(100 / input.withdrawalRatePercent);
  const totalCashflow = input.annualSpending + input.annualSavings;
  const impliedSavingsRatePercent =
    totalCashflow > 0 ? round2((input.annualSavings / totalCashflow) * 100) : 0;
  const currentSafeWithdrawalAnnual = round2(
    input.currentInvestedAssets * (input.withdrawalRatePercent / 100),
  );

  // Build yearly schedule up to max(Fat FIRE year + 2, Regular FIRE year + 5, 15), capped at 50 yrs
  const horizonYears = Math.min(
    50,
    Math.max(
      15,
      fat.yearsRemaining !== null
        ? Math.ceil(fat.yearsRemaining) + 2
        : regular.yearsRemaining !== null
          ? Math.ceil(regular.yearsRemaining) + 5
          : 30,
    ),
  );

  const schedule: FireScheduleYear[] = [];
  let balance = input.currentInvestedAssets;
  const r = input.expectedReturnPercent / 100;
  const swr = input.withdrawalRatePercent / 100;

  for (let yr = 1; yr <= horizonYears; yr += 1) {
    const startingBalance = round2(balance);
    const investmentGrowth = round2(startingBalance * r);
    const endingBalance = round2(
      startingBalance + investmentGrowth + input.annualSavings,
    );
    balance = endingBalance;
    schedule.push({
      yearIndex: yr,
      age: Math.round(input.currentAge + yr),
      startingBalance,
      annualContribution: round2(input.annualSavings),
      investmentGrowth,
      endingBalance,
      annualSafeWithdrawal: round2(endingBalance * swr),
      reachedLean: endingBalance >= lean.targetNumber,
      reachedRegular: endingBalance >= regular.targetNumber,
      reachedFat: endingBalance >= fat.targetNumber,
    });
  }

  return {
    valid: true,
    currentAge: input.currentAge,
    annualSpending: round2(input.annualSpending),
    annualSavings: round2(input.annualSavings),
    currentInvestedAssets: round2(input.currentInvestedAssets),
    expectedReturnPercent: input.expectedReturnPercent,
    withdrawalRatePercent: input.withdrawalRatePercent,
    spendingMultiplier,
    impliedSavingsRatePercent,
    currentSafeWithdrawalAnnual,
    lean,
    regular,
    fat,
    schedule,
  };
}

function formatTierLine(tier: FireTierSummary): string {
  const status = tier.alreadyReached
    ? "Reached now (0 yrs)"
    : tier.reachable && tier.yearsRemaining !== null && tier.targetAge !== null
      ? `${tier.yearsRemaining.toFixed(1)} yrs remaining (Age ${tier.targetAge.toFixed(1)})`
      : "Over 70 yrs (boost savings or return)";
  return `${tier.label}: ${formatUsd(tier.targetNumber, 0)} (${formatUsd(tier.monthlyIncomeTarget, 0)}/mo) -> ${status}`;
}

export function formatFireSummary(result: FireResult): string {
  if (!result.valid) {
    return `US FIRE Calculator Summary\nStatus: ${result.error || "Invalid input"}\nhttps://randomtopics.app/fire-calculator`;
  }
  return [
    "US FIRE (Financial Independence, Retire Early) Summary",
    `Current Age: ${result.currentAge} | Invested Assets: ${formatUsd(result.currentInvestedAssets, 0)} | Annual Spending: ${formatUsd(result.annualSpending, 0)} | Annual Savings: ${formatUsd(result.annualSavings, 0)}`,
    `Expected Return: ${result.expectedReturnPercent}% | Safe Withdrawal Rate: ${result.withdrawalRatePercent}% (${result.spendingMultiplier}x rule) | Implied Savings Rate: ${result.impliedSavingsRatePercent.toFixed(1)}%`,
    formatTierLine(result.lean),
    formatTierLine(result.regular),
    formatTierLine(result.fat),
    FIRE_DISCLAIMER,
    "https://randomtopics.app/fire-calculator",
  ].join("\n");
}

export function buildFireCsv(result: FireResult): string {
  if (!result.valid || result.schedule.length === 0) return "";
  const lines = [
    "Year,Age,Starting Balance,Annual Savings,Investment Growth,Ending Balance,Safe Withdrawal / Yr,FIRE Milestone",
  ];
  for (const row of result.schedule) {
    const milestone = row.reachedFat
      ? "Fat FIRE"
      : row.reachedRegular
        ? "Regular FIRE"
        : row.reachedLean
          ? "Lean FIRE"
          : "Building";
    lines.push(
      `${row.yearIndex},${row.age},${row.startingBalance.toFixed(2)},${row.annualContribution.toFixed(2)},${row.investmentGrowth.toFixed(2)},${row.endingBalance.toFixed(2)},${row.annualSafeWithdrawal.toFixed(2)},${milestone}`,
    );
  }
  return `${lines.join("\n")}\n`;
}

export const FIRE_REFERENCE_TABLE: FireReferenceRow[] = [
  40000, 55000, 75000, 100000, 150000,
].map((spending) => ({
  annualSpending: formatUsd(spending, 0),
  monthlySpending: `${formatUsd(Math.round(spending / 12), 0)}/mo`,
  leanFireTarget: formatUsd(spending * 0.75 * 25, 0),
  regularFireTarget: formatUsd(spending * 25, 0),
  fatFireTarget: formatUsd(spending * 1.5 * 25, 0),
}));

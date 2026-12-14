// Pure browser-side math for /emergency-fund-calculator (Item #1518).
// Computes 3/6/9/12-month emergency fund targets from 6 essential monthly expense categories,
// tracks current savings progress, and projects months to goal & target date with optional HYSA APY.

export type EmergencyTierMonths = 3 | 6 | 9 | 12;

export interface EmergencyExpenses {
  housing: number; // Rent or mortgage
  groceries: number; // Food & groceries
  utilities: number; // Utilities, phone & internet
  healthInsurance: number; // Health insurance & medical premiums
  transportation: number; // Gas, transit, car insurance
  debtPayments: number; // Minimum debt / loan payments
}

export interface EmergencyFundInput {
  expenses: EmergencyExpenses;
  targetMonths: EmergencyTierMonths;
  currentSavings: number;
  monthlyContribution: number;
  apyPercent: number;
}

export interface ReferenceMonth {
  year: number;
  monthIndex: number; // 0 = Jan, 11 = Dec
}

export interface EmergencyTierProjection {
  months: EmergencyTierMonths;
  targetAmount: number;
  remainingGap: number;
  percentFunded: number;
  monthsToGoal: number | null; // 0 if already funded, null if unreachable
  targetDateLabel: string;
  projectedInterest: number;
  isFunded: boolean;
}

export interface ExpenseBreakdownItem {
  key: keyof EmergencyExpenses;
  label: string;
  amount: number;
  sharePercent: number;
  colorClass: string;
}

export interface EmergencyFundResult {
  valid: boolean;
  error?: string;
  monthlyEssentialExpenses: number;
  annualEssentialExpenses: number;
  targetMonths: EmergencyTierMonths;
  currentSavings: number;
  monthlyContribution: number;
  apyPercent: number;
  monthsCoveredNow: number;
  activeTier: EmergencyTierProjection;
  tiers: EmergencyTierProjection[];
  expenseBreakdown: ExpenseBreakdownItem[];
}

export interface EmergencyFundPreset {
  id: "single-renter" | "family-of-four" | "freelancer-solo";
  label: string;
  tagline: string;
  input: EmergencyFundInput;
}

export const EMERGENCY_FUND_TIERS: readonly EmergencyTierMonths[] = [
  3, 6, 9, 12,
] as const;

export const EMERGENCY_FUND_DISCLAIMER =
  "For informational estimates only — not financial, tax, or investment advice.";

export const EMERGENCY_EXPENSE_FIELDS: ReadonlyArray<{
  key: keyof EmergencyExpenses;
  label: string;
  shortLabel: string;
  helper: string;
  colorClass: string;
}> = [
  {
    key: "housing",
    label: "Housing (Rent / Mortgage)",
    shortLabel: "Housing",
    helper: "Rent, mortgage P&I, property tax & HOA",
    colorClass: "bg-[var(--neon-cyan)]",
  },
  {
    key: "groceries",
    label: "Food & Groceries",
    shortLabel: "Food",
    helper: "Essential household groceries (excluding dining out)",
    colorClass: "bg-emerald-400",
  },
  {
    key: "utilities",
    label: "Utilities & Internet",
    shortLabel: "Utilities",
    helper: "Electric, gas, water, trash, internet & cell phone",
    colorClass: "bg-amber-400",
  },
  {
    key: "healthInsurance",
    label: "Health Insurance & Care",
    shortLabel: "Healthcare",
    helper: "Premiums, COBRA buffer & essential prescriptions",
    colorClass: "bg-pink-400",
  },
  {
    key: "transportation",
    label: "Transportation & Auto",
    shortLabel: "Transport",
    helper: "Gas, transit pass, auto insurance & maintenance",
    colorClass: "bg-indigo-400",
  },
  {
    key: "debtPayments",
    label: "Minimum Debt Payments",
    shortLabel: "Debt",
    helper: "Auto loan, student loan & credit card minimums",
    colorClass: "bg-orange-400",
  },
];

export const EMERGENCY_FUND_PRESETS: EmergencyFundPreset[] = [
  {
    id: "single-renter",
    label: "Single Renter (Metro)",
    tagline: "$3,450/mo bills · $5k saved · $600/mo · 6-mo target",
    input: {
      expenses: {
        housing: 1850,
        groceries: 500,
        utilities: 200,
        healthInsurance: 250,
        transportation: 300,
        debtPayments: 350,
      },
      targetMonths: 6,
      currentSavings: 5000,
      monthlyContribution: 600,
      apyPercent: 4.25,
    },
  },
  {
    id: "family-of-four",
    label: "Suburban Family of 4",
    tagline: "$6,000/mo bills · $12k saved · $1,000/mo · 6-mo target",
    input: {
      expenses: {
        housing: 2600,
        groceries: 1100,
        utilities: 380,
        healthInsurance: 620,
        transportation: 550,
        debtPayments: 750,
      },
      targetMonths: 6,
      currentSavings: 12000,
      monthlyContribution: 1000,
      apyPercent: 4.25,
    },
  },
  {
    id: "freelancer-solo",
    label: "Freelancer / Variable Pay",
    tagline: "$4,100/mo bills · $8k saved · $850/mo · 9-mo target",
    input: {
      expenses: {
        housing: 2100,
        groceries: 600,
        utilities: 240,
        healthInsurance: 480,
        transportation: 280,
        debtPayments: 400,
      },
      targetMonths: 9,
      currentSavings: 8000,
      monthlyContribution: 850,
      apyPercent: 4.5,
    },
  },
];

export const DEFAULT_EMERGENCY_FUND_INPUT: EmergencyFundInput =
  EMERGENCY_FUND_PRESETS[0].input;

export interface EmergencyBenchmarkRow {
  profile: string;
  recommendedMonths: string;
  sampleMonthlyBills: string;
  targetRange: string;
  rationale: string;
}

export const EMERGENCY_FUND_BENCHMARK_TABLE: EmergencyBenchmarkRow[] = [
  {
    profile: "Dual-Income Household (Stable W-2)",
    recommendedMonths: "3 – 6 months",
    sampleMonthlyBills: "$5,000 / mo",
    targetRange: "$15,000 – $30,000",
    rationale: "Second paycheck reduces full-income shock during a job search",
  },
  {
    profile: "Single Earner / Renters",
    recommendedMonths: "6 months",
    sampleMonthlyBills: "$3,500 / mo",
    targetRange: "$21,000",
    rationale: "Covers lease obligations plus 4–6 months of US job-search runway",
  },
  {
    profile: "Single-Income Family with Kids",
    recommendedMonths: "6 – 9 months",
    sampleMonthlyBills: "$6,000 / mo",
    targetRange: "$36,000 – $54,000",
    rationale: "Higher fixed mortgage, childcare & COBRA health-coverage risk",
  },
  {
    profile: "Freelancers, Commission & Small Business",
    recommendedMonths: "9 – 12 months",
    sampleMonthlyBills: "$4,200 / mo",
    targetRange: "$37,800 – $50,400",
    rationale: "Buffers seasonal revenue swings and self-funded benefits",
  },
  {
    profile: "Near-Retirees (Cash Bucket)",
    recommendedMonths: "12 months",
    sampleMonthlyBills: "$5,500 / mo",
    targetRange: "$66,000",
    rationale: "Prevents selling equities at a loss during market drawdowns",
  },
];

const MONTH_ABBR = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MAX_SIMULATION_MONTHS = 1200; // 100-year cap

function sanitizeNonNegative(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function getDefaultReferenceMonth(): ReferenceMonth {
  const now = new Date();
  return {
    year: now.getUTCFullYear(),
    monthIndex: now.getUTCMonth(),
  };
}

export function formatTargetMonth(
  monthsAhead: number,
  ref: ReferenceMonth,
): string {
  const totalMonths = ref.year * 12 + ref.monthIndex + monthsAhead;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonthIndex = ((totalMonths % 12) + 12) % 12;
  return `${MONTH_ABBR[targetMonthIndex]} ${targetYear}`;
}

export function simulateMonthsToTarget(
  currentSavings: number,
  targetAmount: number,
  monthlyContribution: number,
  apyPercent: number,
): { months: number | null; interestEarned: number } {
  if (targetAmount <= 0 || currentSavings >= targetAmount) {
    return { months: 0, interestEarned: 0 };
  }

  const safeMonthly = sanitizeNonNegative(monthlyContribution);
  const safeApy = Math.min(25, sanitizeNonNegative(apyPercent));
  const monthlyRate = safeApy / 100 / 12;

  if (safeMonthly <= 0 && (monthlyRate <= 0 || currentSavings <= 0)) {
    return { months: null, interestEarned: 0 };
  }

  // Exact linear math when APY is 0%
  if (monthlyRate <= 0) {
    const gap = targetAmount - currentSavings;
    const months = Math.ceil(gap / safeMonthly);
    return {
      months: months <= MAX_SIMULATION_MONTHS ? months : null,
      interestEarned: 0,
    };
  }

  let balance = currentSavings;
  let interestEarned = 0;

  for (let month = 1; month <= MAX_SIMULATION_MONTHS; month++) {
    const interest = balance * monthlyRate;
    interestEarned += interest;
    balance += interest + safeMonthly;
    if (balance >= targetAmount - 0.005) {
      return { months: month, interestEarned };
    }
  }

  return { months: null, interestEarned };
}

export function calculateEmergencyFund(
  rawInput: EmergencyFundInput,
  ref: ReferenceMonth = getDefaultReferenceMonth(),
): EmergencyFundResult {
  const expenses: EmergencyExpenses = {
    housing: sanitizeNonNegative(rawInput.expenses.housing),
    groceries: sanitizeNonNegative(rawInput.expenses.groceries),
    utilities: sanitizeNonNegative(rawInput.expenses.utilities),
    healthInsurance: sanitizeNonNegative(rawInput.expenses.healthInsurance),
    transportation: sanitizeNonNegative(rawInput.expenses.transportation),
    debtPayments: sanitizeNonNegative(rawInput.expenses.debtPayments),
  };

  const targetMonths: EmergencyTierMonths = EMERGENCY_FUND_TIERS.includes(
    rawInput.targetMonths,
  )
    ? rawInput.targetMonths
    : 6;
  const currentSavings = sanitizeNonNegative(rawInput.currentSavings);
  const monthlyContribution = sanitizeNonNegative(rawInput.monthlyContribution);
  const apyPercent = Math.min(25, sanitizeNonNegative(rawInput.apyPercent));

  const monthlyEssentialExpenses =
    expenses.housing +
    expenses.groceries +
    expenses.utilities +
    expenses.healthInsurance +
    expenses.transportation +
    expenses.debtPayments;

  const expenseBreakdown: ExpenseBreakdownItem[] = EMERGENCY_EXPENSE_FIELDS.map(
    (field) => {
      const amount = expenses[field.key];
      const sharePercent =
        monthlyEssentialExpenses > 0
          ? (amount / monthlyEssentialExpenses) * 100
          : 0;
      return {
        key: field.key,
        label: field.shortLabel,
        amount,
        sharePercent,
        colorClass: field.colorClass,
      };
    },
  );

  if (monthlyEssentialExpenses <= 0) {
    const emptyTiers: EmergencyTierProjection[] = EMERGENCY_FUND_TIERS.map(
      (m) => ({
        months: m,
        targetAmount: 0,
        remainingGap: 0,
        percentFunded: 0,
        monthsToGoal: null,
        targetDateLabel: "—",
        projectedInterest: 0,
        isFunded: false,
      }),
    );
    return {
      valid: false,
      error:
        "Enter at least one monthly essential living expense greater than $0 to calculate your emergency fund targets.",
      monthlyEssentialExpenses: 0,
      annualEssentialExpenses: 0,
      targetMonths,
      currentSavings,
      monthlyContribution,
      apyPercent,
      monthsCoveredNow: 0,
      activeTier: emptyTiers[1],
      tiers: emptyTiers,
      expenseBreakdown,
    };
  }

  const tiers: EmergencyTierProjection[] = EMERGENCY_FUND_TIERS.map((m) => {
    const targetAmount = monthlyEssentialExpenses * m;
    const remainingGap = Math.max(0, targetAmount - currentSavings);
    const percentFunded = Math.min(100, (currentSavings / targetAmount) * 100);
    const isFunded = remainingGap <= 0;
    const sim = simulateMonthsToTarget(
      currentSavings,
      targetAmount,
      monthlyContribution,
      apyPercent,
    );
    const targetDateLabel = isFunded
      ? "Funded Now"
      : sim.months !== null
        ? formatTargetMonth(sim.months, ref)
        : "Add monthly deposit";
    return {
      months: m,
      targetAmount,
      remainingGap,
      percentFunded,
      monthsToGoal: sim.months,
      targetDateLabel,
      projectedInterest: sim.interestEarned,
      isFunded,
    };
  });

  const activeTier =
    tiers.find((t) => t.months === targetMonths) ?? tiers[1];

  return {
    valid: true,
    monthlyEssentialExpenses,
    annualEssentialExpenses: monthlyEssentialExpenses * 12,
    targetMonths,
    currentSavings,
    monthlyContribution,
    apyPercent,
    monthsCoveredNow: currentSavings / monthlyEssentialExpenses,
    activeTier,
    tiers,
    expenseBreakdown,
  };
}

export function formatUsd(value: number, decimals = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  const sign = safe < 0 ? "-" : "";
  return `${sign}$${Math.abs(safe).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatMonthsDuration(months: number | null): string {
  if (months === null) return "Not reachable yet";
  if (months === 0) return "0 months (Funded)";
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (years === 0) {
    return `${months} ${months === 1 ? "month" : "months"}`;
  }
  if (remMonths === 0) {
    return `${months} mo (${years} ${years === 1 ? "yr" : "yrs"})`;
  }
  return `${months} mo (${years}y ${remMonths}m)`;
}

export function formatEmergencyFundSummary(
  result: EmergencyFundResult,
): string {
  const tierLines = result.tiers.map(
    (t) =>
      `  • ${t.months}-Month Target: ${formatUsd(t.targetAmount)} (${t.isFunded ? "Funded" : `${formatUsd(t.remainingGap)} left · ${formatMonthsDuration(t.monthsToGoal)} · ${t.targetDateLabel}`})`,
  );

  const lines = [
    "Emergency Fund Calculator Summary",
    `Monthly Essential Expenses: ${formatUsd(result.monthlyEssentialExpenses)}/mo`,
    `Current Emergency Savings: ${formatUsd(result.currentSavings)} (${result.monthsCoveredNow.toFixed(1)} months covered)`,
    `Monthly Savings Contribution: ${formatUsd(result.monthlyContribution)}/mo${result.apyPercent > 0 ? ` at ${result.apyPercent.toFixed(2)}% HYSA APY` : ""}`,
    `Selected Goal (${result.activeTier.months} Months): ${formatUsd(result.activeTier.targetAmount)} — ${result.activeTier.isFunded ? "Fully Funded" : `${formatMonthsDuration(result.activeTier.monthsToGoal)} (Target: ${result.activeTier.targetDateLabel})`}`,
    "All Emergency Fund Milestones:",
    ...tierLines,
    EMERGENCY_FUND_DISCLAIMER,
    "https://randomtopics.app/emergency-fund-calculator",
  ];
  return lines.join("\n");
}

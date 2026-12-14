export type DebtCategory = "credit-card" | "auto-loan" | "student-loan" | "personal-loan";

export interface DebtItemInput {
  id: string;
  name: string;
  category: DebtCategory;
  balance: number;
  aprPercent: number;
  minPayment: number;
}

export interface DebtSnowballInput {
  debts: DebtItemInput[];
  extraMonthlyBudget: number;
}

export type PayoffStrategy = "snowball" | "avalanche" | "minimum-only";

export interface DebtPayoffMilestone {
  id: string;
  name: string;
  category: DebtCategory;
  startingBalance: number;
  aprPercent: number;
  minPayment: number;
  payoffMonth: number;
  interestPaid: number;
  totalPaid: number;
}

export interface StrategyMonthPoint {
  month: number;
  snowballBalance: number;
  avalancheBalance: number;
}

export interface StrategyResult {
  strategy: PayoffStrategy;
  valid: boolean;
  stalled: boolean;
  months: number;
  totalInterest: number;
  totalPaid: number;
  payoffDateLabel: string;
  milestones: DebtPayoffMilestone[];
  monthlyBalances: number[];
}

export interface DebtSnowballResult {
  valid: boolean;
  error?: string;
  debtCount: number;
  totalDebt: number;
  totalMinimumPayment: number;
  totalMonthlyBudget: number;
  weightedAvgAprPercent: number;
  extraMonthlyBudget: number;
  snowball: StrategyResult;
  avalanche: StrategyResult;
  minimumOnly: StrategyResult;
  /** Positive means Avalanche saves more interest than Snowball */
  avalancheInterestSavingsVsSnowball: number;
  /** Positive means Avalanche finishes sooner than Snowball */
  avalancheMonthsSavedVsSnowball: number;
  /** Faster/cheaper strategy label */
  lowerInterestStrategy: "avalanche" | "snowball" | "tie";
  /** Interest saved by Snowball vs paying only minimums */
  snowballInterestSavingsVsMin: number;
  /** Interest saved by Avalanche vs paying only minimums */
  avalancheInterestSavingsVsMin: number;
  /** Months saved by Snowball vs paying only minimums */
  snowballMonthsSavedVsMin: number;
  /** Months saved by Avalanche vs paying only minimums */
  avalancheMonthsSavedVsMin: number;
  chartPoints: StrategyMonthPoint[];
}

export interface DebtSnowballPreset {
  id: "us-household-mix" | "three-card-stack" | "recent-grad-paydown";
  label: string;
  tagline: string;
  input: DebtSnowballInput;
}

export interface DebtSnowballBenchmarkRow {
  extraBudgetLabel: string;
  snowballTime: string;
  snowballInterest: string;
  avalancheTime: string;
  avalancheInterest: string;
  avalancheSavings: string;
}

export const DEBT_CATEGORY_LABELS: Record<DebtCategory, string> = {
  "credit-card": "Credit Card",
  "auto-loan": "Auto Loan",
  "student-loan": "Student Loan",
  "personal-loan": "Personal / Other",
};

export const DEBT_SNOWBALL_DISCLAIMER =
  "For informational estimates only — not financial, credit, or debt-counseling advice. Assumes fixed APRs, on-time payments, and no new charges.";

const MAX_MONTHS = 600; // 50-year cap prevents infinite loops on negative amortization

export const DEBT_SNOWBALL_PRESETS: DebtSnowballPreset[] = [
  {
    id: "us-household-mix",
    label: "US Household Mix",
    tagline: "Card + Auto + Student · +$300/mo extra",
    input: {
      extraMonthlyBudget: 300,
      debts: [
        {
          id: "d1",
          name: "Visa Rewards Card",
          category: "credit-card",
          balance: 6200,
          aprPercent: 22.99,
          minPayment: 180,
        },
        {
          id: "d2",
          name: "Auto Loan (SUV)",
          category: "auto-loan",
          balance: 14500,
          aprPercent: 6.9,
          minPayment: 340,
        },
        {
          id: "d3",
          name: "Federal Student Loan",
          category: "student-loan",
          balance: 18000,
          aprPercent: 5.5,
          minPayment: 210,
        },
        {
          id: "d4",
          name: "Store Credit Card",
          category: "credit-card",
          balance: 2400,
          aprPercent: 18.49,
          minPayment: 75,
        },
      ],
    },
  },
  {
    id: "three-card-stack",
    label: "3-Card Credit Stack",
    tagline: "Store 28.99% + Visa + Travel · +$250/mo",
    input: {
      extraMonthlyBudget: 250,
      debts: [
        {
          id: "c1",
          name: "Retail Store Card",
          category: "credit-card",
          balance: 1800,
          aprPercent: 19.99,
          minPayment: 65,
        },
        {
          id: "c2",
          name: "Cashback Visa",
          category: "credit-card",
          balance: 5400,
          aprPercent: 26.99,
          minPayment: 165,
        },
        {
          id: "c3",
          name: "Travel Rewards Card",
          category: "credit-card",
          balance: 8900,
          aprPercent: 22.49,
          minPayment: 250,
        },
      ],
    },
  },
  {
    id: "recent-grad-paydown",
    label: "Recent Grad Paydown",
    tagline: "Card + Car + Student Loans · +$400/mo",
    input: {
      extraMonthlyBudget: 400,
      debts: [
        {
          id: "g1",
          name: "Starter Credit Card",
          category: "credit-card",
          balance: 2800,
          aprPercent: 21.99,
          minPayment: 85,
        },
        {
          id: "g2",
          name: "Used Car Loan",
          category: "auto-loan",
          balance: 9800,
          aprPercent: 7.49,
          minPayment: 245,
        },
        {
          id: "g3",
          name: "Private Student Loan",
          category: "student-loan",
          balance: 12500,
          aprPercent: 9.25,
          minPayment: 175,
        },
        {
          id: "g4",
          name: "Federal Student Loan",
          category: "student-loan",
          balance: 16000,
          aprPercent: 5.05,
          minPayment: 185,
        },
      ],
    },
  },
];

export const DEFAULT_DEBT_SNOWBALL_INPUT: DebtSnowballInput =
  DEBT_SNOWBALL_PRESETS[0].input;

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

export function formatMonthsDuration(months: number): string {
  if (!Number.isFinite(months) || months <= 0) return "0 months";
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (years === 0) return `${rem} mo`;
  if (rem === 0) return `${years} ${years === 1 ? "yr" : "yrs"}`;
  return `${years}y ${rem}m`;
}

function estimatePayoffDateLabel(months: number, baseYear = 2026, baseMonthIndex = 11): string {
  if (!Number.isFinite(months) || months <= 0) return "Paid off now";
  const totalMonths = baseMonthIndex + months;
  const targetYear = baseYear + Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${monthNames[targetMonth]} ${targetYear}`;
}

function simulateStrategy(
  debts: DebtItemInput[],
  extraMonthlyBudget: number,
  strategy: PayoffStrategy,
): StrategyResult {
  const activeDebts = debts
    .filter((d) => d.balance > 0)
    .map((d) => ({
      ...d,
      remaining: d.balance,
      interestPaid: 0,
      totalPaid: 0,
      payoffMonth: 0,
    }));

  if (activeDebts.length === 0) {
    return {
      strategy,
      valid: true,
      stalled: false,
      months: 0,
      totalInterest: 0,
      totalPaid: 0,
      payoffDateLabel: "Paid off now",
      milestones: [],
      monthlyBalances: [0],
    };
  }

  // Fixed monthly pool: sum of all initial minimums + extraMonthlyBudget (for snowball/avalanche).
  // When a debt hits $0 under snowball/avalanche, its freed minimum rolls into the remaining target debt.
  // Under minimum-only, each debt only receives its own minPayment (no rollover, no extra budget).
  const totalMinimums = activeDebts.reduce((s, d) => s + d.minPayment, 0);
  const targetMonthlyPool =
    strategy === "minimum-only" ? totalMinimums : totalMinimums + extraMonthlyBudget;

  const monthlyBalances: number[] = [
    round2(activeDebts.reduce((s, d) => s + d.remaining, 0)),
  ];

  let month = 0;
  let stalled = false;

  while (month < MAX_MONTHS && activeDebts.some((d) => d.remaining > 0.005)) {
    month += 1;

    // 1. Accrue monthly interest on every open debt
    let monthInterestTotal = 0;
    for (const d of activeDebts) {
      if (d.remaining <= 0.005) continue;
      const monthlyRate = d.aprPercent / 100 / 12;
      const interest = d.remaining * monthlyRate;
      d.remaining += interest;
      d.interestPaid += interest;
      monthInterestTotal += interest;
    }

    // 2. Pay required minimum on every open debt
    let spentThisMonth = 0;
    for (const d of activeDebts) {
      if (d.remaining <= 0.005) continue;
      const payment = Math.min(d.remaining, d.minPayment);
      d.remaining -= payment;
      d.totalPaid += payment;
      spentThisMonth += payment;
      if (d.remaining <= 0.005) {
        d.remaining = 0;
        if (d.payoffMonth === 0) d.payoffMonth = month;
      }
    }

    // 3. Apply remaining budget (extra budget + rolled-over minimums) by strategy order
    if (strategy !== "minimum-only") {
      let remainingExtra = Math.max(0, targetMonthlyPool - spentThisMonth);
      if (remainingExtra > 0.005) {
        const candidates = activeDebts
          .filter((d) => d.remaining > 0.005)
          .sort((a, b) => {
            if (strategy === "snowball") {
              // Lowest remaining balance first; tie-break by highest APR
              if (Math.abs(a.remaining - b.remaining) > 0.01) {
                return a.remaining - b.remaining;
              }
              return b.aprPercent - a.aprPercent;
            }
            // Avalanche: highest APR first; tie-break by lowest balance
            if (Math.abs(b.aprPercent - a.aprPercent) > 0.0001) {
              return b.aprPercent - a.aprPercent;
            }
            return a.remaining - b.remaining;
          });

        for (const target of candidates) {
          if (remainingExtra <= 0.005) break;
          const extraApplied = Math.min(target.remaining, remainingExtra);
          target.remaining -= extraApplied;
          target.totalPaid += extraApplied;
          remainingExtra -= extraApplied;
          spentThisMonth += extraApplied;
          if (target.remaining <= 0.005) {
            target.remaining = 0;
            if (target.payoffMonth === 0) target.payoffMonth = month;
          }
        }
      }
    }

    const totalRemaining = activeDebts.reduce((s, d) => s + d.remaining, 0);
    monthlyBalances.push(round2(totalRemaining));

    // Guard against negative amortization / stalled budget
    if (month === 1 && spentThisMonth <= monthInterestTotal && totalRemaining >= monthlyBalances[0]) {
      stalled = true;
      break;
    }
  }

  if (activeDebts.some((d) => d.remaining > 0.01)) {
    stalled = true;
  }

  const totalInterest = round2(
    activeDebts.reduce((s, d) => s + d.interestPaid, 0),
  );
  const totalPaid = round2(activeDebts.reduce((s, d) => s + d.totalPaid, 0));

  const milestones: DebtPayoffMilestone[] = activeDebts
    .map((d) => ({
      id: d.id,
      name: d.name.trim() || DEBT_CATEGORY_LABELS[d.category],
      category: d.category,
      startingBalance: round2(d.balance),
      aprPercent: d.aprPercent,
      minPayment: round2(d.minPayment),
      payoffMonth: d.payoffMonth || month,
      interestPaid: round2(d.interestPaid),
      totalPaid: round2(d.totalPaid),
    }))
    .sort((a, b) => a.payoffMonth - b.payoffMonth || a.startingBalance - b.startingBalance);

  return {
    strategy,
    valid: !stalled,
    stalled,
    months: stalled ? MAX_MONTHS : month,
    totalInterest,
    totalPaid,
    payoffDateLabel: stalled ? "50+ yrs (raise payment)" : estimatePayoffDateLabel(month),
    milestones,
    monthlyBalances,
  };
}

export function calculateDebtSnowball(
  input: DebtSnowballInput,
): DebtSnowballResult {
  const emptyStrategy = (strategy: PayoffStrategy): StrategyResult => ({
    strategy,
    valid: false,
    stalled: false,
    months: 0,
    totalInterest: 0,
    totalPaid: 0,
    payoffDateLabel: "—",
    milestones: [],
    monthlyBalances: [0],
  });

  if (!Array.isArray(input.debts) || input.debts.length === 0) {
    return {
      valid: false,
      error: "Add at least one debt to compare Snowball vs. Avalanche.",
      debtCount: 0,
      totalDebt: 0,
      totalMinimumPayment: 0,
      totalMonthlyBudget: 0,
      weightedAvgAprPercent: 0,
      extraMonthlyBudget: 0,
      snowball: emptyStrategy("snowball"),
      avalanche: emptyStrategy("avalanche"),
      minimumOnly: emptyStrategy("minimum-only"),
      avalancheInterestSavingsVsSnowball: 0,
      avalancheMonthsSavedVsSnowball: 0,
      lowerInterestStrategy: "tie",
      snowballInterestSavingsVsMin: 0,
      avalancheInterestSavingsVsMin: 0,
      snowballMonthsSavedVsMin: 0,
      avalancheMonthsSavedVsMin: 0,
      chartPoints: [],
    };
  }

  if (!Number.isFinite(input.extraMonthlyBudget) || input.extraMonthlyBudget < 0) {
    return {
      valid: false,
      error: "Extra monthly budget must be $0 or greater.",
      debtCount: input.debts.length,
      totalDebt: 0,
      totalMinimumPayment: 0,
      totalMonthlyBudget: 0,
      weightedAvgAprPercent: 0,
      extraMonthlyBudget: 0,
      snowball: emptyStrategy("snowball"),
      avalanche: emptyStrategy("avalanche"),
      minimumOnly: emptyStrategy("minimum-only"),
      avalancheInterestSavingsVsSnowball: 0,
      avalancheMonthsSavedVsSnowball: 0,
      lowerInterestStrategy: "tie",
      snowballInterestSavingsVsMin: 0,
      avalancheInterestSavingsVsMin: 0,
      snowballMonthsSavedVsMin: 0,
      avalancheMonthsSavedVsMin: 0,
      chartPoints: [],
    };
  }

  for (const d of input.debts) {
    if (
      !Number.isFinite(d.balance) ||
      d.balance < 0 ||
      !Number.isFinite(d.aprPercent) ||
      d.aprPercent < 0 ||
      d.aprPercent > 100 ||
      !Number.isFinite(d.minPayment) ||
      d.minPayment < 0
    ) {
      return {
        valid: false,
        error: "Balances, APRs (0%–100%), and minimum payments must be valid non-negative numbers.",
        debtCount: input.debts.length,
        totalDebt: 0,
        totalMinimumPayment: 0,
        totalMonthlyBudget: 0,
        weightedAvgAprPercent: 0,
        extraMonthlyBudget: input.extraMonthlyBudget,
        snowball: emptyStrategy("snowball"),
        avalanche: emptyStrategy("avalanche"),
        minimumOnly: emptyStrategy("minimum-only"),
        avalancheInterestSavingsVsSnowball: 0,
        avalancheMonthsSavedVsSnowball: 0,
        lowerInterestStrategy: "tie",
        snowballInterestSavingsVsMin: 0,
        avalancheInterestSavingsVsMin: 0,
        snowballMonthsSavedVsMin: 0,
        avalancheMonthsSavedVsMin: 0,
        chartPoints: [],
      };
    }
  }

  const totalDebt = round2(input.debts.reduce((s, d) => s + d.balance, 0));
  const totalMinimumPayment = round2(
    input.debts.reduce((s, d) => s + d.minPayment, 0),
  );
  const totalMonthlyBudget = round2(totalMinimumPayment + input.extraMonthlyBudget);
  const weightedAvgAprPercent =
    totalDebt > 0
      ? round2(
          input.debts.reduce((s, d) => s + d.balance * d.aprPercent, 0) /
            totalDebt,
        )
      : 0;

  const snowball = simulateStrategy(
    input.debts,
    input.extraMonthlyBudget,
    "snowball",
  );
  const avalanche = simulateStrategy(
    input.debts,
    input.extraMonthlyBudget,
    "avalanche",
  );
  const minimumOnly = simulateStrategy(input.debts, 0, "minimum-only");

  const valid = snowball.valid && avalanche.valid;
  const avalancheInterestSavingsVsSnowball = round2(
    snowball.totalInterest - avalanche.totalInterest,
  );
  const avalancheMonthsSavedVsSnowball = snowball.months - avalanche.months;
  const lowerInterestStrategy: "avalanche" | "snowball" | "tie" =
    avalancheInterestSavingsVsSnowball > 0.5
      ? "avalanche"
      : avalancheInterestSavingsVsSnowball < -0.5
        ? "snowball"
        : "tie";

  const snowballInterestSavingsVsMin = minimumOnly.valid
    ? round2(Math.max(0, minimumOnly.totalInterest - snowball.totalInterest))
    : 0;
  const avalancheInterestSavingsVsMin = minimumOnly.valid
    ? round2(Math.max(0, minimumOnly.totalInterest - avalanche.totalInterest))
    : 0;
  const snowballMonthsSavedVsMin = minimumOnly.valid
    ? Math.max(0, minimumOnly.months - snowball.months)
    : 0;
  const avalancheMonthsSavedVsMin = minimumOnly.valid
    ? Math.max(0, minimumOnly.months - avalanche.months)
    : 0;

  const maxLen = Math.max(
    snowball.monthlyBalances.length,
    avalanche.monthlyBalances.length,
  );
  const chartPoints: StrategyMonthPoint[] = [];
  for (let m = 0; m < maxLen; m += 1) {
    chartPoints.push({
      month: m,
      snowballBalance:
        snowball.monthlyBalances[m] ??
        snowball.monthlyBalances[snowball.monthlyBalances.length - 1] ??
        0,
      avalancheBalance:
        avalanche.monthlyBalances[m] ??
        avalanche.monthlyBalances[avalanche.monthlyBalances.length - 1] ??
        0,
    });
  }

  return {
    valid,
    error: valid
      ? undefined
      : "Your monthly payments are too low to cover monthly interest charges. Increase minimum payments or your extra monthly budget.",
    debtCount: input.debts.filter((d) => d.balance > 0).length,
    totalDebt,
    totalMinimumPayment,
    totalMonthlyBudget,
    weightedAvgAprPercent,
    extraMonthlyBudget: round2(input.extraMonthlyBudget),
    snowball,
    avalanche,
    minimumOnly,
    avalancheInterestSavingsVsSnowball,
    avalancheMonthsSavedVsSnowball,
    lowerInterestStrategy,
    snowballInterestSavingsVsMin,
    avalancheInterestSavingsVsMin,
    snowballMonthsSavedVsMin,
    avalancheMonthsSavedVsMin,
    chartPoints,
  };
}

export function formatDebtSnowballSummary(result: DebtSnowballResult): string {
  if (!result.valid) {
    return `Debt Snowball vs. Avalanche Summary\nStatus: ${result.error || "Invalid input"}\nhttps://randomtopics.app/debt-snowball-calculator`;
  }
  const diffLine =
    result.avalancheInterestSavingsVsSnowball > 0.5
      ? `Avalanche Interest Savings vs. Snowball: ${formatUsd(result.avalancheInterestSavingsVsSnowball, 2)} (${result.avalancheMonthsSavedVsSnowball} mo faster)`
      : result.avalancheInterestSavingsVsSnowball < -0.5
        ? `Snowball Interest Savings vs. Avalanche: ${formatUsd(Math.abs(result.avalancheInterestSavingsVsSnowball), 2)}`
        : "Snowball & Avalanche tie on total interest for these debts.";

  return [
    "US Debt Snowball vs. Debt Avalanche Summary",
    `Debts: ${result.debtCount} | Total Debt: ${formatUsd(result.totalDebt, 2)} | Weighted Avg APR: ${result.weightedAvgAprPercent.toFixed(2)}%`,
    `Monthly Budget: ${formatUsd(result.totalMonthlyBudget, 2)} (${formatUsd(result.totalMinimumPayment, 2)} mins + ${formatUsd(result.extraMonthlyBudget, 2)} extra)`,
    `Debt Snowball (Smallest Balance First): ${result.snowball.months} months (${formatMonthsDuration(result.snowball.months)}, ${result.snowball.payoffDateLabel}) | Interest: ${formatUsd(result.snowball.totalInterest, 2)}`,
    `Debt Avalanche (Highest APR First): ${result.avalanche.months} months (${formatMonthsDuration(result.avalanche.months)}, ${result.avalanche.payoffDateLabel}) | Interest: ${formatUsd(result.avalanche.totalInterest, 2)}`,
    diffLine,
    result.minimumOnly.valid
      ? `Extra Budget Impact vs. Minimums Only: Save ${formatUsd(result.avalancheInterestSavingsVsMin, 2)} & ${result.avalancheMonthsSavedVsMin} months with Avalanche`
      : "",
    DEBT_SNOWBALL_DISCLAIMER,
    "https://randomtopics.app/debt-snowball-calculator",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildDebtPayoffCsv(result: DebtSnowballResult): string {
  if (!result.valid) return "";
  const lines = [
    "Strategy,Payoff Order,Debt Name,Category,Starting Balance,APR %,Min Payment,Payoff Month,Interest Paid,Total Paid",
  ];
  for (const [label, strat] of [
    ["Snowball", result.snowball],
    ["Avalanche", result.avalanche],
  ] as const) {
    strat.milestones.forEach((m, idx) => {
      const safeName = `"${m.name.replace(/"/g, '""')}"`;
      lines.push(
        `${label},${idx + 1},${safeName},${DEBT_CATEGORY_LABELS[m.category]},${m.startingBalance.toFixed(2)},${m.aprPercent.toFixed(2)},${m.minPayment.toFixed(2)},${m.payoffMonth},${m.interestPaid.toFixed(2)},${m.totalPaid.toFixed(2)}`,
      );
    });
  }
  return `${lines.join("\n")}\n`;
}

// Precomputed SSR benchmark table using US Household Mix preset across extra budget levels
export const DEBT_SNOWBALL_BENCHMARK_TABLE: DebtSnowballBenchmarkRow[] = [
  0, 100, 300, 500, 800,
].map((extra) => {
  const res = calculateDebtSnowball({
    debts: DEFAULT_DEBT_SNOWBALL_INPUT.debts,
    extraMonthlyBudget: extra,
  });
  return {
    extraBudgetLabel: extra === 0 ? "+$0/mo (Rollover mins)" : `+$${extra}/mo`,
    snowballTime: `${res.snowball.months} mo (${formatMonthsDuration(res.snowball.months)})`,
    snowballInterest: formatUsd(res.snowball.totalInterest, 0),
    avalancheTime: `${res.avalanche.months} mo (${formatMonthsDuration(res.avalanche.months)})`,
    avalancheInterest: formatUsd(res.avalanche.totalInterest, 0),
    avalancheSavings:
      res.avalancheInterestSavingsVsSnowball > 0.5
        ? `Save ${formatUsd(res.avalancheInterestSavingsVsSnowball, 0)}`
        : "$0 (Tie)",
  };
});

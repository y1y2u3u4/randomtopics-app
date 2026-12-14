// US Mortgage Refinance Calculator pure logic — Monthly Savings, Break-Even Months & Net Lifetime Interest.
// Zero AI, 100% browser-side.

export interface RefinanceInput {
  currentBalance: number;
  currentRatePercent: number;
  remainingYears: number;
  newRatePercent: number;
  newTermYears: number;
  closingCosts: number;
  rollClosingCostsIntoLoan?: boolean;
}

export interface RefinanceRateRow {
  rateLabel: string;
  rateDropLabel: string;
  newRatePercent: number;
  newMonthlyPI: number;
  monthlySavings: number;
  breakEvenMonths: number | null;
  netLifetimeSavings: number;
}

export interface RefinanceResult {
  valid: boolean;
  error?: string;
  currentBalance: number;
  currentRatePercent: number;
  remainingYears: number;
  remainingMonths: number;
  newRatePercent: number;
  newTermYears: number;
  newTermMonths: number;
  closingCosts: number;
  rollClosingCostsIntoLoan: boolean;
  upfrontClosingCosts: number;
  newLoanBalance: number;
  rateDropPercent: number;
  currentMonthlyPI: number;
  newMonthlyPI: number;
  monthlySavings: number;
  annualSavings: number;
  breakEvenMonths: number | null;
  exactBreakEvenMonths: number | null;
  currentTotalRemainingPayments: number;
  currentTotalRemainingInterest: number;
  newTotalPayments: number;
  newTotalInterest: number;
  newTotalCostWithClosing: number;
  grossInterestSaved: number;
  netLifetimeSavings: number;
  fiveYearNetSavings: number;
  rateSensitivityRows: RefinanceRateRow[];
}

export interface RefinancePreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  input: RefinanceInput;
}

export const REFI_REMAINING_TERM_CHIPS = [15, 20, 25, 30] as const;
export const REFI_NEW_TERM_CHIPS = [15, 20, 30] as const;
export const REFI_CLOSING_COST_CHIPS = [3000, 4500, 6000, 8000] as const;

export const DEFAULT_REFINANCE_INPUT: RefinanceInput = {
  currentBalance: 360000,
  currentRatePercent: 7.25,
  remainingYears: 27,
  newRatePercent: 6.25,
  newTermYears: 30,
  closingCosts: 4500,
  rollClosingCostsIntoLoan: false,
};

export const REFINANCE_PRESETS: RefinancePreset[] = [
  {
    id: "rate-drop-1pct",
    label: "1% Rate Drop (30-Yr)",
    badge: "-1.00% APR",
    subtitle: "$360k balance · 7.25% (27 yrs) → 6.25% (30 yrs) · $4.5k closing",
    input: {
      currentBalance: 360000,
      currentRatePercent: 7.25,
      remainingYears: 27,
      newRatePercent: 6.25,
      newTermYears: 30,
      closingCosts: 4500,
      rollClosingCostsIntoLoan: false,
    },
  },
  {
    id: "shorten-15yr",
    label: "Refi to 15-Year Fixed",
    badge: "15-Yr Payoff",
    subtitle: "$320k balance · 6.75% (25 yrs) → 5.75% (15 yrs) · $4k closing",
    input: {
      currentBalance: 320000,
      currentRatePercent: 6.75,
      remainingYears: 25,
      newRatePercent: 5.75,
      newTermYears: 15,
      closingCosts: 4000,
      rollClosingCostsIntoLoan: false,
    },
  },
  {
    id: "jumbo-refi",
    label: "High-Balance Rate Cut",
    badge: "-1.25% APR",
    subtitle: "$620k balance · 7.50% (28 yrs) → 6.25% (30 yrs) · $6.5k closing",
    input: {
      currentBalance: 620000,
      currentRatePercent: 7.5,
      remainingYears: 28,
      newRatePercent: 6.25,
      newTermYears: 30,
      closingCosts: 6500,
      rollClosingCostsIntoLoan: false,
    },
  },
];

export const REFINANCE_DISCLAIMER =
  "For informational estimates only — not financial, mortgage, or tax advice. Actual refinance closing costs (typically 2%–5% of loan balance), lender credits, discount points, and APR depend on credit score, LTV, and state recording fees.";

export function formatUsd(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatBreakEvenLabel(months: number | null): string {
  if (months === null) return "No monthly break-even";
  if (months === 0) return "Immediate (0 mos)";
  const yrs = Math.floor(months / 12);
  const rem = months % 12;
  if (yrs === 0) return `${months} mo${months === 1 ? "" : "s"}`;
  if (rem === 0) return `${months} mos (${yrs} yr${yrs === 1 ? "" : "s"})`;
  return `${months} mos (${yrs}y ${rem}m)`;
}

function monthlyAmortizedPayment(
  principal: number,
  monthlyRate: number,
  months: number,
): number {
  if (principal <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return principal * ((monthlyRate * factor) / (factor - 1));
}

function remainingBalanceAfterMonths(
  principal: number,
  monthlyRate: number,
  totalMonths: number,
  elapsedMonths: number,
): number {
  if (elapsedMonths >= totalMonths) return 0;
  if (elapsedMonths <= 0) return principal;
  if (monthlyRate <= 0) {
    return principal * (1 - elapsedMonths / totalMonths);
  }
  const fTotal = Math.pow(1 + monthlyRate, totalMonths);
  const fElapsed = Math.pow(1 + monthlyRate, elapsedMonths);
  return Math.max(0, principal * ((fTotal - fElapsed) / (fTotal - 1)));
}

function evaluateCore(
  currentBalance: number,
  currentRatePercent: number,
  remainingMonths: number,
  newRatePercent: number,
  newTermMonths: number,
  closingCosts: number,
  rollClosingCostsIntoLoan: boolean,
) {
  const currentMonthlyRate = currentRatePercent / 100 / 12;
  const newMonthlyRate = newRatePercent / 100 / 12;

  const currentMonthlyPI = monthlyAmortizedPayment(
    currentBalance,
    currentMonthlyRate,
    remainingMonths,
  );
  const newLoanBalance = rollClosingCostsIntoLoan
    ? currentBalance + closingCosts
    : currentBalance;
  const upfrontClosingCosts = rollClosingCostsIntoLoan ? 0 : closingCosts;
  const newMonthlyPI = monthlyAmortizedPayment(
    newLoanBalance,
    newMonthlyRate,
    newTermMonths,
  );

  const monthlySavings = currentMonthlyPI - newMonthlyPI;
  const exactBreakEvenMonths =
    monthlySavings > 0
      ? closingCosts <= 0
        ? 0
        : closingCosts / monthlySavings
      : null;
  const breakEvenMonths =
    exactBreakEvenMonths === null ? null : Math.ceil(exactBreakEvenMonths);

  const currentTotalRemainingPayments = currentMonthlyPI * remainingMonths;
  const currentTotalRemainingInterest = Math.max(
    0,
    currentTotalRemainingPayments - currentBalance,
  );
  const newTotalPayments = newMonthlyPI * newTermMonths;
  const newTotalInterest = Math.max(0, newTotalPayments - newLoanBalance);
  const newTotalCostWithClosing = newTotalPayments + upfrontClosingCosts;

  const grossInterestSaved = currentTotalRemainingInterest - newTotalInterest;
  const netLifetimeSavings =
    currentTotalRemainingPayments - newTotalCostWithClosing;

  // 5-year total net benefit (cash-flow savings + equity difference - upfront closing costs)
  const horizon = Math.min(60, Math.max(remainingMonths, newTermMonths));
  const oldPaid = currentMonthlyPI * Math.min(horizon, remainingMonths);
  const oldBal = remainingBalanceAfterMonths(
    currentBalance,
    currentMonthlyRate,
    remainingMonths,
    horizon,
  );
  const newPaid =
    newMonthlyPI * Math.min(horizon, newTermMonths) + upfrontClosingCosts;
  const newBal = remainingBalanceAfterMonths(
    newLoanBalance,
    newMonthlyRate,
    newTermMonths,
    horizon,
  );
  const fiveYearNetSavings = oldPaid + oldBal - (newPaid + newBal);

  return {
    newLoanBalance,
    upfrontClosingCosts,
    currentMonthlyPI,
    newMonthlyPI,
    monthlySavings,
    exactBreakEvenMonths,
    breakEvenMonths,
    currentTotalRemainingPayments,
    currentTotalRemainingInterest,
    newTotalPayments,
    newTotalInterest,
    newTotalCostWithClosing,
    grossInterestSaved,
    netLifetimeSavings,
    fiveYearNetSavings,
  };
}

export function calculateRefinance(input: RefinanceInput): RefinanceResult {
  const {
    currentBalance,
    currentRatePercent,
    remainingYears,
    newRatePercent,
    newTermYears,
    closingCosts,
  } = input;
  const rollClosingCostsIntoLoan = Boolean(input.rollClosingCostsIntoLoan);

  const empty: RefinanceResult = {
    valid: false,
    currentBalance,
    currentRatePercent,
    remainingYears,
    remainingMonths: 0,
    newRatePercent,
    newTermYears,
    newTermMonths: 0,
    closingCosts,
    rollClosingCostsIntoLoan,
    upfrontClosingCosts: 0,
    newLoanBalance: 0,
    rateDropPercent: 0,
    currentMonthlyPI: 0,
    newMonthlyPI: 0,
    monthlySavings: 0,
    annualSavings: 0,
    breakEvenMonths: null,
    exactBreakEvenMonths: null,
    currentTotalRemainingPayments: 0,
    currentTotalRemainingInterest: 0,
    newTotalPayments: 0,
    newTotalInterest: 0,
    newTotalCostWithClosing: 0,
    grossInterestSaved: 0,
    netLifetimeSavings: 0,
    fiveYearNetSavings: 0,
    rateSensitivityRows: [],
  };

  if (
    !Number.isFinite(currentBalance) ||
    currentBalance <= 0 ||
    currentBalance > 50_000_000
  ) {
    return {
      ...empty,
      error: "Enter a current mortgage balance between $1 and $50,000,000.",
    };
  }
  if (
    !Number.isFinite(currentRatePercent) ||
    currentRatePercent < 0 ||
    currentRatePercent > 25
  ) {
    return { ...empty, error: "Current interest rate must be between 0% and 25%." };
  }
  if (
    !Number.isFinite(remainingYears) ||
    remainingYears <= 0 ||
    remainingYears > 40
  ) {
    return {
      ...empty,
      error: "Remaining loan term must be between 1 and 40 years.",
    };
  }
  if (
    !Number.isFinite(newRatePercent) ||
    newRatePercent < 0 ||
    newRatePercent > 25
  ) {
    return { ...empty, error: "New interest rate must be between 0% and 25%." };
  }
  if (!Number.isFinite(newTermYears) || newTermYears < 1 || newTermYears > 40) {
    return { ...empty, error: "New loan term must be between 1 and 40 years." };
  }
  if (
    !Number.isFinite(closingCosts) ||
    closingCosts < 0 ||
    closingCosts > 1_000_000
  ) {
    return { ...empty, error: "Closing costs must be $0 or greater." };
  }

  const remainingMonths = Math.max(1, Math.round(remainingYears * 12));
  const newTermMonths = Math.max(1, Math.round(newTermYears * 12));

  const core = evaluateCore(
    currentBalance,
    currentRatePercent,
    remainingMonths,
    newRatePercent,
    newTermMonths,
    closingCosts,
    rollClosingCostsIntoLoan,
  );

  const drops = [0.5, 0.75, 1.0, 1.25, 1.5];
  const rateSensitivityRows: RefinanceRateRow[] = drops
    .map((drop) => Math.max(0.25, Number((currentRatePercent - drop).toFixed(3))))
    .filter((rate, idx, arr) => arr.indexOf(rate) === idx)
    .map((candidateRate) => {
      const sim = evaluateCore(
        currentBalance,
        currentRatePercent,
        remainingMonths,
        candidateRate,
        newTermMonths,
        closingCosts,
        rollClosingCostsIntoLoan,
      );
      const actualDrop = currentRatePercent - candidateRate;
      return {
        rateLabel: `${candidateRate.toFixed(2)}%`,
        rateDropLabel: `-${actualDrop.toFixed(2)}%`,
        newRatePercent: candidateRate,
        newMonthlyPI: sim.newMonthlyPI,
        monthlySavings: sim.monthlySavings,
        breakEvenMonths: sim.breakEvenMonths,
        netLifetimeSavings: sim.netLifetimeSavings,
      };
    });

  return {
    valid: true,
    currentBalance,
    currentRatePercent,
    remainingYears,
    remainingMonths,
    newRatePercent,
    newTermYears,
    newTermMonths,
    closingCosts,
    rollClosingCostsIntoLoan,
    rateDropPercent: currentRatePercent - newRatePercent,
    annualSavings: core.monthlySavings * 12,
    ...core,
    rateSensitivityRows,
  };
}

export function formatRefinanceSummary(result: RefinanceResult): string {
  if (!result.valid) return "Invalid refinance inputs.";
  const monthlyLine =
    result.monthlySavings >= 0
      ? `Monthly Savings: ${formatUsd(result.monthlySavings, 2)}/mo (${formatUsd(result.annualSavings, 0)}/yr)`
      : `Monthly Payment Change: +${formatUsd(Math.abs(result.monthlySavings), 2)}/mo (shorter payoff term)`;
  return [
    "US Mortgage Refinance Calculator Summary",
    `Current Loan: ${formatUsd(result.currentBalance)} @ ${result.currentRatePercent.toFixed(3)}% (${result.remainingYears} yrs left) → ${formatUsd(result.currentMonthlyPI, 2)}/mo`,
    `New Loan: ${formatUsd(result.newLoanBalance)} @ ${result.newRatePercent.toFixed(3)}% (${result.newTermYears} yrs) → ${formatUsd(result.newMonthlyPI, 2)}/mo`,
    `Closing Costs: ${formatUsd(result.closingCosts)} (${result.rollClosingCostsIntoLoan ? "rolled into loan" : "paid upfront"})`,
    `${monthlyLine} | Break-Even: ${formatBreakEvenLabel(result.breakEvenMonths)}`,
    `Remaining Interest: ${formatUsd(result.currentTotalRemainingInterest)} → ${formatUsd(result.newTotalInterest)} | Net Lifetime Savings (after closing): ${result.netLifetimeSavings >= 0 ? "+" : "-"}${formatUsd(Math.abs(result.netLifetimeSavings))}`,
    "For informational estimates only — not financial, mortgage, or tax advice.",
    "Calculate yours: https://randomtopics.app/refinance-calculator",
  ].join("\n");
}

export interface RefinanceReferenceRow {
  scenario: string;
  rateChange: string;
  monthlyDiff: string;
  breakEven: string;
  netSavings: string;
}

export const REFINANCE_REFERENCE_TABLE: RefinanceReferenceRow[] = [
  {
    scenario: "-0.50% Rate Cut (30-Yr)",
    newRate: 6.75,
    newTerm: 30,
  },
  {
    scenario: "-0.75% Rate Cut (30-Yr)",
    newRate: 6.5,
    newTerm: 30,
  },
  {
    scenario: "-1.00% Rate Cut (30-Yr)",
    newRate: 6.25,
    newTerm: 30,
  },
  {
    scenario: "-1.50% Rate Cut (30-Yr)",
    newRate: 5.75,
    newTerm: 30,
  },
  {
    scenario: "Refi to 15-Year Fixed",
    newRate: 5.75,
    newTerm: 15,
  },
].map((row) => {
  const res = calculateRefinance({
    currentBalance: 360000,
    currentRatePercent: 7.25,
    remainingYears: 27,
    newRatePercent: row.newRate,
    newTermYears: row.newTerm,
    closingCosts: 4500,
    rollClosingCostsIntoLoan: false,
  });
  return {
    scenario: row.scenario,
    rateChange: `7.25% → ${row.newRate.toFixed(2)}%`,
    monthlyDiff:
      res.monthlySavings >= 0
        ? `Save ${formatUsd(res.monthlySavings, 0)}/mo`
        : `+${formatUsd(Math.abs(res.monthlySavings), 0)}/mo`,
    breakEven: formatBreakEvenLabel(res.breakEvenMonths),
    netSavings: `${res.netLifetimeSavings >= 0 ? "+" : "-"}${formatUsd(Math.abs(res.netLifetimeSavings))}`,
  };
});

// US Home Down Payment Calculator pure logic — dual mode (By Home Price & Reverse by Cash).
// Zero AI, 100% browser-side.

export type DownPaymentMode = "from-price" | "from-cash";

export interface DownPaymentInput {
  mode: DownPaymentMode;
  homePrice: number;
  availableCash: number;
  downPaymentPercent: number;
  closingCostsPercent: number;
  mortgageRatePercent: number;
  loanTermYears: number;
  annualPmiRatePercent?: number;
}

export interface DownPaymentComparisonRow {
  downPaymentPercent: number;
  homePrice: number;
  downPaymentAmount: number;
  closingCostsAmount: number;
  totalCashNeeded: number;
  loanAmount: number;
  requiresPmi: boolean;
  monthlyPI: number;
  monthlyPmi: number;
  monthlyPiPlusPmi: number;
}

export interface DownPaymentResult {
  valid: boolean;
  error?: string;
  mode: DownPaymentMode;
  homePrice: number;
  downPaymentPercent: number;
  downPaymentAmount: number;
  closingCostsPercent: number;
  closingCostsAmount: number;
  totalCashNeeded: number;
  loanAmount: number;
  ltvPercent: number;
  mortgageRatePercent: number;
  loanTermYears: number;
  requiresPmi: boolean;
  annualPmiRatePercent: number;
  monthlyPmi: number;
  monthsToRemovePmi: number;
  estimatedTotalPmiCost: number;
  monthlyPI: number;
  monthlyPiPlusPmi: number;
  estimatedMonthlyTax: number;
  estimatedMonthlyInsurance: number;
  estimatedTotalMonthlyPiti: number;
  totalInterest: number;
  comparisonRows: DownPaymentComparisonRow[];
}

export interface DownPaymentPreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  input: DownPaymentInput;
}

export const DOWN_PAYMENT_PCT_CHIPS = [3, 5, 10, 20] as const;
export const CLOSING_COST_PCT_CHIPS = [2, 3, 4, 5] as const;
export const DOWN_PAYMENT_TERM_CHIPS = [15, 20, 30] as const;
export const DEFAULT_PMI_RATE_PERCENT = 0.8;

export const DEFAULT_DOWN_PAYMENT_INPUT: DownPaymentInput = {
  mode: "from-price",
  homePrice: 420000,
  availableCash: 65000,
  downPaymentPercent: 10,
  closingCostsPercent: 3,
  mortgageRatePercent: 6.5,
  loanTermYears: 30,
  annualPmiRatePercent: DEFAULT_PMI_RATE_PERCENT,
};

export const DOWN_PAYMENT_PRESETS: DownPaymentPreset[] = [
  {
    id: "first-time-3pct",
    label: "First-Time Buyer (3% Down)",
    badge: "$22.8k cash",
    subtitle: "$380k home · 3% down + 3% closing · 6.5% APR",
    input: {
      mode: "from-price",
      homePrice: 380000,
      availableCash: 22800,
      downPaymentPercent: 3,
      closingCostsPercent: 3,
      mortgageRatePercent: 6.5,
      loanTermYears: 30,
      annualPmiRatePercent: DEFAULT_PMI_RATE_PERCENT,
    },
  },
  {
    id: "no-pmi-20pct",
    label: "20% Down (No PMI)",
    badge: "$0 PMI",
    subtitle: "$450k home · 20% down + 3% closing · 6.375% APR",
    input: {
      mode: "from-price",
      homePrice: 450000,
      availableCash: 103500,
      downPaymentPercent: 20,
      closingCostsPercent: 3,
      mortgageRatePercent: 6.375,
      loanTermYears: 30,
      annualPmiRatePercent: DEFAULT_PMI_RATE_PERCENT,
    },
  },
  {
    id: "reverse-cash-65k",
    label: "Have $65k Cash (Reverse)",
    badge: "$500k home",
    subtitle: "$65k total cash · 10% down + 3% closing · 6.5% APR",
    input: {
      mode: "from-cash",
      homePrice: 500000,
      availableCash: 65000,
      downPaymentPercent: 10,
      closingCostsPercent: 3,
      mortgageRatePercent: 6.5,
      loanTermYears: 30,
      annualPmiRatePercent: DEFAULT_PMI_RATE_PERCENT,
    },
  },
];

export const DOWN_PAYMENT_DISCLAIMER =
  "For informational estimates only — not financial, mortgage, or real estate advice. Closing costs (typically 2%–5%), PMI rates, property taxes, and loan eligibility vary by lender, credit score, and state.";

export function formatUsd(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function monthlyAmortizedPayment(principal: number, monthlyRate: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return principal * ((monthlyRate * factor) / (factor - 1));
}

function estimateMonthsTo80Ltv(
  homePrice: number,
  loanAmount: number,
  monthlyRate: number,
  monthlyPI: number,
  totalMonths: number,
): number {
  const targetBalance = homePrice * 0.8;
  if (loanAmount <= targetBalance || monthlyPI <= 0) return 0;
  let balance = loanAmount;
  for (let m = 1; m <= totalMonths; m++) {
    const interest = balance * monthlyRate;
    const principal = monthlyPI - interest;
    if (principal <= 0) return totalMonths;
    balance = Math.max(0, balance - principal);
    if (balance <= targetBalance + 0.01) return m;
  }
  return totalMonths;
}

function evaluateTier(
  mode: DownPaymentMode,
  baseAmount: number,
  downPaymentPercent: number,
  closingCostsPercent: number,
  mortgageRatePercent: number,
  loanTermYears: number,
  pmiRatePercent: number,
): DownPaymentComparisonRow {
  const totalPct = downPaymentPercent + closingCostsPercent;
  const homePrice =
    mode === "from-price"
      ? baseAmount
      : totalPct > 0
        ? baseAmount / (totalPct / 100)
        : 0;
  const downPaymentAmount = homePrice * (downPaymentPercent / 100);
  const closingCostsAmount = homePrice * (closingCostsPercent / 100);
  const totalCashNeeded = downPaymentAmount + closingCostsAmount;
  const loanAmount = Math.max(0, homePrice - downPaymentAmount);
  const requiresPmi = downPaymentPercent < 20 && loanAmount > 0;
  const monthlyRate = mortgageRatePercent / 100 / 12;
  const months = Math.round(loanTermYears * 12);
  const monthlyPI = monthlyAmortizedPayment(loanAmount, monthlyRate, months);
  const monthlyPmi = requiresPmi ? (loanAmount * (pmiRatePercent / 100)) / 12 : 0;

  return {
    downPaymentPercent,
    homePrice,
    downPaymentAmount,
    closingCostsAmount,
    totalCashNeeded,
    loanAmount,
    requiresPmi,
    monthlyPI,
    monthlyPmi,
    monthlyPiPlusPmi: monthlyPI + monthlyPmi,
  };
}

export function calculateDownPayment(input: DownPaymentInput): DownPaymentResult {
  const {
    mode,
    homePrice: rawHomePrice,
    availableCash,
    downPaymentPercent,
    closingCostsPercent,
    mortgageRatePercent,
    loanTermYears,
  } = input;
  const annualPmiRatePercent = input.annualPmiRatePercent ?? DEFAULT_PMI_RATE_PERCENT;

  const empty: DownPaymentResult = {
    valid: false,
    mode,
    homePrice: 0,
    downPaymentPercent,
    downPaymentAmount: 0,
    closingCostsPercent,
    closingCostsAmount: 0,
    totalCashNeeded: 0,
    loanAmount: 0,
    ltvPercent: 0,
    mortgageRatePercent,
    loanTermYears,
    requiresPmi: false,
    annualPmiRatePercent,
    monthlyPmi: 0,
    monthsToRemovePmi: 0,
    estimatedTotalPmiCost: 0,
    monthlyPI: 0,
    monthlyPiPlusPmi: 0,
    estimatedMonthlyTax: 0,
    estimatedMonthlyInsurance: 0,
    estimatedTotalMonthlyPiti: 0,
    totalInterest: 0,
    comparisonRows: [],
  };

  if (mode === "from-price" && (!Number.isFinite(rawHomePrice) || rawHomePrice <= 0 || rawHomePrice > 50_000_000)) {
    return { ...empty, error: "Enter a home purchase price between $1 and $50,000,000." };
  }
  if (mode === "from-cash" && (!Number.isFinite(availableCash) || availableCash <= 0 || availableCash > 50_000_000)) {
    return { ...empty, error: "Enter available cash between $1 and $50,000,000." };
  }
  if (!Number.isFinite(downPaymentPercent) || downPaymentPercent < 0 || downPaymentPercent >= 100) {
    return { ...empty, error: "Down payment percentage must be between 0% and 99%." };
  }
  if (!Number.isFinite(closingCostsPercent) || closingCostsPercent < 0 || closingCostsPercent > 15) {
    return { ...empty, error: "Closing costs percentage must be between 0% and 15%." };
  }
  if (mode === "from-cash" && downPaymentPercent + closingCostsPercent <= 0) {
    return {
      ...empty,
      error: "Down payment % + closing costs % must be greater than 0% in Reverse mode.",
    };
  }
  if (!Number.isFinite(mortgageRatePercent) || mortgageRatePercent < 0 || mortgageRatePercent > 25) {
    return { ...empty, error: "Mortgage APR must be between 0% and 25%." };
  }
  if (!Number.isFinite(loanTermYears) || loanTermYears < 1 || loanTermYears > 40) {
    return { ...empty, error: "Loan term must be between 1 and 40 years." };
  }

  const termYrs = Math.round(loanTermYears);
  const baseAmount = mode === "from-price" ? rawHomePrice : availableCash;
  const active = evaluateTier(
    mode,
    baseAmount,
    downPaymentPercent,
    closingCostsPercent,
    mortgageRatePercent,
    termYrs,
    annualPmiRatePercent,
  );

  const ltvPercent = active.homePrice > 0 ? (active.loanAmount / active.homePrice) * 100 : 0;
  const totalMonths = termYrs * 12;
  const monthlyRate = mortgageRatePercent / 100 / 12;
  const totalInterest = Math.max(0, active.monthlyPI * totalMonths - active.loanAmount);

  const monthsToRemovePmi = active.requiresPmi
    ? estimateMonthsTo80Ltv(
        active.homePrice,
        active.loanAmount,
        monthlyRate,
        active.monthlyPI,
        totalMonths,
      )
    : 0;
  const estimatedTotalPmiCost = active.monthlyPmi * monthsToRemovePmi;

  // National average illustrative property tax (~1.15%/yr) & homeowners insurance (~0.45%/yr)
  const estimatedMonthlyTax = (active.homePrice * 0.0115) / 12;
  const estimatedMonthlyInsurance = (active.homePrice * 0.0045) / 12;
  const estimatedTotalMonthlyPiti =
    active.monthlyPI + active.monthlyPmi + estimatedMonthlyTax + estimatedMonthlyInsurance;

  const comparisonRows = DOWN_PAYMENT_PCT_CHIPS.map((pct) =>
    evaluateTier(
      mode,
      baseAmount,
      pct,
      closingCostsPercent,
      mortgageRatePercent,
      termYrs,
      annualPmiRatePercent,
    ),
  );

  return {
    valid: true,
    mode,
    homePrice: active.homePrice,
    downPaymentPercent,
    downPaymentAmount: active.downPaymentAmount,
    closingCostsPercent,
    closingCostsAmount: active.closingCostsAmount,
    totalCashNeeded: active.totalCashNeeded,
    loanAmount: active.loanAmount,
    ltvPercent,
    mortgageRatePercent,
    loanTermYears: termYrs,
    requiresPmi: active.requiresPmi,
    annualPmiRatePercent,
    monthlyPmi: active.monthlyPmi,
    monthsToRemovePmi,
    estimatedTotalPmiCost,
    monthlyPI: active.monthlyPI,
    monthlyPiPlusPmi: active.monthlyPiPlusPmi,
    estimatedMonthlyTax,
    estimatedMonthlyInsurance,
    estimatedTotalMonthlyPiti,
    totalInterest,
    comparisonRows,
  };
}

export function formatDownPaymentSummary(result: DownPaymentResult): string {
  if (!result.valid) return "Invalid down payment inputs.";
  const modeLabel =
    result.mode === "from-price"
      ? "By Home Price"
      : "Reverse by Available Cash";
  return [
    `US Down Payment Calculator Summary (${modeLabel})`,
    `Home Price: ${formatUsd(result.homePrice)} | Down Payment (${result.downPaymentPercent}%): ${formatUsd(result.downPaymentAmount)}`,
    `Estimated Closing Costs (${result.closingCostsPercent}%): ${formatUsd(result.closingCostsAmount)} | Total Cash Needed: ${formatUsd(result.totalCashNeeded)}`,
    `Mortgage Loan Amount: ${formatUsd(result.loanAmount)} (${result.ltvPercent.toFixed(1)}% LTV, ${result.loanTermYears}-yr @ ${result.mortgageRatePercent.toFixed(2)}% APR)`,
    `PMI Status: ${result.requiresPmi ? `Required (~${formatUsd(result.monthlyPmi, 0)}/mo until 80% LTV)` : "None ($0/mo — 20%+ down)"}`,
    `Monthly P&I + PMI: ${formatUsd(result.monthlyPiPlusPmi, 2)}/mo | Est. Full PITI: ${formatUsd(result.estimatedTotalMonthlyPiti, 0)}/mo`,
    "Calculate yours: https://randomtopics.app/down-payment-calculator",
  ].join("\n");
}

export interface DownPaymentReferenceRow {
  tierLabel: string;
  downPayment: string;
  closingCosts: string;
  totalCash: string;
  monthlyPI: string;
  monthlyPmi: string;
  monthlyTotal: string;
}

export const DOWN_PAYMENT_REFERENCE_TABLE: DownPaymentReferenceRow[] = [3, 5, 10, 15, 20].map(
  (pct) => {
    const res = calculateDownPayment({
      mode: "from-price",
      homePrice: 450000,
      availableCash: 0,
      downPaymentPercent: pct,
      closingCostsPercent: 3,
      mortgageRatePercent: 6.5,
      loanTermYears: 30,
    });
    return {
      tierLabel: pct === 3 ? "3% (Conv. 97 / FHA 3.5%)" : pct === 20 ? "20% (No PMI)" : `${pct}% Down`,
      downPayment: formatUsd(res.downPaymentAmount),
      closingCosts: formatUsd(res.closingCostsAmount),
      totalCash: formatUsd(res.totalCashNeeded),
      monthlyPI: `${formatUsd(res.monthlyPI, 0)}/mo`,
      monthlyPmi: res.requiresPmi ? `${formatUsd(res.monthlyPmi, 0)}/mo` : "$0",
      monthlyTotal: `${formatUsd(res.monthlyPiPlusPmi, 0)}/mo`,
    };
  },
);

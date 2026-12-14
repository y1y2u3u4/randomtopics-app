// Pure US Personal Loan Calculator logic with Origination Fee, True APR & CSV Amortization (0 AI cost).

export type PersonalLoanFeeHandling = "deducted" | "financed";

export interface PersonalLoanInput {
  loanAmount: number;
  aprPercent: number;
  termMonths: number;
  originationFeePercent: number;
  feeHandling?: PersonalLoanFeeHandling;
}

export interface PersonalLoanAmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  cumulativeInterest: number;
  remainingBalance: number;
}

export interface PersonalLoanYearlyRow {
  year: number;
  monthsInYear: number;
  totalPayment: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export interface PersonalLoanTermComparisonRow {
  termMonths: number;
  monthlyPayment: number;
  totalInterest: number;
  totalBorrowingCost: number;
  effectiveAprPercent: number;
}

export interface PersonalLoanResult {
  valid: boolean;
  error?: string;
  input: PersonalLoanInput;
  feeHandling: PersonalLoanFeeHandling;
  originationFeeAmount: number;
  netProceeds: number;
  principalFinanced: number;
  monthlyPayment: number;
  totalPayments: number;
  totalInterest: number;
  totalBorrowingCost: number;
  effectiveAprPercent: number;
  aprFeeSpreadBps: number;
  monthlySchedule: PersonalLoanAmortizationRow[];
  yearlySchedule: PersonalLoanYearlyRow[];
  termComparisons: PersonalLoanTermComparisonRow[];
}

export interface PersonalLoanPreset {
  id: "debt-consolidation" | "home-improvement" | "emergency";
  label: string;
  badge: string;
  subtitle: string;
  input: PersonalLoanInput;
}

export const PERSONAL_LOAN_DISCLAIMER =
  "For informational estimates only — not financial, credit, or lending advice. Actual personal loan APRs, origination fees (0%–10%), and monthly payments depend on credit score, income, debt-to-income ratio, and lender disclosures.";

export const PERSONAL_LOAN_TERM_CHIPS = [12, 24, 36, 48, 60, 72, 84] as const;

export const DEFAULT_PERSONAL_LOAN_INPUT: PersonalLoanInput = {
  loanAmount: 15000,
  aprPercent: 10.99,
  termMonths: 36,
  originationFeePercent: 3.0,
  feeHandling: "deducted",
};

export const PERSONAL_LOAN_PRESETS: PersonalLoanPreset[] = [
  {
    id: "debt-consolidation",
    label: "Debt Consolidation",
    badge: "$15k · 36m",
    subtitle: "10.99% APR · 3.0% origination fee · pay off high-APR cards",
    input: {
      loanAmount: 15000,
      aprPercent: 10.99,
      termMonths: 36,
      originationFeePercent: 3.0,
      feeHandling: "deducted",
    },
  },
  {
    id: "home-improvement",
    label: "Home Improvement",
    badge: "$25k · 60m",
    subtitle: "8.99% APR · 2.0% origination fee · kitchen or roof project",
    input: {
      loanAmount: 25000,
      aprPercent: 8.99,
      termMonths: 60,
      originationFeePercent: 2.0,
      feeHandling: "deducted",
    },
  },
  {
    id: "emergency",
    label: "Emergency",
    badge: "$5k · 24m",
    subtitle: "14.99% APR · 4.0% origination fee · fast 2-year payoff",
    input: {
      loanAmount: 5000,
      aprPercent: 14.99,
      termMonths: 24,
      originationFeePercent: 4.0,
      feeHandling: "deducted",
    },
  },
];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function computeMonthlyPayment(
  principal: number,
  annualRatePercent: number,
  months: number,
): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRatePercent / 100 / 12;
  if (r === 0) return principal / months;
  const factor = Math.pow(1 + r, months);
  return (principal * (r * factor)) / (factor - 1);
}

/**
 * Safeguarded Newton-Raphson + bisection solver for Reg Z Effective APR:
 * Finds monthly rate r such that payment * (1 - (1 + r)^-n) / r = netProceeds.
 */
export function solveEffectiveAprPercent(
  netProceeds: number,
  monthlyPayment: number,
  months: number,
  nominalAprPercent: number,
): number {
  if (netProceeds <= 0 || monthlyPayment <= 0 || months <= 0) return 0;
  const totalRepaid = monthlyPayment * months;
  if (totalRepaid <= netProceeds + 1e-6) return 0;

  const pvAt = (r: number): number => {
    if (r <= 1e-12) return monthlyPayment * months;
    return (monthlyPayment * (1 - Math.pow(1 + r, -months))) / r;
  };

  const dPvAt = (r: number): number => {
    const pow = Math.pow(1 + r, -months);
    const term1 = (months * Math.pow(1 + r, -months - 1)) / r;
    const term2 = (1 - pow) / (r * r);
    return monthlyPayment * (term1 - term2);
  };

  let lo = 0;
  let hi = 0.5; // 600% APR upper bracket
  while (pvAt(hi) > netProceeds && hi < 5) {
    hi *= 2;
  }

  let r = Math.max(1e-6, Math.min(hi * 0.5, nominalAprPercent / 100 / 12 + 0.002));
  for (let iter = 0; iter < 80; iter++) {
    const f = pvAt(r) - netProceeds;
    if (Math.abs(f) < 1e-7) break;
    if (f > 0) lo = r;
    else hi = r;

    const df = dPvAt(r);
    const candidate = df !== 0 ? r - f / df : (lo + hi) / 2;
    if (candidate > lo && candidate < hi) {
      r = candidate;
    } else {
      r = (lo + hi) / 2;
    }
  }
  return round2(r * 12 * 100);
}

function runCoreLoan(
  loanAmount: number,
  aprPercent: number,
  termMonths: number,
  originationFeePercent: number,
  feeHandling: PersonalLoanFeeHandling,
) {
  const originationFeeAmount = round2(loanAmount * (originationFeePercent / 100));
  const principalFinanced =
    feeHandling === "financed"
      ? round2(loanAmount + originationFeeAmount)
      : round2(loanAmount);
  const netProceeds =
    feeHandling === "financed"
      ? round2(loanAmount)
      : round2(loanAmount - originationFeeAmount);

  const monthlyPaymentRaw = computeMonthlyPayment(
    principalFinanced,
    aprPercent,
    termMonths,
  );
  const monthlyRate = aprPercent / 100 / 12;

  let balance = principalFinanced;
  let cumulativeInterest = 0;
  let totalPaymentsRaw = 0;
  const monthlySchedule: PersonalLoanAmortizationRow[] = [];

  for (let month = 1; month <= termMonths; month++) {
    const interest = balance * monthlyRate;
    let principal = monthlyPaymentRaw - interest;
    let payment = monthlyPaymentRaw;

    if (month === termMonths || principal >= balance) {
      principal = balance;
      payment = principal + interest;
      balance = 0;
    } else {
      balance = Math.max(0, balance - principal);
    }

    cumulativeInterest += interest;
    totalPaymentsRaw += payment;

    monthlySchedule.push({
      month,
      payment: round2(payment),
      principal: round2(principal),
      interest: round2(interest),
      cumulativeInterest: round2(cumulativeInterest),
      remainingBalance: round2(balance),
    });
  }

  const yearlySchedule: PersonalLoanYearlyRow[] = [];
  const totalYears = Math.ceil(termMonths / 12);
  for (let y = 1; y <= totalYears; y++) {
    const slice = monthlySchedule.slice((y - 1) * 12, y * 12);
    const totalPayment = slice.reduce((acc, r) => acc + r.payment, 0);
    const principalPaid = slice.reduce((acc, r) => acc + r.principal, 0);
    const interestPaid = slice.reduce((acc, r) => acc + r.interest, 0);
    const endingBalance = slice[slice.length - 1]?.remainingBalance ?? 0;
    yearlySchedule.push({
      year: y,
      monthsInYear: slice.length,
      totalPayment: round2(totalPayment),
      principalPaid: round2(principalPaid),
      interestPaid: round2(interestPaid),
      endingBalance: round2(endingBalance),
    });
  }

  const totalInterest = round2(cumulativeInterest);
  const totalPayments = round2(totalPaymentsRaw);
  const totalBorrowingCost = round2(totalInterest + originationFeeAmount);
  const effectiveAprPercent =
    originationFeeAmount === 0
      ? round2(aprPercent)
      : solveEffectiveAprPercent(
          netProceeds,
          monthlyPaymentRaw,
          termMonths,
          aprPercent,
        );

  return {
    originationFeeAmount,
    netProceeds,
    principalFinanced,
    monthlyPayment: round2(monthlyPaymentRaw),
    totalPayments,
    totalInterest,
    totalBorrowingCost,
    effectiveAprPercent,
    aprFeeSpreadBps: Math.round((effectiveAprPercent - aprPercent) * 100),
    monthlySchedule,
    yearlySchedule,
  };
}

function emptyResult(
  input: PersonalLoanInput,
  feeHandling: PersonalLoanFeeHandling,
  error: string,
): PersonalLoanResult {
  return {
    valid: false,
    error,
    input,
    feeHandling,
    originationFeeAmount: 0,
    netProceeds: 0,
    principalFinanced: 0,
    monthlyPayment: 0,
    totalPayments: 0,
    totalInterest: 0,
    totalBorrowingCost: 0,
    effectiveAprPercent: 0,
    aprFeeSpreadBps: 0,
    monthlySchedule: [],
    yearlySchedule: [],
    termComparisons: [],
  };
}

export function calculatePersonalLoan(
  rawInput: PersonalLoanInput,
): PersonalLoanResult {
  const feeHandling: PersonalLoanFeeHandling = rawInput.feeHandling ?? "deducted";
  const input: PersonalLoanInput = {
    ...rawInput,
    termMonths: Math.round(rawInput.termMonths),
    feeHandling,
  };

  if (!Number.isFinite(input.loanAmount) || input.loanAmount < 500 || input.loanAmount > 500000) {
    return emptyResult(
      input,
      feeHandling,
      "Loan amount must be between $500 and $500,000.",
    );
  }
  if (!Number.isFinite(input.aprPercent) || input.aprPercent < 0 || input.aprPercent > 45) {
    return emptyResult(input, feeHandling, "APR must be between 0% and 45%.");
  }
  if (!Number.isFinite(input.termMonths) || input.termMonths < 12 || input.termMonths > 84) {
    return emptyResult(
      input,
      feeHandling,
      "Loan term must be between 12 and 84 months.",
    );
  }
  if (
    !Number.isFinite(input.originationFeePercent) ||
    input.originationFeePercent < 0 ||
    input.originationFeePercent > 15
  ) {
    return emptyResult(
      input,
      feeHandling,
      "Origination fee must be between 0% and 15%.",
    );
  }

  const core = runCoreLoan(
    input.loanAmount,
    input.aprPercent,
    input.termMonths,
    input.originationFeePercent,
    feeHandling,
  );

  const termComparisons: PersonalLoanTermComparisonRow[] =
    PERSONAL_LOAN_TERM_CHIPS.map((months) => {
      const cmp = runCoreLoan(
        input.loanAmount,
        input.aprPercent,
        months,
        input.originationFeePercent,
        feeHandling,
      );
      return {
        termMonths: months,
        monthlyPayment: cmp.monthlyPayment,
        totalInterest: cmp.totalInterest,
        totalBorrowingCost: cmp.totalBorrowingCost,
        effectiveAprPercent: cmp.effectiveAprPercent,
      };
    });

  return {
    valid: true,
    input,
    feeHandling,
    ...core,
    termComparisons,
  };
}

export function formatUsd(value: number, decimals = 2): string {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  return (
    sign +
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(abs)
  );
}

export function formatPersonalLoanSummary(res: PersonalLoanResult): string {
  if (!res.valid) {
    return "US Personal Loan Calculator Summary: invalid input.";
  }
  const { input } = res;
  const feeLabel =
    res.feeHandling === "financed"
      ? "Financed on Top of Loan"
      : "Deducted from Proceeds";
  return [
    "US Personal Loan Calculator Summary",
    `Loan Amount: ${formatUsd(input.loanAmount, 0)} | Stated APR: ${input.aprPercent.toFixed(2)}% | Term: ${input.termMonths} months`,
    `Origination Fee: ${input.originationFeePercent.toFixed(2)}% (${formatUsd(res.originationFeeAmount, 2)}, ${feeLabel})`,
    `Monthly Payment: ${formatUsd(res.monthlyPayment, 2)}/mo`,
    `Net Proceeds Received: ${formatUsd(res.netProceeds, 2)}`,
    `Total Interest Paid: ${formatUsd(res.totalInterest, 2)}`,
    `True Total Borrowing Cost (Interest + Fee): ${formatUsd(res.totalBorrowingCost, 2)}`,
    `Total Amount Repaid: ${formatUsd(res.totalPayments, 2)} | Effective APR (incl. Fee): ${res.effectiveAprPercent.toFixed(2)}%`,
    "Source: https://randomtopics.app/personal-loan-calculator",
  ].join("\n");
}

export function buildPersonalLoanCsv(res: PersonalLoanResult): string {
  const header = [
    "Month",
    "Payment ($)",
    "Principal ($)",
    "Interest ($)",
    "Cumulative Interest ($)",
    "Remaining Balance ($)",
  ].join(",");

  const rows = res.monthlySchedule.map((r) =>
    [
      r.month,
      r.payment.toFixed(2),
      r.principal.toFixed(2),
      r.interest.toFixed(2),
      r.cumulativeInterest.toFixed(2),
      r.remainingBalance.toFixed(2),
    ].join(","),
  );
  return [header, ...rows].join("\n");
}

export interface PersonalLoanReferenceRow {
  creditTier: string;
  aprLabel: string;
  monthly36: string;
  interest36: string;
  monthly60: string;
  interest60: string;
}

export const PERSONAL_LOAN_REFERENCE_TABLE: PersonalLoanReferenceRow[] = [
  { creditTier: "Excellent (740+)", apr: 7.99 },
  { creditTier: "Good (690–739)", apr: 10.99 },
  { creditTier: "Fair (640–689)", apr: 15.99 },
  { creditTier: "Average (600–639)", apr: 19.99 },
  { creditTier: "Subprime (<600)", apr: 24.99 },
].map(({ creditTier, apr }) => {
  const r36 = calculatePersonalLoan({
    loanAmount: 15000,
    aprPercent: apr,
    termMonths: 36,
    originationFeePercent: 3.0,
    feeHandling: "deducted",
  });
  const r60 = calculatePersonalLoan({
    loanAmount: 15000,
    aprPercent: apr,
    termMonths: 60,
    originationFeePercent: 3.0,
    feeHandling: "deducted",
  });
  return {
    creditTier,
    aprLabel: `${apr.toFixed(2)}%`,
    monthly36: `${formatUsd(r36.monthlyPayment, 2)}/mo`,
    interest36: formatUsd(r36.totalInterest, 0),
    monthly60: `${formatUsd(r60.monthlyPayment, 2)}/mo`,
    interest60: formatUsd(r60.totalInterest, 0),
  };
});

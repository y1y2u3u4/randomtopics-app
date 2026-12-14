// US True APR (Annual Percentage Rate) Calculator pure logic — exact Newton-Raphson solver.
// Follows US Truth in Lending Act (Regulation Z) APR = 12 * monthly IRR on net amount financed.
// Zero AI, 100% browser-side.

export type AprFeeHandling = "upfront" | "financed";

export interface AprInput {
  loanAmount: number;
  nominalRatePercent: number;
  loanTermYears: number;
  originationFee: number;
  discountPointsPercent: number;
  otherFees: number;
  feeHandling: AprFeeHandling;
}

export interface AprResult {
  valid: boolean;
  error?: string;
  loanAmount: number;
  nominalRatePercent: number;
  loanTermYears: number;
  termMonths: number;
  originationFee: number;
  discountPointsPercent: number;
  discountPointsAmount: number;
  otherFees: number;
  totalUpfrontFees: number;
  feePercentOfLoan: number;
  feeHandling: AprFeeHandling;
  financedPrincipal: number;
  netAmountFinanced: number;
  monthlyPayment: number;
  trueAprPercent: number;
  effectiveAnnualRatePercent: number;
  aprSpreadPercent: number;
  aprSpreadBps: number;
  totalPayments: number;
  totalInterest: number;
  totalFinanceCharge: number;
  totalCostOfLoan: number;
  solverIterations: number;
  solverResidual: number;
}

export interface AprPreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  input: AprInput;
}

export const APR_TERM_CHIPS = [5, 10, 15, 20, 30] as const;

export const DEFAULT_APR_INPUT: AprInput = {
  loanAmount: 350000,
  nominalRatePercent: 6.5,
  loanTermYears: 30,
  originationFee: 1500,
  discountPointsPercent: 1.0,
  otherFees: 1200,
  feeHandling: "upfront",
};

export const APR_PRESETS: AprPreset[] = [
  {
    id: "mortgage-30yr-1pt",
    label: "30-Yr Mortgage + 1 Pt",
    badge: "$350k @ 6.5%",
    subtitle: "$1,500 origination · 1.0% pt ($3,500) · $1,200 fees",
    input: {
      loanAmount: 350000,
      nominalRatePercent: 6.5,
      loanTermYears: 30,
      originationFee: 1500,
      discountPointsPercent: 1.0,
      otherFees: 1200,
      feeHandling: "upfront",
    },
  },
  {
    id: "refi-15yr",
    label: "15-Yr Refinance",
    badge: "$300k @ 5.75%",
    subtitle: "$1,200 origination · 0.5% pt ($1,500) · $1,800 fees",
    input: {
      loanAmount: 300000,
      nominalRatePercent: 5.75,
      loanTermYears: 15,
      originationFee: 1200,
      discountPointsPercent: 0.5,
      otherFees: 1800,
      feeHandling: "upfront",
    },
  },
  {
    id: "personal-loan-5yr",
    label: "Personal Loan (5% Fee)",
    badge: "$25k @ 10.5%",
    subtitle: "5-yr term · 5% ($1,250) origination fee deducted upfront",
    input: {
      loanAmount: 25000,
      nominalRatePercent: 10.5,
      loanTermYears: 5,
      originationFee: 1250,
      discountPointsPercent: 0,
      otherFees: 0,
      feeHandling: "upfront",
    },
  },
];

export const APR_DISCLAIMER =
  "For informational estimates only — not financial, legal, or mortgage advice. Official Truth in Lending Act (TILA) APR disclosures on your Loan Estimate may include prepaid per-diem interest, mortgage insurance, and lender-specific fees.";

export function formatUsd(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatAprPct(value: number, decimals = 3): string {
  if (!Number.isFinite(value)) return "0.000%";
  return `${value.toFixed(decimals)}%`;
}

function monthlyAmortizedPayment(principal: number, monthlyRate: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return principal * ((monthlyRate * factor) / (factor - 1));
}

/**
 * Exact safeguarded Newton-Raphson solver for monthly IRR `r` solving:
 *   f(r) = M * (1 - (1 + r)^(-n)) / r - netAmountFinanced = 0
 * Maintains a strict monotonic bracket [lo, hi] so convergence is guaranteed
 * across 0% nominal rates, steep origination fees, and 1–40 yr terms.
 */
export function solveMonthlyIrrNewton(
  netAmountFinanced: number,
  monthlyPayment: number,
  months: number,
  initialMonthlyGuess: number,
): { monthlyRate: number; iterations: number; residual: number } {
  const pvAtZero = monthlyPayment * months;
  if (netAmountFinanced <= 0 || monthlyPayment <= 0 || months <= 0) {
    return { monthlyRate: 0, iterations: 0, residual: 0 };
  }
  if (pvAtZero <= netAmountFinanced + 1e-9) {
    return { monthlyRate: 0, iterations: 0, residual: Math.abs(pvAtZero - netAmountFinanced) };
  }

  const pvAndDeriv = (r: number): { f: number; df: number } => {
    if (r <= 1e-12) {
      // Taylor expansion around r = 0: PV(r) = M*n - M*n*(n+1)/2 * r
      const f = monthlyPayment * months - netAmountFinanced;
      const df = (-monthlyPayment * months * (months + 1)) / 2;
      return { f, df };
    }
    const u = 1 + r;
    const powNegN = Math.pow(u, -months);
    const oneMinusPow = 1 - powNegN;
    const f = (monthlyPayment * oneMinusPow) / r - netAmountFinanced;
    const df =
      (monthlyPayment * (months * r * Math.pow(u, -months - 1) - oneMinusPow)) / (r * r);
    return { f, df };
  };

  let lo = 0;
  let hi = Math.max(0.02, initialMonthlyGuess * 2, 0.05);
  while (pvAndDeriv(hi).f > 0 && hi < 50) {
    hi *= 2;
  }

  let r =
    initialMonthlyGuess > lo && initialMonthlyGuess < hi
      ? initialMonthlyGuess
      : (lo + hi) / 2;

  const tolF = 1e-9 * netAmountFinanced;
  let iterations = 0;
  let residual = Math.abs(pvAndDeriv(r).f);

  for (let i = 1; i <= 100; i++) {
    iterations = i;
    const { f, df } = pvAndDeriv(r);
    residual = Math.abs(f);
    if (residual <= tolF) break;

    if (f > 0) lo = r;
    else hi = r;

    let nextR = df !== 0 && Number.isFinite(df) ? r - f / df : (lo + hi) / 2;
    if (!Number.isFinite(nextR) || nextR <= lo || nextR >= hi) {
      nextR = (lo + hi) / 2;
    }

    const step = Math.abs(nextR - r);
    r = nextR;
    if (step <= 1e-12) {
      residual = Math.abs(pvAndDeriv(r).f);
      break;
    }
  }

  return { monthlyRate: r, iterations, residual };
}

export function calculateApr(input: AprInput): AprResult {
  const {
    loanAmount,
    nominalRatePercent,
    loanTermYears,
    originationFee,
    discountPointsPercent,
    otherFees,
    feeHandling,
  } = input;

  const empty: AprResult = {
    valid: false,
    loanAmount,
    nominalRatePercent,
    loanTermYears,
    termMonths: Math.round(loanTermYears * 12),
    originationFee,
    discountPointsPercent,
    discountPointsAmount: 0,
    otherFees,
    totalUpfrontFees: 0,
    feePercentOfLoan: 0,
    feeHandling,
    financedPrincipal: 0,
    netAmountFinanced: 0,
    monthlyPayment: 0,
    trueAprPercent: 0,
    effectiveAnnualRatePercent: 0,
    aprSpreadPercent: 0,
    aprSpreadBps: 0,
    totalPayments: 0,
    totalInterest: 0,
    totalFinanceCharge: 0,
    totalCostOfLoan: 0,
    solverIterations: 0,
    solverResidual: 0,
  };

  if (!Number.isFinite(loanAmount) || loanAmount <= 0 || loanAmount > 50_000_000) {
    return { ...empty, error: "Enter a loan amount between $1 and $50,000,000." };
  }
  if (!Number.isFinite(nominalRatePercent) || nominalRatePercent < 0 || nominalRatePercent > 50) {
    return { ...empty, error: "Nominal interest rate must be between 0% and 50%." };
  }
  if (!Number.isFinite(loanTermYears) || loanTermYears < 1 || loanTermYears > 40) {
    return { ...empty, error: "Loan term must be between 1 and 40 years." };
  }
  if (!Number.isFinite(originationFee) || originationFee < 0) {
    return { ...empty, error: "Origination fee must be non-negative." };
  }
  if (!Number.isFinite(discountPointsPercent) || discountPointsPercent < 0 || discountPointsPercent > 15) {
    return { ...empty, error: "Discount points must be between 0% and 15%." };
  }
  if (!Number.isFinite(otherFees) || otherFees < 0) {
    return { ...empty, error: "Other lender fees must be non-negative." };
  }

  const termYrs = Math.round(loanTermYears);
  const termMonths = termYrs * 12;
  const discountPointsAmount = loanAmount * (discountPointsPercent / 100);
  const totalUpfrontFees = originationFee + discountPointsAmount + otherFees;
  const feePercentOfLoan = (totalUpfrontFees / loanAmount) * 100;

  const financedPrincipal =
    feeHandling === "financed" ? loanAmount + totalUpfrontFees : loanAmount;
  const netAmountFinanced =
    feeHandling === "financed" ? loanAmount : loanAmount - totalUpfrontFees;

  if (netAmountFinanced <= 0) {
    return {
      ...empty,
      discountPointsAmount,
      totalUpfrontFees,
      error: "Total upfront fees must be less than the loan amount.",
    };
  }

  const nominalMonthlyRate = nominalRatePercent / 100 / 12;
  const monthlyPayment = monthlyAmortizedPayment(
    financedPrincipal,
    nominalMonthlyRate,
    termMonths,
  );
  const totalPayments = monthlyPayment * termMonths;
  const totalInterest = Math.max(0, totalPayments - financedPrincipal);
  const totalFinanceCharge = totalInterest + totalUpfrontFees;
  const totalCostOfLoan = loanAmount + totalFinanceCharge;

  let monthlyIrr = nominalMonthlyRate;
  let solverIterations = 0;
  let solverResidual = 0;

  if (totalUpfrontFees > 0) {
    const solved = solveMonthlyIrrNewton(
      netAmountFinanced,
      monthlyPayment,
      termMonths,
      Math.max(nominalMonthlyRate, 0.004),
    );
    monthlyIrr = solved.monthlyRate;
    solverIterations = solved.iterations;
    solverResidual = solved.residual;
  }

  const trueAprPercent = monthlyIrr * 12 * 100;
  const effectiveAnnualRatePercent = (Math.pow(1 + monthlyIrr, 12) - 1) * 100;
  const aprSpreadPercent = Math.max(0, trueAprPercent - nominalRatePercent);
  const aprSpreadBps = Math.round(aprSpreadPercent * 100);

  return {
    valid: true,
    loanAmount,
    nominalRatePercent,
    loanTermYears: termYrs,
    termMonths,
    originationFee,
    discountPointsPercent,
    discountPointsAmount,
    otherFees,
    totalUpfrontFees,
    feePercentOfLoan,
    feeHandling,
    financedPrincipal,
    netAmountFinanced,
    monthlyPayment,
    trueAprPercent,
    effectiveAnnualRatePercent,
    aprSpreadPercent,
    aprSpreadBps,
    totalPayments,
    totalInterest,
    totalFinanceCharge,
    totalCostOfLoan,
    solverIterations,
    solverResidual,
  };
}

export function formatAprSummary(result: AprResult): string {
  if (!result.valid) return "Invalid APR inputs.";
  const feeMode =
    result.feeHandling === "financed" ? "Rolled into Loan" : "Paid Upfront";
  return [
    "US True APR Calculator Summary",
    `Loan Principal: ${formatUsd(result.loanAmount)} | Term: ${result.loanTermYears} yrs (${result.termMonths} mos)`,
    `Nominal Rate: ${formatAprPct(result.nominalRatePercent, 3)} → True APR: ${formatAprPct(result.trueAprPercent, 3)} (+${result.aprSpreadBps} bps)`,
    `Upfront Fees (${feeMode}): ${formatUsd(result.totalUpfrontFees)} (${result.feePercentOfLoan.toFixed(2)}% of loan) | Net Financed: ${formatUsd(result.netAmountFinanced)}`,
    `Monthly Payment: ${formatUsd(result.monthlyPayment, 2)}/mo`,
    `Total Interest: ${formatUsd(result.totalInterest)} | Total Finance Charge: ${formatUsd(result.totalFinanceCharge)}`,
    `Total Cost of Loan: ${formatUsd(result.totalCostOfLoan)}`,
    "Calculate yours: https://randomtopics.app/apr-calculator",
  ].join("\n");
}

export interface AprReferenceRow {
  feeTier: string;
  feeDollars: string;
  apr30Yr: string;
  spread30Yr: string;
  apr15Yr: string;
  apr5Yr: string;
}

export const APR_REFERENCE_TABLE: AprReferenceRow[] = [0, 1, 2, 3, 5].map((pct) => {
  const loan = 350000;
  const fees = loan * (pct / 100);
  const r30 = calculateApr({
    loanAmount: loan,
    nominalRatePercent: 6.5,
    loanTermYears: 30,
    originationFee: fees,
    discountPointsPercent: 0,
    otherFees: 0,
    feeHandling: "upfront",
  });
  const r15 = calculateApr({
    loanAmount: loan,
    nominalRatePercent: 6.5,
    loanTermYears: 15,
    originationFee: fees,
    discountPointsPercent: 0,
    otherFees: 0,
    feeHandling: "upfront",
  });
  const r5 = calculateApr({
    loanAmount: loan,
    nominalRatePercent: 6.5,
    loanTermYears: 5,
    originationFee: fees,
    discountPointsPercent: 0,
    otherFees: 0,
    feeHandling: "upfront",
  });
  return {
    feeTier: pct === 0 ? "0% (No Fees)" : `${pct}% Upfront Fees`,
    feeDollars: formatUsd(fees),
    apr30Yr: formatAprPct(r30.trueAprPercent, 3),
    spread30Yr: `+${r30.aprSpreadBps} bps`,
    apr15Yr: formatAprPct(r15.trueAprPercent, 3),
    apr5Yr: formatAprPct(r5.trueAprPercent, 3),
  };
});

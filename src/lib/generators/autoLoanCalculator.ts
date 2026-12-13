export const AUTO_LOAN_DISCLAIMER =
  "For informational estimates only — not financial or tax advice.";

export const AUTO_LOAN_TERM_CHIPS = [36, 48, 60, 72, 84] as const;
export const AUTO_LOAN_COMPARISON_TERMS = [48, 60, 72] as const;

export interface AutoLoanInput {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  salesTaxRatePercent: number;
  financeSalesTax: boolean;
  termMonths: number;
  aprPercent: number;
}

export interface AutoLoanPreset {
  id: string;
  label: string;
  subtitle: string;
  input: AutoLoanInput;
}

export const DEFAULT_AUTO_LOAN_INPUT: AutoLoanInput = {
  vehiclePrice: 38000,
  downPayment: 5000,
  tradeInValue: 0,
  salesTaxRatePercent: 7,
  financeSalesTax: true,
  termMonths: 60,
  aprPercent: 6.49,
};

export const AUTO_LOAN_PRESETS: readonly AutoLoanPreset[] = [
  {
    id: "new-suv",
    label: "New SUV ($38k · 60m)",
    subtitle: "$38,000 · $5k down · 7% tax · 6.49% APR",
    input: {
      vehiclePrice: 38000,
      downPayment: 5000,
      tradeInValue: 0,
      salesTaxRatePercent: 7,
      financeSalesTax: true,
      termMonths: 60,
      aprPercent: 6.49,
    },
  },
  {
    id: "used-sedan",
    label: "Used Sedan ($18.5k · 48m)",
    subtitle: "$18,500 · $2.5k down · 7% tax · 7.99% APR",
    input: {
      vehiclePrice: 18500,
      downPayment: 2500,
      tradeInValue: 0,
      salesTaxRatePercent: 7,
      financeSalesTax: true,
      termMonths: 48,
      aprPercent: 7.99,
    },
  },
  {
    id: "ev-trade-in",
    label: "EV ($45k w/ $8k Trade-in)",
    subtitle: "$45,000 · $4k down · $8k trade · 5.49% APR",
    input: {
      vehiclePrice: 45000,
      downPayment: 4000,
      tradeInValue: 8000,
      salesTaxRatePercent: 6.5,
      financeSalesTax: true,
      termMonths: 60,
      aprPercent: 5.49,
    },
  },
] as const;

export interface AutoLoanYearRow {
  year: number;
  monthsInYear: number;
  totalPayment: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface AutoLoanTermComparisonRow {
  termMonths: number;
  monthlyPayment: number;
  totalInterestPaid: number;
  totalLoanPayments: number;
  totalCostOfCar: number;
  interestVs48Months: number;
}

export interface AutoLoanResult {
  valid: boolean;
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  salesTaxRatePercent: number;
  financeSalesTax: boolean;
  termMonths: number;
  aprPercent: number;
  taxableAmount: number;
  salesTaxAmount: number;
  tradeInTaxSavings: number;
  upfrontCashDue: number;
  totalLoanAmount: number;
  monthlyPayment: number;
  totalInterestPaid: number;
  totalLoanPayments: number;
  totalCostOfCar: number;
  principalSharePercent: number;
  interestSharePercent: number;
  termComparison: AutoLoanTermComparisonRow[];
  yearlySchedule: AutoLoanYearRow[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function computeAutoMonthlyPayment(
  principal: number,
  aprPercent: number,
  termMonths: number,
): number {
  if (principal <= 0 || termMonths <= 0) return 0;
  const monthlyRate = aprPercent / 100 / 12;
  if (monthlyRate === 0) {
    return principal / termMonths;
  }
  const factor = Math.pow(1 + monthlyRate, termMonths);
  return (principal * (monthlyRate * factor)) / (factor - 1);
}

interface AmortizationSummary {
  monthlyPayment: number;
  totalInterestPaid: number;
  totalLoanPayments: number;
  yearlySchedule: AutoLoanYearRow[];
}

function simulateAutoAmortization(
  loanAmount: number,
  aprPercent: number,
  termMonths: number,
): AmortizationSummary {
  if (loanAmount <= 0 || termMonths <= 0) {
    return {
      monthlyPayment: 0,
      totalInterestPaid: 0,
      totalLoanPayments: 0,
      yearlySchedule: [],
    };
  }

  const monthlyRate = aprPercent / 100 / 12;
  const paymentExact = computeAutoMonthlyPayment(loanAmount, aprPercent, termMonths);
  const yearlyMap = new Map<number, AutoLoanYearRow>();

  let balance = loanAmount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;

  for (let month = 1; month <= termMonths && balance > 0.005; month += 1) {
    const year = Math.ceil(month / 12);
    const interest = monthlyRate === 0 ? 0 : balance * monthlyRate;

    let payment: number;
    let principalPaid: number;

    if (month === termMonths || balance + interest <= paymentExact + 0.005) {
      principalPaid = balance;
      payment = balance + interest;
      balance = 0;
    } else {
      payment = paymentExact;
      principalPaid = payment - interest;
      balance = Math.max(0, balance - principalPaid);
      if (balance < 0.005) {
        principalPaid += balance;
        payment += balance;
        balance = 0;
      }
    }

    cumulativeInterest += interest;
    cumulativePrincipal += principalPaid;

    const existing = yearlyMap.get(year);
    if (existing) {
      existing.monthsInYear += 1;
      existing.totalPayment = round2(existing.totalPayment + payment);
      existing.principalPaid = round2(existing.principalPaid + principalPaid);
      existing.interestPaid = round2(existing.interestPaid + interest);
      existing.endingBalance = round2(balance);
      existing.cumulativeInterest = round2(cumulativeInterest);
      existing.cumulativePrincipal = round2(cumulativePrincipal);
    } else {
      yearlyMap.set(year, {
        year,
        monthsInYear: 1,
        totalPayment: round2(payment),
        principalPaid: round2(principalPaid),
        interestPaid: round2(interest),
        endingBalance: round2(balance),
        cumulativeInterest: round2(cumulativeInterest),
        cumulativePrincipal: round2(cumulativePrincipal),
      });
    }
  }

  return {
    monthlyPayment: round2(paymentExact),
    totalInterestPaid: round2(cumulativeInterest),
    totalLoanPayments: round2(loanAmount + cumulativeInterest),
    yearlySchedule: Array.from(yearlyMap.values()),
  };
}

/**
 * Calculates US auto loan payment, sales tax (with standard trade-in credit),
 * 48/60/72-month term comparisons, and yearly amortization schedule.
 */
export function calculateAutoLoan(raw: AutoLoanInput): AutoLoanResult {
  const vehiclePrice = clamp(raw.vehiclePrice, 0, 5_000_000);
  const downPayment = clamp(raw.downPayment, 0, 5_000_000);
  const tradeInValue = clamp(raw.tradeInValue, 0, 5_000_000);
  const salesTaxRatePercent = clamp(raw.salesTaxRatePercent, 0, 25);
  const financeSalesTax = Boolean(raw.financeSalesTax);
  const termMonths = Math.round(clamp(raw.termMonths, 1, 120));
  const aprPercent = clamp(raw.aprPercent, 0, 40);

  const valid = vehiclePrice > 0 && termMonths >= 1;

  // Standard US rule: trade-in value reduces taxable purchase price
  const taxableAmountExact = Math.max(0, vehiclePrice - tradeInValue);
  const salesTaxExact = taxableAmountExact * (salesTaxRatePercent / 100);
  const tradeInTaxSavingsExact =
    Math.min(vehiclePrice, tradeInValue) * (salesTaxRatePercent / 100);

  const rawLoanAmount = financeSalesTax
    ? vehiclePrice - downPayment - tradeInValue + salesTaxExact
    : vehiclePrice - downPayment - tradeInValue;
  const loanAmountExact = Math.max(0, rawLoanAmount);

  const upfrontCashDueExact = financeSalesTax
    ? downPayment
    : downPayment + salesTaxExact;

  if (!valid) {
    return {
      valid: false,
      vehiclePrice: round2(vehiclePrice),
      downPayment: round2(downPayment),
      tradeInValue: round2(tradeInValue),
      salesTaxRatePercent: round2(salesTaxRatePercent),
      financeSalesTax,
      termMonths,
      aprPercent: round2(aprPercent),
      taxableAmount: 0,
      salesTaxAmount: 0,
      tradeInTaxSavings: 0,
      upfrontCashDue: 0,
      totalLoanAmount: 0,
      monthlyPayment: 0,
      totalInterestPaid: 0,
      totalLoanPayments: 0,
      totalCostOfCar: 0,
      principalSharePercent: 100,
      interestSharePercent: 0,
      termComparison: [],
      yearlySchedule: [],
    };
  }

  const sim = simulateAutoAmortization(loanAmountExact, aprPercent, termMonths);
  const totalCostOfCar = round2(
    vehiclePrice + salesTaxExact + sim.totalInterestPaid,
  );

  const principalSharePercent =
    sim.totalLoanPayments > 0
      ? round2((loanAmountExact / sim.totalLoanPayments) * 100)
      : 100;
  const interestSharePercent =
    sim.totalLoanPayments > 0
      ? round2(Math.max(0, 100 - principalSharePercent))
      : 0;

  // 48 / 60 / 72-month comparison table for the same financed amount & APR
  const rawComparisons = AUTO_LOAN_COMPARISON_TERMS.map((months) => {
    const cmp = simulateAutoAmortization(loanAmountExact, aprPercent, months);
    return {
      termMonths: months,
      monthlyPayment: cmp.monthlyPayment,
      totalInterestPaid: cmp.totalInterestPaid,
      totalLoanPayments: cmp.totalLoanPayments,
      totalCostOfCar: round2(vehiclePrice + salesTaxExact + cmp.totalInterestPaid),
    };
  });
  const base48Interest = rawComparisons[0]?.totalInterestPaid ?? 0;
  const termComparison: AutoLoanTermComparisonRow[] = rawComparisons.map(
    (row) => ({
      ...row,
      interestVs48Months: round2(row.totalInterestPaid - base48Interest),
    }),
  );

  return {
    valid: true,
    vehiclePrice: round2(vehiclePrice),
    downPayment: round2(downPayment),
    tradeInValue: round2(tradeInValue),
    salesTaxRatePercent: round2(salesTaxRatePercent),
    financeSalesTax,
    termMonths,
    aprPercent: round2(aprPercent),
    taxableAmount: round2(taxableAmountExact),
    salesTaxAmount: round2(salesTaxExact),
    tradeInTaxSavings: round2(tradeInTaxSavingsExact),
    upfrontCashDue: round2(upfrontCashDueExact),
    totalLoanAmount: round2(loanAmountExact),
    monthlyPayment: sim.monthlyPayment,
    totalInterestPaid: sim.totalInterestPaid,
    totalLoanPayments: sim.totalLoanPayments,
    totalCostOfCar,
    principalSharePercent,
    interestSharePercent,
    termComparison,
    yearlySchedule: sim.yearlySchedule,
  };
}

export function formatAutoUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function buildAutoLoanCsv(result: AutoLoanResult): string {
  const header = [
    "Year",
    "Total Payment ($)",
    "Principal Paid ($)",
    "Interest Paid ($)",
    "Ending Balance ($)",
    "Cumulative Interest ($)",
  ].join(",");

  const rows = result.yearlySchedule.map((row) =>
    [
      row.year,
      row.totalPayment.toFixed(2),
      row.principalPaid.toFixed(2),
      row.interestPaid.toFixed(2),
      row.endingBalance.toFixed(2),
      row.cumulativeInterest.toFixed(2),
    ].join(","),
  );

  return [header, ...rows].join("\n") + "\n";
}

export function formatAutoLoanSummary(result: AutoLoanResult): string {
  const taxTreatment = result.financeSalesTax
    ? "Rolled into loan"
    : "Paid upfront at signing";

  const lines = [
    "US Auto Loan & Car Payment Summary",
    `Vehicle Price: ${formatAutoUsd(result.vehiclePrice)}`,
    `Down Payment: ${formatAutoUsd(result.downPayment)}`,
    `Trade-in Value: ${formatAutoUsd(result.tradeInValue)}`,
    `Sales Tax (${result.salesTaxRatePercent}% on ${formatAutoUsd(result.taxableAmount)}): ${formatAutoUsd(result.salesTaxAmount)} (${taxTreatment})`,
    `Loan Term & APR: ${result.termMonths} months @ ${result.aprPercent}% APR`,
    "---",
    `Monthly Payment: ${formatAutoUsd(result.monthlyPayment)}/mo`,
    `Total Loan Amount: ${formatAutoUsd(result.totalLoanAmount)}`,
    `Total Interest Paid: ${formatAutoUsd(result.totalInterestPaid)} (${result.interestSharePercent.toFixed(1)}% of loan payments)`,
    `Total Cost of Car: ${formatAutoUsd(result.totalCostOfCar)}`,
    `Upfront Cash Due at Signing: ${formatAutoUsd(result.upfrontCashDue)}`,
    "",
    AUTO_LOAN_DISCLAIMER,
    "https://randomtopics.app/auto-loan-calculator",
  ];

  return lines.join("\n");
}

export interface AutoLoanReferenceRow {
  aprLabel: string;
  monthly48: string;
  interest48: string;
  monthly60: string;
  interest60: string;
  monthly72: string;
  interest72: string;
}

const REFERENCE_AUTO_APRS = [0, 3.9, 5.5, 6.5, 7.5, 9, 11];

export const AUTO_LOAN_REFERENCE_TABLE: readonly AutoLoanReferenceRow[] =
  REFERENCE_AUTO_APRS.map((apr) => {
    const r48 = simulateAutoAmortization(35_000, apr, 48);
    const r60 = simulateAutoAmortization(35_000, apr, 60);
    const r72 = simulateAutoAmortization(35_000, apr, 72);
    return {
      aprLabel: `${apr.toFixed(1)}%`,
      monthly48: formatAutoUsd(r48.monthlyPayment),
      interest48: formatAutoUsd(r48.totalInterestPaid, 0),
      monthly60: formatAutoUsd(r60.monthlyPayment),
      interest60: formatAutoUsd(r60.totalInterestPaid, 0),
      monthly72: formatAutoUsd(r72.monthlyPayment),
      interest72: formatAutoUsd(r72.totalInterestPaid, 0),
    };
  });

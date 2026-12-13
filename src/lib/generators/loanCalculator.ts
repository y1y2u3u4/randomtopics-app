export type LoanTermUnit = "years" | "months";
export type AmortizationView = "yearly" | "monthly";

export const LOAN_DISCLAIMER =
  "For informational estimates only — not financial advice.";

export interface LoanInput {
  loanAmount: number;
  annualRatePercent: number;
  termValue: number;
  termUnit: LoanTermUnit;
  extraMonthlyPayment: number;
}

export interface LoanPreset {
  id: string;
  label: string;
  subtitle: string;
  loanAmount: number;
  annualRatePercent: number;
  termValue: number;
  termUnit: LoanTermUnit;
}

export const DEFAULT_LOAN_INPUT: LoanInput = {
  loanAmount: 300000,
  annualRatePercent: 6.5,
  termValue: 30,
  termUnit: "years",
  extraMonthlyPayment: 0,
};

export const LOAN_PRESETS: readonly LoanPreset[] = [
  {
    id: "3yr-auto",
    label: "3-Yr Auto",
    subtitle: "$28k · 6.2% · 3 yrs",
    loanAmount: 28000,
    annualRatePercent: 6.2,
    termValue: 3,
    termUnit: "years",
  },
  {
    id: "5yr-personal",
    label: "5-Yr Personal",
    subtitle: "$15k · 10.5% · 5 yrs",
    loanAmount: 15000,
    annualRatePercent: 10.5,
    termValue: 5,
    termUnit: "years",
  },
  {
    id: "15yr-mortgage",
    label: "15-Yr Mortgage",
    subtitle: "$350k · 5.9% · 15 yrs",
    loanAmount: 350000,
    annualRatePercent: 5.9,
    termValue: 15,
    termUnit: "years",
  },
  {
    id: "30yr-mortgage",
    label: "30-Yr Mortgage",
    subtitle: "$350k · 6.5% · 30 yrs",
    loanAmount: 350000,
    annualRatePercent: 6.5,
    termValue: 30,
    termUnit: "years",
  },
] as const;

export const EXTRA_PAYMENT_CHIPS = [0, 100, 250, 500] as const;

export interface LoanMonthRow {
  month: number;
  year: number;
  payment: number;
  principalPaid: number;
  interestPaid: number;
  extraPaid: number;
  endingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface LoanYearRow {
  year: number;
  monthsInYear: number;
  totalPayment: number;
  principalPaid: number;
  interestPaid: number;
  extraPaid: number;
  endingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface LoanResult {
  valid: boolean;
  loanAmount: number;
  annualRatePercent: number;
  originalTermMonths: number;
  extraMonthlyPayment: number;
  monthlyPayment: number;
  effectiveMonthlyOutflow: number;
  totalInterestPaid: number;
  totalCost: number;
  baselineTotalInterest: number;
  baselineTotalCost: number;
  monthsToPayoff: number;
  interestSaved: number;
  monthsSaved: number;
  principalSharePercent: number;
  interestSharePercent: number;
  monthlySchedule: LoanMonthRow[];
  yearlySchedule: LoanYearRow[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function computeMonthlyPayment(
  principal: number,
  annualRatePercent: number,
  termMonths: number,
): number {
  if (principal <= 0 || termMonths <= 0) return 0;
  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate === 0) {
    return principal / termMonths;
  }
  const factor = Math.pow(1 + monthlyRate, termMonths);
  return (principal * (monthlyRate * factor)) / (factor - 1);
}

interface SimulationOutput {
  monthlySchedule: LoanMonthRow[];
  yearlySchedule: LoanYearRow[];
  totalInterestPaid: number;
  totalPaid: number;
  monthsToPayoff: number;
}

function simulateAmortization(
  loanAmount: number,
  annualRatePercent: number,
  termMonths: number,
  baseMonthlyPayment: number,
  extraMonthlyPayment: number,
): SimulationOutput {
  const monthlyRate = annualRatePercent / 100 / 12;
  const monthlySchedule: LoanMonthRow[] = [];
  const yearlyMap = new Map<number, LoanYearRow>();

  let balance = loanAmount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  let month = 0;
  const maxMonths = termMonths + 12;

  while (balance > 0.005 && month < maxMonths) {
    month += 1;
    const year = Math.ceil(month / 12);
    const interest = monthlyRate === 0 ? 0 : balance * monthlyRate;

    const plannedPayment = baseMonthlyPayment + extraMonthlyPayment;
    let payment: number;
    let principalPaid: number;
    let extraPaid: number;

    if (balance + interest <= plannedPayment + 0.005) {
      principalPaid = balance;
      payment = balance + interest;
      extraPaid = Math.max(0, payment - baseMonthlyPayment);
      balance = 0;
    } else {
      payment = plannedPayment;
      principalPaid = payment - interest;
      const basePrincipal = Math.max(0, baseMonthlyPayment - interest);
      extraPaid = Math.max(0, principalPaid - basePrincipal);
      balance = Math.max(0, balance - principalPaid);
      if (balance < 0.005) {
        principalPaid += balance;
        payment += balance;
        balance = 0;
      }
    }

    cumulativeInterest += interest;
    cumulativePrincipal += principalPaid;

    const row: LoanMonthRow = {
      month,
      year,
      payment: round2(payment),
      principalPaid: round2(principalPaid),
      interestPaid: round2(interest),
      extraPaid: round2(extraPaid),
      endingBalance: round2(balance),
      cumulativeInterest: round2(cumulativeInterest),
      cumulativePrincipal: round2(cumulativePrincipal),
    };
    monthlySchedule.push(row);

    const existingYear = yearlyMap.get(year);
    if (existingYear) {
      existingYear.monthsInYear += 1;
      existingYear.totalPayment = round2(existingYear.totalPayment + payment);
      existingYear.principalPaid = round2(
        existingYear.principalPaid + principalPaid,
      );
      existingYear.interestPaid = round2(existingYear.interestPaid + interest);
      existingYear.extraPaid = round2(existingYear.extraPaid + extraPaid);
      existingYear.endingBalance = round2(balance);
      existingYear.cumulativeInterest = round2(cumulativeInterest);
      existingYear.cumulativePrincipal = round2(cumulativePrincipal);
    } else {
      yearlyMap.set(year, {
        year,
        monthsInYear: 1,
        totalPayment: round2(payment),
        principalPaid: round2(principalPaid),
        interestPaid: round2(interest),
        extraPaid: round2(extraPaid),
        endingBalance: round2(balance),
        cumulativeInterest: round2(cumulativeInterest),
        cumulativePrincipal: round2(cumulativePrincipal),
      });
    }
  }

  return {
    monthlySchedule,
    yearlySchedule: Array.from(yearlyMap.values()),
    totalInterestPaid: round2(cumulativeInterest),
    totalPaid: round2(loanAmount + cumulativeInterest),
    monthsToPayoff: month,
  };
}

export function calculateLoan(raw: LoanInput): LoanResult {
  const loanAmount = clamp(raw.loanAmount, 0, 100_000_000);
  const annualRatePercent = clamp(raw.annualRatePercent, 0, 50);
  const extraMonthlyPayment = clamp(raw.extraMonthlyPayment, 0, 10_000_000);
  const rawMonths =
    raw.termUnit === "years" ? raw.termValue * 12 : raw.termValue;
  const originalTermMonths = Math.round(clamp(rawMonths, 0, 600));

  const valid = loanAmount > 0 && originalTermMonths >= 1;
  if (!valid) {
    return {
      valid: false,
      loanAmount: round2(loanAmount),
      annualRatePercent: round2(annualRatePercent),
      originalTermMonths,
      extraMonthlyPayment: round2(extraMonthlyPayment),
      monthlyPayment: 0,
      effectiveMonthlyOutflow: 0,
      totalInterestPaid: 0,
      totalCost: 0,
      baselineTotalInterest: 0,
      baselineTotalCost: 0,
      monthsToPayoff: 0,
      interestSaved: 0,
      monthsSaved: 0,
      principalSharePercent: 100,
      interestSharePercent: 0,
      monthlySchedule: [],
      yearlySchedule: [],
    };
  }

  const basePaymentExact = computeMonthlyPayment(
    loanAmount,
    annualRatePercent,
    originalTermMonths,
  );
  const baseline = simulateAmortization(
    loanAmount,
    annualRatePercent,
    originalTermMonths,
    basePaymentExact,
    0,
  );
  const actual =
    extraMonthlyPayment > 0
      ? simulateAmortization(
          loanAmount,
          annualRatePercent,
          originalTermMonths,
          basePaymentExact,
          extraMonthlyPayment,
        )
      : baseline;

  const interestSaved = Math.max(
    0,
    round2(baseline.totalInterestPaid - actual.totalInterestPaid),
  );
  const monthsSaved = Math.max(
    0,
    baseline.monthsToPayoff - actual.monthsToPayoff,
  );
  const totalCost = actual.totalPaid;
  const principalSharePercent =
    totalCost > 0 ? round2((loanAmount / totalCost) * 100) : 100;
  const interestSharePercent =
    totalCost > 0 ? round2(Math.max(0, 100 - principalSharePercent)) : 0;

  return {
    valid: true,
    loanAmount: round2(loanAmount),
    annualRatePercent: round2(annualRatePercent),
    originalTermMonths,
    extraMonthlyPayment: round2(extraMonthlyPayment),
    monthlyPayment: round2(basePaymentExact),
    effectiveMonthlyOutflow: round2(basePaymentExact + extraMonthlyPayment),
    totalInterestPaid: actual.totalInterestPaid,
    totalCost,
    baselineTotalInterest: baseline.totalInterestPaid,
    baselineTotalCost: baseline.totalPaid,
    monthsToPayoff: actual.monthsToPayoff,
    interestSaved,
    monthsSaved,
    principalSharePercent,
    interestSharePercent,
    monthlySchedule: actual.monthlySchedule,
    yearlySchedule: actual.yearlySchedule,
  };
}

export function formatLoanUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatMonthsDuration(totalMonths: number): string {
  const safe = Math.max(0, Math.round(totalMonths));
  const years = Math.floor(safe / 12);
  const months = safe % 12;
  if (years === 0) return `${months} ${months === 1 ? "mo" : "mos"}`;
  if (months === 0) return `${years} ${years === 1 ? "yr" : "yrs"}`;
  return `${years} ${years === 1 ? "yr" : "yrs"} ${months} ${months === 1 ? "mo" : "mos"}`;
}

export function buildLoanAmortizationCsv(
  result: LoanResult,
  view: AmortizationView,
): string {
  if (view === "yearly") {
    const header = [
      "Year",
      "Total Payment ($)",
      "Principal Paid ($)",
      "Interest Paid ($)",
      "Extra Paid ($)",
      "Ending Balance ($)",
      "Cumulative Interest ($)",
    ].join(",");
    const rows = result.yearlySchedule.map((row) =>
      [
        row.year,
        row.totalPayment.toFixed(2),
        row.principalPaid.toFixed(2),
        row.interestPaid.toFixed(2),
        row.extraPaid.toFixed(2),
        row.endingBalance.toFixed(2),
        row.cumulativeInterest.toFixed(2),
      ].join(","),
    );
    return [header, ...rows].join("\n") + "\n";
  }

  const header = [
    "Month",
    "Year",
    "Payment ($)",
    "Principal Paid ($)",
    "Interest Paid ($)",
    "Extra Paid ($)",
    "Ending Balance ($)",
    "Cumulative Interest ($)",
  ].join(",");
  const rows = result.monthlySchedule.map((row) =>
    [
      row.month,
      row.year,
      row.payment.toFixed(2),
      row.principalPaid.toFixed(2),
      row.interestPaid.toFixed(2),
      row.extraPaid.toFixed(2),
      row.endingBalance.toFixed(2),
      row.cumulativeInterest.toFixed(2),
    ].join(","),
  );
  return [header, ...rows].join("\n") + "\n";
}

export function formatLoanSummary(result: LoanResult): string {
  const lines = [
    "Loan Payment & Amortization Summary",
    `Loan Amount: ${formatLoanUsd(result.loanAmount)}`,
    `Annual Interest Rate (APR): ${result.annualRatePercent}%`,
    `Original Term: ${formatMonthsDuration(result.originalTermMonths)} (${result.originalTermMonths} months)`,
    `Scheduled Monthly Payment: ${formatLoanUsd(result.monthlyPayment)}/mo`,
  ];

  if (result.extraMonthlyPayment > 0) {
    lines.push(
      `Extra Monthly Payment: +${formatLoanUsd(result.extraMonthlyPayment)}/mo (Total: ${formatLoanUsd(result.effectiveMonthlyOutflow)}/mo)`,
    );
    lines.push(
      `Payoff Time: ${formatMonthsDuration(result.monthsToPayoff)} (${result.monthsSaved} months shaved off)`,
    );
    lines.push(`Interest Saved: ${formatLoanUsd(result.interestSaved)}`);
  }

  lines.push(
    "---",
    `Total Interest Paid: ${formatLoanUsd(result.totalInterestPaid)} (${result.interestSharePercent.toFixed(1)}% of total cost)`,
    `Total Cost (Principal + Interest): ${formatLoanUsd(result.totalCost)}`,
    "",
    LOAN_DISCLAIMER,
    "https://randomtopics.app/loan-calculator",
  );

  return lines.join("\n");
}

export interface LoanRateReferenceRow {
  aprLabel: string;
  monthly3YrPer10k: string;
  monthly5YrPer10k: string;
  monthly15YrPer100k: string;
  monthly30YrPer100k: string;
}

const REFERENCE_APRS = [4, 5, 6, 6.5, 7, 8, 10];

export const LOAN_RATE_REFERENCE_TABLE: readonly LoanRateReferenceRow[] =
  REFERENCE_APRS.map((apr) => ({
    aprLabel: `${apr.toFixed(1)}%`,
    monthly3YrPer10k: formatLoanUsd(computeMonthlyPayment(10_000, apr, 36)),
    monthly5YrPer10k: formatLoanUsd(computeMonthlyPayment(10_000, apr, 60)),
    monthly15YrPer100k: formatLoanUsd(computeMonthlyPayment(100_000, apr, 180)),
    monthly30YrPer100k: formatLoanUsd(computeMonthlyPayment(100_000, apr, 360)),
  }));

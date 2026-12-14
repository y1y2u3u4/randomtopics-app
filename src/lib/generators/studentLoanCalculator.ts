// Pure browser-side US Student Loan Calculator math & schedule engine (Item #1497).
// Zero external APIs, zero AI cost, deterministic amortization with extra monthly payments.

export type StudentLoanScheduleView = "yearly" | "monthly";

export interface StudentLoanInput {
  loanAmount: number;
  annualRatePercent: number;
  termYears: number;
  extraMonthlyPayment: number;
}

export interface StudentLoanMonthlyRow {
  month: number;
  year: number;
  payment: number;
  principalPaid: number;
  interestPaid: number;
  extraPaid: number;
  endingBalance: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
}

export interface StudentLoanYearlyRow {
  year: number;
  totalPayment: number;
  principalPaid: number;
  interestPaid: number;
  extraPaid: number;
  endingBalance: number;
  standardEndingBalance: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
}

export interface StudentLoanBalancePoint {
  year: number;
  balance: number;
  standardBalance: number;
  cumulativePrincipal: number;
}

export interface StudentLoanResult {
  valid: boolean;
  error?: string;
  loanAmount: number;
  annualRatePercent: number;
  termYears: number;
  standardMonths: number;
  extraMonthlyPayment: number;
  monthlyPayment: number;
  totalMonthlyPayment: number;
  actualMonths: number;
  monthsSaved: number;
  standardTotalInterest: number;
  standardTotalPaid: number;
  totalInterest: number;
  totalPaid: number;
  interestSaved: number;
  principalSharePercent: number;
  interestSharePercent: number;
  firstMonthInterest: number;
  firstMonthPrincipal: number;
  monthlySchedule: StudentLoanMonthlyRow[];
  yearlySchedule: StudentLoanYearlyRow[];
  balanceCurve: StudentLoanBalancePoint[];
}

export interface StudentLoanPreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  input: StudentLoanInput;
}

export const STUDENT_LOAN_DISCLAIMER =
  "For informational estimates only — not financial, legal, or student loan counseling advice.";

export const DEFAULT_STUDENT_LOAN_INPUT: StudentLoanInput = {
  loanAmount: 37000,
  annualRatePercent: 6.53,
  termYears: 10,
  extraMonthlyPayment: 0,
};

export const STUDENT_LOAN_TERM_CHIPS = [5, 10, 15, 20, 25, 30] as const;

export const STUDENT_LOAN_EXTRA_CHIPS = [0, 50, 100, 250, 500] as const;

export const STUDENT_LOAN_PRESETS: StudentLoanPreset[] = [
  {
    id: "undergrad-37k",
    label: "Undergrad $37k",
    badge: "6.53% · 10 yr",
    subtitle: "Typical US federal bachelor's balance on 10-year standard plan",
    input: {
      loanAmount: 37000,
      annualRatePercent: 6.53,
      termYears: 10,
      extraMonthlyPayment: 0,
    },
  },
  {
    id: "grad-school-75k",
    label: "Grad School $75k",
    badge: "8.08% · 10 yr · +$100",
    subtitle: "Graduate Direct Unsubsidized / PLUS profile with $100/mo extra",
    input: {
      loanAmount: 75000,
      annualRatePercent: 8.08,
      termYears: 10,
      extraMonthlyPayment: 100,
    },
  },
  {
    id: "refinance-4-8",
    label: "Refinance 4.8%",
    badge: "4.8% · 7 yr · +$150",
    subtitle: "$55,000 refinanced at lower private rate with extra payoff",
    input: {
      loanAmount: 55000,
      annualRatePercent: 4.8,
      termYears: 7,
      extraMonthlyPayment: 150,
    },
  },
];

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatStudentLoanUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatStudentLoanDuration(totalMonths: number): string {
  const months = Math.max(0, Math.round(totalMonths));
  if (months === 0) return "0 months";
  const yrs = Math.floor(months / 12);
  const rem = months % 12;
  const yrStr = yrs === 1 ? "1 yr" : `${yrs} yrs`;
  const moStr = rem === 1 ? "1 mo" : `${rem} mos`;
  if (yrs === 0) return moStr;
  if (rem === 0) return yrStr;
  return `${yrStr} ${moStr}`;
}

export function computeMonthlyPayment(
  principal: number,
  annualRatePercent: number,
  totalMonths: number,
): number {
  if (principal <= 0 || totalMonths <= 0) return 0;
  const r = annualRatePercent / 100 / 12;
  if (r <= 0) return principal / totalMonths;
  const factor = Math.pow(1 + r, totalMonths);
  return (principal * (r * factor)) / (factor - 1);
}

interface SimulatedAmortization {
  monthlyRows: StudentLoanMonthlyRow[];
  yearlyEndBalance: Map<number, number>;
  totalInterest: number;
  totalPaid: number;
  actualMonths: number;
}

function simulateAmortization(
  principal: number,
  annualRatePercent: number,
  baseMonthlyPayment: number,
  extraMonthlyPayment: number,
  maxMonths: number,
): SimulatedAmortization {
  const r = annualRatePercent / 100 / 12;
  const monthlyRows: StudentLoanMonthlyRow[] = [];
  const yearlyEndBalance = new Map<number, number>();

  let balance = principal;
  let cumulativePrincipal = 0;
  let cumulativeInterest = 0;
  let totalPaid = 0;
  let month = 0;

  // Hard cap prevents runaway loops on malformed inputs while guaranteeing exact standard term payoff
  const hardLimit = Math.max(maxMonths + 12, 720);

  while (balance > 0.005 && month < hardLimit) {
    month += 1;
    const year = Math.ceil(month / 12);
    const interest = r > 0 ? balance * r : 0;

    let scheduledPayment = baseMonthlyPayment;
    const extra = extraMonthlyPayment;
    let principalFromScheduled = scheduledPayment - interest;

    if (principalFromScheduled < 0) {
      principalFromScheduled = 0;
    }

    let principalThisMonth = principalFromScheduled + extra;
    let actualExtra = extra;
    let actualPayment = scheduledPayment + extra;

    if (principalThisMonth >= balance || month === maxMonths && extraMonthlyPayment === 0) {
      // Final payment settles the remaining balance cleanly
      principalThisMonth = balance;
      actualPayment = balance + interest;
      actualExtra = Math.max(0, actualPayment - scheduledPayment);
      scheduledPayment = Math.min(scheduledPayment, actualPayment);
    }

    balance = Math.max(0, balance - principalThisMonth);
    if (balance < 0.005) balance = 0;

    cumulativePrincipal += principalThisMonth;
    cumulativeInterest += interest;
    totalPaid += actualPayment;

    monthlyRows.push({
      month,
      year,
      payment: round2(actualPayment),
      principalPaid: round2(principalThisMonth),
      interestPaid: round2(interest),
      extraPaid: round2(actualExtra),
      endingBalance: round2(balance),
      cumulativePrincipal: round2(cumulativePrincipal),
      cumulativeInterest: round2(cumulativeInterest),
    });

    yearlyEndBalance.set(year, round2(balance));
  }

  return {
    monthlyRows,
    yearlyEndBalance,
    totalInterest: round2(cumulativeInterest),
    totalPaid: round2(totalPaid),
    actualMonths: month,
  };
}

export function calculateStudentLoan(input: StudentLoanInput): StudentLoanResult {
  const loanAmount = Number.isFinite(input.loanAmount) ? input.loanAmount : 0;
  const annualRatePercent = Number.isFinite(input.annualRatePercent)
    ? Math.max(0, Math.min(35, input.annualRatePercent))
    : 0;
  const rawTermYears = Number.isFinite(input.termYears) ? input.termYears : 0;
  const termYears = Math.round(rawTermYears);
  const extraMonthlyPayment = Number.isFinite(input.extraMonthlyPayment)
    ? Math.max(0, input.extraMonthlyPayment)
    : 0;

  if (loanAmount <= 0) {
    return emptyResult(
      loanAmount,
      annualRatePercent,
      termYears,
      extraMonthlyPayment,
      "Enter a loan balance greater than $0.",
    );
  }
  if (termYears < 5 || termYears > 30) {
    return emptyResult(
      loanAmount,
      annualRatePercent,
      termYears,
      extraMonthlyPayment,
      "Choose a repayment term between 5 and 30 years.",
    );
  }

  const standardMonths = termYears * 12;
  const exactMonthlyPayment = computeMonthlyPayment(
    loanAmount,
    annualRatePercent,
    standardMonths,
  );

  const baseline = simulateAmortization(
    loanAmount,
    annualRatePercent,
    exactMonthlyPayment,
    0,
    standardMonths,
  );

  const actual =
    extraMonthlyPayment > 0
      ? simulateAmortization(
          loanAmount,
          annualRatePercent,
          exactMonthlyPayment,
          extraMonthlyPayment,
          standardMonths,
        )
      : baseline;

  // Build yearly schedule across actual payoff years (and preserve baseline balance for chart comparison)
  const actualYears = Math.max(1, Math.ceil(actual.actualMonths / 12));
  const yearlySchedule: StudentLoanYearlyRow[] = [];

  for (let y = 1; y <= actualYears; y += 1) {
    const rows = actual.monthlyRows.filter((row) => row.year === y);
    if (rows.length === 0) continue;
    const last = rows[rows.length - 1];
    const totalPayment = round2(rows.reduce((s, r) => s + r.payment, 0));
    const principalPaid = round2(rows.reduce((s, r) => s + r.principalPaid, 0));
    const interestPaid = round2(rows.reduce((s, r) => s + r.interestPaid, 0));
    const extraPaid = round2(rows.reduce((s, r) => s + r.extraPaid, 0));
    const standardEndingBalance = baseline.yearlyEndBalance.get(y) ?? 0;

    yearlySchedule.push({
      year: y,
      totalPayment,
      principalPaid,
      interestPaid,
      extraPaid,
      endingBalance: last.endingBalance,
      standardEndingBalance,
      cumulativePrincipal: last.cumulativePrincipal,
      cumulativeInterest: last.cumulativeInterest,
    });
  }

  // Balance & Cumulative Principal SVG trajectory curve from Year 0..termYears
  const balanceCurve: StudentLoanBalancePoint[] = [
    {
      year: 0,
      balance: round2(loanAmount),
      standardBalance: round2(loanAmount),
      cumulativePrincipal: 0,
    },
  ];
  for (let y = 1; y <= termYears; y += 1) {
    const row = yearlySchedule.find((r) => r.year === y);
    const stdBal = baseline.yearlyEndBalance.get(y) ?? 0;
    balanceCurve.push({
      year: y,
      balance: row ? row.endingBalance : 0,
      standardBalance: stdBal,
      cumulativePrincipal: row ? row.cumulativePrincipal : round2(loanAmount),
    });
  }

  const totalPaid = actual.totalPaid;
  const totalInterest = actual.totalInterest;
  const principalSharePercent =
    totalPaid > 0 ? round2((loanAmount / totalPaid) * 100) : 100;
  const interestSharePercent = round2(Math.max(0, 100 - principalSharePercent));
  const interestSaved = round2(
    Math.max(0, baseline.totalInterest - actual.totalInterest),
  );
  const monthsSaved = Math.max(0, baseline.actualMonths - actual.actualMonths);

  const firstRow = actual.monthlyRows[0];

  return {
    valid: true,
    loanAmount: round2(loanAmount),
    annualRatePercent: round2(annualRatePercent),
    termYears,
    standardMonths,
    extraMonthlyPayment: round2(extraMonthlyPayment),
    monthlyPayment: round2(exactMonthlyPayment),
    totalMonthlyPayment: round2(exactMonthlyPayment + extraMonthlyPayment),
    actualMonths: actual.actualMonths,
    monthsSaved,
    standardTotalInterest: baseline.totalInterest,
    standardTotalPaid: baseline.totalPaid,
    totalInterest,
    totalPaid,
    interestSaved,
    principalSharePercent,
    interestSharePercent,
    firstMonthInterest: firstRow ? firstRow.interestPaid : 0,
    firstMonthPrincipal: firstRow ? firstRow.principalPaid : 0,
    monthlySchedule: actual.monthlyRows,
    yearlySchedule,
    balanceCurve,
  };
}

function emptyResult(
  loanAmount: number,
  annualRatePercent: number,
  termYears: number,
  extraMonthlyPayment: number,
  error: string,
): StudentLoanResult {
  return {
    valid: false,
    error,
    loanAmount,
    annualRatePercent,
    termYears,
    standardMonths: Math.max(0, termYears * 12),
    extraMonthlyPayment,
    monthlyPayment: 0,
    totalMonthlyPayment: 0,
    actualMonths: 0,
    monthsSaved: 0,
    standardTotalInterest: 0,
    standardTotalPaid: 0,
    totalInterest: 0,
    totalPaid: 0,
    interestSaved: 0,
    principalSharePercent: 100,
    interestSharePercent: 0,
    firstMonthInterest: 0,
    firstMonthPrincipal: 0,
    monthlySchedule: [],
    yearlySchedule: [],
    balanceCurve: [],
  };
}

export function buildStudentLoanCsv(
  result: StudentLoanResult,
  view: StudentLoanScheduleView = "yearly",
): string {
  if (!result.valid) return "";
  if (view === "monthly") {
    const header =
      "Month,Year,Total Payment ($),Principal ($),Interest ($),Extra Paid ($),Remaining Balance ($)";
    const lines = result.monthlySchedule.map(
      (r) =>
        `${r.month},${r.year},${r.payment.toFixed(2)},${r.principalPaid.toFixed(2)},${r.interestPaid.toFixed(2)},${r.extraPaid.toFixed(2)},${r.endingBalance.toFixed(2)}`,
    );
    return [header, ...lines].join("\n") + "\n";
  }

  const header =
    "Year,Yearly Payment ($),Principal Paid ($),Interest Paid ($),Extra Paid ($),Remaining Balance ($),Cumulative Principal ($)";
  const lines = result.yearlySchedule.map(
    (r) =>
      `${r.year},${r.totalPayment.toFixed(2)},${r.principalPaid.toFixed(2)},${r.interestPaid.toFixed(2)},${r.extraPaid.toFixed(2)},${r.endingBalance.toFixed(2)},${r.cumulativePrincipal.toFixed(2)}`,
  );
  return [header, ...lines].join("\n") + "\n";
}

export function formatStudentLoanSummary(result: StudentLoanResult): string {
  if (!result.valid) return "Invalid student loan inputs.";
  const lines = [
    "US Student Loan Payoff Summary",
    `Loan Principal: ${formatStudentLoanUsd(result.loanAmount, 0)}`,
    `APR: ${result.annualRatePercent.toFixed(2)}% | Term: ${result.termYears} years (${result.standardMonths} mos)`,
    `Standard Monthly Payment: ${formatStudentLoanUsd(result.monthlyPayment)}`,
  ];
  if (result.extraMonthlyPayment > 0) {
    lines.push(
      `Extra Monthly Payment: +${formatStudentLoanUsd(result.extraMonthlyPayment)}/mo (Total: ${formatStudentLoanUsd(result.totalMonthlyPayment)}/mo)`,
    );
    lines.push(
      `Early Payoff Time: ${formatStudentLoanDuration(result.actualMonths)} (${result.monthsSaved} months faster)`,
    );
    lines.push(
      `Interest Saved: ${formatStudentLoanUsd(result.interestSaved)}`,
    );
  } else {
    lines.push(`Payoff Time: ${formatStudentLoanDuration(result.actualMonths)}`);
  }
  lines.push(`Total Interest Paid: ${formatStudentLoanUsd(result.totalInterest)}`);
  lines.push(`Total Repayment Cost: ${formatStudentLoanUsd(result.totalPaid)}`);
  lines.push(STUDENT_LOAN_DISCLAIMER);
  lines.push("Calculated on https://randomtopics.app/student-loan-calculator");
  return lines.join("\n");
}

export interface StudentLoanReferenceRow {
  balanceLabel: string;
  monthly10Yr: string;
  interest10Yr: string;
  monthly20Yr: string;
  interest20Yr: string;
  extra100Saved10Yr: string;
  extra100MonthsSaved10Yr: string;
}

const REFERENCE_BALANCES = [20000, 37000, 55000, 75000, 100000, 150000];
const REFERENCE_APR = 6.53;

export const STUDENT_LOAN_REFERENCE_TABLE: StudentLoanReferenceRow[] =
  REFERENCE_BALANCES.map((bal) => {
    const r10 = calculateStudentLoan({
      loanAmount: bal,
      annualRatePercent: REFERENCE_APR,
      termYears: 10,
      extraMonthlyPayment: 0,
    });
    const r20 = calculateStudentLoan({
      loanAmount: bal,
      annualRatePercent: REFERENCE_APR,
      termYears: 20,
      extraMonthlyPayment: 0,
    });
    const r10Extra = calculateStudentLoan({
      loanAmount: bal,
      annualRatePercent: REFERENCE_APR,
      termYears: 10,
      extraMonthlyPayment: 100,
    });
    return {
      balanceLabel: formatStudentLoanUsd(bal, 0),
      monthly10Yr: formatStudentLoanUsd(r10.monthlyPayment),
      interest10Yr: formatStudentLoanUsd(r10.totalInterest, 0),
      monthly20Yr: formatStudentLoanUsd(r20.monthlyPayment),
      interest20Yr: formatStudentLoanUsd(r20.totalInterest, 0),
      extra100Saved10Yr: formatStudentLoanUsd(r10Extra.interestSaved, 0),
      extra100MonthsSaved10Yr: `${r10Extra.monthsSaved} mos`,
    };
  });

// US HELOC (Home Equity Line of Credit) Calculator pure logic (zero AI, 100% local).

export interface HelocInput {
  homeValue: number;
  mortgageBalance: number;
  maxLtvPercent: number;
  aprPercent: number;
  drawYears: number;
  repaymentYears: number;
  /** Optional planned draw amount; null/undefined uses the full max available credit line. */
  customDrawAmount?: number | null;
}

export interface HelocScheduleRow {
  year: number;
  phase: "draw" | "repayment";
  annualPayment: number;
  principalPaid: number;
  interestPaid: number;
  cumulativeInterest: number;
  endingBalance: number;
}

export interface HelocResult {
  valid: boolean;
  error?: string;
  homeValue: number;
  mortgageBalance: number;
  maxLtvPercent: number;
  aprPercent: number;
  drawYears: number;
  repaymentYears: number;
  totalTermYears: number;
  currentEquity: number;
  currentLtvPercent: number;
  maxCombinedDebt: number;
  maxCreditLine: number;
  borrowedAmount: number;
  combinedLtvAfterDraw: number;
  drawMonthlyPayment: number;
  repaymentMonthlyPayment: number;
  monthlyPaymentJump: number;
  monthlyPaymentJumpPercent: number;
  drawTotalInterest: number;
  repaymentTotalInterest: number;
  totalInterest: number;
  totalPaid: number;
  schedule: HelocScheduleRow[];
}

export interface HelocPreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  input: HelocInput;
}

export const HELOC_LTV_CHIPS = [80, 85, 90] as const;
export const HELOC_DRAW_YEAR_CHIPS = [5, 10, 15] as const;
export const HELOC_REPAYMENT_YEAR_CHIPS = [10, 15, 20] as const;

export const DEFAULT_HELOC_INPUT: HelocInput = {
  homeValue: 480000,
  mortgageBalance: 280000,
  maxLtvPercent: 85,
  aprPercent: 8.25,
  drawYears: 10,
  repaymentYears: 20,
  customDrawAmount: null,
};

export const HELOC_PRESETS: HelocPreset[] = [
  {
    id: "home-remodel",
    label: "Home Remodel (85% LTV)",
    badge: "$128k line",
    subtitle: "$480k home · $280k mortgage · 8.25% APR · 10/20 yr",
    input: {
      homeValue: 480000,
      mortgageBalance: 280000,
      maxLtvPercent: 85,
      aprPercent: 8.25,
      drawYears: 10,
      repaymentYears: 20,
      customDrawAmount: null,
    },
  },
  {
    id: "conservative-80",
    label: "Conservative 80% LTV",
    badge: "$140k line",
    subtitle: "$550k home · $300k mortgage · 7.75% APR · 10/20 yr",
    input: {
      homeValue: 550000,
      mortgageBalance: 300000,
      maxLtvPercent: 80,
      aprPercent: 7.75,
      drawYears: 10,
      repaymentYears: 20,
      customDrawAmount: null,
    },
  },
  {
    id: "max-equity-90",
    label: "Max Equity 90% LTV",
    badge: "$68k line",
    subtitle: "$420k home · $310k mortgage · 8.75% APR · 10/15 yr",
    input: {
      homeValue: 420000,
      mortgageBalance: 310000,
      maxLtvPercent: 90,
      aprPercent: 8.75,
      drawYears: 10,
      repaymentYears: 15,
      customDrawAmount: null,
    },
  },
];

export const HELOC_DISCLAIMER =
  "For informational estimates only — not financial, mortgage, or tax advice. Most US HELOCs carry variable APRs tied to the Prime Rate, so actual monthly payments can rise or fall.";

export function formatUsd(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "0%";
  return `${value.toFixed(decimals)}%`;
}

function monthlyAmortizedPayment(principal: number, monthlyRate: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return principal * ((monthlyRate * factor) / (factor - 1));
}

export function calculateHeloc(input: HelocInput): HelocResult {
  const { homeValue, mortgageBalance, maxLtvPercent, aprPercent, drawYears, repaymentYears } = input;

  const empty: HelocResult = {
    valid: false,
    homeValue,
    mortgageBalance,
    maxLtvPercent,
    aprPercent,
    drawYears,
    repaymentYears,
    totalTermYears: drawYears + repaymentYears,
    currentEquity: 0,
    currentLtvPercent: 0,
    maxCombinedDebt: 0,
    maxCreditLine: 0,
    borrowedAmount: 0,
    combinedLtvAfterDraw: 0,
    drawMonthlyPayment: 0,
    repaymentMonthlyPayment: 0,
    monthlyPaymentJump: 0,
    monthlyPaymentJumpPercent: 0,
    drawTotalInterest: 0,
    repaymentTotalInterest: 0,
    totalInterest: 0,
    totalPaid: 0,
    schedule: [],
  };

  if (!Number.isFinite(homeValue) || homeValue <= 0 || homeValue > 50_000_000) {
    return { ...empty, error: "Enter a home value between $1 and $50,000,000." };
  }
  if (!Number.isFinite(mortgageBalance) || mortgageBalance < 0 || mortgageBalance > 50_000_000) {
    return { ...empty, error: "Enter a non-negative existing mortgage balance." };
  }
  if (!Number.isFinite(maxLtvPercent) || maxLtvPercent < 50 || maxLtvPercent > 95) {
    return { ...empty, error: "Max CLTV limit must be between 50% and 95%." };
  }
  if (!Number.isFinite(aprPercent) || aprPercent < 0 || aprPercent > 35) {
    return { ...empty, error: "HELOC APR must be between 0% and 35%." };
  }
  if (!Number.isFinite(drawYears) || drawYears < 1 || drawYears > 15) {
    return { ...empty, error: "Draw period must be between 1 and 15 years." };
  }
  if (!Number.isFinite(repaymentYears) || repaymentYears < 1 || repaymentYears > 30) {
    return { ...empty, error: "Repayment period must be between 1 and 30 years." };
  }

  const drawYrs = Math.round(drawYears);
  const repayYrs = Math.round(repaymentYears);
  const currentEquity = Math.max(0, homeValue - mortgageBalance);
  const currentLtvPercent = (mortgageBalance / homeValue) * 100;
  const maxCombinedDebt = homeValue * (maxLtvPercent / 100);
  const maxCreditLine = Math.max(0, maxCombinedDebt - mortgageBalance);

  const hasCustomDraw =
    input.customDrawAmount !== null &&
    input.customDrawAmount !== undefined &&
    Number.isFinite(input.customDrawAmount);
  const borrowedAmount = hasCustomDraw
    ? Math.min(maxCreditLine, Math.max(0, input.customDrawAmount as number))
    : maxCreditLine;

  const combinedLtvAfterDraw = ((mortgageBalance + borrowedAmount) / homeValue) * 100;
  const monthlyRate = aprPercent / 100 / 12;
  const drawMonths = drawYrs * 12;
  const repaymentMonths = repayYrs * 12;

  const drawMonthlyPayment = borrowedAmount * monthlyRate;
  const drawTotalInterest = drawMonthlyPayment * drawMonths;

  const repaymentMonthlyPayment = monthlyAmortizedPayment(
    borrowedAmount,
    monthlyRate,
    repaymentMonths,
  );

  // Build exact year-by-year schedule across both Draw and Repayment phases
  const schedule: HelocScheduleRow[] = [];
  let balance = borrowedAmount;
  let cumulativeInterest = 0;

  for (let yr = 1; yr <= drawYrs; yr++) {
    const annualInterest = drawMonthlyPayment * 12;
    cumulativeInterest += annualInterest;
    schedule.push({
      year: yr,
      phase: "draw",
      annualPayment: annualInterest,
      principalPaid: 0,
      interestPaid: annualInterest,
      cumulativeInterest,
      endingBalance: balance,
    });
  }

  let repaymentTotalInterest = 0;
  for (let yr = 1; yr <= repayYrs; yr++) {
    let yrPrincipal = 0;
    let yrInterest = 0;
    let yrPayment = 0;
    for (let m = 0; m < 12; m++) {
      if (balance <= 1e-6) break;
      const interest = balance * monthlyRate;
      let principal = repaymentMonthlyPayment - interest;
      if (principal > balance || (yr === repayYrs && m === 11)) {
        principal = balance;
      }
      const actualPayment = principal + interest;
      balance = Math.max(0, balance - principal);
      yrPrincipal += principal;
      yrInterest += interest;
      yrPayment += actualPayment;
      repaymentTotalInterest += interest;
      cumulativeInterest += interest;
    }
    schedule.push({
      year: drawYrs + yr,
      phase: "repayment",
      annualPayment: yrPayment,
      principalPaid: yrPrincipal,
      interestPaid: yrInterest,
      cumulativeInterest,
      endingBalance: balance < 0.01 ? 0 : balance,
    });
  }

  const totalInterest = drawTotalInterest + repaymentTotalInterest;
  const totalPaid = borrowedAmount + totalInterest;
  const monthlyPaymentJump = repaymentMonthlyPayment - drawMonthlyPayment;
  const monthlyPaymentJumpPercent =
    drawMonthlyPayment > 0 ? (monthlyPaymentJump / drawMonthlyPayment) * 100 : 0;

  return {
    valid: true,
    homeValue,
    mortgageBalance,
    maxLtvPercent,
    aprPercent,
    drawYears: drawYrs,
    repaymentYears: repayYrs,
    totalTermYears: drawYrs + repayYrs,
    currentEquity,
    currentLtvPercent,
    maxCombinedDebt,
    maxCreditLine,
    borrowedAmount,
    combinedLtvAfterDraw,
    drawMonthlyPayment,
    repaymentMonthlyPayment,
    monthlyPaymentJump,
    monthlyPaymentJumpPercent,
    drawTotalInterest,
    repaymentTotalInterest,
    totalInterest,
    totalPaid,
    schedule,
  };
}

export function buildHelocCsv(result: HelocResult): string {
  if (!result.valid || result.schedule.length === 0) return "";
  const header =
    "Year,Phase,Annual Payment ($),Principal Paid ($),Interest Paid ($),Cumulative Interest ($),Ending Balance ($)";
  const rows = result.schedule.map((r) =>
    [
      r.year,
      r.phase === "draw" ? "Draw (Interest-Only)" : "Repayment (P&I)",
      r.annualPayment.toFixed(2),
      r.principalPaid.toFixed(2),
      r.interestPaid.toFixed(2),
      r.cumulativeInterest.toFixed(2),
      r.endingBalance.toFixed(2),
    ].join(","),
  );
  return `${header}\n${rows.join("\n")}\n`;
}

export function formatHelocSummary(result: HelocResult): string {
  if (!result.valid) return "Invalid HELOC inputs.";
  return [
    "US HELOC Calculator Summary",
    `Home Value: ${formatUsd(result.homeValue)} | Mortgage Balance: ${formatUsd(result.mortgageBalance)} (Current LTV: ${formatPercent(result.currentLtvPercent, 1)})`,
    `Max CLTV Limit: ${result.maxLtvPercent}% | Max Available HELOC Line: ${formatUsd(result.maxCreditLine)}`,
    `Planned Draw: ${formatUsd(result.borrowedAmount)} at ${formatPercent(result.aprPercent, 2)} APR`,
    `Draw Period (${result.drawYears} yrs, Interest-Only): ${formatUsd(result.drawMonthlyPayment, 2)}/mo`,
    `Repayment Period (${result.repaymentYears} yrs, P&I): ${formatUsd(result.repaymentMonthlyPayment, 2)}/mo (+${formatUsd(Math.max(0, result.monthlyPaymentJump), 2)}/mo)`,
    `Total Interest (${result.totalTermYears} yrs): ${formatUsd(result.totalInterest)} | Total Paid: ${formatUsd(result.totalPaid)}`,
    "Calculate yours: https://randomtopics.app/heloc-calculator",
  ].join("\n");
}

export interface HelocReferenceRow {
  profile: string;
  homeValue: string;
  mortgageBalance: string;
  line80: string;
  line85: string;
  line90: string;
  drawMo85: string;
  repayMo85: string;
}

function buildReferenceRow(
  profile: string,
  homeValue: number,
  mortgageBalance: number,
): HelocReferenceRow {
  const r80 = calculateHeloc({
    homeValue,
    mortgageBalance,
    maxLtvPercent: 80,
    aprPercent: 8.25,
    drawYears: 10,
    repaymentYears: 20,
  });
  const r85 = calculateHeloc({
    homeValue,
    mortgageBalance,
    maxLtvPercent: 85,
    aprPercent: 8.25,
    drawYears: 10,
    repaymentYears: 20,
  });
  const r90 = calculateHeloc({
    homeValue,
    mortgageBalance,
    maxLtvPercent: 90,
    aprPercent: 8.25,
    drawYears: 10,
    repaymentYears: 20,
  });
  return {
    profile,
    homeValue: formatUsd(homeValue),
    mortgageBalance: formatUsd(mortgageBalance),
    line80: formatUsd(r80.maxCreditLine),
    line85: formatUsd(r85.maxCreditLine),
    line90: formatUsd(r90.maxCreditLine),
    drawMo85: `${formatUsd(r85.drawMonthlyPayment, 0)}/mo`,
    repayMo85: `${formatUsd(r85.repaymentMonthlyPayment, 0)}/mo`,
  };
}

export const HELOC_REFERENCE_TABLE: HelocReferenceRow[] = [
  buildReferenceRow("Starter Equity", 350000, 230000),
  buildReferenceRow("Median US Home", 450000, 270000),
  buildReferenceRow("Suburban Move-Up", 600000, 340000),
  buildReferenceRow("High-Equity Metro", 800000, 400000),
];

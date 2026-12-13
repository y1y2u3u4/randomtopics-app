export const CREDIT_CARD_PAYOFF_DISCLAIMER =
  "For informational estimates only — not financial, credit, or debt-counseling advice.";

export type CreditCardPayoffMode = "payment" | "target_months";

export interface CreditCardPayoffInput {
  mode: CreditCardPayoffMode;
  balance: number;
  aprPercent: number;
  monthlyPayment: number;
  targetMonths: number;
  startYear?: number;
  startMonth?: number; // 1..12
}

export interface CreditCardPayoffPreset {
  id: string;
  label: string;
  subtitle: string;
  input: CreditCardPayoffInput;
}

export const DEFAULT_CREDIT_CARD_START_YEAR = 2026;
export const DEFAULT_CREDIT_CARD_START_MONTH = 12;
export const MAX_PAYOFF_MONTHS = 600;

export const DEFAULT_CREDIT_CARD_INPUT: CreditCardPayoffInput = {
  mode: "payment",
  balance: 5000,
  aprPercent: 22.99,
  monthlyPayment: 200,
  targetMonths: 24,
  startYear: DEFAULT_CREDIT_CARD_START_YEAR,
  startMonth: DEFAULT_CREDIT_CARD_START_MONTH,
};

export const CREDIT_CARD_PRESETS: readonly CreditCardPayoffPreset[] = [
  {
    id: "card-5000",
    label: "$5,000 Card · 22.99% APR",
    subtitle: "$5,000 balance · 22.99% APR · $200/mo",
    input: {
      mode: "payment",
      balance: 5000,
      aprPercent: 22.99,
      monthlyPayment: 200,
      targetMonths: 24,
    },
  },
  {
    id: "holiday-12000",
    label: "$12,000 Holiday Debt Consolidation",
    subtitle: "$12,000 balance · 24.49% APR · $425/mo",
    input: {
      mode: "payment",
      balance: 12000,
      aprPercent: 24.49,
      monthlyPayment: 425,
      targetMonths: 36,
    },
  },
  {
    id: "student-2500",
    label: "$2,500 Student Card",
    subtitle: "$2,500 balance · 19.99% APR · $125/mo",
    input: {
      mode: "payment",
      balance: 2500,
      aprPercent: 19.99,
      monthlyPayment: 125,
      targetMonths: 24,
    },
  },
] as const;

export const TARGET_MONTH_CHIPS = [12, 18, 24, 36, 48, 60] as const;

export interface CreditCardScheduleRow {
  month: number;
  dateLabel: string;
  payment: number;
  principal: number;
  interest: number;
  totalInterest: number;
  remainingBalance: number;
}

export interface ExtraMonthlyComparison {
  extraAmount: number;
  newMonthlyPayment: number;
  newMonths: number;
  newYearsLabel: string;
  newPayoffDateLabel: string;
  monthsSaved: number;
  newTotalInterest: number;
  interestSaved: number;
}

export interface CreditCardPayoffResult {
  valid: boolean;
  mode: CreditCardPayoffMode;
  error: string | null;
  paymentTooLow: boolean;
  cappedAtMaxMonths: boolean;
  balance: number;
  aprPercent: number;
  firstMonthInterest: number;
  minPaymentToReducePrincipal: number;
  monthlyPayment: number;
  targetMonths: number;
  monthsToPayoff: number;
  yearsLabel: string;
  payoffDateLabel: string;
  totalInterest: number;
  totalPaid: number;
  principalSharePercent: number;
  interestSharePercent: number;
  extraComparisons: ExtraMonthlyComparison[];
  schedule: CreditCardScheduleRow[];
}

const SHORT_MONTHS = [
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

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function formatCreditCardUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatPayoffDuration(months: number): string {
  if (months <= 0) return "0 months";
  const yrs = Math.floor(months / 12);
  const rem = months % 12;
  if (yrs === 0) return `${rem} ${rem === 1 ? "month" : "months"}`;
  if (rem === 0) return `${yrs} ${yrs === 1 ? "yr" : "yrs"}`;
  return `${yrs} ${yrs === 1 ? "yr" : "yrs"} ${rem} ${rem === 1 ? "mo" : "mos"}`;
}

export function formatMonthOffset(
  startYear: number,
  startMonth: number,
  offsetMonths: number,
): string {
  const zeroBased = startYear * 12 + (startMonth - 1) + offsetMonths;
  const year = Math.floor(zeroBased / 12);
  const monthIdx = ((zeroBased % 12) + 12) % 12;
  return `${SHORT_MONTHS[monthIdx]} ${year}`;
}

interface SimulationOutcome {
  monthsToPayoff: number;
  totalInterest: number;
  totalPaid: number;
  cappedAtMaxMonths: boolean;
  schedule: CreditCardScheduleRow[];
}

function simulatePayoffSchedule(
  balance: number,
  aprPercent: number,
  monthlyPayment: number,
  startYear: number,
  startMonth: number,
  forceSettleAtMonth?: number,
): SimulationOutcome {
  const monthlyRate = aprPercent / 100 / 12;
  let remaining = round2(balance);
  let totalInterest = 0;
  let totalPaid = 0;
  const schedule: CreditCardScheduleRow[] = [];

  for (let month = 1; month <= MAX_PAYOFF_MONTHS; month += 1) {
    if (remaining <= 0.004) break;
    const interest = aprPercent === 0 ? 0 : round2(remaining * monthlyRate);
    let payment: number;
    let principal: number;

    const isForcedFinal =
      forceSettleAtMonth !== undefined && month === forceSettleAtMonth;

    if (isForcedFinal || remaining + interest <= monthlyPayment + 0.004) {
      payment = round2(remaining + interest);
      principal = remaining;
      remaining = 0;
    } else {
      payment = round2(monthlyPayment);
      principal = round2(payment - interest);
      if (principal <= 0) {
        return {
          monthsToPayoff: MAX_PAYOFF_MONTHS,
          totalInterest: round2(totalInterest),
          totalPaid: round2(totalPaid),
          cappedAtMaxMonths: true,
          schedule,
        };
      }
      remaining = round2(Math.max(0, remaining - principal));
    }

    totalInterest = round2(totalInterest + interest);
    totalPaid = round2(totalPaid + payment);

    schedule.push({
      month,
      dateLabel: formatMonthOffset(startYear, startMonth, month),
      payment,
      principal,
      interest,
      totalInterest,
      remainingBalance: remaining,
    });

    if (remaining <= 0.004) break;
  }

  const cappedAtMaxMonths = remaining > 0.004;
  return {
    monthsToPayoff: schedule.length,
    totalInterest,
    totalPaid,
    cappedAtMaxMonths,
    schedule,
  };
}

/**
 * Calculates required monthly payment for a target payoff duration in months.
 */
export function computeRequiredMonthlyPayment(
  balance: number,
  aprPercent: number,
  targetMonths: number,
): number {
  if (balance <= 0 || targetMonths <= 0) return 0;
  if (aprPercent <= 0) {
    return round2(balance / targetMonths);
  }
  const r = aprPercent / 100 / 12;
  const factor = Math.pow(1 + r, targetMonths);
  const exact = (balance * (r * factor)) / (factor - 1);
  return round2(exact);
}

/**
 * Calculates credit card payoff timeline, interest costs, target-month payment
 * solver, +$50 / +$100 extra monthly payment savings comparisons, and full
 * month-by-month amortization schedule.
 */
export function calculateCreditCardPayoff(
  raw: CreditCardPayoffInput,
): CreditCardPayoffResult {
  const mode: CreditCardPayoffMode =
    raw.mode === "target_months" ? "target_months" : "payment";
  const balance = round2(clamp(raw.balance, 0, 10_000_000));
  const aprPercent = round2(clamp(raw.aprPercent, 0, 99.99));
  const rawMonthlyPayment = round2(clamp(raw.monthlyPayment, 0, 10_000_000));
  const targetMonths = Math.round(clamp(raw.targetMonths, 1, MAX_PAYOFF_MONTHS));
  const startYear = Math.round(
    clamp(raw.startYear ?? DEFAULT_CREDIT_CARD_START_YEAR, 2020, 2100),
  );
  const startMonth = Math.round(
    clamp(raw.startMonth ?? DEFAULT_CREDIT_CARD_START_MONTH, 1, 12),
  );

  const monthlyRate = aprPercent / 100 / 12;
  const firstMonthInterest =
    aprPercent === 0 ? 0 : round2(balance * monthlyRate);
  const minPaymentToReducePrincipal =
    balance <= 0 ? 0 : round2(firstMonthInterest + 0.01);

  if (balance <= 0) {
    return {
      valid: false,
      mode,
      error: "Enter a card balance greater than $0 to calculate payoff.",
      paymentTooLow: false,
      cappedAtMaxMonths: false,
      balance: 0,
      aprPercent,
      firstMonthInterest: 0,
      minPaymentToReducePrincipal: 0,
      monthlyPayment: rawMonthlyPayment,
      targetMonths,
      monthsToPayoff: 0,
      yearsLabel: "0 months",
      payoffDateLabel: formatMonthOffset(startYear, startMonth, 0),
      totalInterest: 0,
      totalPaid: 0,
      principalSharePercent: 0,
      interestSharePercent: 0,
      extraComparisons: [],
      schedule: [],
    };
  }

  let effectivePayment = rawMonthlyPayment;

  if (mode === "target_months") {
    effectivePayment = computeRequiredMonthlyPayment(
      balance,
      aprPercent,
      targetMonths,
    );
  } else {
    if (effectivePayment <= 0) {
      return {
        valid: false,
        mode,
        error:
          aprPercent > 0
            ? `Payment must exceed monthly interest ${formatCreditCardUsd(firstMonthInterest, 2)} to pay off balance`
            : "Enter a monthly payment greater than $0 to pay off balance.",
        paymentTooLow: true,
        cappedAtMaxMonths: false,
        balance,
        aprPercent,
        firstMonthInterest,
        minPaymentToReducePrincipal,
        monthlyPayment: effectivePayment,
        targetMonths,
        monthsToPayoff: 0,
        yearsLabel: "Never",
        payoffDateLabel: "Never",
        totalInterest: 0,
        totalPaid: 0,
        principalSharePercent: 0,
        interestSharePercent: 0,
        extraComparisons: [],
        schedule: [],
      };
    }

    if (aprPercent > 0 && effectivePayment <= firstMonthInterest) {
      return {
        valid: false,
        mode,
        error: `Payment must exceed monthly interest ${formatCreditCardUsd(firstMonthInterest, 2)} to pay off balance`,
        paymentTooLow: true,
        cappedAtMaxMonths: false,
        balance,
        aprPercent,
        firstMonthInterest,
        minPaymentToReducePrincipal,
        monthlyPayment: effectivePayment,
        targetMonths,
        monthsToPayoff: 0,
        yearsLabel: "Never",
        payoffDateLabel: "Never",
        totalInterest: 0,
        totalPaid: 0,
        principalSharePercent: 0,
        interestSharePercent: 0,
        extraComparisons: [],
        schedule: [],
      };
    }
  }

  const baseSim = simulatePayoffSchedule(
    balance,
    aprPercent,
    effectivePayment,
    startYear,
    startMonth,
    mode === "target_months" ? targetMonths : undefined,
  );

  const monthsToPayoff = baseSim.monthsToPayoff;
  const totalInterest = baseSim.totalInterest;
  const totalPaid = baseSim.totalPaid;
  const principalSharePercent =
    totalPaid > 0 ? round2((balance / totalPaid) * 100) : 100;
  const interestSharePercent =
    totalPaid > 0 ? round2(Math.max(0, 100 - principalSharePercent)) : 0;

  const extraComparisons: ExtraMonthlyComparison[] = ([50, 100] as const).map(
    (extraAmount) => {
      const boostedPayment = round2(effectivePayment + extraAmount);
      const sim = simulatePayoffSchedule(
        balance,
        aprPercent,
        boostedPayment,
        startYear,
        startMonth,
      );
      const monthsSaved = Math.max(0, monthsToPayoff - sim.monthsToPayoff);
      const interestSaved = Math.max(0, round2(totalInterest - sim.totalInterest));
      return {
        extraAmount,
        newMonthlyPayment: boostedPayment,
        newMonths: sim.monthsToPayoff,
        newYearsLabel: formatPayoffDuration(sim.monthsToPayoff),
        newPayoffDateLabel: formatMonthOffset(
          startYear,
          startMonth,
          sim.monthsToPayoff,
        ),
        monthsSaved,
        newTotalInterest: sim.totalInterest,
        interestSaved,
      };
    },
  );

  return {
    valid: true,
    mode,
    error: baseSim.cappedAtMaxMonths
      ? "At this monthly payment, payoff exceeds 50 years (600 months). Increase your monthly payment to clear the balance sooner."
      : null,
    paymentTooLow: false,
    cappedAtMaxMonths: baseSim.cappedAtMaxMonths,
    balance,
    aprPercent,
    firstMonthInterest,
    minPaymentToReducePrincipal,
    monthlyPayment: effectivePayment,
    targetMonths,
    monthsToPayoff,
    yearsLabel: baseSim.cappedAtMaxMonths
      ? "50+ yrs (600+ mos)"
      : formatPayoffDuration(monthsToPayoff),
    payoffDateLabel: baseSim.cappedAtMaxMonths
      ? "50+ years"
      : formatMonthOffset(startYear, startMonth, monthsToPayoff),
    totalInterest,
    totalPaid,
    principalSharePercent,
    interestSharePercent,
    extraComparisons,
    schedule: baseSim.schedule,
  };
}

export function buildCreditCardPayoffCsv(result: CreditCardPayoffResult): string {
  const header = [
    "Month",
    "Date",
    "Payment ($)",
    "Principal ($)",
    "Interest ($)",
    "Cumulative Interest ($)",
    "Remaining Balance ($)",
  ].join(",");

  const rows = result.schedule.map((row) =>
    [
      row.month,
      row.dateLabel,
      row.payment.toFixed(2),
      row.principal.toFixed(2),
      row.interest.toFixed(2),
      row.totalInterest.toFixed(2),
      row.remainingBalance.toFixed(2),
    ].join(","),
  );

  return [header, ...rows].join("\n") + "\n";
}

export function formatCreditCardPayoffSummary(
  result: CreditCardPayoffResult,
): string {
  const lines = [
    "Credit Card Payoff & Interest Savings Summary",
    `Mode: ${result.mode === "payment" ? "By Monthly Payment" : `By Target Payoff (${result.targetMonths} months)`}`,
    `Card Balance: ${formatCreditCardUsd(result.balance)} · APR: ${result.aprPercent.toFixed(2)}%`,
    `Monthly Payment: ${formatCreditCardUsd(result.monthlyPayment)}/mo`,
    "---",
    `Time to Debt-Free: ${result.monthsToPayoff} months (${result.yearsLabel})`,
    `Estimated Payoff Month: ${result.payoffDateLabel}`,
    `Total Interest Paid: ${formatCreditCardUsd(result.totalInterest)} (${result.interestSharePercent.toFixed(1)}% of total)`,
    `Total Paid (Principal + Interest): ${formatCreditCardUsd(result.totalPaid)}`,
  ];

  for (const extra of result.extraComparisons) {
    lines.push(
      `+$${extra.extraAmount}/mo (${formatCreditCardUsd(extra.newMonthlyPayment)}/mo): Save ${formatCreditCardUsd(extra.interestSaved)} interest & finish ${extra.monthsSaved} ${extra.monthsSaved === 1 ? "month" : "months"} sooner (${extra.newPayoffDateLabel})`,
    );
  }

  lines.push("", CREDIT_CARD_PAYOFF_DISCLAIMER, "https://randomtopics.app/credit-card-payoff-calculator");
  return lines.join("\n");
}

export interface CreditCardBenchmarkRow {
  monthlyPaymentLabel: string;
  months: number;
  durationLabel: string;
  totalInterest: string;
  totalPaid: string;
  interestSavedVsBase: string;
}

const BENCHMARK_PAYMENTS = [125, 150, 200, 250, 350, 500] as const;

export const CREDIT_CARD_BENCHMARK_TABLE: readonly CreditCardBenchmarkRow[] =
  (() => {
    const base = calculateCreditCardPayoff({
      mode: "payment",
      balance: 5000,
      aprPercent: 22.99,
      monthlyPayment: BENCHMARK_PAYMENTS[0],
      targetMonths: 24,
    });
    return BENCHMARK_PAYMENTS.map((pmt) => {
      const r = calculateCreditCardPayoff({
        mode: "payment",
        balance: 5000,
        aprPercent: 22.99,
        monthlyPayment: pmt,
        targetMonths: 24,
      });
      const saved = Math.max(0, round2(base.totalInterest - r.totalInterest));
      return {
        monthlyPaymentLabel: `${formatCreditCardUsd(pmt, 0)}/mo`,
        months: r.monthsToPayoff,
        durationLabel: `${r.monthsToPayoff} mos (${r.yearsLabel})`,
        totalInterest: formatCreditCardUsd(r.totalInterest, 0),
        totalPaid: formatCreditCardUsd(r.totalPaid, 0),
        interestSavedVsBase:
          saved === 0 ? "Baseline" : `Save ${formatCreditCardUsd(saved, 0)}`,
      };
    });
  })();

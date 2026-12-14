// Pure browser-side US Certificate of Deposit (CD) Calculator engine (Item #1499).
// Zero external APIs, zero AI cost, deterministic compounding for 3-month to 10-year CDs.

export type CdCompounding = "daily" | "monthly" | "quarterly" | "annually";

export interface CdInput {
  principal: number;
  apyPercent: number;
  termMonths: number; // 3 to 120 months (3 months to 10 years)
  compounding: CdCompounding;
}

export interface CdScheduleRow {
  periodIndex: number;
  label: string; // "Year 1", "Month 6", etc.
  monthsElapsed: number;
  startingBalance: number;
  interestEarned: number;
  cumulativeInterest: number;
  endingBalance: number;
}

export interface CdLadderRung {
  rungYears: number;
  allocation: number;
  apyPercent: number;
  maturityValue: number;
  interestEarned: number;
}

export interface CdResult {
  valid: boolean;
  error?: string;
  input: CdInput;
  termYears: number;
  compoundsPerYear: number;
  effectiveApyPercent: number;
  maturityValue: number;
  totalInterest: number;
  totalGainPercent: number;
  averageMonthlyInterest: number;
  principalSharePercent: number;
  interestSharePercent: number;
  schedule: CdScheduleRow[];
  ladderPreview: CdLadderRung[];
}

export interface CdPreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  isLadder?: boolean;
  input: CdInput;
}

export const CD_DISCLAIMER =
  "For informational estimates only — not financial, banking, or tax advice. Verify official CD APY, compounding method, early-withdrawal penalties, and FDIC/NCUA insurance limits with your institution.";

export const CD_COMPOUNDING_OPTIONS: {
  id: CdCompounding;
  label: string;
  periodsPerYear: number;
}[] = [
  { id: "daily", label: "Daily (365/yr)", periodsPerYear: 365 },
  { id: "monthly", label: "Monthly (12/yr)", periodsPerYear: 12 },
  { id: "quarterly", label: "Quarterly (4/yr)", periodsPerYear: 4 },
  { id: "annually", label: "Annually (1/yr)", periodsPerYear: 1 },
];

export const CD_TERM_CHIPS: { label: string; months: number }[] = [
  { label: "3 mo", months: 3 },
  { label: "6 mo", months: 6 },
  { label: "9 mo", months: 9 },
  { label: "1 yr", months: 12 },
  { label: "18 mo", months: 18 },
  { label: "2 yr", months: 24 },
  { label: "3 yr", months: 36 },
  { label: "5 yr", months: 60 },
  { label: "10 yr", months: 120 },
];

export const DEFAULT_CD_INPUT: CdInput = {
  principal: 25000,
  apyPercent: 4.75,
  termMonths: 12,
  compounding: "daily",
};

export const CD_PRESETS: CdPreset[] = [
  {
    id: "6-mo-4-5",
    label: "6-Mo 4.5%",
    badge: "$10k · 6 mo",
    subtitle: "Short-term high-yield CD parked for 6 months",
    input: {
      principal: 10000,
      apyPercent: 4.5,
      termMonths: 6,
      compounding: "daily",
    },
  },
  {
    id: "1-yr-4-75",
    label: "1-Yr 4.75%",
    badge: "$25k · 12 mo",
    subtitle: "Popular 12-month US online bank CD benchmark",
    input: {
      principal: 25000,
      apyPercent: 4.75,
      termMonths: 12,
      compounding: "daily",
    },
  },
  {
    id: "5-yr-ladder",
    label: "5-Yr Ladder",
    badge: "$50k · 60 mo",
    subtitle: "5-year rate lock + 5-rung equal CD ladder split",
    isLadder: true,
    input: {
      principal: 50000,
      apyPercent: 4.35,
      termMonths: 60,
      compounding: "monthly",
    },
  },
];

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatCdUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? "-" : "";
  return `${sign}$${Math.abs(safe).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatCdTerm(termMonths: number): string {
  if (termMonths < 12) return `${termMonths} months`;
  const years = Math.floor(termMonths / 12);
  const rem = termMonths % 12;
  const yStr = `${years} ${years === 1 ? "year" : "years"}`;
  if (rem === 0) return yStr;
  return `${yStr} ${rem} mo`;
}

export function compoundsPerYearFor(compounding: CdCompounding): number {
  switch (compounding) {
    case "daily":
      return 365;
    case "monthly":
      return 12;
    case "quarterly":
      return 4;
    case "annually":
      return 1;
  }
}

export function compoundAmount(
  principal: number,
  ratePercent: number,
  years: number,
  compoundsPerYear: number,
): number {
  if (principal <= 0 || years <= 0) return Math.max(0, principal);
  if (ratePercent <= 0) return principal;
  const r = ratePercent / 100;
  return principal * Math.pow(1 + r / compoundsPerYear, compoundsPerYear * years);
}

function invalidCdResult(input: CdInput, error: string): CdResult {
  return {
    valid: false,
    error,
    input,
    termYears: 0,
    compoundsPerYear: compoundsPerYearFor(input.compounding),
    effectiveApyPercent: 0,
    maturityValue: 0,
    totalInterest: 0,
    totalGainPercent: 0,
    averageMonthlyInterest: 0,
    principalSharePercent: 100,
    interestSharePercent: 0,
    schedule: [],
    ladderPreview: [],
  };
}

export function calculateCd(raw: CdInput): CdResult {
  const input: CdInput = {
    principal: raw.principal,
    apyPercent: raw.apyPercent,
    termMonths: Math.round(raw.termMonths),
    compounding: raw.compounding,
  };

  if (!Number.isFinite(input.principal) || input.principal <= 0) {
    return invalidCdResult(input, "Enter a deposit principal greater than $0.");
  }
  if (!Number.isFinite(input.apyPercent) || input.apyPercent < 0 || input.apyPercent > 25) {
    return invalidCdResult(input, "APY / interest rate must be between 0% and 25%.");
  }
  if (!Number.isFinite(input.termMonths) || input.termMonths < 3 || input.termMonths > 120) {
    return invalidCdResult(input, "CD term must be between 3 months and 10 years (120 months).");
  }

  const n = compoundsPerYearFor(input.compounding);
  const termYears = input.termMonths / 12;
  const r = input.apyPercent / 100;

  const effectiveApyPercent =
    r <= 0 ? 0 : round2((Math.pow(1 + r / n, n) - 1) * 10000) / 100;

  const maturityExact = compoundAmount(input.principal, input.apyPercent, termYears, n);
  const maturityValue = round2(maturityExact);
  const totalInterest = round2(maturityExact - input.principal);
  const totalGainPercent = round2((totalInterest / input.principal) * 100);
  const averageMonthlyInterest = round2(totalInterest / input.termMonths);
  const principalSharePercent =
    maturityExact > 0 ? round2((input.principal / maturityExact) * 100) : 100;
  const interestSharePercent = round2(100 - principalSharePercent);

  // Build period-by-period schedule:
  // If term <= 12 months, show monthly milestones (or every month up to termMonths);
  // If term > 12 months, show Year 1, Year 2, ..., plus final partial year if termMonths % 12 !== 0.
  const schedule: CdScheduleRow[] = [];
  if (input.termMonths <= 12) {
    let prevBalance = input.principal;
    for (let m = 1; m <= input.termMonths; m++) {
      const endBalance = compoundAmount(input.principal, input.apyPercent, m / 12, n);
      const periodInterest = endBalance - prevBalance;
      schedule.push({
        periodIndex: m,
        label: `Month ${m}`,
        monthsElapsed: m,
        startingBalance: round2(prevBalance),
        interestEarned: round2(periodInterest),
        cumulativeInterest: round2(endBalance - input.principal),
        endingBalance: round2(endBalance),
      });
      prevBalance = endBalance;
    }
  } else {
    const fullYears = Math.floor(input.termMonths / 12);
    const remMonths = input.termMonths % 12;
    let prevBalance = input.principal;
    for (let y = 1; y <= fullYears; y++) {
      const endBalance = compoundAmount(input.principal, input.apyPercent, y, n);
      const periodInterest = endBalance - prevBalance;
      schedule.push({
        periodIndex: y,
        label: `Year ${y}`,
        monthsElapsed: y * 12,
        startingBalance: round2(prevBalance),
        interestEarned: round2(periodInterest),
        cumulativeInterest: round2(endBalance - input.principal),
        endingBalance: round2(endBalance),
      });
      prevBalance = endBalance;
    }
    if (remMonths > 0) {
      const endBalance = maturityExact;
      const periodInterest = endBalance - prevBalance;
      schedule.push({
        periodIndex: fullYears + 1,
        label: `Year ${fullYears} + ${remMonths} mo`,
        monthsElapsed: input.termMonths,
        startingBalance: round2(prevBalance),
        interestEarned: round2(periodInterest),
        cumulativeInterest: round2(endBalance - input.principal),
        endingBalance: round2(endBalance),
      });
    }
  }

  // Build 5-rung equal CD ladder preview for the user's principal
  const rungAllocation = input.principal / 5;
  const ladderPreview: CdLadderRung[] = [1, 2, 3, 4, 5].map((yr) => {
    const rungVal = compoundAmount(rungAllocation, input.apyPercent, yr, n);
    return {
      rungYears: yr,
      allocation: round2(rungAllocation),
      apyPercent: input.apyPercent,
      maturityValue: round2(rungVal),
      interestEarned: round2(rungVal - rungAllocation),
    };
  });

  return {
    valid: true,
    input,
    termYears,
    compoundsPerYear: n,
    effectiveApyPercent,
    maturityValue,
    totalInterest,
    totalGainPercent,
    averageMonthlyInterest,
    principalSharePercent,
    interestSharePercent,
    schedule,
    ladderPreview,
  };
}

export function formatCdSummary(result: CdResult): string {
  if (!result.valid) {
    return "CD Calculator — enter valid inputs to generate a summary.";
  }
  const { input } = result;
  const compLabel =
    CD_COMPOUNDING_OPTIONS.find((o) => o.id === input.compounding)?.label ??
    input.compounding;
  return [
    "US Certificate of Deposit (CD) Summary",
    `Deposit Principal: ${formatCdUsd(input.principal)}`,
    `Stated Rate / APY: ${input.apyPercent.toFixed(2)}% (Effective APY: ${result.effectiveApyPercent.toFixed(2)}% · ${compLabel})`,
    `CD Term: ${formatCdTerm(input.termMonths)}`,
    `Maturity Value: ${formatCdUsd(result.maturityValue)}`,
    `Total Interest Earned: ${formatCdUsd(result.totalInterest)} (+${result.totalGainPercent.toFixed(2)}%)`,
    `Avg. Monthly Interest: ${formatCdUsd(result.averageMonthlyInterest)}/mo`,
    CD_DISCLAIMER,
    "https://randomtopics.app/cd-calculator",
  ].join("\n");
}

export function buildCdCsv(result: CdResult): string {
  if (!result.valid || result.schedule.length === 0) return "";
  const header =
    "Period,Months Elapsed,Starting Balance ($),Interest Earned ($),Cumulative Interest ($),Ending Balance ($)";
  const lines = result.schedule.map((row) =>
    [
      `"${row.label}"`,
      row.monthsElapsed,
      row.startingBalance.toFixed(2),
      row.interestEarned.toFixed(2),
      row.cumulativeInterest.toFixed(2),
      row.endingBalance.toFixed(2),
    ].join(","),
  );
  return `${header}\n${lines.join("\n")}\n`;
}

export interface CdReferenceRow {
  termLabel: string;
  rateLabel: string;
  deposit10kInterest: string;
  deposit25kInterest: string;
  deposit50kMaturity: string;
}

export const CD_REFERENCE_TABLE: CdReferenceRow[] = [
  { termLabel: "3 Months", months: 3, rate: 4.35 },
  { termLabel: "6 Months", months: 6, rate: 4.5 },
  { termLabel: "1 Year", months: 12, rate: 4.75 },
  { termLabel: "2 Years", months: 24, rate: 4.5 },
  { termLabel: "3 Years", months: 36, rate: 4.4 },
  { termLabel: "5 Years", months: 60, rate: 4.35 },
  { termLabel: "10 Years", months: 120, rate: 4.25 },
].map(({ termLabel, months, rate }) => {
  const r10 = calculateCd({ principal: 10000, apyPercent: rate, termMonths: months, compounding: "daily" });
  const r25 = calculateCd({ principal: 25000, apyPercent: rate, termMonths: months, compounding: "daily" });
  const r50 = calculateCd({ principal: 50000, apyPercent: rate, termMonths: months, compounding: "daily" });
  return {
    termLabel,
    rateLabel: `${rate.toFixed(2)}%`,
    deposit10kInterest: `+${formatCdUsd(r10.totalInterest)}`,
    deposit25kInterest: `+${formatCdUsd(r25.totalInterest)}`,
    deposit50kMaturity: formatCdUsd(r50.maturityValue),
  };
});

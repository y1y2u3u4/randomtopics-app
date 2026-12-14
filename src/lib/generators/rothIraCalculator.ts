export interface RothIraInput {
  currentAge: number;
  retirementAge: number;
  currentBalance: number;
  annualContribution: number;
  annualReturnPercent: number;
  retirementMarginalTaxRatePercent: number;
}

export interface RothIraYearRow {
  year: number;
  age: number;
  annualContribution: number;
  cumulativeContributions: number;
  rothBalance: number;
  taxableBalance: number;
  rothAdvantage: number;
}

export interface RothIraResult {
  valid: boolean;
  error?: string;
  currentAge: number;
  retirementAge: number;
  yearsToRetirement: number;
  currentBalance: number;
  annualContribution: number;
  annualReturnPercent: number;
  retirementMarginalTaxRatePercent: number;
  taxableEffectiveReturnPercent: number;
  totalContributions: number;
  rothAfterTaxBalance: number;
  rothTaxFreeGrowth: number;
  taxableAfterTaxBalance: number;
  taxableAfterTaxGrowth: number;
  rothTaxAdvantage: number;
  rothAdvantagePercent: number;
  rothMonthlyIncome4Pct: number;
  taxableMonthlyIncome4Pct: number;
  irsAnnualLimitForAge: number;
  exceedsIrsAnnualLimit: boolean;
  schedule: RothIraYearRow[];
}

export interface RothIraPreset {
  id: "young-maxer" | "mid-career-roth" | "catch-up-50";
  label: string;
  badge: string;
  subtitle: string;
  input: RothIraInput;
}

export interface RothIraReferenceRow {
  profile: string;
  horizon: string;
  annualContribution: string;
  taxRate: string;
  rothTaxFree: string;
  taxableAfterTax: string;
  rothAdvantage: string;
}

export const IRS_ROTH_IRA_LIMITS = {
  year2025: {
    year: 2025,
    under50: 7000,
    age50Plus: 8000,
    singlePhaseOut: "$150,000–$165,000",
    marriedPhaseOut: "$236,000–$246,000",
  },
  year2026: {
    year: 2026,
    under50: 7500,
    age50Plus: 8600,
    singlePhaseOut: "$153,000–$168,000",
    marriedPhaseOut: "$242,000–$252,000",
  },
} as const;

export const ROTH_IRA_DISCLAIMER =
  "For informational estimates only — not financial, tax, or retirement advice. Roth IRA eligibility depends on Modified Adjusted Gross Income (MAGI), and qualified tax-free withdrawals require age 59½ and the 5-year rule.";

export const DEFAULT_ROTH_IRA_INPUT: RothIraInput = {
  currentAge: 30,
  retirementAge: 65,
  currentBalance: 15000,
  annualContribution: 7000,
  annualReturnPercent: 7.5,
  retirementMarginalTaxRatePercent: 22,
};

export const ROTH_IRA_PRESETS: RothIraPreset[] = [
  {
    id: "young-maxer",
    label: "Age 25 Roth Maxer",
    badge: "40 Yrs Tax-Free",
    subtitle: "$5k start · $7,000/yr · 8% return · 22% tax bracket",
    input: {
      currentAge: 25,
      retirementAge: 65,
      currentBalance: 5000,
      annualContribution: 7000,
      annualReturnPercent: 8,
      retirementMarginalTaxRatePercent: 22,
    },
  },
  {
    id: "mid-career-roth",
    label: "Mid-Career Builder",
    badge: "30 Yrs · 24% Tax",
    subtitle: "$35k start · $7,500/yr · 7.5% return · 24% tax bracket",
    input: {
      currentAge: 35,
      retirementAge: 65,
      currentBalance: 35000,
      annualContribution: 7500,
      annualReturnPercent: 7.5,
      retirementMarginalTaxRatePercent: 24,
    },
  },
  {
    id: "catch-up-50",
    label: "Age 50+ Catch-Up",
    badge: "$8,600/yr Limit",
    subtitle: "$120k start · $8,600/yr · 6.5% return · Age 50 → 67",
    input: {
      currentAge: 50,
      retirementAge: 67,
      currentBalance: 120000,
      annualContribution: 8600,
      annualReturnPercent: 6.5,
      retirementMarginalTaxRatePercent: 22,
    },
  },
];

export const ROTH_CONTRIBUTION_CHIPS = [3000, 5000, 7000, 7500, 8600] as const;
export const MARGINAL_TAX_RATE_CHIPS = [12, 22, 24, 32] as const;

export function getIrsRothIraLimit(age: number): number {
  return age >= 50
    ? IRS_ROTH_IRA_LIMITS.year2026.age50Plus
    : IRS_ROTH_IRA_LIMITS.year2026.under50;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateRothIra(input: RothIraInput): RothIraResult {
  const currentAge = Math.round(Number(input.currentAge));
  const retirementAge = Math.round(Number(input.retirementAge));
  const currentBalance = Number(input.currentBalance);
  const annualContribution = Number(input.annualContribution);
  const annualReturnPercent = Number(input.annualReturnPercent);
  const retirementMarginalTaxRatePercent = Number(
    input.retirementMarginalTaxRatePercent,
  );

  const invalid = (error: string): RothIraResult => ({
    valid: false,
    error,
    currentAge: Number.isFinite(currentAge) ? currentAge : 30,
    retirementAge: Number.isFinite(retirementAge) ? retirementAge : 65,
    yearsToRetirement: 0,
    currentBalance: Number.isFinite(currentBalance) ? currentBalance : 0,
    annualContribution: Number.isFinite(annualContribution) ? annualContribution : 0,
    annualReturnPercent: Number.isFinite(annualReturnPercent) ? annualReturnPercent : 0,
    retirementMarginalTaxRatePercent: Number.isFinite(retirementMarginalTaxRatePercent)
      ? retirementMarginalTaxRatePercent
      : 0,
    taxableEffectiveReturnPercent: 0,
    totalContributions: 0,
    rothAfterTaxBalance: 0,
    rothTaxFreeGrowth: 0,
    taxableAfterTaxBalance: 0,
    taxableAfterTaxGrowth: 0,
    rothTaxAdvantage: 0,
    rothAdvantagePercent: 0,
    rothMonthlyIncome4Pct: 0,
    taxableMonthlyIncome4Pct: 0,
    irsAnnualLimitForAge: IRS_ROTH_IRA_LIMITS.year2026.under50,
    exceedsIrsAnnualLimit: false,
    schedule: [],
  });

  if (!Number.isFinite(currentAge) || currentAge < 18 || currentAge > 79) {
    return invalid("Enter a current age between 18 and 79.");
  }
  if (!Number.isFinite(retirementAge) || retirementAge <= currentAge || retirementAge > 85) {
    return invalid("Target retirement age must be greater than current age (up to 85).");
  }
  if (!Number.isFinite(currentBalance) || currentBalance < 0 || currentBalance > 20_000_000) {
    return invalid("Current Roth IRA balance must be $0 or greater.");
  }
  if (
    !Number.isFinite(annualContribution) ||
    annualContribution < 0 ||
    annualContribution > 100_000
  ) {
    return invalid("Annual contribution must be between $0 and $100,000.");
  }
  if (
    !Number.isFinite(annualReturnPercent) ||
    annualReturnPercent < 0 ||
    annualReturnPercent > 25
  ) {
    return invalid("Expected annual return must be between 0% and 25%.");
  }
  if (
    !Number.isFinite(retirementMarginalTaxRatePercent) ||
    retirementMarginalTaxRatePercent < 0 ||
    retirementMarginalTaxRatePercent > 50
  ) {
    return invalid("Marginal tax rate must be between 0% and 50%.");
  }

  const yearsToRetirement = retirementAge - currentAge;
  const rothMonthlyRate = annualReturnPercent / 100 / 12;
  const taxableEffectiveReturnPercent =
    annualReturnPercent * (1 - retirementMarginalTaxRatePercent / 100);
  const taxableMonthlyRate = taxableEffectiveReturnPercent / 100 / 12;
  const monthlyContribution = annualContribution / 12;

  let rothBalance = currentBalance;
  let taxableBalance = currentBalance;
  let cumulativeContributions = currentBalance;

  const schedule: RothIraYearRow[] = [];

  for (let y = 1; y <= yearsToRetirement; y++) {
    for (let m = 0; m < 12; m++) {
      rothBalance = rothBalance * (1 + rothMonthlyRate) + monthlyContribution;
      taxableBalance =
        taxableBalance * (1 + taxableMonthlyRate) + monthlyContribution;
    }
    cumulativeContributions += annualContribution;
    schedule.push({
      year: y,
      age: currentAge + y,
      annualContribution: round2(annualContribution),
      cumulativeContributions: round2(cumulativeContributions),
      rothBalance: round2(rothBalance),
      taxableBalance: round2(taxableBalance),
      rothAdvantage: round2(rothBalance - taxableBalance),
    });
  }

  const totalContributions = round2(cumulativeContributions);
  const rothAfterTaxBalance = round2(rothBalance);
  const taxableAfterTaxBalance = round2(taxableBalance);
  const rothTaxFreeGrowth = round2(Math.max(0, rothAfterTaxBalance - totalContributions));
  const taxableAfterTaxGrowth = round2(
    Math.max(0, taxableAfterTaxBalance - totalContributions),
  );
  const rothTaxAdvantage = round2(Math.max(0, rothAfterTaxBalance - taxableAfterTaxBalance));
  const rothAdvantagePercent =
    taxableAfterTaxBalance > 0
      ? round2((rothTaxAdvantage / taxableAfterTaxBalance) * 100)
      : 0;

  const irsAnnualLimitForAge = getIrsRothIraLimit(currentAge);
  const exceedsIrsAnnualLimit = annualContribution > irsAnnualLimitForAge;

  return {
    valid: true,
    currentAge,
    retirementAge,
    yearsToRetirement,
    currentBalance: round2(currentBalance),
    annualContribution: round2(annualContribution),
    annualReturnPercent: round2(annualReturnPercent),
    retirementMarginalTaxRatePercent: round2(retirementMarginalTaxRatePercent),
    taxableEffectiveReturnPercent: round2(taxableEffectiveReturnPercent),
    totalContributions,
    rothAfterTaxBalance,
    rothTaxFreeGrowth,
    taxableAfterTaxBalance,
    taxableAfterTaxGrowth,
    rothTaxAdvantage,
    rothAdvantagePercent,
    rothMonthlyIncome4Pct: round2((rothAfterTaxBalance * 0.04) / 12),
    taxableMonthlyIncome4Pct: round2((taxableAfterTaxBalance * 0.04) / 12),
    irsAnnualLimitForAge,
    exceedsIrsAnnualLimit,
    schedule,
  };
}

export function formatUsd(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatCompactUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}k`;
  return `${sign}$${Math.round(abs)}`;
}

export function formatPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(decimals)}%`;
}

export function buildRothIraCsv(result: RothIraResult): string {
  if (!result.valid || result.schedule.length === 0) return "";
  const header = [
    "Year",
    "Age",
    "Annual Contribution ($)",
    "Cumulative Contributions ($)",
    "Roth IRA Tax-Free Balance ($)",
    "Taxable Account After-Tax Balance ($)",
    "Roth IRA Tax Advantage ($)",
  ].join(",");
  const rows = result.schedule.map((r) =>
    [
      r.year,
      r.age,
      r.annualContribution.toFixed(2),
      r.cumulativeContributions.toFixed(2),
      r.rothBalance.toFixed(2),
      r.taxableBalance.toFixed(2),
      r.rothAdvantage.toFixed(2),
    ].join(","),
  );
  return `${header}\n${rows.join("\n")}\n`;
}

export function formatRothIraSummary(result: RothIraResult): string {
  if (!result.valid) {
    return "US Roth IRA Calculator — Enter valid ages, contributions, return, and tax rate.";
  }
  return [
    "US Roth IRA vs. Taxable Account Summary",
    `Horizon: Age ${result.currentAge} → ${result.retirementAge} (${result.yearsToRetirement} yrs)`,
    `Starting Balance: ${formatUsd(result.currentBalance)} · Annual Contribution: ${formatUsd(result.annualContribution)}`,
    `Expected Return: ${formatPercent(result.annualReturnPercent, 1)} · Marginal Tax Rate: ${formatPercent(result.retirementMarginalTaxRatePercent, 0)} (Taxable after-tax rate: ${formatPercent(result.taxableEffectiveReturnPercent, 2)})`,
    `Total Contributions: ${formatUsd(result.totalContributions)}`,
    `Roth IRA Tax-Free Balance: ${formatUsd(result.rothAfterTaxBalance)} (4% Rule: ${formatUsd(result.rothMonthlyIncome4Pct)}/mo)`,
    `Regular Taxable Account After-Tax: ${formatUsd(result.taxableAfterTaxBalance)} (4% Rule: ${formatUsd(result.taxableMonthlyIncome4Pct)}/mo)`,
    `Roth IRA Tax Savings Advantage: +${formatUsd(result.rothTaxAdvantage)} (+${formatPercent(result.rothAdvantagePercent, 1)})`,
    "Calculate yours: https://randomtopics.app/roth-ira-calculator",
  ].join("\n");
}

function buildRothRefRow(
  profile: string,
  startAge: number,
  annual: number,
  taxRate: number,
): RothIraReferenceRow {
  const res = calculateRothIra({
    currentAge: startAge,
    retirementAge: 65,
    currentBalance: 0,
    annualContribution: annual,
    annualReturnPercent: 7.5,
    retirementMarginalTaxRatePercent: taxRate,
  });
  return {
    profile,
    horizon: `Age ${startAge} → 65 (${65 - startAge}y)`,
    annualContribution: `${formatUsd(annual)}/yr`,
    taxRate: `${taxRate}%`,
    rothTaxFree: formatUsd(res.rothAfterTaxBalance),
    taxableAfterTax: formatUsd(res.taxableAfterTaxBalance),
    rothAdvantage: `+${formatUsd(res.rothTaxAdvantage)}`,
  };
}

export const ROTH_IRA_REFERENCE_TABLE: RothIraReferenceRow[] = [
  buildRothRefRow("Age 25 Starter (12% bracket)", 25, 7000, 12),
  buildRothRefRow("Age 25 Maxer (22% bracket)", 25, 7000, 22),
  buildRothRefRow("Age 30 Builder (22% bracket)", 30, 7500, 22),
  buildRothRefRow("Age 35 High Earner (24% bracket)", 35, 7500, 24),
  buildRothRefRow("Age 45 Catch-Up Track (24% bracket)", 45, 7500, 24),
  buildRothRefRow("Age 50+ Catch-Up Limit (22% bracket)", 50, 8600, 22),
];

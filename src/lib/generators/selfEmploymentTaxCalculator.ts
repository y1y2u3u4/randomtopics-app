// Pure browser-side 2026 US 1099 Self-Employment Tax Calculator math engine (Item #1521).
// Follows IRS Schedule SE & Form 8959 rules:
// - 92.35% net earnings factor (IRS Schedule SE Line 4a), $400 net earnings filing threshold
// - 12.4% Social Security tax up to the 2026 SSA wage base cap ($184,500, reduced by any W-2 wages)
// - 2.9% regular Medicare tax on all 92.35% SE taxable earnings (no cap)
// - 0.9% Additional Medicare Tax (Form 8959) above $200k Single/HOH, $250k MFJ, $125k MFS
// - 50% above-the-line SE tax deduction (applies to regular SS + Medicare SE tax, NOT Additional Medicare)
// - Quarterly Estimated Tax (Form 1040-ES: Apr 15, Jun 15, Sep 15, Jan 15)

export type SeFilingStatus = "single" | "mfj" | "mfs" | "hoh";

export interface SelfEmploymentTaxInput {
  netSeIncome: number;
  filingStatus: SeFilingStatus;
  w2Wages: number;
  estimatedIncomeTaxRatePercent: number;
}

export interface QuarterlyPaymentDate {
  quarter: string;
  period: string;
  dueDate: string;
  seTaxAmount: number;
  totalEstimatedAmount: number;
}

export interface SelfEmploymentTaxResult {
  valid: boolean;
  error?: string;
  netSeIncome: number;
  filingStatus: SeFilingStatus;
  w2Wages: number;
  estimatedIncomeTaxRatePercent: number;
  belowThreshold: boolean;
  seTaxableBase: number;
  ssWageBaseCap: number;
  remainingSsCap: number;
  ssTaxableEarnings: number;
  ssCapReached: boolean;
  socialSecurityTax: number;
  regularMedicareTax: number;
  baseSeTax: number;
  additionalMedicareThreshold: number;
  additionalMedicareBase: number;
  additionalMedicareTax: number;
  additionalMedicareTriggered: boolean;
  totalSeTax: number;
  effectiveSeTaxRatePercent: number;
  seTaxDeduction50Percent: number;
  adjustedIncomeAfterSeDeduction: number;
  estimatedIncomeTax: number;
  totalEstimatedAnnualTax: number;
  quarterlySeTaxOnly: number;
  quarterlyIncomeTax: number;
  quarterlyTotalEstimatedTax: number;
  estimatedNetAfterAllTax: number;
  seTaxSharePercent: number;
  incomeTaxSharePercent: number;
  takeHomeSharePercent: number;
  quarterlySchedule: QuarterlyPaymentDate[];
}

export interface SelfEmploymentTaxPreset {
  id: "side-hustle-35k" | "freelancer-95k" | "consultant-240k";
  label: string;
  badge: string;
  tagline: string;
  input: SelfEmploymentTaxInput;
}

export interface SeTaxReferenceRow {
  netIncomeLabel: string;
  taxableBase9235: string;
  socialSecurity124: string;
  medicareTotal: string;
  totalSeTax: string;
  deduction50: string;
  quarterlySeTax: string;
}

export const SE_TAX_DISCLAIMER =
  "For informational estimates only (2026 IRS Schedule SE & Form 8959 rules) — not tax, CPA, or legal advice. Consult a qualified tax professional for Form 1040-ES safe harbor rules, QBI (Section 199A), state taxes, and S-Corp elections.";

export const SE_TAXABLE_BASE_FACTOR = 0.9235;
export const SE_FILING_THRESHOLD = 400;
export const SS_TAX_RATE = 0.124;
export const SS_WAGE_BASE_CAP_2026 = 184500;
export const MEDICARE_TAX_RATE = 0.029;
export const ADDITIONAL_MEDICARE_RATE = 0.009;
export const SE_DEDUCTION_RATE = 0.5;

export const SE_FILING_STATUS_LABELS: Record<SeFilingStatus, string> = {
  single: "Single",
  mfj: "Married Filing Jointly",
  hoh: "Head of Household",
  mfs: "Married Filing Separately",
};

export const ADDITIONAL_MEDICARE_THRESHOLDS: Record<SeFilingStatus, number> = {
  single: 200000,
  hoh: 200000,
  mfj: 250000,
  mfs: 125000,
};

export const INCOME_TAX_RATE_CHIPS = [
  { rate: 0, label: "0% (SE Only)" },
  { rate: 12, label: "12%" },
  { rate: 18, label: "18%" },
  { rate: 24, label: "24%" },
] as const;

export const SE_TAX_PRESETS: readonly SelfEmploymentTaxPreset[] = [
  {
    id: "side-hustle-35k",
    label: "1099 Side Hustle",
    badge: "$35k SE + $65k W-2",
    tagline: "Single filer with day job · shows W-2 Social Security cap coordination",
    input: {
      netSeIncome: 35000,
      filingStatus: "single",
      w2Wages: 65000,
      estimatedIncomeTaxRatePercent: 18,
    },
  },
  {
    id: "freelancer-95k",
    label: "Full-Time 1099",
    badge: "$95k Net · Single",
    tagline: "Solo freelancer / creator · standard 15.3% SE tax on 92.35% base",
    input: {
      netSeIncome: 95000,
      filingStatus: "single",
      w2Wages: 0,
      estimatedIncomeTaxRatePercent: 16,
    },
  },
  {
    id: "consultant-240k",
    label: "High-Earner 1099",
    badge: "$240k Net · Single",
    tagline: "Hits $184.5k Social Security cap + 0.9% Additional Medicare surtax",
    input: {
      netSeIncome: 240000,
      filingStatus: "single",
      w2Wages: 0,
      estimatedIncomeTaxRatePercent: 24,
    },
  },
] as const;

export const DEFAULT_SE_TAX_INPUT: SelfEmploymentTaxInput = {
  ...SE_TAX_PRESETS[1].input,
};

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatSeUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function calculateSelfEmploymentTax(
  input: SelfEmploymentTaxInput,
): SelfEmploymentTaxResult {
  const netSeIncome = Number.isFinite(input.netSeIncome) ? input.netSeIncome : NaN;
  const w2Wages = Number.isFinite(input.w2Wages) ? input.w2Wages : 0;
  const estimatedIncomeTaxRatePercent = Number.isFinite(
    input.estimatedIncomeTaxRatePercent,
  )
    ? input.estimatedIncomeTaxRatePercent
    : 0;
  const filingStatus: SeFilingStatus =
    input.filingStatus in ADDITIONAL_MEDICARE_THRESHOLDS
      ? input.filingStatus
      : "single";
  const additionalMedicareThreshold = ADDITIONAL_MEDICARE_THRESHOLDS[filingStatus];

  const empty = (error: string): SelfEmploymentTaxResult => ({
    valid: false,
    error,
    netSeIncome: Math.max(0, Number.isFinite(netSeIncome) ? netSeIncome : 0),
    filingStatus,
    w2Wages: Math.max(0, Number.isFinite(w2Wages) ? w2Wages : 0),
    estimatedIncomeTaxRatePercent: Math.max(
      0,
      Number.isFinite(estimatedIncomeTaxRatePercent)
        ? estimatedIncomeTaxRatePercent
        : 0,
    ),
    belowThreshold: false,
    seTaxableBase: 0,
    ssWageBaseCap: SS_WAGE_BASE_CAP_2026,
    remainingSsCap: SS_WAGE_BASE_CAP_2026,
    ssTaxableEarnings: 0,
    ssCapReached: false,
    socialSecurityTax: 0,
    regularMedicareTax: 0,
    baseSeTax: 0,
    additionalMedicareThreshold,
    additionalMedicareBase: 0,
    additionalMedicareTax: 0,
    additionalMedicareTriggered: false,
    totalSeTax: 0,
    effectiveSeTaxRatePercent: 0,
    seTaxDeduction50Percent: 0,
    adjustedIncomeAfterSeDeduction: 0,
    estimatedIncomeTax: 0,
    totalEstimatedAnnualTax: 0,
    quarterlySeTaxOnly: 0,
    quarterlyIncomeTax: 0,
    quarterlyTotalEstimatedTax: 0,
    estimatedNetAfterAllTax: 0,
    seTaxSharePercent: 0,
    incomeTaxSharePercent: 0,
    takeHomeSharePercent: 0,
    quarterlySchedule: [],
  });

  if (!Number.isFinite(netSeIncome) || netSeIncome < 0) {
    return empty("Net self-employment income must be $0 or greater.");
  }
  if (!Number.isFinite(w2Wages) || w2Wages < 0) {
    return empty("W-2 wages must be $0 or greater.");
  }
  if (
    !Number.isFinite(estimatedIncomeTaxRatePercent) ||
    estimatedIncomeTaxRatePercent < 0 ||
    estimatedIncomeTaxRatePercent > 60
  ) {
    return empty("Estimated income tax rate must be between 0% and 60%.");
  }

  const belowThreshold = netSeIncome < SE_FILING_THRESHOLD;
  const seTaxableBase = belowThreshold
    ? 0
    : round2(netSeIncome * SE_TAXABLE_BASE_FACTOR);

  const remainingSsCap = round2(Math.max(0, SS_WAGE_BASE_CAP_2026 - w2Wages));
  const ssTaxableEarnings = round2(Math.min(seTaxableBase, remainingSsCap));
  const ssCapReached =
    !belowThreshold && seTaxableBase + w2Wages > SS_WAGE_BASE_CAP_2026;

  const socialSecurityTax = round2(ssTaxableEarnings * SS_TAX_RATE);
  const regularMedicareTax = round2(seTaxableBase * MEDICARE_TAX_RATE);
  const baseSeTax = round2(socialSecurityTax + regularMedicareTax);

  // IRS rule: 50% deduction applies only to regular SE tax (SS + 2.9% Medicare), NOT 0.9% Additional Medicare.
  const seTaxDeduction50Percent = round2(baseSeTax * SE_DEDUCTION_RATE);

  const combinedMedicareEarnings = seTaxableBase + w2Wages;
  const additionalMedicareBase = belowThreshold
    ? 0
    : round2(
        Math.min(
          seTaxableBase,
          Math.max(0, combinedMedicareEarnings - additionalMedicareThreshold),
        ),
      );
  const additionalMedicareTax = round2(
    additionalMedicareBase * ADDITIONAL_MEDICARE_RATE,
  );
  const additionalMedicareTriggered = additionalMedicareTax > 0;

  const totalSeTax = round2(baseSeTax + additionalMedicareTax);
  const effectiveSeTaxRatePercent =
    netSeIncome > 0 ? round2((totalSeTax / netSeIncome) * 100) : 0;

  const adjustedIncomeAfterSeDeduction = round2(
    Math.max(0, netSeIncome - seTaxDeduction50Percent),
  );
  const estimatedIncomeTax = round2(
    adjustedIncomeAfterSeDeduction * (estimatedIncomeTaxRatePercent / 100),
  );
  const totalEstimatedAnnualTax = round2(totalSeTax + estimatedIncomeTax);

  const quarterlySeTaxOnly = round2(totalSeTax / 4);
  const quarterlyIncomeTax = round2(estimatedIncomeTax / 4);
  const quarterlyTotalEstimatedTax = round2(totalEstimatedAnnualTax / 4);
  const estimatedNetAfterAllTax = round2(
    Math.max(0, netSeIncome - totalEstimatedAnnualTax),
  );

  const seTaxSharePercent =
    netSeIncome > 0 ? round2((totalSeTax / netSeIncome) * 100) : 0;
  const incomeTaxSharePercent =
    netSeIncome > 0 ? round2((estimatedIncomeTax / netSeIncome) * 100) : 0;
  const takeHomeSharePercent =
    netSeIncome > 0
      ? round2(Math.max(0, 100 - seTaxSharePercent - incomeTaxSharePercent))
      : 0;

  const quarterlySchedule: QuarterlyPaymentDate[] = [
    {
      quarter: "Q1",
      period: "Jan 1 – Mar 31",
      dueDate: "April 15",
      seTaxAmount: quarterlySeTaxOnly,
      totalEstimatedAmount: quarterlyTotalEstimatedTax,
    },
    {
      quarter: "Q2",
      period: "Apr 1 – May 31",
      dueDate: "June 15",
      seTaxAmount: quarterlySeTaxOnly,
      totalEstimatedAmount: quarterlyTotalEstimatedTax,
    },
    {
      quarter: "Q3",
      period: "Jun 1 – Aug 31",
      dueDate: "September 15",
      seTaxAmount: quarterlySeTaxOnly,
      totalEstimatedAmount: quarterlyTotalEstimatedTax,
    },
    {
      quarter: "Q4",
      period: "Sep 1 – Dec 31",
      dueDate: "January 15 (next yr)",
      seTaxAmount: quarterlySeTaxOnly,
      totalEstimatedAmount: quarterlyTotalEstimatedTax,
    },
  ];

  return {
    valid: true,
    netSeIncome: round2(netSeIncome),
    filingStatus,
    w2Wages: round2(w2Wages),
    estimatedIncomeTaxRatePercent: round2(estimatedIncomeTaxRatePercent),
    belowThreshold,
    seTaxableBase,
    ssWageBaseCap: SS_WAGE_BASE_CAP_2026,
    remainingSsCap,
    ssTaxableEarnings,
    ssCapReached,
    socialSecurityTax,
    regularMedicareTax,
    baseSeTax,
    additionalMedicareThreshold,
    additionalMedicareBase,
    additionalMedicareTax,
    additionalMedicareTriggered,
    totalSeTax,
    effectiveSeTaxRatePercent,
    seTaxDeduction50Percent,
    adjustedIncomeAfterSeDeduction,
    estimatedIncomeTax,
    totalEstimatedAnnualTax,
    quarterlySeTaxOnly,
    quarterlyIncomeTax,
    quarterlyTotalEstimatedTax,
    estimatedNetAfterAllTax,
    seTaxSharePercent,
    incomeTaxSharePercent,
    takeHomeSharePercent,
    quarterlySchedule,
  };
}

export function formatSelfEmploymentTaxSummary(
  result: SelfEmploymentTaxResult,
): string {
  if (!result.valid) {
    return `Self-Employment Tax Calculator: ${result.error ?? "Invalid inputs"}`;
  }
  return [
    "2026 US 1099 Self-Employment Tax Summary (IRS Schedule SE)",
    `Net 1099 Income: ${formatSeUsd(result.netSeIncome, 0)} | Filing Status: ${SE_FILING_STATUS_LABELS[result.filingStatus]}${result.w2Wages > 0 ? ` | W-2 Wages: ${formatSeUsd(result.w2Wages, 0)}` : ""}`,
    `92.35% Taxable SE Base: ${formatSeUsd(result.seTaxableBase)}`,
    `Social Security (12.4%, $184,500 cap): ${formatSeUsd(result.socialSecurityTax)}`,
    `Medicare (2.9%): ${formatSeUsd(result.regularMedicareTax)}${result.additionalMedicareTax > 0 ? ` + Additional Medicare (0.9%): ${formatSeUsd(result.additionalMedicareTax)}` : ""}`,
    `Total Self-Employment Tax: ${formatSeUsd(result.totalSeTax)} (${result.effectiveSeTaxRatePercent.toFixed(2)}% effective)`,
    `50% SE Tax Deduction (Schedule 1): ${formatSeUsd(result.seTaxDeduction50Percent)}`,
    `Quarterly Estimated Tax (1040-ES): ${formatSeUsd(result.quarterlySeTaxOnly)}/qtr SE only${result.estimatedIncomeTax > 0 ? ` | ${formatSeUsd(result.quarterlyTotalEstimatedTax)}/qtr incl. ${result.estimatedIncomeTaxRatePercent}% est. income tax` : ""}`,
    SE_TAX_DISCLAIMER,
    "https://randomtopics.app/self-employment-tax-calculator",
  ].join("\n");
}

function buildReferenceRow(netIncome: number): SeTaxReferenceRow {
  const res = calculateSelfEmploymentTax({
    netSeIncome: netIncome,
    filingStatus: "single",
    w2Wages: 0,
    estimatedIncomeTaxRatePercent: 0,
  });
  return {
    netIncomeLabel: formatSeUsd(netIncome, 0),
    taxableBase9235: formatSeUsd(res.seTaxableBase, 0),
    socialSecurity124: formatSeUsd(res.socialSecurityTax, 0),
    medicareTotal: formatSeUsd(res.regularMedicareTax + res.additionalMedicareTax, 0),
    totalSeTax: formatSeUsd(res.totalSeTax, 0),
    deduction50: formatSeUsd(res.seTaxDeduction50Percent, 0),
    quarterlySeTax: formatSeUsd(res.quarterlySeTaxOnly, 0),
  };
}

export const SE_TAX_REFERENCE_TABLE: readonly SeTaxReferenceRow[] = [
  25000, 50000, 75000, 100000, 150000, 200000, 250000, 300000,
].map(buildReferenceRow);

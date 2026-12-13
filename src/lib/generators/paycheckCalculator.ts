export const PAYCHECK_DISCLAIMER =
  "For informational estimates only — not tax, legal, or financial advice.";

export type PayType = "salary" | "hourly";
export type PayFrequency = "weekly" | "biweekly" | "semimonthly" | "monthly";
export type PaycheckFilingStatus = "single" | "married_joint";

export interface PaycheckInput {
  payType: PayType;
  annualSalary: number;
  hourlyWage: number;
  hoursPerWeek: number;
  payFrequency: PayFrequency;
  filingStatus: PaycheckFilingStatus;
  preTax401kPercent: number;
  preTaxHealthFsaPerPaycheck: number;
  stateTaxRatePercent: number;
}

export interface PaycheckPreset {
  id: string;
  label: string;
  subtitle: string;
  input: PaycheckInput;
}

export interface StateTaxChip {
  id: string;
  label: string;
  ratePercent: number;
}

export const PAY_PERIODS_PER_YEAR: Record<PayFrequency, number> = {
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
};

export const PAY_FREQUENCY_LABELS: Record<PayFrequency, string> = {
  weekly: "Weekly (52/yr)",
  biweekly: "Biweekly (26/yr)",
  semimonthly: "Semimonthly (24/yr)",
  monthly: "Monthly (12/yr)",
};

export const FILING_STATUS_LABELS: Record<PaycheckFilingStatus, string> = {
  single: "Single",
  married_joint: "Married Filing Jointly",
};

// Standard 2025/2026 IRS benchmark parameters (estimates only).
export const US_STANDARD_DEDUCTION: Record<PaycheckFilingStatus, number> = {
  single: 15000,
  married_joint: 30000,
};

export const US_SOCIAL_SECURITY_RATE = 0.062;
export const US_SOCIAL_SECURITY_WAGE_CAP = 176100;
export const US_MEDICARE_RATE = 0.0145;
export const US_401K_ELECTIVE_LIMIT = 23500;

interface TaxBracket {
  upTo: number;
  rate: number;
}

export const US_FEDERAL_TAX_BRACKETS: Record<
  PaycheckFilingStatus,
  readonly TaxBracket[]
> = {
  single: [
    { upTo: 11925, rate: 0.1 },
    { upTo: 48475, rate: 0.12 },
    { upTo: 103350, rate: 0.22 },
    { upTo: 197300, rate: 0.24 },
    { upTo: 250525, rate: 0.32 },
    { upTo: 626350, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  married_joint: [
    { upTo: 23850, rate: 0.1 },
    { upTo: 96950, rate: 0.12 },
    { upTo: 206700, rate: 0.22 },
    { upTo: 394600, rate: 0.24 },
    { upTo: 501050, rate: 0.32 },
    { upTo: 751600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
};

export const STATE_TAX_CHIPS: readonly StateTaxChip[] = [
  { id: "no-tax", label: "No-Tax States 0% (TX/FL/WA)", ratePercent: 0 },
  { id: "avg-5", label: "5% Average", ratePercent: 5 },
  { id: "ca-7", label: "CA ~7%", ratePercent: 7 },
  { id: "ny-65", label: "NY ~6.5%", ratePercent: 6.5 },
] as const;

export const DEFAULT_PAYCHECK_INPUT: PaycheckInput = {
  payType: "salary",
  annualSalary: 75000,
  hourlyWage: 28,
  hoursPerWeek: 40,
  payFrequency: "biweekly",
  filingStatus: "single",
  preTax401kPercent: 5,
  preTaxHealthFsaPerPaycheck: 120,
  stateTaxRatePercent: 5,
};

export const PAYCHECK_PRESETS: readonly PaycheckPreset[] = [
  {
    id: "single-75k-biweekly",
    label: "$75,000 Biweekly Single",
    subtitle: "Salary · 26 checks/yr · 5% 401(k) · 5% State",
    input: {
      payType: "salary",
      annualSalary: 75000,
      hourlyWage: 36.06,
      hoursPerWeek: 40,
      payFrequency: "biweekly",
      filingStatus: "single",
      preTax401kPercent: 5,
      preTaxHealthFsaPerPaycheck: 120,
      stateTaxRatePercent: 5,
    },
  },
  {
    id: "married-120k-401k",
    label: "$120,000 Married 401k 8%",
    subtitle: "Salary · Biweekly · Married Joint · 8% 401(k)",
    input: {
      payType: "salary",
      annualSalary: 120000,
      hourlyWage: 57.69,
      hoursPerWeek: 40,
      payFrequency: "biweekly",
      filingStatus: "married_joint",
      preTax401kPercent: 8,
      preTaxHealthFsaPerPaycheck: 200,
      stateTaxRatePercent: 5,
    },
  },
  {
    id: "hourly-28-weekly",
    label: "$28/hr 40h Weekly",
    subtitle: "$58,240/yr · 52 checks/yr · Single · 4% 401(k)",
    input: {
      payType: "hourly",
      annualSalary: 58240,
      hourlyWage: 28,
      hoursPerWeek: 40,
      payFrequency: "weekly",
      filingStatus: "single",
      preTax401kPercent: 4,
      preTaxHealthFsaPerPaycheck: 60,
      stateTaxRatePercent: 5,
    },
  },
] as const;

export interface PaycheckBreakdownSegment {
  id: "net" | "federal" | "fica" | "state" | "pretax";
  label: string;
  amountPerPaycheck: number;
  annualAmount: number;
  sharePercent: number;
  color: string;
}

export interface PaycheckResult {
  valid: boolean;
  payType: PayType;
  payFrequency: PayFrequency;
  periodsPerYear: number;
  filingStatus: PaycheckFilingStatus;
  hourlyWage: number;
  hoursPerWeek: number;
  preTax401kPercent: number;
  stateTaxRatePercent: number;
  annualGross: number;
  grossPerPaycheck: number;
  preTax401kPerPaycheck: number;
  annual401k: number;
  exceedsIrs401kLimit: boolean;
  preTaxHealthFsaPerPaycheck: number;
  annualHealthFsa: number;
  totalPreTaxPerPaycheck: number;
  annualTotalPreTax: number;
  standardDeduction: number;
  annualFederalTaxableWages: number;
  annualFederalTaxableIncome: number;
  marginalFederalBracketPercent: number;
  federalTaxPerPaycheck: number;
  annualFederalTax: number;
  socialSecurityPerPaycheck: number;
  annualSocialSecurity: number;
  socialSecurityCapped: boolean;
  medicarePerPaycheck: number;
  annualMedicare: number;
  ficaPerPaycheck: number;
  annualFica: number;
  stateTaxPerPaycheck: number;
  annualStateTax: number;
  totalTaxPerPaycheck: number;
  annualTotalTax: number;
  netPayPerPaycheck: number;
  annualNetPay: number;
  monthlyNetEquivalent: number;
  effectiveTaxRatePercent: number;
  effectiveFederalTaxRatePercent: number;
  takeHomeSharePercent: number;
  segments: PaycheckBreakdownSegment[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function calculateProgressiveFederalTax(
  taxableIncome: number,
  filingStatus: PaycheckFilingStatus,
): { tax: number; marginalRatePercent: number } {
  const safeIncome = Math.max(0, taxableIncome);
  if (safeIncome <= 0) {
    return { tax: 0, marginalRatePercent: 0 };
  }

  const brackets = US_FEDERAL_TAX_BRACKETS[filingStatus];
  let prevCap = 0;
  let totalTax = 0;
  let marginalRate = brackets[0].rate;

  for (const bracket of brackets) {
    if (safeIncome <= prevCap) break;
    const taxableInBracket = Math.min(safeIncome, bracket.upTo) - prevCap;
    if (taxableInBracket > 0) {
      totalTax += taxableInBracket * bracket.rate;
      marginalRate = bracket.rate;
    }
    prevCap = bracket.upTo;
  }

  return {
    tax: round2(totalTax),
    marginalRatePercent: round2(marginalRate * 100),
  };
}

/**
 * Estimates per-paycheck US take-home pay using standard 2025/2026 federal tax
 * brackets & standard deduction, Social Security (6.2% with annual wage cap),
 * Medicare (1.45%), State income tax estimate, and pre-tax 401(k) & Health/FSA deductions.
 */
export function calculatePaycheck(raw: PaycheckInput): PaycheckResult {
  const payType: PayType = raw.payType === "hourly" ? "hourly" : "salary";
  const payFrequency: PayFrequency =
    raw.payFrequency in PAY_PERIODS_PER_YEAR ? raw.payFrequency : "biweekly";
  const filingStatus: PaycheckFilingStatus =
    raw.filingStatus === "married_joint" ? "married_joint" : "single";

  const periodsPerYear = PAY_PERIODS_PER_YEAR[payFrequency];
  const annualSalary = clamp(raw.annualSalary, 0, 10_000_000);
  const hourlyWage = clamp(raw.hourlyWage, 0, 5000);
  const hoursPerWeek = clamp(raw.hoursPerWeek, 0, 120);
  const preTax401kPercent = clamp(raw.preTax401kPercent, 0, 100);
  const rawHealthFsa = clamp(raw.preTaxHealthFsaPerPaycheck, 0, 50_000);
  const stateTaxRatePercent = clamp(raw.stateTaxRatePercent, 0, 15);

  const annualGrossRaw =
    payType === "hourly" ? hourlyWage * hoursPerWeek * 52 : annualSalary;
  const annualGross = round2(annualGrossRaw);
  const grossPerPaycheckRaw = annualGrossRaw / periodsPerYear;
  const grossPerPaycheck = round2(grossPerPaycheckRaw);
  const valid = annualGross > 0;

  // Pre-tax deductions per paycheck (clamped so deductions never exceed gross)
  const preTax401kPerPaycheckRaw =
    grossPerPaycheckRaw * (preTax401kPercent / 100);
  const preTaxHealthFsaPerPaycheckRaw = Math.min(
    rawHealthFsa,
    Math.max(0, grossPerPaycheckRaw - preTax401kPerPaycheckRaw),
  );
  const totalPreTaxPerPaycheckRaw =
    preTax401kPerPaycheckRaw + preTaxHealthFsaPerPaycheckRaw;

  const annual401kRaw = preTax401kPerPaycheckRaw * periodsPerYear;
  const annualHealthFsaRaw = preTaxHealthFsaPerPaycheckRaw * periodsPerYear;
  const annualTotalPreTaxRaw = totalPreTaxPerPaycheckRaw * periodsPerYear;

  const preTax401kPerPaycheck = round2(preTax401kPerPaycheckRaw);
  const preTaxHealthFsaPerPaycheck = round2(preTaxHealthFsaPerPaycheckRaw);
  const totalPreTaxPerPaycheck = round2(totalPreTaxPerPaycheckRaw);
  const annual401k = round2(annual401kRaw);
  const annualHealthFsa = round2(annualHealthFsaRaw);
  const annualTotalPreTax = round2(annualTotalPreTaxRaw);
  const exceedsIrs401kLimit = annual401k > US_401K_ELECTIVE_LIMIT;

  // Federal Income Tax (2025/2026 standard deduction + progressive brackets)
  // Traditional 401(k) and Section 125 Health/FSA both reduce federal taxable wages.
  const standardDeduction = US_STANDARD_DEDUCTION[filingStatus];
  const annualFederalTaxableWagesRaw = Math.max(
    0,
    annualGrossRaw - annual401kRaw - annualHealthFsaRaw,
  );
  const annualFederalTaxableIncomeRaw = Math.max(
    0,
    annualFederalTaxableWagesRaw - standardDeduction,
  );
  const { tax: annualFederalTax, marginalRatePercent: marginalFederalBracketPercent } =
    calculateProgressiveFederalTax(annualFederalTaxableIncomeRaw, filingStatus);
  const federalTaxPerPaycheck = round2(annualFederalTax / periodsPerYear);

  // FICA: Section 125 Health/FSA is FICA-exempt; Traditional 401(k) remains subject to FICA.
  const annualFicaWagesRaw = Math.max(0, annualGrossRaw - annualHealthFsaRaw);
  const socialSecurityCapped = annualFicaWagesRaw > US_SOCIAL_SECURITY_WAGE_CAP;
  const annualSocialSecurityRaw =
    Math.min(annualFicaWagesRaw, US_SOCIAL_SECURITY_WAGE_CAP) *
    US_SOCIAL_SECURITY_RATE;
  const annualMedicareRaw = annualFicaWagesRaw * US_MEDICARE_RATE;

  const annualSocialSecurity = round2(annualSocialSecurityRaw);
  const annualMedicare = round2(annualMedicareRaw);
  const socialSecurityPerPaycheck = round2(
    annualSocialSecurityRaw / periodsPerYear,
  );
  const medicarePerPaycheck = round2(annualMedicareRaw / periodsPerYear);
  const ficaPerPaycheck = round2(
    socialSecurityPerPaycheck + medicarePerPaycheck,
  );
  const annualFica = round2(annualSocialSecurity + annualMedicare);

  // State Income Tax estimate (applied to pre-tax-adjusted taxable wages)
  const annualStateTaxRaw =
    annualFederalTaxableWagesRaw * (stateTaxRatePercent / 100);
  const annualStateTax = round2(annualStateTaxRaw);
  const stateTaxPerPaycheck = round2(annualStateTaxRaw / periodsPerYear);

  // Totals & Net Pay
  const annualTotalTaxRaw =
    annualFederalTax + annualSocialSecurityRaw + annualMedicareRaw + annualStateTaxRaw;
  const annualTotalTax = round2(annualTotalTaxRaw);
  const totalTaxPerPaycheck = round2(
    federalTaxPerPaycheck +
      socialSecurityPerPaycheck +
      medicarePerPaycheck +
      stateTaxPerPaycheck,
  );

  const annualNetPayRaw = Math.max(
    0,
    annualGrossRaw - annualTotalPreTaxRaw - annualTotalTaxRaw,
  );
  const annualNetPay = round2(annualNetPayRaw);
  const netPayPerPaycheck = round2(
    Math.max(0, grossPerPaycheck - totalPreTaxPerPaycheck - totalTaxPerPaycheck),
  );
  const monthlyNetEquivalent = round2(annualNetPay / 12);

  const effectiveTaxRatePercent =
    annualGross > 0 ? round2((annualTotalTax / annualGross) * 100) : 0;
  const effectiveFederalTaxRatePercent =
    annualGross > 0 ? round2((annualFederalTax / annualGross) * 100) : 0;
  const takeHomeSharePercent =
    annualGross > 0 ? round2((annualNetPay / annualGross) * 100) : 0;

  // Build 5-part SVG proportion segments summing to 100% of Gross Pay
  const shareOf = (amt: number) =>
    grossPerPaycheck > 0 ? round2((amt / grossPerPaycheck) * 100) : 0;

  const segments: PaycheckBreakdownSegment[] = [
    {
      id: "net",
      label: "Net Take-Home",
      amountPerPaycheck: netPayPerPaycheck,
      annualAmount: annualNetPay,
      sharePercent: shareOf(netPayPerPaycheck),
      color: "#34d399",
    },
    {
      id: "federal",
      label: "Federal Tax",
      amountPerPaycheck: federalTaxPerPaycheck,
      annualAmount: annualFederalTax,
      sharePercent: shareOf(federalTaxPerPaycheck),
      color: "#00e5ff",
    },
    {
      id: "fica",
      label: "FICA (SS + Med)",
      amountPerPaycheck: ficaPerPaycheck,
      annualAmount: annualFica,
      sharePercent: shareOf(ficaPerPaycheck),
      color: "#fbbf24",
    },
    {
      id: "state",
      label: "State Tax",
      amountPerPaycheck: stateTaxPerPaycheck,
      annualAmount: annualStateTax,
      sharePercent: shareOf(stateTaxPerPaycheck),
      color: "#fb7185",
    },
    {
      id: "pretax",
      label: "401(k) & Health",
      amountPerPaycheck: totalPreTaxPerPaycheck,
      annualAmount: annualTotalPreTax,
      sharePercent: shareOf(totalPreTaxPerPaycheck),
      color: "#a78bfa",
    },
  ];

  return {
    valid,
    payType,
    payFrequency,
    periodsPerYear,
    filingStatus,
    hourlyWage: round2(hourlyWage),
    hoursPerWeek: round2(hoursPerWeek),
    preTax401kPercent: round2(preTax401kPercent),
    stateTaxRatePercent: round2(stateTaxRatePercent),
    annualGross,
    grossPerPaycheck,
    preTax401kPerPaycheck,
    annual401k,
    exceedsIrs401kLimit,
    preTaxHealthFsaPerPaycheck,
    annualHealthFsa,
    totalPreTaxPerPaycheck,
    annualTotalPreTax,
    standardDeduction,
    annualFederalTaxableWages: round2(annualFederalTaxableWagesRaw),
    annualFederalTaxableIncome: round2(annualFederalTaxableIncomeRaw),
    marginalFederalBracketPercent,
    federalTaxPerPaycheck,
    annualFederalTax,
    socialSecurityPerPaycheck,
    annualSocialSecurity,
    socialSecurityCapped,
    medicarePerPaycheck,
    annualMedicare,
    ficaPerPaycheck,
    annualFica,
    stateTaxPerPaycheck,
    annualStateTax,
    totalTaxPerPaycheck,
    annualTotalTax,
    netPayPerPaycheck,
    annualNetPay,
    monthlyNetEquivalent,
    effectiveTaxRatePercent,
    effectiveFederalTaxRatePercent,
    takeHomeSharePercent,
    segments,
  };
}

export function formatPaycheckUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatPaycheckSummary(result: PaycheckResult): string {
  const payBasis =
    result.payType === "hourly"
      ? `${formatPaycheckUsd(result.hourlyWage)}/hr × ${result.hoursPerWeek} hrs/wk (${formatPaycheckUsd(result.annualGross, 0)}/yr)`
      : `${formatPaycheckUsd(result.annualGross, 0)}/yr Salary`;

  return [
    "US Paycheck & Take-Home Pay Estimate (2025/2026)",
    `Compensation: ${payBasis}`,
    `Schedule: ${PAY_FREQUENCY_LABELS[result.payFrequency]} · Filing: ${FILING_STATUS_LABELS[result.filingStatus]}`,
    "---",
    `Estimated Net Take-Home Pay: ${formatPaycheckUsd(result.netPayPerPaycheck)} / paycheck (${formatPaycheckUsd(result.annualNetPay, 0)}/yr)`,
    `Gross Pay: ${formatPaycheckUsd(result.grossPerPaycheck)} / paycheck`,
    `Pre-Tax 401(k) (${result.preTax401kPercent}%): -${formatPaycheckUsd(result.preTax401kPerPaycheck)}`,
    `Pre-Tax Health/FSA: -${formatPaycheckUsd(result.preTaxHealthFsaPerPaycheck)}`,
    `Federal Income Tax (Est.): -${formatPaycheckUsd(result.federalTaxPerPaycheck)} (${result.marginalFederalBracketPercent}% marginal bracket)`,
    `Social Security (6.2%): -${formatPaycheckUsd(result.socialSecurityPerPaycheck)}`,
    `Medicare (1.45%): -${formatPaycheckUsd(result.medicarePerPaycheck)}`,
    `State Income Tax (${result.stateTaxRatePercent}%): -${formatPaycheckUsd(result.stateTaxPerPaycheck)}`,
    `Effective Total Tax Rate: ${result.effectiveTaxRatePercent.toFixed(1)}% · Take-Home Share: ${result.takeHomeSharePercent.toFixed(1)}%`,
    "",
    PAYCHECK_DISCLAIMER,
    "https://randomtopics.app/paycheck-calculator",
  ].join("\n");
}

export interface PaycheckBenchmarkRow {
  salaryLabel: string;
  grossBiweekly: string;
  singleBiweeklyNet: string;
  singleEffTax: string;
  marriedBiweeklyNet: string;
  marriedEffTax: string;
}

const BENCHMARK_SALARIES = [50000, 75000, 100000, 125000, 150000, 200000] as const;

export const PAYCHECK_SALARY_REFERENCE_TABLE: readonly PaycheckBenchmarkRow[] =
  BENCHMARK_SALARIES.map((annualSalary) => {
    const single = calculatePaycheck({
      payType: "salary",
      annualSalary,
      hourlyWage: 0,
      hoursPerWeek: 40,
      payFrequency: "biweekly",
      filingStatus: "single",
      preTax401kPercent: 5,
      preTaxHealthFsaPerPaycheck: 0,
      stateTaxRatePercent: 5,
    });
    const married = calculatePaycheck({
      payType: "salary",
      annualSalary,
      hourlyWage: 0,
      hoursPerWeek: 40,
      payFrequency: "biweekly",
      filingStatus: "married_joint",
      preTax401kPercent: 5,
      preTaxHealthFsaPerPaycheck: 0,
      stateTaxRatePercent: 5,
    });
    return {
      salaryLabel: formatPaycheckUsd(annualSalary, 0),
      grossBiweekly: formatPaycheckUsd(single.grossPerPaycheck, 0),
      singleBiweeklyNet: formatPaycheckUsd(single.netPayPerPaycheck, 0),
      singleEffTax: `${single.effectiveTaxRatePercent.toFixed(1)}%`,
      marriedBiweeklyNet: formatPaycheckUsd(married.netPayPerPaycheck, 0),
      marriedEffTax: `${married.effectiveTaxRatePercent.toFixed(1)}%`,
    };
  });

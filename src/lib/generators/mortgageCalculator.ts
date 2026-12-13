export type MortgageLoanTermYears = 30 | 20 | 15;
export type PropertyTaxMode = "percent" | "dollar";
export type MortgageScheduleView = "yearly" | "monthly";

export const MORTGAGE_DISCLAIMER =
  "For informational estimates only — not financial or tax advice.";

export const DEFAULT_PMI_ANNUAL_RATE_PERCENT = 0.8;
export const PMI_DOWN_PAYMENT_THRESHOLD_PERCENT = 20;

export interface MortgageInput {
  homePrice: number;
  downPaymentDollar: number;
  loanTermYears: MortgageLoanTermYears;
  interestRatePercent: number;
  propertyTaxValue: number;
  propertyTaxMode: PropertyTaxMode;
  annualHomeInsurance: number;
  monthlyHoa: number;
  pmiAnnualRatePercent?: number;
}

export interface MortgagePreset {
  id: string;
  label: string;
  subtitle: string;
  homePrice: number;
  downPaymentPercent: number;
  loanTermYears: MortgageLoanTermYears;
  interestRatePercent: number;
  propertyTaxValue: number;
  propertyTaxMode: PropertyTaxMode;
  annualHomeInsurance: number;
  monthlyHoa: number;
}

export const MORTGAGE_PRESETS: readonly MortgagePreset[] = [
  {
    id: "starter-350k",
    label: "Starter Home $350k",
    subtitle: "10% Down · 30-Yr · PMI Est.",
    homePrice: 350000,
    downPaymentPercent: 10,
    loanTermYears: 30,
    interestRatePercent: 6.5,
    propertyTaxValue: 1.1,
    propertyTaxMode: "percent",
    annualHomeInsurance: 1400,
    monthlyHoa: 75,
  },
  {
    id: "median-450k",
    label: "Median US Home $450k (20% Down)",
    subtitle: "$90k Down · 30-Yr · No PMI",
    homePrice: 450000,
    downPaymentPercent: 20,
    loanTermYears: 30,
    interestRatePercent: 6.5,
    propertyTaxValue: 1.15,
    propertyTaxMode: "percent",
    annualHomeInsurance: 1600,
    monthlyHoa: 0,
  },
  {
    id: "refi-15yr-400k",
    label: "15-Year Refinance $400k",
    subtitle: "20% Down · 15-Yr · 5.85%",
    homePrice: 400000,
    downPaymentPercent: 20,
    loanTermYears: 15,
    interestRatePercent: 5.85,
    propertyTaxValue: 1.1,
    propertyTaxMode: "percent",
    annualHomeInsurance: 1500,
    monthlyHoa: 0,
  },
] as const;

export const DEFAULT_MORTGAGE_INPUT: MortgageInput = {
  homePrice: 450000,
  downPaymentDollar: 90000,
  loanTermYears: 30,
  interestRatePercent: 6.5,
  propertyTaxValue: 1.15,
  propertyTaxMode: "percent",
  annualHomeInsurance: 1600,
  monthlyHoa: 0,
  pmiAnnualRatePercent: DEFAULT_PMI_ANNUAL_RATE_PERCENT,
};

export const DOWN_PAYMENT_CHIPS = [5, 10, 15, 20, 25] as const;

export interface MortgageMonthRow {
  month: number;
  year: number;
  piPayment: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface MortgageYearRow {
  year: number;
  monthsInYear: number;
  annualPiPayment: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface MortgageResult {
  valid: boolean;
  homePrice: number;
  downPaymentDollar: number;
  downPaymentPercent: number;
  loanAmount: number;
  ltvPercent: number;
  loanTermYears: MortgageLoanTermYears;
  termMonths: number;
  interestRatePercent: number;
  annualPropertyTax: number;
  effectivePropertyTaxPercent: number;
  annualHomeInsurance: number;
  monthlyPrincipalAndInterest: number;
  monthlyPropertyTax: number;
  monthlyHomeInsurance: number;
  monthlyHoa: number;
  pmiRequired: boolean;
  pmiAnnualRatePercent: number;
  monthlyPmi: number;
  monthlyHoaAndPmi: number;
  pmiDropMonth80Ltv: number | null;
  totalMonthlyPayment: number;
  totalInterestPaid: number;
  totalPrincipalAndInterestPaid: number;
  piSharePercent: number;
  taxSharePercent: number;
  insuranceSharePercent: number;
  hoaPmiSharePercent: number;
  monthlySchedule: MortgageMonthRow[];
  yearlySchedule: MortgageYearRow[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function computeMonthlyPrincipalAndInterest(
  loanAmount: number,
  annualRatePercent: number,
  termMonths: number,
): number {
  if (loanAmount <= 0 || termMonths <= 0) return 0;
  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate === 0) {
    return loanAmount / termMonths;
  }
  const factor = Math.pow(1 + monthlyRate, termMonths);
  return (loanAmount * (monthlyRate * factor)) / (factor - 1);
}

export function calculateMortgage(raw: MortgageInput): MortgageResult {
  const homePrice = clamp(raw.homePrice, 0, 100_000_000);
  const downPaymentDollar = clamp(raw.downPaymentDollar, 0, homePrice);
  const loanTermYears: MortgageLoanTermYears =
    raw.loanTermYears === 15 || raw.loanTermYears === 20 ? raw.loanTermYears : 30;
  const termMonths = loanTermYears * 12;
  const interestRatePercent = clamp(raw.interestRatePercent, 0, 30);
  const annualHomeInsurance = clamp(raw.annualHomeInsurance, 0, 500_000);
  const monthlyHoa = clamp(raw.monthlyHoa, 0, 50_000);
  const pmiAnnualRatePercent = clamp(
    raw.pmiAnnualRatePercent ?? DEFAULT_PMI_ANNUAL_RATE_PERCENT,
    0,
    5,
  );

  const valid = homePrice > 0;
  if (!valid) {
    return {
      valid: false,
      homePrice: 0,
      downPaymentDollar: 0,
      downPaymentPercent: 0,
      loanAmount: 0,
      ltvPercent: 0,
      loanTermYears,
      termMonths,
      interestRatePercent: round2(interestRatePercent),
      annualPropertyTax: 0,
      effectivePropertyTaxPercent: 0,
      annualHomeInsurance: round2(annualHomeInsurance),
      monthlyPrincipalAndInterest: 0,
      monthlyPropertyTax: 0,
      monthlyHomeInsurance: round2(annualHomeInsurance / 12),
      monthlyHoa: round2(monthlyHoa),
      pmiRequired: false,
      pmiAnnualRatePercent: round2(pmiAnnualRatePercent),
      monthlyPmi: 0,
      monthlyHoaAndPmi: round2(monthlyHoa),
      pmiDropMonth80Ltv: null,
      totalMonthlyPayment: round2(annualHomeInsurance / 12 + monthlyHoa),
      totalInterestPaid: 0,
      totalPrincipalAndInterestPaid: 0,
      piSharePercent: 0,
      taxSharePercent: 0,
      insuranceSharePercent: 0,
      hoaPmiSharePercent: 0,
      monthlySchedule: [],
      yearlySchedule: [],
    };
  }

  const downPaymentPercent = (downPaymentDollar / homePrice) * 100;
  const loanAmount = Math.max(0, homePrice - downPaymentDollar);
  const ltvPercent = (loanAmount / homePrice) * 100;

  const rawTaxVal = clamp(raw.propertyTaxValue, 0, 5_000_000);
  const annualPropertyTax =
    raw.propertyTaxMode === "percent"
      ? (homePrice * Math.min(rawTaxVal, 25)) / 100
      : rawTaxVal;
  const effectivePropertyTaxPercent = (annualPropertyTax / homePrice) * 100;

  const monthlyPIExact = computeMonthlyPrincipalAndInterest(
    loanAmount,
    interestRatePercent,
    termMonths,
  );
  const monthlyPropertyTaxExact = annualPropertyTax / 12;
  const monthlyHomeInsuranceExact = annualHomeInsurance / 12;

  // PMI is estimated whenever down payment is strictly below 20% (with tiny epsilon guard)
  const pmiRequired =
    loanAmount > 0 &&
    downPaymentPercent < PMI_DOWN_PAYMENT_THRESHOLD_PERCENT - 0.0001;
  const monthlyPmiExact = pmiRequired
    ? (loanAmount * (pmiAnnualRatePercent / 100)) / 12
    : 0;

  const monthlyPrincipalAndInterest = round2(monthlyPIExact);
  const monthlyPropertyTax = round2(monthlyPropertyTaxExact);
  const monthlyHomeInsurance = round2(monthlyHomeInsuranceExact);
  const monthlyPmi = round2(monthlyPmiExact);
  const monthlyHoaRounded = round2(monthlyHoa);
  const monthlyHoaAndPmi = round2(monthlyHoaRounded + monthlyPmi);
  const totalMonthlyPayment = round2(
    monthlyPrincipalAndInterest +
      monthlyPropertyTax +
      monthlyHomeInsurance +
      monthlyHoaAndPmi,
  );

  // Build amortization schedule
  const monthlyRate = interestRatePercent / 100 / 12;
  const monthlySchedule: MortgageMonthRow[] = [];
  const yearlyMap = new Map<number, MortgageYearRow>();
  let balance = loanAmount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  let pmiDropMonth80Ltv: number | null = null;
  const eightyPercentBalance = homePrice * 0.8;

  for (let month = 1; month <= termMonths && balance > 0.005; month += 1) {
    const year = Math.ceil(month / 12);
    const interest = monthlyRate === 0 ? 0 : balance * monthlyRate;
    let payment = monthlyPIExact;
    let principalPaid = payment - interest;

    if (month === termMonths || balance <= principalPaid + 0.005) {
      principalPaid = balance;
      payment = principalPaid + interest;
      balance = 0;
    } else {
      balance = Math.max(0, balance - principalPaid);
    }

    cumulativeInterest += interest;
    cumulativePrincipal += principalPaid;

    if (
      pmiRequired &&
      pmiDropMonth80Ltv === null &&
      balance <= eightyPercentBalance + 0.01
    ) {
      pmiDropMonth80Ltv = month;
    }

    monthlySchedule.push({
      month,
      year,
      piPayment: round2(payment),
      principalPaid: round2(principalPaid),
      interestPaid: round2(interest),
      endingBalance: round2(balance),
      cumulativeInterest: round2(cumulativeInterest),
      cumulativePrincipal: round2(cumulativePrincipal),
    });

    const existing = yearlyMap.get(year);
    if (existing) {
      existing.monthsInYear += 1;
      existing.annualPiPayment = round2(existing.annualPiPayment + payment);
      existing.principalPaid = round2(existing.principalPaid + principalPaid);
      existing.interestPaid = round2(existing.interestPaid + interest);
      existing.endingBalance = round2(balance);
      existing.cumulativeInterest = round2(cumulativeInterest);
      existing.cumulativePrincipal = round2(cumulativePrincipal);
    } else {
      yearlyMap.set(year, {
        year,
        monthsInYear: 1,
        annualPiPayment: round2(payment),
        principalPaid: round2(principalPaid),
        interestPaid: round2(interest),
        endingBalance: round2(balance),
        cumulativeInterest: round2(cumulativeInterest),
        cumulativePrincipal: round2(cumulativePrincipal),
      });
    }
  }

  const totalInterestPaid = round2(cumulativeInterest);
  const totalPrincipalAndInterestPaid = round2(loanAmount + cumulativeInterest);

  // Proportion shares for SVG stacked bar
  const denom = totalMonthlyPayment > 0 ? totalMonthlyPayment : 1;
  const piSharePercent =
    totalMonthlyPayment > 0
      ? round2((monthlyPrincipalAndInterest / denom) * 100)
      : 0;
  const taxSharePercent =
    totalMonthlyPayment > 0
      ? round2((monthlyPropertyTax / denom) * 100)
      : 0;
  const insuranceSharePercent =
    totalMonthlyPayment > 0
      ? round2((monthlyHomeInsurance / denom) * 100)
      : 0;
  const hoaPmiSharePercent =
    totalMonthlyPayment > 0
      ? round2(
          Math.max(
            0,
            100 - piSharePercent - taxSharePercent - insuranceSharePercent,
          ),
        )
      : 0;

  return {
    valid: true,
    homePrice: round2(homePrice),
    downPaymentDollar: round2(downPaymentDollar),
    downPaymentPercent: round2(downPaymentPercent),
    loanAmount: round2(loanAmount),
    ltvPercent: round2(ltvPercent),
    loanTermYears,
    termMonths,
    interestRatePercent: round2(interestRatePercent),
    annualPropertyTax: round2(annualPropertyTax),
    effectivePropertyTaxPercent: round2(effectivePropertyTaxPercent),
    annualHomeInsurance: round2(annualHomeInsurance),
    monthlyPrincipalAndInterest,
    monthlyPropertyTax,
    monthlyHomeInsurance,
    monthlyHoa: monthlyHoaRounded,
    pmiRequired,
    pmiAnnualRatePercent: round2(pmiAnnualRatePercent),
    monthlyPmi,
    monthlyHoaAndPmi,
    pmiDropMonth80Ltv,
    totalMonthlyPayment,
    totalInterestPaid,
    totalPrincipalAndInterestPaid,
    piSharePercent,
    taxSharePercent,
    insuranceSharePercent,
    hoaPmiSharePercent,
    monthlySchedule,
    yearlySchedule: Array.from(yearlyMap.values()),
  };
}

export function formatMortgageUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function buildMortgageAmortizationCsv(
  result: MortgageResult,
  view: MortgageScheduleView = "yearly",
): string {
  if (view === "yearly") {
    const header = [
      "Year",
      "Annual P&I Payment ($)",
      "Principal Paid ($)",
      "Interest Paid ($)",
      "Ending Balance ($)",
      "Cumulative Interest ($)",
    ].join(",");
    const rows = result.yearlySchedule.map((row) =>
      [
        row.year,
        row.annualPiPayment.toFixed(2),
        row.principalPaid.toFixed(2),
        row.interestPaid.toFixed(2),
        row.endingBalance.toFixed(2),
        row.cumulativeInterest.toFixed(2),
      ].join(","),
    );
    return [header, ...rows].join("\n") + "\n";
  }

  const header = [
    "Month",
    "Year",
    "P&I Payment ($)",
    "Principal Paid ($)",
    "Interest Paid ($)",
    "Ending Balance ($)",
    "Cumulative Interest ($)",
  ].join(",");
  const rows = result.monthlySchedule.map((row) =>
    [
      row.month,
      row.year,
      row.piPayment.toFixed(2),
      row.principalPaid.toFixed(2),
      row.interestPaid.toFixed(2),
      row.endingBalance.toFixed(2),
      row.cumulativeInterest.toFixed(2),
    ].join(","),
  );
  return [header, ...rows].join("\n") + "\n";
}

export function formatMortgageSummary(result: MortgageResult): string {
  const lines = [
    "US Mortgage (PITI) Payment Summary",
    `Home Price: ${formatMortgageUsd(result.homePrice, 0)}`,
    `Down Payment: ${formatMortgageUsd(result.downPaymentDollar, 0)} (${result.downPaymentPercent.toFixed(1)}%)`,
    `Loan Amount: ${formatMortgageUsd(result.loanAmount, 0)} (LTV ${result.ltvPercent.toFixed(1)}%)`,
    `Loan Term & Rate: ${result.loanTermYears}-Year Fixed @ ${result.interestRatePercent}% APR`,
    "---",
    `Total Monthly Payment (PITI): ${formatMortgageUsd(result.totalMonthlyPayment)}/mo`,
    `  Principal & Interest: ${formatMortgageUsd(result.monthlyPrincipalAndInterest)}/mo (${result.piSharePercent.toFixed(1)}%)`,
    `  Property Tax: ${formatMortgageUsd(result.monthlyPropertyTax)}/mo (${formatMortgageUsd(result.annualPropertyTax, 0)}/yr)`,
    `  Homeowners Insurance: ${formatMortgageUsd(result.monthlyHomeInsurance)}/mo (${formatMortgageUsd(result.annualHomeInsurance, 0)}/yr)`,
    `  HOA Dues: ${formatMortgageUsd(result.monthlyHoa)}/mo`,
    `  Estimated PMI: ${
      result.pmiRequired
        ? `${formatMortgageUsd(result.monthlyPmi)}/mo (${result.pmiAnnualRatePercent}%/yr est., down payment < 20%)`
        : "$0.00/mo (20%+ down payment)"
    }`,
    "---",
    `Total Interest Paid (${result.loanTermYears} yrs): ${formatMortgageUsd(result.totalInterestPaid)}`,
    `Total P&I Cost: ${formatMortgageUsd(result.totalPrincipalAndInterestPaid)}`,
    "",
    MORTGAGE_DISCLAIMER,
    "https://randomtopics.app/mortgage-calculator",
  ];
  return lines.join("\n");
}

export interface MortgageTermComparisonRow {
  rateLabel: string;
  monthly15Yr: string;
  monthly30Yr: string;
  totalInterest15Yr: string;
  totalInterest30Yr: string;
  interestSaved15Yr: string;
}

const COMPARISON_RATES = [5.5, 6.0, 6.5, 7.0, 7.5];

/**
 * Benchmark comparison: $450,000 home with 20% down ($360,000 loan), 15-Year vs 30-Year Fixed.
 */
export const MORTGAGE_TERM_COMPARISON_TABLE: readonly MortgageTermComparisonRow[] =
  COMPARISON_RATES.map((rate) => {
    const m15 = calculateMortgage({
      homePrice: 450000,
      downPaymentDollar: 90000,
      loanTermYears: 15,
      interestRatePercent: rate,
      propertyTaxValue: 0,
      propertyTaxMode: "dollar",
      annualHomeInsurance: 0,
      monthlyHoa: 0,
    });
    const m30 = calculateMortgage({
      homePrice: 450000,
      downPaymentDollar: 90000,
      loanTermYears: 30,
      interestRatePercent: rate,
      propertyTaxValue: 0,
      propertyTaxMode: "dollar",
      annualHomeInsurance: 0,
      monthlyHoa: 0,
    });
    const saved = Math.max(0, m30.totalInterestPaid - m15.totalInterestPaid);
    return {
      rateLabel: `${rate.toFixed(1)}%`,
      monthly15Yr: formatMortgageUsd(m15.monthlyPrincipalAndInterest),
      monthly30Yr: formatMortgageUsd(m30.monthlyPrincipalAndInterest),
      totalInterest15Yr: formatMortgageUsd(m15.totalInterestPaid, 0),
      totalInterest30Yr: formatMortgageUsd(m30.totalInterestPaid, 0),
      interestSaved15Yr: formatMortgageUsd(saved, 0),
    };
  });

// US Rental Property Calculator pure logic — Monthly Cash Flow, Annual NOI, Cap Rate % & Cash-on-Cash Return %.
// Zero AI, 100% browser-side.

export interface RentalPropertyInput {
  purchasePrice: number;
  downPaymentPercent: number;
  closingAndRehabCosts: number;
  interestRatePercent: number;
  loanTermYears: number;
  monthlyRent: number;
  vacancyRatePercent: number;
  annualPropertyTax: number;
  annualInsurance: number;
  monthlyHoa: number;
  monthlyMaintenance: number;
  managementFeePercent: number;
}

export interface RentalSensitivityRow {
  label: string;
  monthlyRent: number;
  monthlyCashFlow: number;
  annualNoi: number;
  capRatePercent: number;
  cashOnCashPercent: number;
}

export interface RentalPropertyResult {
  valid: boolean;
  error?: string;
  purchasePrice: number;
  downPaymentPercent: number;
  downPaymentAmount: number;
  closingAndRehabCosts: number;
  totalCashInvested: number;
  loanAmount: number;
  interestRatePercent: number;
  loanTermYears: number;
  monthlyGrossRent: number;
  annualGrossRent: number;
  vacancyRatePercent: number;
  monthlyVacancyLoss: number;
  effectiveMonthlyIncome: number;
  effectiveAnnualIncome: number;
  monthlyPropertyTax: number;
  monthlyInsurance: number;
  monthlyHoa: number;
  monthlyMaintenance: number;
  managementFeePercent: number;
  monthlyManagement: number;
  monthlyOperatingExpenses: number;
  annualOperatingExpenses: number;
  monthlyNoi: number;
  annualNoi: number;
  monthlyMortgagePI: number;
  annualDebtService: number;
  monthlyCashFlow: number;
  annualCashFlow: number;
  capRatePercent: number;
  cashOnCashReturnPercent: number;
  onePercentRuleRatio: number;
  grossRentMultiplier: number;
  dscr: number;
  operatingExpenseRatioPercent: number;
  rentSensitivityRows: RentalSensitivityRow[];
}

export interface RentalPropertyPreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  input: RentalPropertyInput;
}

export const RENTAL_DOWN_PCT_CHIPS = [15, 20, 25, 30] as const;
export const RENTAL_TERM_CHIPS = [15, 20, 30] as const;
export const RENTAL_MGMT_CHIPS = [0, 8, 10] as const;

export const DEFAULT_RENTAL_PROPERTY_INPUT: RentalPropertyInput = {
  purchasePrice: 320000,
  downPaymentPercent: 20,
  closingAndRehabCosts: 9600,
  interestRatePercent: 6.875,
  loanTermYears: 30,
  monthlyRent: 2650,
  vacancyRatePercent: 5,
  annualPropertyTax: 3600,
  annualInsurance: 1500,
  monthlyHoa: 0,
  monthlyMaintenance: 200,
  managementFeePercent: 8,
};

export const RENTAL_PROPERTY_PRESETS: RentalPropertyPreset[] = [
  {
    id: "single-family",
    label: "Single-Family",
    badge: "$320k · 1-Unit",
    subtitle: "$320k · 20% down · $2,650/mo rent · 5% vacancy · 8% mgmt",
    input: {
      purchasePrice: 320000,
      downPaymentPercent: 20,
      closingAndRehabCosts: 9600,
      interestRatePercent: 6.875,
      loanTermYears: 30,
      monthlyRent: 2650,
      vacancyRatePercent: 5,
      annualPropertyTax: 3600,
      annualInsurance: 1500,
      monthlyHoa: 0,
      monthlyMaintenance: 200,
      managementFeePercent: 8,
    },
  },
  {
    id: "duplex",
    label: "Duplex",
    badge: "$440k · 2-Unit",
    subtitle: "$440k · 25% down · $3,900/mo rent · 6% vacancy · 8% mgmt",
    input: {
      purchasePrice: 440000,
      downPaymentPercent: 25,
      closingAndRehabCosts: 13200,
      interestRatePercent: 6.875,
      loanTermYears: 30,
      monthlyRent: 3900,
      vacancyRatePercent: 6,
      annualPropertyTax: 5100,
      annualInsurance: 2100,
      monthlyHoa: 0,
      monthlyMaintenance: 320,
      managementFeePercent: 8,
    },
  },
  {
    id: "condo",
    label: "Condo",
    badge: "$265k · HOA",
    subtitle: "$265k · 20% down · $2,350/mo rent · $325 HOA · 8% mgmt",
    input: {
      purchasePrice: 265000,
      downPaymentPercent: 20,
      closingAndRehabCosts: 7950,
      interestRatePercent: 7.0,
      loanTermYears: 30,
      monthlyRent: 2350,
      vacancyRatePercent: 5,
      annualPropertyTax: 2900,
      annualInsurance: 960,
      monthlyHoa: 325,
      monthlyMaintenance: 100,
      managementFeePercent: 8,
    },
  },
];

export const RENTAL_PROPERTY_DISCLAIMER =
  "For informational estimates only — not financial, real estate, or tax advice. Actual rental returns depend on local rent growth, CapEx surprises, tenant turnover, landlord insurance, and federal/state depreciation tax rules.";

export function formatUsd(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatSignedUsd(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "$0";
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${formatUsd(Math.abs(value), decimals)}`;
}

function monthlyAmortizedPayment(
  principal: number,
  monthlyRate: number,
  months: number,
): number {
  if (principal <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return principal * ((monthlyRate * factor) / (factor - 1));
}

function evaluateCore(input: RentalPropertyInput, overrideRent?: number) {
  const monthlyGrossRent = overrideRent ?? input.monthlyRent;
  const annualGrossRent = monthlyGrossRent * 12;
  const monthlyVacancyLoss = monthlyGrossRent * (input.vacancyRatePercent / 100);
  const effectiveMonthlyIncome = monthlyGrossRent - monthlyVacancyLoss;
  const effectiveAnnualIncome = effectiveMonthlyIncome * 12;

  const monthlyPropertyTax = input.annualPropertyTax / 12;
  const monthlyInsurance = input.annualInsurance / 12;
  const monthlyHoa = input.monthlyHoa;
  const monthlyMaintenance = input.monthlyMaintenance;
  const monthlyManagement =
    effectiveMonthlyIncome * (input.managementFeePercent / 100);

  const monthlyOperatingExpenses =
    monthlyPropertyTax +
    monthlyInsurance +
    monthlyHoa +
    monthlyMaintenance +
    monthlyManagement;
  const annualOperatingExpenses = monthlyOperatingExpenses * 12;

  const monthlyNoi = effectiveMonthlyIncome - monthlyOperatingExpenses;
  const annualNoi = monthlyNoi * 12;

  const downPaymentAmount =
    input.purchasePrice * (input.downPaymentPercent / 100);
  const loanAmount = Math.max(0, input.purchasePrice - downPaymentAmount);
  const totalCashInvested = downPaymentAmount + input.closingAndRehabCosts;

  const monthlyRate = input.interestRatePercent / 100 / 12;
  const months = Math.round(input.loanTermYears * 12);
  const monthlyMortgagePI = monthlyAmortizedPayment(
    loanAmount,
    monthlyRate,
    months,
  );
  const annualDebtService = monthlyMortgagePI * 12;

  const monthlyCashFlow = monthlyNoi - monthlyMortgagePI;
  const annualCashFlow = monthlyCashFlow * 12;

  const capRatePercent =
    input.purchasePrice > 0 ? (annualNoi / input.purchasePrice) * 100 : 0;
  const cashOnCashReturnPercent =
    totalCashInvested > 0 ? (annualCashFlow / totalCashInvested) * 100 : 0;
  const onePercentRuleRatio =
    input.purchasePrice > 0 ? (monthlyGrossRent / input.purchasePrice) * 100 : 0;
  const grossRentMultiplier =
    annualGrossRent > 0 ? input.purchasePrice / annualGrossRent : 0;
  const dscr = annualDebtService > 0 ? annualNoi / annualDebtService : 0;
  const operatingExpenseRatioPercent =
    effectiveAnnualIncome > 0
      ? (annualOperatingExpenses / effectiveAnnualIncome) * 100
      : 0;

  return {
    downPaymentAmount,
    loanAmount,
    totalCashInvested,
    monthlyGrossRent,
    annualGrossRent,
    monthlyVacancyLoss,
    effectiveMonthlyIncome,
    effectiveAnnualIncome,
    monthlyPropertyTax,
    monthlyInsurance,
    monthlyHoa,
    monthlyMaintenance,
    monthlyManagement,
    monthlyOperatingExpenses,
    annualOperatingExpenses,
    monthlyNoi,
    annualNoi,
    monthlyMortgagePI,
    annualDebtService,
    monthlyCashFlow,
    annualCashFlow,
    capRatePercent,
    cashOnCashReturnPercent,
    onePercentRuleRatio,
    grossRentMultiplier,
    dscr,
    operatingExpenseRatioPercent,
  };
}

export function calculateRentalProperty(
  input: RentalPropertyInput,
): RentalPropertyResult {
  const empty: RentalPropertyResult = {
    valid: false,
    purchasePrice: input.purchasePrice,
    downPaymentPercent: input.downPaymentPercent,
    downPaymentAmount: 0,
    closingAndRehabCosts: input.closingAndRehabCosts,
    totalCashInvested: 0,
    loanAmount: 0,
    interestRatePercent: input.interestRatePercent,
    loanTermYears: input.loanTermYears,
    monthlyGrossRent: input.monthlyRent,
    annualGrossRent: 0,
    vacancyRatePercent: input.vacancyRatePercent,
    monthlyVacancyLoss: 0,
    effectiveMonthlyIncome: 0,
    effectiveAnnualIncome: 0,
    monthlyPropertyTax: 0,
    monthlyInsurance: 0,
    monthlyHoa: input.monthlyHoa,
    monthlyMaintenance: input.monthlyMaintenance,
    managementFeePercent: input.managementFeePercent,
    monthlyManagement: 0,
    monthlyOperatingExpenses: 0,
    annualOperatingExpenses: 0,
    monthlyNoi: 0,
    annualNoi: 0,
    monthlyMortgagePI: 0,
    annualDebtService: 0,
    monthlyCashFlow: 0,
    annualCashFlow: 0,
    capRatePercent: 0,
    cashOnCashReturnPercent: 0,
    onePercentRuleRatio: 0,
    grossRentMultiplier: 0,
    dscr: 0,
    operatingExpenseRatioPercent: 0,
    rentSensitivityRows: [],
  };

  if (
    !Number.isFinite(input.purchasePrice) ||
    input.purchasePrice <= 0 ||
    input.purchasePrice > 100_000_000
  ) {
    return {
      ...empty,
      error: "Enter a purchase price between $1 and $100,000,000.",
    };
  }
  if (
    !Number.isFinite(input.downPaymentPercent) ||
    input.downPaymentPercent < 0 ||
    input.downPaymentPercent > 100
  ) {
    return {
      ...empty,
      error: "Down payment percentage must be between 0% and 100%.",
    };
  }
  if (
    !Number.isFinite(input.closingAndRehabCosts) ||
    input.closingAndRehabCosts < 0
  ) {
    return {
      ...empty,
      error: "Closing & upfront rehab costs must be $0 or greater.",
    };
  }
  if (
    !Number.isFinite(input.interestRatePercent) ||
    input.interestRatePercent < 0 ||
    input.interestRatePercent > 25
  ) {
    return { ...empty, error: "Mortgage interest rate must be between 0% and 25%." };
  }
  if (
    !Number.isFinite(input.loanTermYears) ||
    input.loanTermYears < 1 ||
    input.loanTermYears > 40
  ) {
    return { ...empty, error: "Loan term must be between 1 and 40 years." };
  }
  if (!Number.isFinite(input.monthlyRent) || input.monthlyRent <= 0) {
    return { ...empty, error: "Enter a monthly gross rent greater than $0." };
  }
  if (
    !Number.isFinite(input.vacancyRatePercent) ||
    input.vacancyRatePercent < 0 ||
    input.vacancyRatePercent > 90
  ) {
    return { ...empty, error: "Vacancy rate must be between 0% and 90%." };
  }
  if (
    !Number.isFinite(input.annualPropertyTax) ||
    input.annualPropertyTax < 0 ||
    !Number.isFinite(input.annualInsurance) ||
    input.annualInsurance < 0 ||
    !Number.isFinite(input.monthlyHoa) ||
    input.monthlyHoa < 0 ||
    !Number.isFinite(input.monthlyMaintenance) ||
    input.monthlyMaintenance < 0
  ) {
    return { ...empty, error: "Operating expenses must be $0 or greater." };
  }
  if (
    !Number.isFinite(input.managementFeePercent) ||
    input.managementFeePercent < 0 ||
    input.managementFeePercent > 50
  ) {
    return {
      ...empty,
      error: "Property management fee must be between 0% and 50%.",
    };
  }

  const normalizedInput: RentalPropertyInput = {
    ...input,
    loanTermYears: Math.round(input.loanTermYears),
  };

  const core = evaluateCore(normalizedInput);

  const shifts = [
    { label: "-10% Rent", mult: 0.9 },
    { label: "-5% Rent", mult: 0.95 },
    { label: "Base Rent", mult: 1.0 },
    { label: "+5% Rent", mult: 1.05 },
    { label: "+10% Rent", mult: 1.1 },
  ];
  const rentSensitivityRows: RentalSensitivityRow[] = shifts.map((s) => {
    const rent = Math.round(normalizedInput.monthlyRent * s.mult);
    const sim = evaluateCore(normalizedInput, rent);
    return {
      label: s.label,
      monthlyRent: rent,
      monthlyCashFlow: sim.monthlyCashFlow,
      annualNoi: sim.annualNoi,
      capRatePercent: sim.capRatePercent,
      cashOnCashPercent: sim.cashOnCashReturnPercent,
    };
  });

  return {
    valid: true,
    purchasePrice: normalizedInput.purchasePrice,
    downPaymentPercent: normalizedInput.downPaymentPercent,
    closingAndRehabCosts: normalizedInput.closingAndRehabCosts,
    interestRatePercent: normalizedInput.interestRatePercent,
    loanTermYears: normalizedInput.loanTermYears,
    vacancyRatePercent: normalizedInput.vacancyRatePercent,
    managementFeePercent: normalizedInput.managementFeePercent,
    ...core,
    rentSensitivityRows,
  };
}

export function formatRentalPropertySummary(
  result: RentalPropertyResult,
): string {
  if (!result.valid) return "Invalid rental property inputs.";
  return [
    "US Rental Property Investment Calculator Summary",
    `Property: ${formatUsd(result.purchasePrice)} | Down (${result.downPaymentPercent}%): ${formatUsd(result.downPaymentAmount)} | Closing/Rehab: ${formatUsd(result.closingAndRehabCosts)} | Total Cash Invested: ${formatUsd(result.totalCashInvested)}`,
    `Mortgage: ${formatUsd(result.loanAmount)} (${result.loanTermYears}-yr @ ${result.interestRatePercent.toFixed(3)}%) → ${formatUsd(result.monthlyMortgagePI, 2)}/mo P&I`,
    `Gross Rent: ${formatUsd(result.monthlyGrossRent)}/mo | Vacancy (${result.vacancyRatePercent}%): -${formatUsd(result.monthlyVacancyLoss, 0)}/mo | Effective Income: ${formatUsd(result.effectiveMonthlyIncome, 0)}/mo`,
    `Operating Expenses: ${formatUsd(result.monthlyOperatingExpenses, 0)}/mo (Tax ${formatUsd(result.monthlyPropertyTax, 0)} + Ins ${formatUsd(result.monthlyInsurance, 0)} + HOA ${formatUsd(result.monthlyHoa, 0)} + Maint ${formatUsd(result.monthlyMaintenance, 0)} + Mgmt ${formatUsd(result.monthlyManagement, 0)})`,
    `Monthly Cash Flow: ${formatSignedUsd(result.monthlyCashFlow, 2)}/mo (${formatSignedUsd(result.annualCashFlow, 0)}/yr) | Annual NOI: ${formatUsd(result.annualNoi, 0)}`,
    `Cap Rate: ${result.capRatePercent.toFixed(2)}% | Cash-on-Cash Return: ${result.cashOnCashReturnPercent.toFixed(2)}% | DSCR: ${result.dscr > 0 ? `${result.dscr.toFixed(2)}×` : "All-Cash"} | 1% Rule: ${result.onePercentRuleRatio.toFixed(2)}%`,
    "For informational estimates only — not financial, real estate, or tax advice.",
    "Calculate yours: https://randomtopics.app/rental-property-calculator",
  ].join("\n");
}

export interface RentalPropertyReferenceRow {
  propertyType: string;
  purchasePrice: string;
  monthlyRent: string;
  annualNoi: string;
  capRate: string;
  monthlyCashFlow: string;
  cashOnCash: string;
}

export const RENTAL_PROPERTY_REFERENCE_TABLE: RentalPropertyReferenceRow[] =
  RENTAL_PROPERTY_PRESETS.map((preset) => {
    const res = calculateRentalProperty(preset.input);
    return {
      propertyType: preset.label,
      purchasePrice: formatUsd(res.purchasePrice),
      monthlyRent: `${formatUsd(res.monthlyGrossRent)}/mo`,
      annualNoi: formatUsd(res.annualNoi),
      capRate: `${res.capRatePercent.toFixed(2)}%`,
      monthlyCashFlow: `${formatSignedUsd(res.monthlyCashFlow, 0)}/mo`,
      cashOnCash: `${res.cashOnCashReturnPercent.toFixed(2)}%`,
    };
  });

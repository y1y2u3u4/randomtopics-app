// Pure US Car Lease Payment Calculator logic (Depreciation + Money Factor Finance Fee + Sales Tax, 0 AI cost).

export interface CarLeaseInput {
  msrp: number;
  negotiatedPrice: number;
  downPayment: number;
  tradeInCredit: number;
  acquisitionFee?: number;
  residualPercent: number;
  moneyFactor: number;
  termMonths: number;
  salesTaxPercent: number;
}

export interface CarLeaseTermComparisonRow {
  termMonths: number;
  residualPercent: number;
  residualValue: number;
  monthlyDepreciation: number;
  monthlyFinanceFee: number;
  monthlySalesTax: number;
  monthlyPayment: number;
  totalLeaseCost: number;
}

export interface CarLeaseResult {
  valid: boolean;
  error?: string;
  input: CarLeaseInput;
  msrpDiscount: number;
  msrpDiscountPercent: number;
  acquisitionFee: number;
  grossCapCost: number;
  capCostReduction: number;
  adjustedCapCost: number;
  residualValue: number;
  totalDepreciation: number;
  monthlyDepreciation: number;
  monthlyFinanceFee: number;
  preTaxMonthlyLease: number;
  monthlySalesTax: number;
  monthlyLeasePayment: number;
  equivalentAprPercent: number;
  dueAtSigning: number;
  totalMonthlyPayments: number;
  totalDepreciationPaid: number;
  totalFinanceFeePaid: number;
  totalSalesTaxPaid: number;
  totalLeaseCost: number;
  totalCashOutOfPocket: number;
  effectiveMonthlyCost: number;
  buyoutPriceAtLeaseEnd: number;
  onePercentRuleRatio: number;
  termComparisons: CarLeaseTermComparisonRow[];
}

export interface CarLeasePreset {
  id: "compact-suv" | "ev-lease" | "luxury-sedan";
  label: string;
  badge: string;
  subtitle: string;
  input: CarLeaseInput;
}

export const CAR_LEASE_DISCLAIMER =
  "For informational estimates only — not financial, auto dealership, or tax advice. US states differ on how lease sales tax is assessed (monthly payment vs. upfront cap reduction vs. full vehicle price), and dealers often add bank acquisition ($595–$995), doc, title, and disposition fees.";

export const CAR_LEASE_TERM_CHIPS = [24, 36, 48] as const;

export const DEFAULT_CAR_LEASE_INPUT: CarLeaseInput = {
  msrp: 42000,
  negotiatedPrice: 39500,
  downPayment: 2500,
  tradeInCredit: 0,
  acquisitionFee: 0,
  residualPercent: 58,
  moneyFactor: 0.0025,
  termMonths: 36,
  salesTaxPercent: 7.0,
};

export const CAR_LEASE_PRESETS: CarLeasePreset[] = [
  {
    id: "compact-suv",
    label: "Compact SUV 36m",
    badge: "$38k MSRP",
    subtitle: "$36.2k cap · 60% residual · 0.00225 MF (5.4% APR)",
    input: {
      msrp: 38000,
      negotiatedPrice: 36200,
      downPayment: 2500,
      tradeInCredit: 0,
      acquisitionFee: 0,
      residualPercent: 60,
      moneyFactor: 0.00225,
      termMonths: 36,
      salesTaxPercent: 7.0,
    },
  },
  {
    id: "ev-lease",
    label: "EV Lease ($7.5k Credit)",
    badge: "$48k MSRP",
    subtitle: "$46.5k cap · $7,500 rebate · 56% res · 6.0% APR",
    input: {
      msrp: 48000,
      negotiatedPrice: 46500,
      downPayment: 2000,
      tradeInCredit: 7500,
      acquisitionFee: 0,
      residualPercent: 56,
      moneyFactor: 0.0025,
      termMonths: 36,
      salesTaxPercent: 7.5,
    },
  },
  {
    id: "luxury-sedan",
    label: "Luxury Sedan 36m",
    badge: "$62k MSRP",
    subtitle: "$58.5k cap · 55% residual · 0.00285 MF (6.84% APR)",
    input: {
      msrp: 62000,
      negotiatedPrice: 58500,
      downPayment: 4000,
      tradeInCredit: 0,
      acquisitionFee: 0,
      residualPercent: 55,
      moneyFactor: 0.00285,
      termMonths: 36,
      salesTaxPercent: 8.25,
    },
  },
];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function moneyFactorToApr(moneyFactor: number): number {
  if (!Number.isFinite(moneyFactor) || moneyFactor < 0) return 0;
  return round2(moneyFactor * 2400);
}

export function aprToMoneyFactor(aprPercent: number): number {
  if (!Number.isFinite(aprPercent) || aprPercent < 0) return 0;
  return Math.round((aprPercent / 2400) * 100000) / 100000;
}

function computeSingleLease(
  msrp: number,
  negotiatedPrice: number,
  downPayment: number,
  tradeInCredit: number,
  acquisitionFee: number,
  residualPercent: number,
  moneyFactor: number,
  termMonths: number,
  salesTaxPercent: number,
) {
  const grossCapCost = negotiatedPrice + acquisitionFee;
  const capCostReduction = downPayment + tradeInCredit;
  const adjustedCapCost = Math.max(0, grossCapCost - capCostReduction);
  const residualValue = msrp * (residualPercent / 100);
  const totalDepreciation = Math.max(0, adjustedCapCost - residualValue);

  const monthlyDepreciation = totalDepreciation / termMonths;
  const monthlyFinanceFee = (adjustedCapCost + residualValue) * moneyFactor;
  const preTaxMonthlyLease = monthlyDepreciation + monthlyFinanceFee;
  const monthlySalesTax = preTaxMonthlyLease * (salesTaxPercent / 100);
  const monthlyLeasePayment = preTaxMonthlyLease + monthlySalesTax;

  const totalMonthlyPayments = monthlyLeasePayment * termMonths;
  const totalLeaseCost = downPayment + tradeInCredit + totalMonthlyPayments;
  const totalCashOutOfPocket = downPayment + totalMonthlyPayments;

  return {
    grossCapCost: round2(grossCapCost),
    capCostReduction: round2(capCostReduction),
    adjustedCapCost: round2(adjustedCapCost),
    residualValue: round2(residualValue),
    totalDepreciation: round2(totalDepreciation),
    monthlyDepreciation: round2(monthlyDepreciation),
    monthlyFinanceFee: round2(monthlyFinanceFee),
    preTaxMonthlyLease: round2(preTaxMonthlyLease),
    monthlySalesTax: round2(monthlySalesTax),
    monthlyLeasePayment: round2(monthlyLeasePayment),
    dueAtSigning: round2(downPayment + monthlyLeasePayment),
    totalMonthlyPayments: round2(totalMonthlyPayments),
    totalDepreciationPaid: round2(monthlyDepreciation * termMonths),
    totalFinanceFeePaid: round2(monthlyFinanceFee * termMonths),
    totalSalesTaxPaid: round2(monthlySalesTax * termMonths),
    totalLeaseCost: round2(totalLeaseCost),
    totalCashOutOfPocket: round2(totalCashOutOfPocket),
    effectiveMonthlyCost: round2(totalLeaseCost / termMonths),
  };
}

function emptyResult(input: CarLeaseInput, error: string): CarLeaseResult {
  return {
    valid: false,
    error,
    input,
    msrpDiscount: 0,
    msrpDiscountPercent: 0,
    acquisitionFee: input.acquisitionFee ?? 0,
    grossCapCost: 0,
    capCostReduction: 0,
    adjustedCapCost: 0,
    residualValue: 0,
    totalDepreciation: 0,
    monthlyDepreciation: 0,
    monthlyFinanceFee: 0,
    preTaxMonthlyLease: 0,
    monthlySalesTax: 0,
    monthlyLeasePayment: 0,
    equivalentAprPercent: 0,
    dueAtSigning: 0,
    totalMonthlyPayments: 0,
    totalDepreciationPaid: 0,
    totalFinanceFeePaid: 0,
    totalSalesTaxPaid: 0,
    totalLeaseCost: 0,
    totalCashOutOfPocket: 0,
    effectiveMonthlyCost: 0,
    buyoutPriceAtLeaseEnd: 0,
    onePercentRuleRatio: 0,
    termComparisons: [],
  };
}

export function calculateCarLease(rawInput: CarLeaseInput): CarLeaseResult {
  const acquisitionFee = rawInput.acquisitionFee ?? 0;
  const input: CarLeaseInput = {
    ...rawInput,
    acquisitionFee,
    termMonths: Math.round(rawInput.termMonths),
  };

  if (!Number.isFinite(input.msrp) || input.msrp < 5000 || input.msrp > 500000) {
    return emptyResult(input, "MSRP must be between $5,000 and $500,000.");
  }
  if (
    !Number.isFinite(input.negotiatedPrice) ||
    input.negotiatedPrice <= 0 ||
    input.negotiatedPrice > 600000
  ) {
    return emptyResult(input, "Negotiated price must be greater than $0.");
  }
  if (!Number.isFinite(input.downPayment) || input.downPayment < 0) {
    return emptyResult(input, "Down payment cannot be negative.");
  }
  if (!Number.isFinite(input.tradeInCredit) || input.tradeInCredit < 0) {
    return emptyResult(input, "Trade-in / rebate credit cannot be negative.");
  }
  if (!Number.isFinite(acquisitionFee) || acquisitionFee < 0) {
    return emptyResult(input, "Acquisition fee cannot be negative.");
  }
  if (
    !Number.isFinite(input.residualPercent) ||
    input.residualPercent < 10 ||
    input.residualPercent > 85
  ) {
    return emptyResult(input, "Residual value % must be between 10% and 85%.");
  }
  if (
    !Number.isFinite(input.moneyFactor) ||
    input.moneyFactor < 0 ||
    input.moneyFactor > 0.025
  ) {
    return emptyResult(
      input,
      "Money Factor must be between 0.00000 and 0.02500 (0%–60% APR).",
    );
  }
  if (!Number.isFinite(input.termMonths) || input.termMonths < 12 || input.termMonths > 60) {
    return emptyResult(input, "Lease term must be between 12 and 60 months.");
  }
  if (
    !Number.isFinite(input.salesTaxPercent) ||
    input.salesTaxPercent < 0 ||
    input.salesTaxPercent > 15
  ) {
    return emptyResult(input, "Sales tax rate must be between 0% and 15%.");
  }

  const core = computeSingleLease(
    input.msrp,
    input.negotiatedPrice,
    input.downPayment,
    input.tradeInCredit,
    acquisitionFee,
    input.residualPercent,
    input.moneyFactor,
    input.termMonths,
    input.salesTaxPercent,
  );

  const msrpDiscount = round2(input.msrp - input.negotiatedPrice);
  const msrpDiscountPercent = round2((msrpDiscount / input.msrp) * 100);
  const equivalentAprPercent = moneyFactorToApr(input.moneyFactor);
  const onePercentRuleRatio = round2((core.effectiveMonthlyCost / input.msrp) * 100);

  // 24 / 36 / 48-month comparison adjusting typical US residual curve (~+7% for 24m vs 36m, ~-7% for 48m vs 36m relative to selected term)
  const termComparisons: CarLeaseTermComparisonRow[] = CAR_LEASE_TERM_CHIPS.map(
    (months) => {
      const monthDeltaYears = (months - input.termMonths) / 12;
      const adjustedResPct =
        months === input.termMonths
          ? input.residualPercent
          : Math.min(82, Math.max(25, round2(input.residualPercent - monthDeltaYears * 7)));
      const cmp = computeSingleLease(
        input.msrp,
        input.negotiatedPrice,
        input.downPayment,
        input.tradeInCredit,
        acquisitionFee,
        adjustedResPct,
        input.moneyFactor,
        months,
        input.salesTaxPercent,
      );
      return {
        termMonths: months,
        residualPercent: adjustedResPct,
        residualValue: cmp.residualValue,
        monthlyDepreciation: cmp.monthlyDepreciation,
        monthlyFinanceFee: cmp.monthlyFinanceFee,
        monthlySalesTax: cmp.monthlySalesTax,
        monthlyPayment: cmp.monthlyLeasePayment,
        totalLeaseCost: cmp.totalLeaseCost,
      };
    },
  );

  return {
    valid: true,
    input,
    msrpDiscount,
    msrpDiscountPercent,
    acquisitionFee: round2(acquisitionFee),
    ...core,
    equivalentAprPercent,
    buyoutPriceAtLeaseEnd: core.residualValue,
    onePercentRuleRatio,
    termComparisons,
  };
}

export function formatUsd(value: number, decimals = 2): string {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  return (
    sign +
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(abs)
  );
}

export function formatCarLeaseSummary(res: CarLeaseResult): string {
  if (!res.valid) {
    return "US Car Lease Calculator Summary: invalid input.";
  }
  const { input } = res;
  return [
    "US Car Lease Payment Calculator Summary",
    `MSRP: ${formatUsd(input.msrp, 0)} | Negotiated Price: ${formatUsd(input.negotiatedPrice, 0)} | Term: ${input.termMonths} months`,
    `Down Payment: ${formatUsd(input.downPayment, 0)} | Trade-In / Rebates: ${formatUsd(input.tradeInCredit, 0)} | Adjusted Cap Cost: ${formatUsd(res.adjustedCapCost, 0)}`,
    `Residual Value: ${input.residualPercent}% (${formatUsd(res.residualValue, 0)}) | Money Factor: ${input.moneyFactor.toFixed(5)} (${res.equivalentAprPercent.toFixed(2)}% APR) | Sales Tax: ${input.salesTaxPercent}%`,
    `Monthly Lease Payment (with Tax): ${formatUsd(res.monthlyLeasePayment, 2)}/mo`,
    `  - Monthly Depreciation: ${formatUsd(res.monthlyDepreciation, 2)}/mo`,
    `  - Monthly Finance Fee (Rent Charge): ${formatUsd(res.monthlyFinanceFee, 2)}/mo`,
    `  - Monthly Sales Tax: ${formatUsd(res.monthlySalesTax, 2)}/mo`,
    `Due at Signing (Down + 1st Mo): ${formatUsd(res.dueAtSigning, 2)} | Total Lease Cost: ${formatUsd(res.totalLeaseCost, 2)} (Effective ${formatUsd(res.effectiveMonthlyCost, 2)}/mo)`,
    `Lease-End Buyout Price: ${formatUsd(res.buyoutPriceAtLeaseEnd, 0)}`,
    "Source: https://randomtopics.app/car-lease-calculator",
  ].join("\n");
}

export interface CarLeaseReferenceRow {
  mfLabel: string;
  aprLabel: string;
  monthlyFinanceFee: string;
  monthlyLeaseWithTax: string;
  totalLeaseCost: string;
}

export const CAR_LEASE_REFERENCE_TABLE: CarLeaseReferenceRow[] = [
  0.001, 0.00175, 0.00225, 0.0025, 0.003, 0.00375,
].map((mf) => {
  const res = calculateCarLease({
    ...DEFAULT_CAR_LEASE_INPUT,
    moneyFactor: mf,
  });
  return {
    mfLabel: mf.toFixed(5),
    aprLabel: `${moneyFactorToApr(mf).toFixed(2)}%`,
    monthlyFinanceFee: `${formatUsd(res.monthlyFinanceFee, 2)}/mo`,
    monthlyLeaseWithTax: `${formatUsd(res.monthlyLeasePayment, 2)}/mo`,
    totalLeaseCost: formatUsd(res.totalLeaseCost, 0),
  };
});

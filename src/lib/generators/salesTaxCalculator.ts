export type SalesTaxMode = "add" | "reverse";

export interface SalesTaxInput {
  mode: SalesTaxMode;
  amount: number;
  taxRatePercent: number;
}

export interface SalesTaxResult {
  valid: boolean;
  error?: string;
  mode: SalesTaxMode;
  taxRatePercent: number;
  preTaxPrice: number;
  salesTaxAmount: number;
  totalAfterTax: number;
  preTaxSharePercent: number;
  taxSharePercent: number;
  wrongSubtractionTrap: number;
  trapDifference: number;
}

export interface UsStateTaxChip {
  id: string;
  code: string;
  label: string;
  rate: number;
  note: string;
  taxFree?: boolean;
}

export interface UsStateTaxReferenceRow {
  state: string;
  baseRate: string;
  localNote: string;
  addOn100: string;
  reverseFrom100: string;
}

export const STATE_BASE_RATE_NOTICE =
  "State Base Rate — local taxes may apply";

export const SALES_TAX_DISCLAIMER =
  "For informational estimates only — not financial or tax advice.";

export const DEFAULT_SALES_TAX_INPUT: SalesTaxInput = {
  mode: "add",
  amount: 100,
  taxRatePercent: 7.25,
};

export const QUICK_AMOUNT_CHIPS: readonly number[] = [25, 50, 100, 250, 500];

export const US_STATE_TAX_CHIPS: readonly UsStateTaxChip[] = [
  {
    id: "ca",
    code: "CA",
    label: "CA 7.25%",
    rate: 7.25,
    note: "California state base rate (local rates often reach 8.25%–10.75%)",
  },
  {
    id: "tx",
    code: "TX",
    label: "TX 6.25%",
    rate: 6.25,
    note: "Texas state base rate (local taxes up to +2%, commonly 8.25%)",
  },
  {
    id: "ny",
    code: "NY",
    label: "NY 4.00%",
    rate: 4.0,
    note: "New York state base rate (NYC combined rate is 8.875%)",
  },
  {
    id: "fl",
    code: "FL",
    label: "FL 6.00%",
    rate: 6.0,
    note: "Florida state base rate (county surtaxes typically add 0.5%–1.5%)",
  },
  {
    id: "wa",
    code: "WA",
    label: "WA 6.50%",
    rate: 6.5,
    note: "Washington state base rate (Seattle & metro areas reach ~10.25%)",
  },
  {
    id: "il",
    code: "IL",
    label: "IL 6.25%",
    rate: 6.25,
    note: "Illinois state base rate (Chicago combined rate reaches 10.25%)",
  },
  {
    id: "tax-free",
    code: "0%",
    label: "OR/DE/MT/NH/AK 0%",
    rate: 0,
    note: "5 US states with 0% statewide sales tax (AK allows local municipal tax)",
    taxFree: true,
  },
];

export const US_STATE_TAX_REFERENCE_TABLE: readonly UsStateTaxReferenceRow[] = [
  {
    state: "California (CA)",
    baseRate: "7.25%",
    localNote: "Highest state base; city/county add-ons up to 10.75%",
    addOn100: "$107.25 (+$7.25)",
    reverseFrom100: "$93.24 ($6.76 tax)",
  },
  {
    state: "Texas (TX)",
    baseRate: "6.25%",
    localNote: "Local taxes up to +2.00% (major metros 8.25%)",
    addOn100: "$106.25 (+$6.25)",
    reverseFrom100: "$94.12 ($5.88 tax)",
  },
  {
    state: "New York (NY)",
    baseRate: "4.00%",
    localNote: "Local + MCTD surcharges (NYC combined 8.875%)",
    addOn100: "$104.00 (+$4.00)",
    reverseFrom100: "$96.15 ($3.85 tax)",
  },
  {
    state: "Florida (FL)",
    baseRate: "6.00%",
    localNote: "Discretionary county surtaxes typically 0.5%–1.5%",
    addOn100: "$106.00 (+$6.00)",
    reverseFrom100: "$94.34 ($5.66 tax)",
  },
  {
    state: "Washington (WA)",
    baseRate: "6.50%",
    localNote: "Local transit & city taxes often total 8.5%–10.35%",
    addOn100: "$106.50 (+$6.50)",
    reverseFrom100: "$93.90 ($6.10 tax)",
  },
  {
    state: "Illinois (IL)",
    baseRate: "6.25%",
    localNote: "Local home-rule taxes (Chicago combined 10.25%)",
    addOn100: "$106.25 (+$6.25)",
    reverseFrom100: "$94.12 ($5.88 tax)",
  },
  {
    state: "OR / DE / MT / NH / AK",
    baseRate: "0.00%",
    localNote: "0% statewide sales tax (AK permits local borough tax)",
    addOn100: "$100.00 (+$0.00)",
    reverseFrom100: "$100.00 ($0.00 tax)",
  },
];

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatSalesTaxUsd(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatTaxRate(rate: number): string {
  const safe = Number.isFinite(rate) ? rate : 0;
  return `${Number(safe.toFixed(4))}%`;
}

function invalidResult(input: SalesTaxInput, error: string): SalesTaxResult {
  return {
    valid: false,
    error,
    mode: input.mode,
    taxRatePercent: 0,
    preTaxPrice: 0,
    salesTaxAmount: 0,
    totalAfterTax: 0,
    preTaxSharePercent: 100,
    taxSharePercent: 0,
    wrongSubtractionTrap: 0,
    trapDifference: 0,
  };
}

export function calculateSalesTax(input: SalesTaxInput): SalesTaxResult {
  const { mode, amount, taxRatePercent } = input;

  if (!Number.isFinite(amount) || amount < 0) {
    return invalidResult(input, "Enter a non-negative price amount.");
  }
  if (!Number.isFinite(taxRatePercent) || taxRatePercent < 0 || taxRatePercent > 100) {
    return invalidResult(input, "Enter a sales tax rate between 0% and 100%.");
  }

  const rateDecimal = taxRatePercent / 100;
  let preTaxRaw = 0;
  let taxRaw = 0;
  let totalRaw = 0;

  if (mode === "add") {
    preTaxRaw = amount;
    taxRaw = preTaxRaw * rateDecimal;
    totalRaw = preTaxRaw + taxRaw;
  } else {
    totalRaw = amount;
    preTaxRaw = totalRaw / (1 + rateDecimal);
    taxRaw = totalRaw - preTaxRaw;
  }

  const preTaxPrice = round2(preTaxRaw);
  const salesTaxAmount = round2(taxRaw);
  const totalAfterTax =
    mode === "add" ? round2(preTaxPrice + salesTaxAmount) : round2(totalRaw);

  const adjustedPreTax =
    mode === "reverse" ? round2(totalAfterTax - salesTaxAmount) : preTaxPrice;

  const preTaxSharePercent =
    totalRaw > 0 ? round2((preTaxRaw / totalRaw) * 100) : 100;
  const taxSharePercent =
    totalRaw > 0 ? round2(Math.max(0, 100 - preTaxSharePercent)) : 0;

  const wrongSubtractionTrap = round2(totalRaw * (1 - rateDecimal));
  const trapDifference = round2(Math.max(0, preTaxRaw - totalRaw * (1 - rateDecimal)));

  return {
    valid: true,
    mode,
    taxRatePercent: Number(taxRatePercent.toFixed(4)),
    preTaxPrice: adjustedPreTax,
    salesTaxAmount,
    totalAfterTax,
    preTaxSharePercent,
    taxSharePercent,
    wrongSubtractionTrap,
    trapDifference,
  };
}

/**
 * Swap between Forward (Add Sales Tax) and Reverse (Find Pre-Tax Price)
 * while carrying over the computed counterpart value so round-trips work in 1 click.
 */
export function swapSalesTaxMode(
  currentInput: SalesTaxInput,
  currentResult: SalesTaxResult,
): SalesTaxInput {
  const nextMode: SalesTaxMode = currentInput.mode === "add" ? "reverse" : "add";
  if (!currentResult.valid) {
    return {
      ...currentInput,
      mode: nextMode,
    };
  }
  const nextAmount =
    nextMode === "reverse"
      ? currentResult.totalAfterTax
      : currentResult.preTaxPrice;
  return {
    mode: nextMode,
    amount: nextAmount,
    taxRatePercent: currentInput.taxRatePercent,
  };
}

export function formatSalesTaxSummary(result: SalesTaxResult): string {
  if (!result.valid) return "US Sales Tax Calculator — invalid input";

  const modeLabel =
    result.mode === "add"
      ? "Add Sales Tax (Forward)"
      : "Reverse Sales Tax (Pre-Tax from Total)";

  return [
    `US Sales Tax Summary — ${modeLabel}`,
    `Pre-Tax Price: ${formatSalesTaxUsd(result.preTaxPrice)}`,
    `Sales Tax (${formatTaxRate(result.taxRatePercent)}): ${formatSalesTaxUsd(result.salesTaxAmount)}`,
    `Total After Tax: ${formatSalesTaxUsd(result.totalAfterTax)}`,
    `${STATE_BASE_RATE_NOTICE}. ${SALES_TAX_DISCLAIMER}`,
    "https://randomtopics.app/sales-tax-calculator",
  ].join("\n");
}

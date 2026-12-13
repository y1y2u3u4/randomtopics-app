export type DiscountType = "percent" | "fixed";

export interface DiscountInput {
  originalPrice: number;
  discountType: DiscountType;
  discountValue: number;
  enableStackable: boolean;
  extraDiscountPercent: number;
  salesTaxPercent: number;
}

export interface DiscountResult {
  valid: boolean;
  error?: string;
  originalPrice: number;
  discountType: DiscountType;
  discountValue: number;
  appliedPrimaryPercent: number;
  primarySavings: number;
  priceAfterPrimary: number;
  enableStackable: boolean;
  extraDiscountPercent: number;
  extraSavings: number;
  discountedSubtotal: number;
  totalSavings: number;
  effectiveDiscountPercent: number;
  naiveCombinedPercent: number | null;
  salesTaxPercent: number;
  salesTaxAmount: number;
  taxSavedByDiscount: number;
  finalPrice: number;
  paySharePercent: number;
  primarySavingsSharePercent: number;
  extraSavingsSharePercent: number;
}

export interface DiscountPreset {
  id: string;
  label: string;
  subtitle: string;
  input: DiscountInput;
}

export interface QuickDiscountRow {
  percent: number;
  savings: number;
  salePrice: number;
  finalWithTax: number;
}

export interface StackableReferenceRow {
  firstOff: string;
  extraOff: string;
  naiveSum: string;
  effectiveOff: string;
  priceOn100: string;
  savedOn100: string;
}

export const DISCOUNT_DISCLAIMER =
  "For informational estimates only — not financial or tax advice.";

export const DEFAULT_DISCOUNT_INPUT: DiscountInput = {
  originalPrice: 120,
  discountType: "percent",
  discountValue: 25,
  enableStackable: false,
  extraDiscountPercent: 20,
  salesTaxPercent: 0,
};

export const DISCOUNT_PRESETS: readonly DiscountPreset[] = [
  {
    id: "holiday-25",
    label: "Holiday 25% Off",
    subtitle: "$120 · 25% off · $0 tax",
    input: {
      originalPrice: 120,
      discountType: "percent",
      discountValue: 25,
      enableStackable: false,
      extraDiscountPercent: 20,
      salesTaxPercent: 0,
    },
  },
  {
    id: "clearance-40-20",
    label: "Clearance 40% + Extra 20%",
    subtitle: "$150 · 52% effective off",
    input: {
      originalPrice: 150,
      discountType: "percent",
      discountValue: 40,
      enableStackable: true,
      extraDiscountPercent: 20,
      salesTaxPercent: 0,
    },
  },
  {
    id: "coupon-15-off-75",
    label: "$15 Off $75 Coupon",
    subtitle: "$75 · fixed $15 off (20%)",
    input: {
      originalPrice: 75,
      discountType: "fixed",
      discountValue: 15,
      enableStackable: false,
      extraDiscountPercent: 10,
      salesTaxPercent: 0,
    },
  },
  {
    id: "laptop-999-tax",
    label: "Laptop $999 + 15% + 8.25% Tax",
    subtitle: "$999 · 15% off · 8.25% tax",
    input: {
      originalPrice: 999,
      discountType: "percent",
      discountValue: 15,
      enableStackable: false,
      extraDiscountPercent: 10,
      salesTaxPercent: 8.25,
    },
  },
];

export const QUICK_PRICE_CHIPS: readonly number[] = [50, 100, 250, 500];
export const QUICK_PERCENT_CHIPS: readonly number[] = [10, 15, 20, 25, 30, 40, 50];
export const QUICK_FIXED_CHIPS: readonly number[] = [5, 10, 15, 25, 50];
export const QUICK_EXTRA_PERCENT_CHIPS: readonly number[] = [10, 15, 20, 25, 30];
export const QUICK_TAX_CHIPS: readonly number[] = [0, 6, 7.25, 8.25, 10];
export const QUICK_DISCOUNT_TABLE_RATES: readonly number[] = [
  10, 15, 20, 25, 30, 40, 50,
];

export const STACKABLE_DISCOUNT_REFERENCE_TABLE: readonly StackableReferenceRow[] = [
  {
    firstOff: "20% off",
    extraOff: "+ Extra 10% off",
    naiveSum: "30% (wrong)",
    effectiveOff: "28.0% off",
    priceOn100: "$72.00",
    savedOn100: "$28.00",
  },
  {
    firstOff: "25% off",
    extraOff: "+ Extra 20% off",
    naiveSum: "45% (wrong)",
    effectiveOff: "40.0% off",
    priceOn100: "$60.00",
    savedOn100: "$40.00",
  },
  {
    firstOff: "30% off",
    extraOff: "+ Extra 20% off",
    naiveSum: "50% (wrong)",
    effectiveOff: "44.0% off",
    priceOn100: "$56.00",
    savedOn100: "$44.00",
  },
  {
    firstOff: "40% off",
    extraOff: "+ Extra 20% off",
    naiveSum: "60% (wrong)",
    effectiveOff: "52.0% off",
    priceOn100: "$48.00",
    savedOn100: "$52.00",
  },
  {
    firstOff: "50% off",
    extraOff: "+ Extra 20% off",
    naiveSum: "70% (wrong)",
    effectiveOff: "60.0% off",
    priceOn100: "$40.00",
    savedOn100: "$60.00",
  },
  {
    firstOff: "50% off",
    extraOff: "+ Extra 30% off",
    naiveSum: "80% (wrong)",
    effectiveOff: "65.0% off",
    priceOn100: "$35.00",
    savedOn100: "$65.00",
  },
  {
    firstOff: "60% off",
    extraOff: "+ Extra 25% off",
    naiveSum: "85% (wrong)",
    effectiveOff: "70.0% off",
    priceOn100: "$30.00",
    savedOn100: "$70.00",
  },
];

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatDiscountUsd(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatPercent(value: number, maxDecimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${Number(safe.toFixed(maxDecimals))}%`;
}

function invalidResult(input: DiscountInput, error: string): DiscountResult {
  return {
    valid: false,
    error,
    originalPrice: 0,
    discountType: input.discountType,
    discountValue: 0,
    appliedPrimaryPercent: 0,
    primarySavings: 0,
    priceAfterPrimary: 0,
    enableStackable: input.enableStackable,
    extraDiscountPercent: 0,
    extraSavings: 0,
    discountedSubtotal: 0,
    totalSavings: 0,
    effectiveDiscountPercent: 0,
    naiveCombinedPercent: null,
    salesTaxPercent: 0,
    salesTaxAmount: 0,
    taxSavedByDiscount: 0,
    finalPrice: 0,
    paySharePercent: 100,
    primarySavingsSharePercent: 0,
    extraSavingsSharePercent: 0,
  };
}

export function calculateDiscount(input: DiscountInput): DiscountResult {
  const {
    originalPrice,
    discountType,
    discountValue,
    enableStackable,
    extraDiscountPercent,
    salesTaxPercent,
  } = input;

  if (!Number.isFinite(originalPrice) || originalPrice < 0) {
    return invalidResult(input, "Enter a non-negative original price.");
  }
  if (!Number.isFinite(discountValue) || discountValue < 0) {
    return invalidResult(input, "Enter a non-negative discount value.");
  }
  if (!Number.isFinite(extraDiscountPercent) || extraDiscountPercent < 0) {
    return invalidResult(input, "Enter a non-negative extra discount percentage.");
  }
  if (!Number.isFinite(salesTaxPercent) || salesTaxPercent < 0) {
    return invalidResult(input, "Enter a non-negative sales tax rate.");
  }

  const clampedTaxPct = Math.min(100, salesTaxPercent);
  const clampedExtraPct = enableStackable ? Math.min(100, extraDiscountPercent) : 0;

  let primarySavings = 0;
  let appliedPrimaryPercent = 0;
  let clampedDiscountValue = discountValue;

  if (discountType === "percent") {
    clampedDiscountValue = Math.min(100, discountValue);
    appliedPrimaryPercent = clampedDiscountValue;
    primarySavings = originalPrice * (clampedDiscountValue / 100);
  } else {
    clampedDiscountValue = discountValue;
    primarySavings = Math.min(originalPrice, discountValue);
    appliedPrimaryPercent =
      originalPrice > 0 ? (primarySavings / originalPrice) * 100 : 0;
  }

  const priceAfterPrimary = Math.max(0, originalPrice - primarySavings);
  const extraSavings = enableStackable
    ? priceAfterPrimary * (clampedExtraPct / 100)
    : 0;
  const discountedSubtotal = Math.max(0, priceAfterPrimary - extraSavings);
  const totalSavings = originalPrice - discountedSubtotal;

  const effectiveDiscountPercent =
    originalPrice > 0
      ? (totalSavings / originalPrice) * 100
      : discountType === "percent"
        ? (1 - (1 - appliedPrimaryPercent / 100) * (1 - clampedExtraPct / 100)) * 100
        : 0;

  const naiveCombinedPercent =
    enableStackable && discountType === "percent"
      ? round2(appliedPrimaryPercent + clampedExtraPct)
      : null;

  const salesTaxAmount = discountedSubtotal * (clampedTaxPct / 100);
  const taxSavedByDiscount = totalSavings * (clampedTaxPct / 100);
  const finalPrice = discountedSubtotal + salesTaxAmount;

  const paySharePercent =
    originalPrice > 0 ? (discountedSubtotal / originalPrice) * 100 : 100;
  const primarySavingsSharePercent =
    originalPrice > 0 ? (primarySavings / originalPrice) * 100 : 0;
  const extraSavingsSharePercent =
    originalPrice > 0 ? (extraSavings / originalPrice) * 100 : 0;

  return {
    valid: true,
    originalPrice: round2(originalPrice),
    discountType,
    discountValue: round2(clampedDiscountValue),
    appliedPrimaryPercent: round2(appliedPrimaryPercent),
    primarySavings: round2(primarySavings),
    priceAfterPrimary: round2(priceAfterPrimary),
    enableStackable,
    extraDiscountPercent: round2(clampedExtraPct),
    extraSavings: round2(extraSavings),
    discountedSubtotal: round2(discountedSubtotal),
    totalSavings: round2(totalSavings),
    effectiveDiscountPercent: round2(effectiveDiscountPercent),
    naiveCombinedPercent,
    salesTaxPercent: round2(clampedTaxPct),
    salesTaxAmount: round2(salesTaxAmount),
    taxSavedByDiscount: round2(taxSavedByDiscount),
    finalPrice: round2(finalPrice),
    paySharePercent: round2(paySharePercent),
    primarySavingsSharePercent: round2(primarySavingsSharePercent),
    extraSavingsSharePercent: round2(extraSavingsSharePercent),
  };
}

export function buildQuickDiscountTable(
  originalPrice: number,
  salesTaxPercent = 0,
): QuickDiscountRow[] {
  const safePrice =
    Number.isFinite(originalPrice) && originalPrice >= 0 ? originalPrice : 0;
  const safeTax =
    Number.isFinite(salesTaxPercent) && salesTaxPercent >= 0
      ? Math.min(100, salesTaxPercent)
      : 0;

  return QUICK_DISCOUNT_TABLE_RATES.map((percent) => {
    const savings = round2(safePrice * (percent / 100));
    const salePrice = round2(Math.max(0, safePrice - savings));
    const finalWithTax = round2(salePrice * (1 + safeTax / 100));
    return {
      percent,
      savings,
      salePrice,
      finalWithTax,
    };
  });
}

export function formatDiscountSummary(result: DiscountResult): string {
  if (!result.valid) return "Discount Calculator — invalid input";

  const lines = [
    "Discount & Stackable Coupon Summary",
    `Original Price: ${formatDiscountUsd(result.originalPrice)}`,
    result.discountType === "percent"
      ? `Primary Discount (${formatPercent(result.discountValue)} off): -${formatDiscountUsd(result.primarySavings)}`
      : `Coupon Discount ($${result.discountValue.toFixed(2)} off): -${formatDiscountUsd(result.primarySavings)}`,
  ];

  if (result.enableStackable) {
    lines.push(
      `Stackable Extra (${formatPercent(result.extraDiscountPercent)} off after 1st): -${formatDiscountUsd(result.extraSavings)}`,
    );
  }

  lines.push(
    `Total You Save: ${formatDiscountUsd(result.totalSavings)} (${formatPercent(result.effectiveDiscountPercent)} effective off)`,
  );

  if (result.salesTaxPercent > 0) {
    lines.push(
      `Discounted Subtotal: ${formatDiscountUsd(result.discountedSubtotal)}`,
      `Sales Tax (${formatPercent(result.salesTaxPercent)}): +${formatDiscountUsd(result.salesTaxAmount)}`,
    );
  }

  lines.push(
    `Final Price: ${formatDiscountUsd(result.finalPrice)}`,
    DISCOUNT_DISCLAIMER,
    "https://randomtopics.app/discount-calculator",
  );

  return lines.join("\n");
}

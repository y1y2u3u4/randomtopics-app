// Pure math engine and reference data for /tip-calculator (Item #1407).
// Zero external dependencies, zero AI cost, deterministic currency math.

export interface TipCalculationInput {
  /** Pre-tax bill subtotal in dollars (>= 0). */
  billAmount: number;
  /** Optional sales tax amount in dollars (>= 0). Tip is always calculated pre-tax. */
  taxAmount: number;
  /** Target tip percentage (e.g., 20 for 20%). */
  tipPercent: number;
  /** Number of people splitting the bill (clamped to integer 1..20). */
  people: number;
  /** When true, rounds each person's share UP to the nearest whole dollar and computes effective tip %. */
  roundUpPerPerson: boolean;
}

export interface TipCalculationResult {
  billAmount: number;
  taxAmount: number;
  targetTipPercent: number;
  people: number;
  roundUpPerPerson: boolean;
  /** Exact tip before any per-person dollar rounding (computed strictly on pre-tax subtotal). */
  baseTipAmount: number;
  /** Exact total before any per-person dollar rounding (subtotal + tax + baseTipAmount). */
  baseTotalBill: number;
  /** Final tip amount (includes any extra from Round Up Per Person). */
  tipAmount: number;
  /** Final total bill (subtotal + tax + tipAmount). */
  totalBill: number;
  /** Final amount each person pays. */
  totalPerPerson: number;
  /** Final tip portion per person. */
  tipPerPerson: number;
  /** Actual effective tip % of pre-tax bill subtotal (may exceed targetTipPercent when rounded up). */
  effectiveTipPercent: number;
  /** Extra dollars added across the whole table by Round Up Per Person. */
  roundingExtraTotal: number;
  /** Dollars saved compared to calculating tip on post-tax (subtotal + tax). */
  preTaxTipSavings: number;
}

export interface BillPreset {
  id: string;
  amount: number;
  label: string;
  caption: string;
}

export const BILL_PRESETS: readonly BillPreset[] = [
  { id: "casual", amount: 45, label: "$45", caption: "Casual Lunch" },
  { id: "dinner", amount: 85, label: "$85", caption: "Dinner for Two" },
  { id: "group", amount: 150, label: "$150", caption: "Group Night Out" },
] as const;

export const TIP_PERCENT_PRESETS: readonly number[] = [10, 15, 18, 20, 25] as const;

export const MIN_PEOPLE = 1;
export const MAX_PEOPLE = 20;
export const DEFAULT_BILL_AMOUNT = 85;
export const DEFAULT_TIP_PERCENT = 20;
export const DEFAULT_PEOPLE = 2;

function sanitizeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export function clampPeople(people: number): number {
  if (!Number.isFinite(people)) return MIN_PEOPLE;
  return Math.max(MIN_PEOPLE, Math.min(MAX_PEOPLE, Math.round(people)));
}

export function clampTipPercent(percent: number): number {
  if (!Number.isFinite(percent) || percent < 0) return 0;
  return Math.min(200, percent);
}

/**
 * Compute US pre-tax tip and even bill split.
 * When `taxAmount > 0`, tip is strictly calculated on the pre-tax `billAmount`
 * (US dining etiquette standard), then `taxAmount` is added to the total.
 * When `roundUpPerPerson` is true, each person's share is rounded up to the
 * next whole dollar using a floating-point guard so exact dollar amounts stay intact.
 */
export function calculateTipSplit(input: TipCalculationInput): TipCalculationResult {
  const billAmount = sanitizeNonNegative(input.billAmount);
  const taxAmount = sanitizeNonNegative(input.taxAmount);
  const targetTipPercent = clampTipPercent(input.tipPercent);
  const people = clampPeople(input.people);
  const roundUpPerPerson = Boolean(input.roundUpPerPerson);

  const baseTipAmount = billAmount * (targetTipPercent / 100);
  const preTipSubtotalAndTax = billAmount + taxAmount;
  const baseTotalBill = preTipSubtotalAndTax + baseTipAmount;
  const exactTotalPerPerson = baseTotalBill / people;
  const preTaxTipSavings = taxAmount * (targetTipPercent / 100);

  if (!roundUpPerPerson) {
    return {
      billAmount,
      taxAmount,
      targetTipPercent,
      people,
      roundUpPerPerson: false,
      baseTipAmount,
      baseTotalBill,
      tipAmount: baseTipAmount,
      totalBill: baseTotalBill,
      totalPerPerson: exactTotalPerPerson,
      tipPerPerson: baseTipAmount / people,
      effectiveTipPercent: billAmount > 0 ? targetTipPercent : 0,
      roundingExtraTotal: 0,
      preTaxTipSavings,
    };
  }

  // Epsilon guard avoids bumping exact whole dollars like 51.00000000000001 to 52,
  // while ensuring 33.0033... rounds up to 34 so the table never underpays.
  const roundedPerPerson =
    exactTotalPerPerson <= 0 ? 0 : Math.ceil(exactTotalPerPerson - 1e-9);
  const totalBill = roundedPerPerson * people;
  const tipAmount = Math.max(0, totalBill - preTipSubtotalAndTax);
  const tipPerPerson = tipAmount / people;
  const roundingExtraTotal = Math.max(0, totalBill - baseTotalBill);
  const effectiveTipPercent =
    billAmount > 0 ? (tipAmount / billAmount) * 100 : 0;

  return {
    billAmount,
    taxAmount,
    targetTipPercent,
    people,
    roundUpPerPerson: true,
    baseTipAmount,
    baseTotalBill,
    tipAmount,
    totalBill,
    totalPerPerson: roundedPerPerson,
    tipPerPerson,
    effectiveTipPercent,
    roundingExtraTotal,
    preTaxTipSavings,
  };
}

export function formatUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatPercent(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const rounded = Math.round(safe * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(2).replace(/0$/, "")}%`;
}

/**
 * Format a clean, copy-ready bill split receipt for SMS, iMessage, WhatsApp, or Venmo.
 */
export function formatSplitSummary(result: TipCalculationResult): string {
  const peopleLabel = result.people === 1 ? "1 person" : `${result.people} people`;
  const tipBasis = result.taxAmount > 0 ? "pre-tax" : "bill";
  const lines: string[] = [
    `Bill Split Summary (${peopleLabel})`,
    `Bill Subtotal: ${formatUsd(result.billAmount)}`,
  ];

  if (result.taxAmount > 0) {
    lines.push(`Tax: ${formatUsd(result.taxAmount)}`);
  }

  if (result.roundUpPerPerson && result.roundingExtraTotal > 0.005) {
    lines.push(
      `Tip (${formatPercent(result.effectiveTipPercent)} effective on ${tipBasis}, rounded up): ${formatUsd(result.tipAmount)}`,
    );
  } else {
    lines.push(
      `Tip (${formatPercent(result.targetTipPercent)} on ${tipBasis}): ${formatUsd(result.tipAmount)}`,
    );
  }

  lines.push(`Total Bill: ${formatUsd(result.totalBill)}`);

  if (result.people > 1) {
    lines.push(
      `Each Person Pays: ${formatUsd(result.totalPerPerson)} (includes ${formatUsd(result.tipPerPerson)} tip)`,
    );
  } else {
    lines.push(`Total Due: ${formatUsd(result.totalPerPerson)}`);
  }

  lines.push("Calculated on https://randomtopics.app/tip-calculator");
  return lines.join("\n");
}

// ── SEO & GEO Reference Tables (SSR-rendered on /tip-calculator) ─────────────

export interface TipEtiquetteRow {
  service: string;
  standardRate: string;
  basis: string;
  notes: string;
}

export const US_TIPPING_ETIQUETTE_TABLE: readonly TipEtiquetteRow[] = [
  {
    service: "Sit-Down Restaurant",
    standardRate: "18% – 20%",
    basis: "Pre-tax subtotal",
    notes: "15% for basic service, 20% standard in major US cities, 25%+ for exceptional care.",
  },
  {
    service: "Bar / Bartender",
    standardRate: "$1–$2/drink or 15%–20%",
    basis: "Per drink or open tab",
    notes: "$1 for beer/wine, $2+ for craft cocktails, or 20% on a full bar tab.",
  },
  {
    service: "Food Delivery (DoorDash, Uber Eats)",
    standardRate: "15% – 20% ($3–$5 min)",
    basis: "Pre-fee order subtotal",
    notes: "Add $2+ extra in bad weather, heavy traffic, or long-distance deliveries.",
  },
  {
    service: "Counter Service / Coffee Shop",
    standardRate: "Optional (10% or $1)",
    basis: "Order total",
    notes: "Optional for grab-and-go; $1–$2 appreciated for custom espresso drinks or large orders.",
  },
  {
    service: "Rideshare & Taxi (Uber, Lyft)",
    standardRate: "15% – 20%",
    basis: "Base fare",
    notes: "Add extra when drivers assist with heavy luggage or airport pickup delays.",
  },
  {
    service: "Hair Salon, Barber & Spa",
    standardRate: "15% – 20%",
    basis: "Service subtotal",
    notes: "Tip stylists 20% and shampoo assistants $3–$5 separately when applicable.",
  },
  {
    service: "Hotel Housekeeping",
    standardRate: "$2 – $5 per night",
    basis: "Per night stayed",
    notes: "Leave cash daily with a short note since staff rotations change day to day.",
  },
  {
    service: "Large Group Auto-Gratuity (6+)",
    standardRate: "18% – 20% (check bill)",
    basis: "Pre-tax subtotal",
    notes: "Inspect the receipt first so you don't accidentally double-tip on included gratuity.",
  },
] as const;

export interface QuickTipChartRow {
  bill: string;
  tip15: string;
  tip18: string;
  tip20: string;
  tip25: string;
}

export const QUICK_TIP_CHART: readonly QuickTipChartRow[] = [25, 45, 65, 85, 120, 150, 200].map(
  (amount) => ({
    bill: formatUsd(amount),
    tip15: `${formatUsd(amount * 0.15)} (${formatUsd(amount * 1.15)})`,
    tip18: `${formatUsd(amount * 0.18)} (${formatUsd(amount * 1.18)})`,
    tip20: `${formatUsd(amount * 0.2)} (${formatUsd(amount * 1.2)})`,
    tip25: `${formatUsd(amount * 0.25)} (${formatUsd(amount * 1.25)})`,
  }),
);

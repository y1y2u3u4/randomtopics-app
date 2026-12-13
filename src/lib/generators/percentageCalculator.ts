// Pure math engine for /percentage-calculator (Item #1394).
// Zero external dependencies, zero AI calls, floating-point stabilized,
// divide-by-zero protected, with live step-by-step formula breakdowns,
// recent calculation history (max 15), and SEO/GEO reference tables.

export type DecimalPrecision = 2 | 4;

export type CalculatorMode =
  | "percentOf"
  | "whatPercent"
  | "percentChange"
  | "addSubtract"
  | "reversePercent";

export type AddSubtractOp = "subtract" | "add";
export type ReverseMode = "afterAdd" | "afterSubtract";
export type ChangeDirection = "increase" | "decrease" | "none";

export interface FormulaStep {
  label: string;
  expression: string;
}

export interface CalcErrorResult {
  ok: false;
  error: string;
  formulaSummary: string;
  steps: FormulaStep[];
}

export interface PercentOfResult {
  ok: true;
  mode: "percentOf";
  value: number;
  formattedValue: string;
  decimalRate: number;
  equation: string;
  copyText: string;
  formulaSummary: string;
  steps: FormulaStep[];
}

export interface WhatPercentResult {
  ok: true;
  mode: "whatPercent";
  percent: number;
  formattedPercent: string;
  ratio: number;
  equation: string;
  copyText: string;
  formulaSummary: string;
  steps: FormulaStep[];
}

export interface PercentChangeResult {
  ok: true;
  mode: "percentChange";
  percentChange: number;
  formattedPercentChange: string;
  absoluteDiff: number;
  formattedDiff: string;
  direction: ChangeDirection;
  equation: string;
  copyText: string;
  formulaSummary: string;
  steps: FormulaStep[];
}

export interface AddSubtractResult {
  ok: true;
  mode: "addSubtract";
  operation: AddSubtractOp;
  finalValue: number;
  formattedFinalValue: string;
  adjustmentAmount: number;
  formattedAdjustment: string;
  multiplier: number;
  equation: string;
  copyText: string;
  formulaSummary: string;
  steps: FormulaStep[];
}

export interface ReversePercentResult {
  ok: true;
  mode: "reversePercent";
  reverseMode: ReverseMode;
  originalValue: number;
  formattedOriginalValue: string;
  differenceAmount: number;
  formattedDifference: string;
  multiplier: number;
  equation: string;
  copyText: string;
  formulaSummary: string;
  steps: FormulaStep[];
}

export interface HistoryEntry {
  id: string;
  mode: CalculatorMode;
  modeLabel: string;
  expression: string;
  result: string;
  detail?: string;
  createdAt: number;
}

export const MAX_HISTORY_ITEMS = 15;

export const MODE_LABELS: Record<CalculatorMode, string> = {
  percentOf: "X% of Y",
  whatPercent: "X is what % of Y",
  percentChange: "% Change",
  addSubtract: "Add / Subtract %",
  reversePercent: "Reverse %",
};

export interface CalculatorDefaults {
  percentOf: { x: string; y: string };
  whatPercent: { x: string; y: string };
  percentChange: { from: string; to: string };
  addSubtract: { amount: string; op: AddSubtractOp; percent: string };
  reversePercent: { finalValue: string; mode: ReverseMode; percent: string };
}

export const DEFAULT_INPUTS: CalculatorDefaults = {
  percentOf: { x: "15", y: "240" },
  whatPercent: { x: "45", y: "180" },
  percentChange: { from: "120", to: "150" },
  addSubtract: { amount: "80", op: "subtract", percent: "20" },
  reversePercent: { finalValue: "110", mode: "afterAdd", percent: "10" },
};

/**
 * Removes classic IEEE-754 floating-point noise (e.g. 110.00000000000001 -> 110)
 * and normalizes -0 to 0.
 */
export function cleanFloat(value: number): number {
  if (!Number.isFinite(value)) return value;
  const stabilized = Number(value.toPrecision(12));
  if (Math.abs(stabilized) < 1e-12) return 0;
  return Object.is(stabilized, -0) ? 0 : stabilized;
}

/**
 * Parses a user-entered numeric string gracefully (allows commas, spaces,
 * optional leading $ or trailing %). Returns null for empty or invalid input.
 */
export function parseNumericInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/[$,%\s,]/g, "");
  if (!cleaned || cleaned === "-" || cleaned === "+" || cleaned === "." || cleaned === "-." || cleaned === "+.") {
    return null;
  }
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return null;
  return num;
}

/**
 * Formats a finite number using US grouping commas and up to `precision`
 * decimal places without trailing zero clutter.
 */
export function formatCalcNumber(
  value: number,
  precision: DecimalPrecision = 2,
  opts: { signed?: boolean; maxDecimals?: number } = {},
): string {
  const decimals = opts.maxDecimals ?? precision;
  const cleaned = cleanFloat(value);
  const rounded = cleanFloat(Number(cleaned.toFixed(decimals)));
  const formattedAbs = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(Math.abs(rounded));

  if (rounded < 0) return `−${formattedAbs}`;
  if (opts.signed && rounded > 0) return `+${formattedAbs}`;
  return formattedAbs;
}

/**
 * Formats a compact plain-ASCII number for clipboard copy (no unicode minus).
 */
export function formatPlainNumber(
  value: number,
  precision: DecimalPrecision = 2,
  opts: { signed?: boolean } = {},
): string {
  const cleaned = cleanFloat(value);
  const rounded = cleanFloat(Number(cleaned.toFixed(precision)));
  const formattedAbs = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: precision,
  }).format(Math.abs(rounded));

  if (rounded < 0) return `-${formattedAbs}`;
  if (opts.signed && rounded > 0) return `+${formattedAbs}`;
  return formattedAbs;
}

/**
 * Mode 1: What is X% of Y?
 * Formula: (X / 100) * Y
 */
export function calculatePercentOf(
  xRaw: string,
  yRaw: string,
  precision: DecimalPrecision = 2,
): PercentOfResult | CalcErrorResult {
  const x = parseNumericInput(xRaw);
  const y = parseNumericInput(yRaw);
  if (x === null || y === null) {
    return {
      ok: false,
      error: "Enter valid numbers for both the percentage (X) and base value (Y).",
      formulaSummary: "(X ÷ 100) × Y",
      steps: [
        { label: "Step 1", expression: "Convert X% to a decimal by dividing by 100." },
        { label: "Step 2", expression: "Multiply the decimal by Y." },
      ],
    };
  }

  const decimalRate = cleanFloat(x / 100);
  const value = cleanFloat(decimalRate * y);
  const fx = formatCalcNumber(x, precision);
  const fy = formatCalcNumber(y, precision);
  const fRate = formatCalcNumber(decimalRate, 4, { maxDecimals: 6 });
  const formattedValue = formatCalcNumber(value, precision);

  return {
    ok: true,
    mode: "percentOf",
    value,
    formattedValue,
    decimalRate,
    equation: `${fx}% of ${fy}`,
    copyText: `${formatPlainNumber(x, precision)}% of ${formatPlainNumber(y, precision)} = ${formatPlainNumber(value, precision)}`,
    formulaSummary: `(${fx} ÷ 100) × ${fy} = ${formattedValue}`,
    steps: [
      {
        label: "1. Convert % to decimal",
        expression: `${fx}% ÷ 100 = ${fRate}`,
      },
      {
        label: "2. Multiply by base value",
        expression: `${fRate} × ${fy} = ${formattedValue}`,
      },
    ],
  };
}

/**
 * Mode 2: X is what % of Y?
 * Formula: (X / Y) * 100 (divide-by-zero protected when Y === 0)
 */
export function calculateWhatPercent(
  xRaw: string,
  yRaw: string,
  precision: DecimalPrecision = 2,
): WhatPercentResult | CalcErrorResult {
  const x = parseNumericInput(xRaw);
  const y = parseNumericInput(yRaw);
  if (x === null || y === null) {
    return {
      ok: false,
      error: "Enter valid numbers for both the part (X) and whole total (Y).",
      formulaSummary: "(X ÷ Y) × 100%",
      steps: [
        { label: "Step 1", expression: "Divide the part (X) by the whole total (Y)." },
        { label: "Step 2", expression: "Multiply by 100 to express as a percentage." },
      ],
    };
  }

  if (y === 0) {
    return {
      ok: false,
      error: "Cannot divide by zero — enter a non-zero total value (Y).",
      formulaSummary: `(${formatCalcNumber(x, precision)} ÷ 0) × 100% — undefined`,
      steps: [
        {
          label: "Divide-by-zero guard",
          expression: "The whole value Y is 0, so X ÷ Y is mathematically undefined.",
        },
      ],
    };
  }

  const ratio = cleanFloat(x / y);
  const percent = cleanFloat(ratio * 100);
  const fx = formatCalcNumber(x, precision);
  const fy = formatCalcNumber(y, precision);
  const fRatio = formatCalcNumber(ratio, 4, { maxDecimals: 6 });
  const formattedPercent = `${formatCalcNumber(percent, precision)}%`;

  return {
    ok: true,
    mode: "whatPercent",
    percent,
    formattedPercent,
    ratio,
    equation: `${fx} of ${fy}`,
    copyText: `${formatPlainNumber(x, precision)} is ${formatPlainNumber(percent, precision)}% of ${formatPlainNumber(y, precision)}`,
    formulaSummary: `(${fx} ÷ ${fy}) × 100 = ${formattedPercent}`,
    steps: [
      {
        label: "1. Divide part by total",
        expression: `${fx} ÷ ${fy} = ${fRatio}`,
      },
      {
        label: "2. Convert ratio to %",
        expression: `${fRatio} × 100 = ${formattedPercent}`,
      },
    ],
  };
}

/**
 * Mode 3: Percentage Change (Increase / Decrease) from X to Y.
 * Formula: ((Y - X) / |X|) * 100 (divide-by-zero protected when X === 0).
 */
export function calculatePercentChange(
  fromRaw: string,
  toRaw: string,
  precision: DecimalPrecision = 2,
): PercentChangeResult | CalcErrorResult {
  const from = parseNumericInput(fromRaw);
  const to = parseNumericInput(toRaw);
  if (from === null || to === null) {
    return {
      ok: false,
      error: "Enter valid numbers for both the initial value (From) and new value (To).",
      formulaSummary: "((New − Old) ÷ |Old|) × 100%",
      steps: [
        { label: "Step 1", expression: "Subtract Old from New to find the absolute change." },
        { label: "Step 2", expression: "Divide by |Old| and multiply by 100." },
      ],
    };
  }

  if (from === 0) {
    return {
      ok: false,
      error: "Cannot calculate percentage change from 0 — starting value (From) must be non-zero.",
      formulaSummary: `((${formatCalcNumber(to, precision)} − 0) ÷ 0) × 100% — undefined`,
      steps: [
        {
          label: "Divide-by-zero guard",
          expression: "Starting from 0 makes the denominator 0, so percentage change is undefined.",
        },
      ],
    };
  }

  const absoluteDiff = cleanFloat(to - from);
  const baseAbs = Math.abs(from);
  const ratio = cleanFloat(absoluteDiff / baseAbs);
  const percentChange = cleanFloat(ratio * 100);
  const direction: ChangeDirection =
    absoluteDiff > 0 ? "increase" : absoluteDiff < 0 ? "decrease" : "none";

  const fFrom = formatCalcNumber(from, precision);
  const fTo = formatCalcNumber(to, precision);
  const fBase = formatCalcNumber(baseAbs, precision);
  const formattedDiff = formatCalcNumber(absoluteDiff, precision, { signed: true });
  const formattedPercentChange = `${formatCalcNumber(percentChange, precision, { signed: true })}%`;
  const fRatio = formatCalcNumber(ratio, 4, { maxDecimals: 6, signed: true });
  const dirLabel =
    direction === "increase" ? "Increase" : direction === "decrease" ? "Decrease" : "No change";

  return {
    ok: true,
    mode: "percentChange",
    percentChange,
    formattedPercentChange,
    absoluteDiff,
    formattedDiff,
    direction,
    equation: `${fFrom} → ${fTo}`,
    copyText: `${formatPlainNumber(from, precision)} to ${formatPlainNumber(to, precision)} = ${formatPlainNumber(percentChange, precision, { signed: true })}% (${dirLabel}, diff ${formatPlainNumber(absoluteDiff, precision, { signed: true })})`,
    formulaSummary: `((${fTo} − ${fFrom}) ÷ ${fBase}) × 100 = ${formattedPercentChange}`,
    steps: [
      {
        label: "1. Find absolute difference",
        expression: `${fTo} − ${fFrom} = ${formattedDiff}`,
      },
      {
        label: "2. Divide by starting value",
        expression: `${formattedDiff} ÷ ${fBase} = ${fRatio}`,
      },
      {
        label: "3. Multiply by 100",
        expression: `${fRatio} × 100 = ${formattedPercentChange} (${dirLabel})`,
      },
    ],
  };
}

/**
 * Mode 4: Add / Subtract Percentage (Discounts, Sales Tax, Tips & Markups).
 * Formula: Amount * (1 ± Percent / 100)
 */
export function calculateAddSubtract(
  amountRaw: string,
  op: AddSubtractOp,
  percentRaw: string,
  precision: DecimalPrecision = 2,
): AddSubtractResult | CalcErrorResult {
  const amount = parseNumericInput(amountRaw);
  const percent = parseNumericInput(percentRaw);
  const sign = op === "add" ? "+" : "−";
  const plainSign = op === "add" ? "+" : "-";

  if (amount === null || percent === null) {
    return {
      ok: false,
      error: "Enter valid numbers for both the base amount and percentage.",
      formulaSummary: `Amount ${sign} (Amount × Percent ÷ 100)`,
      steps: [
        { label: "Step 1", expression: "Calculate the percentage portion of the base amount." },
        {
          label: "Step 2",
          expression:
            op === "add"
              ? "Add that portion to the base amount."
              : "Subtract that portion from the base amount.",
        },
      ],
    };
  }

  const rate = cleanFloat(percent / 100);
  const deltaMagnitude = cleanFloat(amount * rate);
  const signedAdjustment = op === "add" ? deltaMagnitude : cleanFloat(-deltaMagnitude);
  const multiplier = op === "add" ? cleanFloat(1 + rate) : cleanFloat(1 - rate);
  const finalValue = cleanFloat(amount + signedAdjustment);

  const fAmount = formatCalcNumber(amount, precision);
  const fPercent = formatCalcNumber(percent, precision);
  const fDeltaAbs = formatCalcNumber(Math.abs(deltaMagnitude), precision);
  const formattedAdjustment = formatCalcNumber(signedAdjustment, precision, { signed: true });
  const formattedFinalValue = formatCalcNumber(finalValue, precision);
  const fMultiplier = formatCalcNumber(multiplier, 4, { maxDecimals: 6 });

  return {
    ok: true,
    mode: "addSubtract",
    operation: op,
    finalValue,
    formattedFinalValue,
    adjustmentAmount: signedAdjustment,
    formattedAdjustment,
    multiplier,
    equation: `${fAmount} ${sign} ${fPercent}%`,
    copyText: `${formatPlainNumber(amount, precision)} ${plainSign} ${formatPlainNumber(percent, precision)}% = ${formatPlainNumber(finalValue, precision)} (${formatPlainNumber(signedAdjustment, precision, { signed: true })})`,
    formulaSummary: `${fAmount} × ${fMultiplier} = ${formattedFinalValue}`,
    steps: [
      {
        label: "1. Compute percentage amount",
        expression: `${fPercent}% of ${fAmount} = ${formatCalcNumber(deltaMagnitude, precision)}`,
      },
      {
        label: op === "add" ? "2. Add to base value" : "2. Subtract from base value",
        expression: `${fAmount} ${sign} ${fDeltaAbs} = ${formattedFinalValue}`,
      },
    ],
  };
}

/**
 * Mode 5: Reverse Percentage (Find Original Price Before Tax / Markup / Discount).
 * - afterAdd: Original = Final / (1 + X/100)  (guards X === -100)
 * - afterSubtract: Original = Final / (1 - X/100)  (guards X === 100)
 */
export function calculateReversePercent(
  finalRaw: string,
  reverseMode: ReverseMode,
  percentRaw: string,
  precision: DecimalPrecision = 2,
): ReversePercentResult | CalcErrorResult {
  const finalValue = parseNumericInput(finalRaw);
  const percent = parseNumericInput(percentRaw);
  const isAdd = reverseMode === "afterAdd";

  if (finalValue === null || percent === null) {
    return {
      ok: false,
      error: "Enter valid numbers for both the final amount and the percentage rate.",
      formulaSummary: isAdd ? "Final ÷ (1 + X ÷ 100)" : "Final ÷ (1 − X ÷ 100)",
      steps: [
        {
          label: "Step 1",
          expression: isAdd
            ? "Compute the multiplier: 1 + (X ÷ 100)."
            : "Compute the multiplier: 1 − (X ÷ 100).",
        },
        { label: "Step 2", expression: "Divide the final value by the multiplier." },
      ],
    };
  }

  const rate = cleanFloat(percent / 100);
  const multiplier = isAdd ? cleanFloat(1 + rate) : cleanFloat(1 - rate);

  if (multiplier === 0) {
    return {
      ok: false,
      error: isAdd
        ? "Cannot reverse a −100% change — divisor (1 + X/100) equals 0."
        : "Cannot reverse a 100% discount — after 100% off, the original price cannot be recovered from 0.",
      formulaSummary: `${formatCalcNumber(finalValue, precision)} ÷ 0 — undefined`,
      steps: [
        {
          label: "Divide-by-zero guard",
          expression: isAdd
            ? `1 + (${formatCalcNumber(percent, precision)} ÷ 100) = 0, so division is undefined.`
            : `1 − (${formatCalcNumber(percent, precision)} ÷ 100) = 0, so division is undefined.`,
        },
      ],
    };
  }

  const originalValue = cleanFloat(finalValue / multiplier);
  const differenceAmount = cleanFloat(finalValue - originalValue);

  const fFinal = formatCalcNumber(finalValue, precision);
  const fPercent = formatCalcNumber(percent, precision);
  const fMultiplier = formatCalcNumber(multiplier, 4, { maxDecimals: 6 });
  const formattedOriginalValue = formatCalcNumber(originalValue, precision);
  const formattedDifference = formatCalcNumber(differenceAmount, precision, { signed: true });
  const signLabel = isAdd ? `+${fPercent}%` : `−${fPercent}%`;

  return {
    ok: true,
    mode: "reversePercent",
    reverseMode,
    originalValue,
    formattedOriginalValue,
    differenceAmount,
    formattedDifference,
    multiplier,
    equation: `${fFinal} after ${signLabel}`,
    copyText: `Original before ${isAdd ? "+" : "-"}${formatPlainNumber(percent, precision)}% (final ${formatPlainNumber(finalValue, precision)}) = ${formatPlainNumber(originalValue, precision)}`,
    formulaSummary: `${fFinal} ÷ ${fMultiplier} = ${formattedOriginalValue}`,
    steps: [
      {
        label: "1. Compute reverse multiplier",
        expression: isAdd
          ? `1 + (${fPercent} ÷ 100) = ${fMultiplier}`
          : `1 − (${fPercent} ÷ 100) = ${fMultiplier}`,
      },
      {
        label: "2. Divide final value by multiplier",
        expression: `${fFinal} ÷ ${fMultiplier} = ${formattedOriginalValue}`,
      },
      {
        label: "3. Verify tax / discount portion",
        expression: `${fFinal} − ${formattedOriginalValue} = ${formattedDifference}`,
      },
    ],
  };
}

/**
 * Prepends a history entry, deduplicating against the immediately preceding entry
 * if identical (mode + expression + result) and capping at MAX_HISTORY_ITEMS (15).
 */
export function pushHistoryEntry(
  history: HistoryEntry[],
  entry: HistoryEntry,
  maxItems: number = MAX_HISTORY_ITEMS,
): HistoryEntry[] {
  const head = history[0];
  if (
    head &&
    head.mode === entry.mode &&
    head.expression === entry.expression &&
    head.result === entry.result
  ) {
    return history;
  }
  return [entry, ...history].slice(0, maxItems);
}

export function removeHistoryEntry(
  history: HistoryEntry[],
  id: string,
): HistoryEntry[] {
  return history.filter((item) => item.id !== id);
}

// ============================================================================
// SEO & GEO Reference Tables (SSR-rendered on /percentage-calculator)
// ============================================================================

export interface FormulaGuideRow {
  mode: string;
  question: string;
  formula: string;
  example: string;
}

export const PERCENTAGE_FORMULA_TABLE: FormulaGuideRow[] = [
  {
    mode: "1. Percentage of a Number",
    question: "What is X% of Y?",
    formula: "(X ÷ 100) × Y",
    example: "15% of 240 = 0.15 × 240 = 36",
  },
  {
    mode: "2. Find the Percentage",
    question: "X is what % of Y?",
    formula: "(X ÷ Y) × 100",
    example: "45 of 180 = (45 ÷ 180) × 100 = 25%",
  },
  {
    mode: "3. Percentage Change",
    question: "% increase or decrease from X to Y",
    formula: "((Y − X) ÷ |X|) × 100",
    example: "120 → 150 = (+30 ÷ 120) × 100 = +25%",
  },
  {
    mode: "4. Add / Subtract %",
    question: "Discount, sales tax, or tip on Y",
    formula: "Y × (1 ± X ÷ 100)",
    example: "$80 − 20% off = $80 × 0.80 = $64",
  },
  {
    mode: "5. Reverse Percentage",
    question: "Original value before ±X%",
    formula: "Final ÷ (1 ± X ÷ 100)",
    example: "$110 incl. 10% tax → $110 ÷ 1.10 = $100",
  },
];

export interface QuickReferenceRow {
  scenario: string;
  rate: string;
  baseExample: string;
  result: string;
  shortcut: string;
}

export const DAILY_PERCENTAGE_TABLE: QuickReferenceRow[] = [
  {
    scenario: "Retail Sale Discount",
    rate: "−20% off",
    baseExample: "$80 jacket",
    result: "$64 (save $16)",
    shortcut: "Multiply by 0.80",
  },
  {
    scenario: "Clearance Markdown",
    rate: "−30% off",
    baseExample: "$150 shoes",
    result: "$105 (save $45)",
    shortcut: "Multiply by 0.70",
  },
  {
    scenario: "Restaurant Standard Tip",
    rate: "+18% tip",
    baseExample: "$65 dinner bill",
    result: "$76.70 (+$11.70 tip)",
    shortcut: "Multiply by 1.18",
  },
  {
    scenario: "Generous Service Tip",
    rate: "+20% tip",
    baseExample: "$90 tab",
    result: "$108 (+$18 tip)",
    shortcut: "Move decimal left 1 digit × 2",
  },
  {
    scenario: "US Sales Tax Add-On",
    rate: "+8.25% tax",
    baseExample: "$200 cart",
    result: "$216.50 (+$16.50 tax)",
    shortcut: "Multiply by 1.0825",
  },
  {
    scenario: "Reverse Tax / VAT Removal",
    rate: "Incl. 10% tax",
    baseExample: "$110 receipt total",
    result: "$100 pre-tax ($10 tax)",
    shortcut: "Divide by 1.10 (never −10%!)",
  },
  {
    scenario: "Stock / Salary Gain",
    rate: "$120 → $150",
    baseExample: "+$30 gain",
    result: "+25% increase",
    shortcut: "Note: +25% up then −20% returns to $120",
  },
];

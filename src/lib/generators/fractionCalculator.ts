export type FractionOperator = "add" | "subtract" | "multiply" | "divide";

export interface FractionOperatorOption {
  id: FractionOperator;
  symbol: string;
  label: string;
}

export const FRACTION_OPERATOR_OPTIONS: readonly FractionOperatorOption[] = [
  { id: "add", symbol: "+", label: "Add" },
  { id: "subtract", symbol: "−", label: "Subtract" },
  { id: "multiply", symbol: "×", label: "Multiply" },
  { id: "divide", symbol: "÷", label: "Divide" },
] as const;

export interface FractionTermInput {
  whole: number;
  numerator: number;
  denominator: number;
}

export interface FractionCalcInput {
  left: FractionTermInput;
  operator: FractionOperator;
  right: FractionTermInput;
}

export interface FractionExample {
  id: string;
  label: string;
  subtitle: string;
  input: FractionCalcInput;
}

export const DEFAULT_FRACTION_INPUT: FractionCalcInput = {
  left: { whole: 2, numerator: 1, denominator: 3 },
  operator: "add",
  right: { whole: 1, numerator: 3, denominator: 4 },
};

export const FRACTION_EXAMPLES: readonly FractionExample[] = [
  {
    id: "mixed-add",
    label: "2 1/3 + 1 3/4",
    subtitle: "Mixed numbers + LCD",
    input: {
      left: { whole: 2, numerator: 1, denominator: 3 },
      operator: "add",
      right: { whole: 1, numerator: 3, denominator: 4 },
    },
  },
  {
    id: "unlike-subtract",
    label: "5/6 − 1/4",
    subtitle: "Unlike denominators",
    input: {
      left: { whole: 0, numerator: 5, denominator: 6 },
      operator: "subtract",
      right: { whole: 0, numerator: 1, denominator: 4 },
    },
  },
  {
    id: "multiply-simplify",
    label: "4/9 × 3/8",
    subtitle: "Multiply & GCD reduce",
    input: {
      left: { whole: 0, numerator: 4, denominator: 9 },
      operator: "multiply",
      right: { whole: 0, numerator: 3, denominator: 8 },
    },
  },
  {
    id: "mixed-divide",
    label: "3 1/2 ÷ 1 1/6",
    subtitle: "Keep-Change-Flip",
    input: {
      left: { whole: 3, numerator: 1, denominator: 2 },
      operator: "divide",
      right: { whole: 1, numerator: 1, denominator: 6 },
    },
  },
] as const;

export interface FractionStep {
  title: string;
  expression: string;
  explanation: string;
}

export interface FractionResult {
  valid: boolean;
  error: string | null;
  equationDisplay: string;
  leftImproper: { num: number; den: number; label: string };
  rightImproper: { num: number; den: number; label: string };
  unsimplified: { num: number; den: number; label: string };
  gcd: number;
  simplified: {
    num: number;
    den: number;
    label: string;
    fractionLabel: string;
  };
  mixed: {
    hasWhole: boolean;
    whole: number;
    num: number;
    den: number;
    label: string;
  };
  decimalValue: number;
  decimalLabel: string;
  isExactDecimal: boolean;
  percentageLabel: string;
  steps: FractionStep[];
}

const ZERO = BigInt(0);
const ONE = BigInt(1);
const NEG_ONE = BigInt(-1);
const TWO = BigInt(2);
const FIVE = BigInt(5);

function absBig(n: bigint): bigint {
  return n < ZERO ? -n : n;
}

export function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = absBig(a);
  let y = absBig(b);
  while (y !== ZERO) {
    const temp = x % y;
    x = y;
    y = temp;
  }
  return x === ZERO ? ONE : x;
}

export function lcmBigInt(a: bigint, b: bigint): bigint {
  const x = absBig(a);
  const y = absBig(b);
  if (x === ZERO || y === ZERO) return ZERO;
  return (x / gcdBigInt(x, y)) * y;
}

export function gcd(a: number, b: number): number {
  const x = Math.trunc(Math.abs(Number.isFinite(a) ? a : 0));
  const y = Math.trunc(Math.abs(Number.isFinite(b) ? b : 0));
  return Number(gcdBigInt(BigInt(x), BigInt(y)));
}

function isTerminatingDenominator(den: bigint): boolean {
  let d = absBig(den);
  if (d === ZERO) return false;
  while (d % TWO === ZERO) d /= TWO;
  while (d % FIVE === ZERO) d /= FIVE;
  return d === ONE;
}

function formatFractionBig(num: bigint, den: bigint): string {
  if (num === ZERO) return "0";
  if (den === ONE) return num.toString();
  return `${num.toString()}/${den.toString()}`;
}

function formatTermInput(term: FractionTermInput): string {
  const w = Math.trunc(term.whole);
  const n = Math.trunc(term.numerator);
  const d = Math.trunc(term.denominator);
  if (w !== 0 && n !== 0) {
    return `${w} ${Math.abs(n)}/${Math.abs(d)}`;
  }
  if (w !== 0 && n === 0) {
    return `${w}`;
  }
  return `${n}/${d}`;
}

function toImproperBig(term: FractionTermInput): {
  valid: boolean;
  num: bigint;
  den: bigint;
  hadMixed: boolean;
} {
  const w = Math.trunc(Number.isFinite(term.whole) ? term.whole : 0);
  const n = Math.trunc(Number.isFinite(term.numerator) ? term.numerator : 0);
  const d = Math.trunc(Number.isFinite(term.denominator) ? term.denominator : 0);

  if (d === 0) {
    return { valid: false, num: ZERO, den: ZERO, hadMixed: false };
  }

  const bigW = BigInt(w);
  const bigN = BigInt(n);
  const bigD = BigInt(d);

  if (bigW === ZERO) {
    const sign = bigD < ZERO ? NEG_ONE : ONE;
    return {
      valid: true,
      num: bigN * sign,
      den: absBig(bigD),
      hadMixed: false,
    };
  }

  let sign = bigW < ZERO ? NEG_ONE : ONE;
  if (bigD < ZERO) sign = -sign;
  const absDen = absBig(bigD);
  const absNum = absBig(bigN);
  const improperNum = sign * (absBig(bigW) * absDen + absNum);
  return {
    valid: true,
    num: improperNum,
    den: absDen,
    hadMixed: true,
  };
}

function formatDecimalClean(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (Object.is(value, -0) || value === 0) return "0";
  const rounded = Number(value.toFixed(6));
  return rounded.toString();
}

function formatPercentageClean(value: number): string {
  if (!Number.isFinite(value)) return "0%";
  const pct = value * 100;
  if (Object.is(pct, -0) || pct === 0) return "0%";
  const rounded = Number(pct.toFixed(2));
  return `${rounded}%`;
}

function emptyInvalidResult(error: string, equationDisplay: string): FractionResult {
  return {
    valid: false,
    error,
    equationDisplay,
    leftImproper: { num: 0, den: 1, label: "0" },
    rightImproper: { num: 0, den: 1, label: "0" },
    unsimplified: { num: 0, den: 1, label: "0" },
    gcd: 1,
    simplified: { num: 0, den: 1, label: "0", fractionLabel: "0/1" },
    mixed: { hasWhole: false, whole: 0, num: 0, den: 1, label: "0" },
    decimalValue: 0,
    decimalLabel: "0",
    isExactDecimal: true,
    percentageLabel: "0%",
    steps: [],
  };
}

export function getOperatorSymbol(op: FractionOperator): string {
  return (
    FRACTION_OPERATOR_OPTIONS.find((o) => o.id === op)?.symbol ?? "+"
  );
}

/**
 * Evaluates fraction & mixed-number arithmetic (+, −, ×, ÷) using exact BigInt
 * arithmetic, simplifies via GCD, converts to mixed number/decimal/percentage,
 * and emits a human-readable step-by-step solution.
 */
export function calculateFraction(input: FractionCalcInput): FractionResult {
  const opSymbol = getOperatorSymbol(input.operator);
  const leftLabel = formatTermInput(input.left);
  const rightLabel = formatTermInput(input.right);
  const equationDisplay = `${leftLabel} ${opSymbol} ${rightLabel}`;

  const leftConv = toImproperBig(input.left);
  if (!leftConv.valid) {
    return emptyInvalidResult(
      "First fraction denominator cannot be zero.",
      equationDisplay,
    );
  }

  const rightConv = toImproperBig(input.right);
  if (!rightConv.valid) {
    return emptyInvalidResult(
      "Second fraction denominator cannot be zero.",
      equationDisplay,
    );
  }

  if (input.operator === "divide" && rightConv.num === ZERO) {
    return emptyInvalidResult(
      "Cannot divide by zero: the second fraction evaluates to 0.",
      equationDisplay,
    );
  }

  const steps: FractionStep[] = [];

  // Step 1: Convert mixed numbers to improper fractions if applicable
  if (leftConv.hadMixed || rightConv.hadMixed) {
    const parts: string[] = [];
    if (leftConv.hadMixed) {
      parts.push(`${leftLabel} = ${leftConv.num}/${leftConv.den}`);
    }
    if (rightConv.hadMixed) {
      parts.push(`${rightLabel} = ${rightConv.num}/${rightConv.den}`);
    }
    steps.push({
      title: "Convert mixed numbers to improper fractions",
      expression: `${leftConv.num}/${leftConv.den} ${opSymbol} ${rightConv.num}/${rightConv.den}`,
      explanation: `Multiply the whole number by the denominator and add the numerator: ${parts.join("; ")}.`,
    });
  } else {
    steps.push({
      title: "Write the fraction expression",
      expression: `${leftConv.num}/${leftConv.den} ${opSymbol} ${rightConv.num}/${rightConv.den}`,
      explanation: "Both operands are already improper or proper fractions with positive denominators.",
    });
  }

  let rawNum = ZERO;
  let rawDen = ONE;

  if (input.operator === "add" || input.operator === "subtract") {
    const lcd = lcmBigInt(leftConv.den, rightConv.den);
    const multL = lcd / leftConv.den;
    const multR = lcd / rightConv.den;
    const scaledL = leftConv.num * multL;
    const scaledR = rightConv.num * multR;

    if (leftConv.den !== rightConv.den) {
      steps.push({
        title: `Find the Least Common Denominator (LCD = ${lcd})`,
        expression: `${scaledL}/${lcd} ${opSymbol} ${scaledR}/${lcd}`,
        explanation: `Scale ${leftConv.num}/${leftConv.den} by ${multL}/${multL} and ${rightConv.num}/${rightConv.den} by ${multR}/${multR} so both fractions share denominator ${lcd}.`,
      });
    } else {
      steps.push({
        title: `Denominators already match (${lcd})`,
        expression: `${scaledL}/${lcd} ${opSymbol} ${scaledR}/${lcd}`,
        explanation: `Both fractions already share denominator ${lcd}, so you can combine numerators directly.`,
      });
    }

    rawNum = input.operator === "add" ? scaledL + scaledR : scaledL - scaledR;
    rawDen = lcd;

    steps.push({
      title: input.operator === "add" ? "Add the numerators" : "Subtract the numerators",
      expression: `(${scaledL} ${opSymbol} ${scaledR}) / ${lcd} = ${rawNum}/${rawDen}`,
      explanation: `Keep the common denominator ${lcd} and compute ${scaledL} ${opSymbol} ${scaledR} = ${rawNum}.`,
    });
  } else if (input.operator === "multiply") {
    rawNum = leftConv.num * rightConv.num;
    rawDen = leftConv.den * rightConv.den;

    steps.push({
      title: "Multiply numerators and denominators straight across",
      expression: `(${leftConv.num} × ${rightConv.num}) / (${leftConv.den} × ${rightConv.den}) = ${rawNum}/${rawDen}`,
      explanation: `Multiply the top numbers (${leftConv.num} × ${rightConv.num} = ${rawNum}) and the bottom numbers (${leftConv.den} × ${rightConv.den} = ${rawDen}).`,
    });
  } else {
    // Divide: Keep-Change-Flip
    let recipNum = rightConv.den;
    let recipDen = rightConv.num;
    if (recipDen < ZERO) {
      recipNum = -recipNum;
      recipDen = -recipDen;
    }

    steps.push({
      title: "Keep-Change-Flip (multiply by the reciprocal)",
      expression: `${leftConv.num}/${leftConv.den} × ${recipNum}/${recipDen}`,
      explanation: `Flip ${rightConv.num}/${rightConv.den} to its reciprocal ${recipNum}/${recipDen} and switch ÷ to ×.`,
    });

    rawNum = leftConv.num * recipNum;
    rawDen = leftConv.den * recipDen;

    steps.push({
      title: "Multiply numerators and denominators",
      expression: `(${leftConv.num} × ${recipNum}) / (${leftConv.den} × ${recipDen}) = ${rawNum}/${rawDen}`,
      explanation: `Compute ${leftConv.num} × ${recipNum} = ${rawNum} over ${leftConv.den} × ${recipDen} = ${rawDen}.`,
    });
  }

  // Normalize sign so denominator is strictly positive
  if (rawDen < ZERO) {
    rawNum = -rawNum;
    rawDen = -rawDen;
  }

  const divisor = rawNum === ZERO ? rawDen : gcdBigInt(rawNum, rawDen);
  const simpNum = rawNum === ZERO ? ZERO : rawNum / divisor;
  const simpDen = rawNum === ZERO ? ONE : rawDen / divisor;

  const simplifiedLabel = formatFractionBig(simpNum, simpDen);
  const simplifiedFractionLabel = `${simpNum}/${simpDen}`;

  if (rawNum === ZERO) {
    steps.push({
      title: "Simplify zero numerator",
      expression: `0/${rawDen} = 0`,
      explanation: "Any fraction with numerator 0 and a non-zero denominator simplifies to 0.",
    });
  } else if (divisor > ONE) {
    steps.push({
      title: `Simplify using GCD(${absBig(rawNum)}, ${rawDen}) = ${divisor}`,
      expression: `(${rawNum} ÷ ${divisor}) / (${rawDen} ÷ ${divisor}) = ${simplifiedLabel}`,
      explanation: `Divide both numerator and denominator by their greatest common divisor (${divisor}) to reach lowest terms.`,
    });
  } else {
    steps.push({
      title: "Check lowest terms (GCD = 1)",
      expression: `${rawNum}/${rawDen} = ${simplifiedLabel}`,
      explanation: `GCD(${absBig(rawNum)}, ${rawDen}) = 1, so the fraction is already in simplest form.`,
    });
  }

  // Mixed number conversion
  const isNeg = simpNum < ZERO;
  const absSimpNum = absBig(simpNum);
  const wholeAbs = absSimpNum / simpDen;
  const remAbs = absSimpNum % simpDen;

  let mixedLabel = simplifiedLabel;
  let mixedWhole = 0;
  let mixedRem = Number(absSimpNum);
  let hasWhole = false;

  if (simpNum === ZERO) {
    mixedLabel = "0";
    mixedWhole = 0;
    mixedRem = 0;
    hasWhole = false;
  } else if (remAbs === ZERO) {
    mixedWhole = Number(isNeg ? -wholeAbs : wholeAbs);
    mixedRem = 0;
    hasWhole = true;
    mixedLabel = `${mixedWhole}`;
  } else if (wholeAbs > ZERO) {
    mixedWhole = Number(isNeg ? -wholeAbs : wholeAbs);
    mixedRem = Number(remAbs);
    hasWhole = true;
    mixedLabel = `${mixedWhole} ${remAbs}/${simpDen}`;
    steps.push({
      title: "Convert improper fraction to a mixed number",
      expression: `${simpNum}/${simpDen} = ${mixedLabel}`,
      explanation: `${absSimpNum} ÷ ${simpDen} = ${wholeAbs} with a remainder of ${remAbs}, giving ${mixedLabel}.`,
    });
  } else {
    mixedWhole = 0;
    mixedRem = Number(simpNum);
    hasWhole = false;
    mixedLabel = simplifiedLabel;
  }

  const decimalValue = Number(simpNum) / Number(simpDen);
  const isExactDecimal = isTerminatingDenominator(simpDen);
  const decimalLabel = formatDecimalClean(decimalValue);
  const percentageLabel = formatPercentageClean(decimalValue);

  return {
    valid: true,
    error: null,
    equationDisplay,
    leftImproper: {
      num: Number(leftConv.num),
      den: Number(leftConv.den),
      label: `${leftConv.num}/${leftConv.den}`,
    },
    rightImproper: {
      num: Number(rightConv.num),
      den: Number(rightConv.den),
      label: `${rightConv.num}/${rightConv.den}`,
    },
    unsimplified: {
      num: Number(rawNum),
      den: Number(rawDen),
      label: `${rawNum}/${rawDen}`,
    },
    gcd: Number(rawNum === ZERO ? ONE : divisor),
    simplified: {
      num: Number(simpNum),
      den: Number(simpDen),
      label: simplifiedLabel,
      fractionLabel: simplifiedFractionLabel,
    },
    mixed: {
      hasWhole,
      whole: mixedWhole,
      num: mixedRem,
      den: Number(simpDen),
      label: mixedLabel,
    },
    decimalValue,
    decimalLabel,
    isExactDecimal,
    percentageLabel,
    steps,
  };
}

export function formatFractionSummary(result: FractionResult): string {
  if (!result.valid) {
    return `Fraction Calculator Error: ${result.error ?? "Invalid input"}`;
  }
  const stepLines = result.steps.map(
    (s, idx) => `${idx + 1}. ${s.title}: ${s.expression}`,
  );
  return [
    "Fraction & Mixed Number Calculation",
    `Expression: ${result.equationDisplay}`,
    `Simplified Fraction: ${result.simplified.label}`,
    `Mixed Number: ${result.mixed.label}`,
    `Decimal: ${result.isExactDecimal ? "" : "≈ "}${result.decimalLabel}`,
    `Percentage: ${result.percentageLabel}`,
    "---",
    "Step-by-Step Solution:",
    ...stepLines,
    "",
    "https://randomtopics.app/fraction-calculator",
  ].join("\n");
}

export interface FractionReferenceRow {
  fraction: string;
  decimal: string;
  percent: string;
  everydayUse: string;
}

export const FRACTION_REFERENCE_TABLE: readonly FractionReferenceRow[] = [
  { fraction: "1/2", decimal: "0.5", percent: "50%", everydayUse: "Half cup, 50/50 split" },
  { fraction: "1/3", decimal: "0.333333…", percent: "33.33%", everydayUse: "Thirds in recipes & grading" },
  { fraction: "2/3", decimal: "0.666667…", percent: "66.67%", everydayUse: "Supermajority & baking" },
  { fraction: "1/4", decimal: "0.25", percent: "25%", everydayUse: "Quarter inch, quarter hour" },
  { fraction: "3/4", decimal: "0.75", percent: "75%", everydayUse: "3/4 inch lumber & 45 min" },
  { fraction: "1/5", decimal: "0.2", percent: "20%", everydayUse: "Standard US restaurant tip" },
  { fraction: "1/6", decimal: "0.166667…", percent: "16.67%", everydayUse: "Single 6-sided die odds" },
  { fraction: "1/8", decimal: "0.125", percent: "12.5%", everydayUse: "Tape measure 1/8″ marks" },
  { fraction: "3/8", decimal: "0.375", percent: "37.5%", everydayUse: "Socket wrench & carpentry" },
  { fraction: "5/8", decimal: "0.625", percent: "62.5%", everydayUse: "Drywall thickness & hardware" },
  { fraction: "7/8", decimal: "0.875", percent: "87.5%", everydayUse: "Imperial wrench & sewing" },
  { fraction: "1/16", decimal: "0.0625", percent: "6.25%", everydayUse: "Fine US ruler increments" },
] as const;

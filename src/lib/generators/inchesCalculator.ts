// Pure logic for /inches-calculator. Lengths are exact rationals (num/den in
// inches) so 5 3/8" + 2 7/16" is 7 13/16" exactly — no float drift. We only
// round when printing to a tape-measure fraction (1/2 … 1/64).
// Unit-tested by scripts/hours-inches-calc-389-regression.mjs.

export interface Rational {
  num: number;
  den: number;
}

export type InchOperator = "add" | "subtract" | "multiply" | "divide";

export const INCH_OPERATORS: { id: InchOperator; symbol: string; label: string; operand: "length" | "number" }[] = [
  { id: "add", symbol: "+", label: "Add", operand: "length" },
  { id: "subtract", symbol: "−", label: "Subtract", operand: "length" },
  { id: "multiply", symbol: "×", label: "Multiply", operand: "number" },
  { id: "divide", symbol: "÷", label: "Divide", operand: "number" },
];

export const PRECISIONS = [2, 4, 8, 16, 32, 64] as const;
export type Precision = (typeof PRECISIONS)[number];

export const CM_PER_INCH = 2.54;

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

export function rat(num: number, den = 1): Rational {
  if (den === 0) throw new Error("zero denominator");
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

export const add = (a: Rational, b: Rational) => rat(a.num * b.den + b.num * a.den, a.den * b.den);
export const sub = (a: Rational, b: Rational) => rat(a.num * b.den - b.num * a.den, a.den * b.den);
export const mul = (a: Rational, b: Rational) => rat(a.num * b.num, a.den * b.den);
export const div = (a: Rational, b: Rational) => rat(a.num * b.den, a.den * b.num);
export const toNumber = (r: Rational) => r.num / r.den;

/** "2.375" → 19/8 exactly (up to 6 decimals). */
function decimalToRational(s: string): Rational | null {
  const m = /^(\d*)(?:\.(\d{1,6}))?$/.exec(s);
  if (!m || (!m[1] && !m[2])) return null;
  const frac = m[2] ?? "";
  const den = 10 ** frac.length;
  return rat(Number(m[1] || "0") * den + Number(frac || "0"), den);
}

/**
 * Parse an unsigned number that may be a whole, decimal, fraction or mixed
 * number: "5", "5.25", "3/8", "5 3/8", "5-3/8".
 */
export function parseMixed(raw: string): Rational | null {
  const s = raw.trim().replace(/\s+/g, " ");
  if (!s) return null;
  let m = /^(\d+)[ -](\d+)\/(\d+)$/.exec(s);
  if (m) {
    const den = Number(m[3]);
    if (!den) return null;
    return add(rat(Number(m[1])), rat(Number(m[2]), den));
  }
  m = /^(\d*\.?\d+)\/(\d+)$/.exec(s);
  if (m) {
    const top = decimalToRational(m[1]);
    const den = Number(m[2]);
    if (!top || !den) return null;
    return div(top, rat(den));
  }
  return decimalToRational(s);
}

/**
 * Parse a length typed in any common US way and return inches:
 * `5 3/8`, `5-3/8"`, `0.75 in`, `2' 4 1/2"`, `2ft 4in`, `3 ft`, `-1/4`.
 */
export function parseLength(raw: string): Rational | null {
  let s = raw.trim().toLowerCase().replace(/[″“”]/g, '"').replace(/[′‘’]/g, "'");
  if (!s) return null;
  let sign = 1;
  if (s.startsWith("-") || s.startsWith("−")) {
    sign = -1;
    s = s.slice(1).trim();
  }
  // Metric lengths mixed into inch math: "5 cm", "12mm", "0.3 m".
  const metric = /^(\d*\.?\d+)\s*(cm|mm|m)$/.exec(s);
  if (metric) {
    const mm = Number(metric[1]) * (metric[2] === "m" ? 1000 : metric[2] === "cm" ? 10 : 1);
    const r = rat(Math.round((mm / 25.4) * 1e6), 1e6);
    return sign < 0 ? rat(-r.num, r.den) : r;
  }
  s = s
    .replace(/\s*(feet|foot|ft)\b\.?/g, "'")
    .replace(/\s*(inches|inch|in)\b\.?/g, '"')
    .trim();
  let feet: Rational = rat(0);
  const ft = /^([\d./ -]+?)\s*'\s*-?\s*(.*)$/.exec(s);
  if (ft) {
    const f = parseMixed(ft[1]);
    if (!f) return null;
    feet = f;
    s = ft[2].trim();
  }
  s = s.replace(/"$/, "").trim();
  let inches: Rational = rat(0);
  if (s) {
    const i = parseMixed(s);
    if (!i) return null;
    inches = i;
  } else if (!ft) {
    return null;
  }
  const total = add(mul(feet, rat(12)), inches);
  return sign < 0 ? rat(-total.num, total.den) : total;
}

/** A plain multiplier/divisor like "3", "1.5" or "1/2". */
export function parseNumber(raw: string): Rational | null {
  const s = raw.trim();
  if (!s) return null;
  if (s.startsWith("-")) {
    const r = parseMixed(s.slice(1));
    return r ? rat(-r.num, r.den) : null;
  }
  return parseMixed(s);
}

export interface TapeFraction {
  negative: boolean;
  whole: number;
  num: number;
  den: number;
  /** e.g. `7 13/16"` */
  label: string;
  /** True when the exact value is not on a 1/precision tick. */
  rounded: boolean;
  /** Rounding error in inches (rounded − exact). */
  error: number;
}

/** Round inches to the nearest 1/precision tick and print it like a tape. */
export function toTapeFraction(value: Rational | number, precision: Precision = 16): TapeFraction {
  const exact = typeof value === "number" ? value : toNumber(value);
  const ticks = Math.round(Math.abs(exact) * precision);
  const negative = exact < 0 && ticks > 0;
  const whole = Math.floor(ticks / precision);
  let num = ticks % precision;
  let den: number = precision;
  if (num) {
    const g = gcd(num, den);
    num /= g;
    den /= g;
  }
  const body = num ? (whole ? `${whole} ${num}/${den}` : `${num}/${den}`) : `${whole}`;
  const roundedValue = (negative ? -1 : 1) * (ticks / precision);
  const error = roundedValue - exact;
  return {
    negative,
    whole,
    num,
    den,
    label: `${negative ? "−" : ""}${body}"`,
    rounded: Math.abs(error) > 1e-9,
    error,
  };
}

/** `2' 4 1/2"` style, using the same tick rounding. */
export function toFeetInches(value: Rational | number, precision: Precision = 16): string {
  const exact = typeof value === "number" ? value : toNumber(value);
  const ticks = Math.round(Math.abs(exact) * precision);
  const neg = exact < 0 && ticks > 0 ? "−" : "";
  const perFoot = 12 * precision;
  const feet = Math.floor(ticks / perFoot);
  const rest = toTapeFraction((ticks % perFoot) / precision, precision);
  if (!feet) return `${neg}${rest.label}`;
  return `${neg}${feet}' ${rest.label}`;
}

export function round(n: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export interface InchResult {
  valid: boolean;
  error?: string;
  exact: Rational;
  inches: number;
  tape: TapeFraction;
  feetInches: string;
  feetDecimal: number;
  yards: number;
  cm: number;
  mm: number;
  meters: number;
  expression: string;
}

export interface InchInput {
  a: string;
  operator: InchOperator;
  b: string;
  precision: Precision;
}

export function describeLength(r: Rational, precision: Precision): string {
  return toTapeFraction(r, precision).label;
}

export function buildResult(exact: Rational, precision: Precision, expression: string): InchResult {
  const inches = toNumber(exact);
  return {
    valid: true,
    exact,
    inches,
    tape: toTapeFraction(exact, precision),
    feetInches: toFeetInches(exact, precision),
    feetDecimal: round(inches / 12, 4),
    yards: round(inches / 36, 4),
    cm: round(inches * CM_PER_INCH, 3),
    mm: round(inches * CM_PER_INCH * 10, 2),
    meters: round((inches * CM_PER_INCH) / 100, 4),
    expression,
  };
}

const INVALID = (error: string): InchResult => ({
  valid: false,
  error,
  exact: rat(0),
  inches: 0,
  tape: toTapeFraction(0),
  feetInches: '0"',
  feetDecimal: 0,
  yards: 0,
  cm: 0,
  mm: 0,
  meters: 0,
  expression: "",
});

export function calculateInches(input: InchInput): InchResult {
  const op = INCH_OPERATORS.find((o) => o.id === input.operator) ?? INCH_OPERATORS[0];
  const a = parseLength(input.a);
  if (!a) return INVALID('Length A isn\'t readable. Try 5 3/8, 5.375, or 2\' 4 1/2".');
  if (op.operand === "length") {
    const b = parseLength(input.b);
    if (!b) return INVALID('Length B isn\'t readable. Try 2 7/16 or 1\' 3".');
    const exact = op.id === "add" ? add(a, b) : sub(a, b);
    return buildResult(
      exact,
      input.precision,
      `${describeLength(a, input.precision)} ${op.symbol} ${describeLength(b, input.precision)}`,
    );
  }
  const n = parseNumber(input.b);
  if (!n) return INVALID("Enter a number to multiply or divide by (3, 1.5 or 1/2).");
  if (op.id === "divide" && n.num === 0) return INVALID("You can't divide a length by zero.");
  const exact = op.id === "multiply" ? mul(a, n) : div(a, n);
  const nLabel = n.den === 1 ? String(n.num) : `${n.num}/${n.den}`;
  return buildResult(exact, input.precision, `${describeLength(a, input.precision)} ${op.symbol} ${nLabel}`);
}

export type ConvertUnit = "cm" | "mm" | "m" | "ft" | "yd" | "in";

export const CONVERT_UNITS: { id: ConvertUnit; label: string; toInches: number }[] = [
  { id: "cm", label: "Centimeters", toInches: 1 / CM_PER_INCH },
  { id: "mm", label: "Millimeters", toInches: 1 / (CM_PER_INCH * 10) },
  { id: "m", label: "Meters", toInches: 100 / CM_PER_INCH },
  { id: "ft", label: "Feet", toInches: 12 },
  { id: "yd", label: "Yards", toInches: 36 },
  { id: "in", label: "Inches (decimal)", toInches: 1 },
];

/** Metric/imperial → inches, returned through the same result shape. */
export function convertToInches(raw: string, unit: ConvertUnit, precision: Precision): InchResult {
  const n = parseNumber(raw.trim());
  if (!n) return INVALID("Enter a number to convert.");
  const factor = CONVERT_UNITS.find((u) => u.id === unit)?.toInches ?? 1;
  // cm/mm/m factors are irrational in 1/n form; convert via float then snap
  // to a 1/1,000,000 rational so the fraction printer still works.
  const inches = toNumber(n) * factor;
  const exact = unit === "ft" || unit === "yd" || unit === "in" ? mul(n, rat(factor)) : rat(Math.round(inches * 1e6), 1e6);
  const shown = n.den === 1 ? String(n.num) : String(round(toNumber(n), 6));
  return buildResult(exact, precision, `${shown} ${unit}`);
}

export const INCH_EXAMPLES: { id: string; label: string; input: Omit<InchInput, "precision"> }[] = [
  { id: "trim", label: '5 3/8" + 2 7/16"', input: { a: "5 3/8", operator: "add", b: "2 7/16" } },
  { id: "cut", label: "8' board − 29 5/8\"", input: { a: "8'", operator: "subtract", b: "29 5/8" } },
  { id: "shelves", label: '96" ÷ 5 shelves', input: { a: "96", operator: "divide", b: "5" } },
  { id: "tiles", label: '12 3/4" × 6 tiles', input: { a: "12 3/4", operator: "multiply", b: "6" } },
];

export const INCH_FRACTION_TABLE: { fraction: string; decimal: string; mm: string }[] = Array.from(
  { length: 16 },
  (_, i) => {
    const r = rat(i + 1, 16);
    return {
      fraction: r.den === 1 ? '1"' : `${r.num}/${r.den}"`,
      decimal: (toNumber(r)).toFixed(4),
      // 1/16" = 1.5875 mm exactly; integer math avoids 3.175 → "3.17".
      mm: (Math.round(((i + 1) * 15875) / 100) / 100).toFixed(2),
    };
  },
);

export function formatInchSummary(r: InchResult): string {
  if (!r.valid) return r.error ?? "";
  return `${r.expression} = ${r.tape.label} (${r.feetInches}) = ${round(r.inches, 4)} in = ${r.cm} cm = ${r.mm} mm`;
}

"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_FRACTION_INPUT,
  FRACTION_EXAMPLES,
  FRACTION_OPERATOR_OPTIONS,
  FractionOperator,
  calculateFraction,
  formatFractionSummary,
} from "@/lib/generators/fractionCalculator";
import { track } from "@/lib/track";

function parseSignedInt(raw: string, fallback = 0): number {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "-") return fallback;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(-999_999, Math.min(999_999, parsed));
}

function sanitizeIntInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9-]/g, "");
  if (!cleaned) return "";
  const isNeg = cleaned.startsWith("-");
  const digits = cleaned.replace(/-/g, "").slice(0, 6);
  return isNeg ? `-${digits}` : digits;
}

export default function FractionCalculatorApp() {
  const [leftWhole, setLeftWhole] = useState<string>(
    String(DEFAULT_FRACTION_INPUT.left.whole),
  );
  const [leftNum, setLeftNum] = useState<string>(
    String(DEFAULT_FRACTION_INPUT.left.numerator),
  );
  const [leftDen, setLeftDen] = useState<string>(
    String(DEFAULT_FRACTION_INPUT.left.denominator),
  );

  const [operator, setOperator] = useState<FractionOperator>(
    DEFAULT_FRACTION_INPUT.operator,
  );

  const [rightWhole, setRightWhole] = useState<string>(
    String(DEFAULT_FRACTION_INPUT.right.whole),
  );
  const [rightNum, setRightNum] = useState<string>(
    String(DEFAULT_FRACTION_INPUT.right.numerator),
  );
  const [rightDen, setRightDen] = useState<string>(
    String(DEFAULT_FRACTION_INPUT.right.denominator),
  );

  const [activeExample, setActiveExample] = useState<string | null>("mixed-add");
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateFraction({
        left: {
          whole: parseSignedInt(leftWhole, 0),
          numerator: parseSignedInt(leftNum, 0),
          denominator: parseSignedInt(leftDen, 0),
        },
        operator,
        right: {
          whole: parseSignedInt(rightWhole, 0),
          numerator: parseSignedInt(rightNum, 0),
          denominator: parseSignedInt(rightDen, 0),
        },
      }),
    [leftWhole, leftNum, leftDen, operator, rightWhole, rightNum, rightDen],
  );

  const handleExample = (exampleId: string) => {
    const example = FRACTION_EXAMPLES.find((ex) => ex.id === exampleId);
    if (!example) return;
    setLeftWhole(example.input.left.whole === 0 ? "" : String(example.input.left.whole));
    setLeftNum(String(example.input.left.numerator));
    setLeftDen(String(example.input.left.denominator));
    setOperator(example.input.operator);
    setRightWhole(example.input.right.whole === 0 ? "" : String(example.input.right.whole));
    setRightNum(String(example.input.right.numerator));
    setRightDen(String(example.input.right.denominator));
    setActiveExample(example.id);
    setCopied(false);
    track("generate_success", {
      generator: "fraction-calculator",
      action: "example",
      example: example.id,
    });
  };

  const handleSwap = () => {
    setLeftWhole(rightWhole);
    setLeftNum(rightNum);
    setLeftDen(rightDen);
    setRightWhole(leftWhole);
    setRightNum(leftNum);
    setRightDen(leftDen);
    setActiveExample(null);
    setCopied(false);
    track("generate_success", {
      generator: "fraction-calculator",
      action: "swap",
    });
  };

  const handleReset = () => {
    setLeftWhole(String(DEFAULT_FRACTION_INPUT.left.whole));
    setLeftNum(String(DEFAULT_FRACTION_INPUT.left.numerator));
    setLeftDen(String(DEFAULT_FRACTION_INPUT.left.denominator));
    setOperator(DEFAULT_FRACTION_INPUT.operator);
    setRightWhole(String(DEFAULT_FRACTION_INPUT.right.whole));
    setRightNum(String(DEFAULT_FRACTION_INPUT.right.numerator));
    setRightDen(String(DEFAULT_FRACTION_INPUT.right.denominator));
    setActiveExample("mixed-add");
    setCopied(false);
  };

  const handleCopyResult = async () => {
    const summary = formatFractionSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "fraction-calculator",
      operator,
    });
    track("generate_success", {
      generator: "fraction-calculator",
      action: "copy_result",
    });
  };

  // Pure SVG visual magnitude comparison bars
  const leftVal = result.valid
    ? result.leftImproper.num / result.leftImproper.den
    : 0;
  const rightVal = result.valid
    ? result.rightImproper.num / result.rightImproper.den
    : 0;
  const resVal = result.valid ? result.decimalValue : 0;
  const maxAbsVal = Math.max(
    1,
    Math.abs(leftVal),
    Math.abs(rightVal),
    Math.abs(resVal),
  );

  const svgBars = [
    {
      id: "left",
      label: `A (${result.leftImproper.label})`,
      value: leftVal,
      color: "#00e5ff",
    },
    {
      id: "right",
      label: `B (${result.rightImproper.label})`,
      value: rightVal,
      color: "#a78bfa",
    },
    {
      id: "result",
      label: `Result (${result.simplified.label})`,
      value: resVal,
      color: "#34d399",
    },
  ];

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-fraction-calculator-app
    >
      {/* 4 Quick Examples */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">4 Quick Worked Examples</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-fraction-swap
              onClick={handleSwap}
              className="text-xs text-[var(--neon-cyan)] hover:underline font-semibold"
            >
              ⇄ Swap A &amp; B
            </button>
            <button
              type="button"
              data-fraction-reset
              onClick={handleReset}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
            >
              Reset
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {FRACTION_EXAMPLES.map((example) => {
            const isActive = activeExample === example.id;
            return (
              <button
                key={example.id}
                type="button"
                data-fraction-example={example.id}
                aria-pressed={isActive}
                onClick={() => handleExample(example.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left border transition-all min-w-0 ${
                  isActive
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] shadow-[0_0_14px_rgba(0,229,255,0.16)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] hover:border-[var(--neon-cyan)]/50"
                }`}
              >
                <p className="text-xs sm:text-sm font-bold font-mono text-[var(--text-primary)] truncate">
                  {example.label}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  {example.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Fraction Expression Input Card */}
      <div className="glass-card p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
          {/* Operand A */}
          <div className="md:col-span-4 rounded-2xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-2.5 min-w-0">
            <div className="flex items-center justify-between">
              <span className="control-label">Fraction A</span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Whole optional
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-20 shrink-0 space-y-1">
                <label
                  htmlFor="frac-left-whole"
                  className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] text-center"
                >
                  Whole
                </label>
                <input
                  id="frac-left-whole"
                  data-fraction-left-whole
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={leftWhole}
                  onChange={(e) => {
                    setLeftWhole(sanitizeIntInput(e.target.value));
                    setActiveExample(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "fraction-calculator",
                      action: "input_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-2 py-3 text-center text-xl font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <input
                  id="frac-left-num"
                  aria-label="First fraction numerator"
                  data-fraction-left-num
                  type="text"
                  inputMode="numeric"
                  placeholder="Num"
                  value={leftNum}
                  onChange={(e) => {
                    setLeftNum(sanitizeIntInput(e.target.value));
                    setActiveExample(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "fraction-calculator",
                      action: "input_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <div className="h-0.5 w-full rounded-full bg-[var(--neon-cyan)]/60" />
                <input
                  id="frac-left-den"
                  aria-label="First fraction denominator"
                  data-fraction-left-den
                  type="text"
                  inputMode="numeric"
                  placeholder="Den"
                  value={leftDen}
                  onChange={(e) => {
                    setLeftDen(sanitizeIntInput(e.target.value));
                    setActiveExample(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "fraction-calculator",
                      action: "input_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          {/* Operator Selector */}
          <div className="md:col-span-3 flex flex-col items-center justify-center gap-2">
            <span className="control-label">Operation</span>
            <div
              role="group"
              aria-label="Fraction operator"
              className="grid grid-cols-4 md:grid-cols-2 gap-2 w-full max-w-[220px]"
            >
              {FRACTION_OPERATOR_OPTIONS.map((opt) => {
                const selected = operator === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-fraction-op={opt.id}
                    aria-pressed={selected}
                    aria-label={opt.label}
                    onClick={() => {
                      setOperator(opt.id);
                      setActiveExample(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "fraction-calculator",
                        action: "operator_change",
                        operator: opt.id,
                      });
                    }}
                    className={`rounded-xl py-2.5 text-xl font-extrabold border transition-all ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.2)] text-[var(--text-primary)] shadow-[0_0_14px_rgba(0,229,255,0.2)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt.symbol}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Operand B */}
          <div className="md:col-span-4 rounded-2xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-2.5 min-w-0">
            <div className="flex items-center justify-between">
              <span className="control-label">Fraction B</span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Whole optional
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-20 shrink-0 space-y-1">
                <label
                  htmlFor="frac-right-whole"
                  className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] text-center"
                >
                  Whole
                </label>
                <input
                  id="frac-right-whole"
                  data-fraction-right-whole
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={rightWhole}
                  onChange={(e) => {
                    setRightWhole(sanitizeIntInput(e.target.value));
                    setActiveExample(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "fraction-calculator",
                      action: "input_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-2 py-3 text-center text-xl font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <input
                  id="frac-right-num"
                  aria-label="Second fraction numerator"
                  data-fraction-right-num
                  type="text"
                  inputMode="numeric"
                  placeholder="Num"
                  value={rightNum}
                  onChange={(e) => {
                    setRightNum(sanitizeIntInput(e.target.value));
                    setActiveExample(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "fraction-calculator",
                      action: "input_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <div className="h-0.5 w-full rounded-full bg-violet-400/70" />
                <input
                  id="frac-right-den"
                  aria-label="Second fraction denominator"
                  data-fraction-right-den
                  type="text"
                  inputMode="numeric"
                  placeholder="Den"
                  value={rightDen}
                  onChange={(e) => {
                    setRightDen(sanitizeIntInput(e.target.value));
                    setActiveExample(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "fraction-calculator",
                      action: "input_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Inline Error Guard (Zero Denominator / Divide by Zero) */}
        {!result.valid && result.error && (
          <div
            data-fraction-error
            role="alert"
            className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200"
          >
            {result.error}
          </div>
        )}

        {/* Live Result Cards */}
        {result.valid && (
          <div className="space-y-4">
            {/* Primary Simplified Answer Banner */}
            <div className="rounded-2xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.06)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                  Simplified Answer · {result.equationDisplay}
                </p>
                <div className="flex flex-wrap items-baseline gap-3">
                  <p
                    data-fraction-simplified
                    className="text-3xl sm:text-5xl font-extrabold font-mono tabular-nums text-[var(--text-primary)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {result.simplified.label}
                  </p>
                  {result.mixed.label !== result.simplified.label && (
                    <span className="text-lg sm:text-2xl font-bold font-mono text-emerald-300 tabular-nums">
                      = {result.mixed.label}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--text-muted)] tabular-nums">
                  {result.gcd > 1
                    ? `Reduced from ${result.unsimplified.label} by GCD(${Math.abs(result.unsimplified.num)}, ${result.unsimplified.den}) = ${result.gcd}`
                    : `Already in lowest terms (GCD = 1)`}
                </p>
              </div>

              <button
                type="button"
                data-fraction-copy
                onClick={handleCopyResult}
                className="btn-neon px-5 py-2.5 text-xs sm:text-sm font-bold shrink-0"
              >
                {copied ? "✓ Copied Result!" : "Copy Result"}
              </button>
            </div>

            {/* 4 Equivalent Output Formats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Simplified Fraction
                </p>
                <p
                  data-fraction-card-simplified
                  className="mt-1 text-xl font-extrabold font-mono tabular-nums text-[var(--neon-cyan)] truncate"
                >
                  {result.simplified.label}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  Ratio: {result.simplified.fractionLabel}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] p-3.5 min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-emerald-300/90">
                  Mixed Number
                </p>
                <p
                  data-fraction-mixed
                  className="mt-1 text-xl font-extrabold font-mono tabular-nums text-emerald-300 truncate"
                >
                  {result.mixed.label}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  {result.mixed.hasWhole
                    ? result.mixed.num === 0
                      ? "Exact whole integer"
                      : "Whole + proper fraction"
                    : "Proper fraction (< 1)"}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Decimal Value
                </p>
                <p
                  data-fraction-decimal
                  className="mt-1 text-xl font-extrabold font-mono tabular-nums text-[var(--text-primary)] truncate"
                >
                  {result.isExactDecimal ? "" : "≈ "}
                  {result.decimalLabel}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  {result.isExactDecimal ? "Exact terminating" : "Rounded to 6 places"}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Percentage
                </p>
                <p
                  data-fraction-percentage
                  className="mt-1 text-xl font-extrabold font-mono tabular-nums text-amber-200 truncate"
                >
                  {result.percentageLabel}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  Decimal × 100
                </p>
              </div>
            </div>

            {/* Step-by-Step Solution */}
            <div
              data-fraction-steps
              className="rounded-2xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 sm:p-5 space-y-3"
            >
              <h2
                className="text-sm sm:text-base font-bold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Step-by-Step Solution ({result.steps.length} Steps)
              </h2>
              <ol className="space-y-2.5">
                {result.steps.map((step, idx) => (
                  <li
                    key={`${idx}-${step.title}`}
                    data-fraction-step={idx + 1}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5 space-y-1"
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[rgba(0,229,255,0.16)] text-[11px] font-bold text-[var(--neon-cyan)]">
                        {idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                        {step.title}
                      </p>
                    </div>
                    <p className="pl-7 font-mono text-xs sm:text-sm font-bold text-[var(--neon-cyan)] break-words">
                      {step.expression}
                    </p>
                    <p className="pl-7 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {step.explanation}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Pure SVG Magnitude Comparison Visual */}
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Visual Magnitude Comparison
                </span>
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  Absolute scale (0 → {maxAbsVal.toFixed(2)})
                </span>
              </div>
              <svg
                data-fraction-svg-visual
                viewBox="0 0 640 124"
                className="w-full h-auto block"
                role="img"
                aria-label={`Visual comparison of ${result.leftImproper.label}, ${result.rightImproper.label}, and result ${result.simplified.label}`}
              >
                {svgBars.map((bar, idx) => {
                  const y = 14 + idx * 36;
                  const trackX = 165;
                  const trackW = 390;
                  const fillW = Math.max(
                    3,
                    (Math.abs(bar.value) / maxAbsVal) * trackW,
                  );
                  return (
                    <g key={bar.id}>
                      <text
                        x={0}
                        y={y + 15}
                        fill="rgba(226,232,240,0.88)"
                        fontSize="12"
                        fontFamily="ui-monospace, SFMono-Regular, monospace"
                      >
                        {bar.label}
                      </text>
                      <rect
                        x={trackX}
                        y={y + 2}
                        width={trackW}
                        height={18}
                        rx={6}
                        fill="rgba(255,255,255,0.07)"
                      />
                      <rect
                        x={trackX}
                        y={y + 2}
                        width={fillW}
                        height={18}
                        rx={6}
                        fill={bar.color}
                        fillOpacity="0.88"
                      />
                      <text
                        x={trackX + trackW + 10}
                        y={y + 15}
                        fill="rgba(226,232,240,0.82)"
                        fontSize="12"
                        fontFamily="ui-monospace, SFMono-Regular, monospace"
                      >
                        {Number(bar.value.toFixed(3))}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

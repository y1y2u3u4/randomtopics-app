"use client";

import { useMemo, useState } from "react";
import {
  CONVERT_UNITS,
  ConvertUnit,
  INCH_EXAMPLES,
  INCH_OPERATORS,
  InchOperator,
  InchResult,
  PRECISIONS,
  Precision,
  calculateInches,
  convertToInches,
  formatInchSummary,
  round,
} from "@/lib/generators/inchesCalculator";
import { track } from "@/lib/track";

const GEN = "inches-calculator";

/**
 * Tape-measure strip: shows a 3-inch window around the result with 1/16 ticks
 * and a red hairline exactly where the answer lands.
 */
function Tape({ inches }: { inches: number }) {
  const value = Math.abs(inches);
  const start = Math.max(0, Math.floor(value) - 1);
  const span = 3;
  const W = 600;
  const px = W / span;
  const ticks = [];
  for (let i = 0; i <= span * 16; i += 1) {
    const x = i * (px / 16);
    const kind = i % 16 === 0 ? 44 : i % 8 === 0 ? 30 : i % 4 === 0 ? 22 : i % 2 === 0 ? 15 : 9;
    ticks.push(<line key={i} x1={x} y1={0} x2={x} y2={kind} stroke="#1a1408" strokeWidth={i % 16 === 0 ? 2 : 1} />);
  }
  const markX = (value - start) * px;
  return (
    <svg viewBox={`-8 -4 ${W + 16} 78`} className="w-full h-auto" role="img" aria-label={`Tape measure showing ${round(value, 4)} inches`}>
      <rect x={-8} y={-4} width={W + 16} height={70} rx={6} fill="#facc15" />
      <rect x={-8} y={58} width={W + 16} height={8} fill="#eab308" />
      {ticks}
      {Array.from({ length: span + 1 }, (_, i) => (
        <text key={i} x={i * px + (i === 0 ? 6 : i === span ? -6 : 0)} y={60} textAnchor={i === 0 ? "start" : i === span ? "end" : "middle"} fontSize="16" fontWeight="700" fill="#1a1408" fontFamily="ui-monospace, monospace">
          {start + i}
        </text>
      ))}
      <line x1={markX} y1={-4} x2={markX} y2={66} stroke="#dc2626" strokeWidth="2.5" />
      <circle cx={markX} cy={50} r="4" fill="#dc2626" />
    </svg>
  );
}

function ResultPanel({ result, precision, onCopy, copied }: { result: InchResult; precision: Precision; onCopy: () => void; copied: boolean }) {
  if (!result.valid) {
    return (
      <p className="text-sm text-amber-300" role="alert">
        {result.error}
      </p>
    );
  }
  const rows: [string, string][] = [
    ["Feet + inches", result.feetInches],
    ["Decimal inches", `${round(result.inches, 4)} in`],
    ["Feet", `${result.feetDecimal} ft`],
    ["Centimeters", `${result.cm} cm`],
    ["Millimeters", `${result.mm} mm`],
    ["Yards", `${result.yards} yd`],
  ];
  return (
    <div className="space-y-4" data-inches-result aria-live="polite">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">{result.expression} =</p>
          <p className="font-mono font-bold tabular-nums text-5xl leading-tight text-yellow-300" data-inches-tape>
            {result.tape.label}
          </p>
          {result.tape.rounded && (
            <p className="text-xs text-[var(--text-muted)]">
              Rounded to the nearest 1/{precision}&quot; tick · exact {round(result.inches, 4)}&quot; (
              {result.tape.error > 0 ? "+" : "−"}
              {round(Math.abs(result.tape.error), 4)}&quot;)
            </p>
          )}
        </div>
        <button
          type="button"
          data-inches-copy
          onClick={onCopy}
          className="rounded-lg bg-yellow-300/15 border border-yellow-300/40 px-3 py-1.5 text-xs font-semibold text-yellow-200 hover:bg-yellow-300/25"
        >
          {copied ? "Copied ✓" : "Copy result"}
        </button>
      </div>
      <Tape inches={result.inches} />
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {rows.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.5)] px-3 py-2">
            <dt className="text-[11px] text-[var(--text-muted)]">{k}</dt>
            <dd className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const inputClass =
  "w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-4 py-3 text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-yellow-300";

export default function InchesCalculatorApp() {
  const [mode, setMode] = useState<"math" | "convert">("math");
  const [a, setA] = useState("5 3/8");
  const [b, setB] = useState("2 7/16");
  const [operator, setOperator] = useState<InchOperator>("add");
  const [precision, setPrecision] = useState<Precision>(16);
  const [convertRaw, setConvertRaw] = useState("30");
  const [unit, setUnit] = useState<ConvertUnit>("cm");
  const [copied, setCopied] = useState(false);
  const [activeExample, setActiveExample] = useState<string | null>("trim");

  const op = INCH_OPERATORS.find((o) => o.id === operator) ?? INCH_OPERATORS[0];
  const result = useMemo(
    () =>
      mode === "math"
        ? calculateInches({ a, operator, b, precision })
        : convertToInches(convertRaw, unit, precision),
    [mode, a, operator, b, precision, convertRaw, unit],
  );

  const edited = (action: string) => {
    setCopied(false);
    setActiveExample(null);
    track("generate_success", { generator: GEN, action });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(formatInchSummary(result));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
    track("copy_result", { generator: GEN, mode });
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5" data-inches-calculator-app>
      <div className="glass-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Mode" className="inline-grid grid-cols-2 rounded-full border border-white/15 p-1 bg-[rgba(8,8,15,0.6)]">
            {(
              [
                ["math", "Inch math"],
                ["convert", "Convert to inches"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                role="tab"
                type="button"
                data-inches-mode={id}
                aria-selected={mode === id}
                onClick={() => {
                  setMode(id);
                  setCopied(false);
                  track("generate_success", { generator: GEN, action: `mode_${id}` });
                }}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
                  mode === id ? "bg-yellow-300 text-black" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs" role="group" aria-label="Fraction precision">
            <span className="text-[var(--text-muted)] mr-1">Round to</span>
            {PRECISIONS.map((p) => (
              <button
                key={p}
                type="button"
                data-inches-precision={p}
                aria-pressed={precision === p}
                onClick={() => {
                  setPrecision(p);
                  setCopied(false);
                }}
                className={`px-2 py-1 rounded-md border font-mono ${
                  precision === p ? "border-yellow-300 bg-yellow-300/15 text-yellow-200" : "border-white/15 text-[var(--text-secondary)]"
                }`}
              >
                1/{p}
              </button>
            ))}
          </div>
        </div>

        {mode === "math" ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
              <label className="space-y-1 min-w-0">
                <span className="control-label block">Length A</span>
                <input
                  data-inches-a
                  type="text"
                  value={a}
                  onChange={(e) => {
                    setA(e.target.value.slice(0, 24));
                    edited("input_change");
                  }}
                  placeholder={'5 3/8 or 2\' 4"'}
                  className={inputClass}
                />
              </label>
              <div role="group" aria-label="Operation" className="grid grid-cols-4 gap-1.5 md:pb-1">
                {INCH_OPERATORS.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    data-inches-op={o.id}
                    aria-label={o.label}
                    aria-pressed={operator === o.id}
                    onClick={() => {
                      setOperator(o.id);
                      if (o.operand === "number" && op.operand === "length") setB(o.id === "divide" ? "2" : "3");
                      if (o.operand === "length" && op.operand === "number") setB("2 7/16");
                      edited("operator");
                    }}
                    className={`w-11 h-11 rounded-xl border text-xl font-bold ${
                      operator === o.id ? "border-yellow-300 bg-yellow-300 text-black" : "border-white/15 text-[var(--text-primary)] hover:border-white/40"
                    }`}
                  >
                    {o.symbol}
                  </button>
                ))}
              </div>
              <label className="space-y-1 min-w-0">
                <span className="control-label block">{op.operand === "length" ? "Length B" : "By number"}</span>
                <input
                  data-inches-b
                  type="text"
                  value={b}
                  onChange={(e) => {
                    setB(e.target.value.slice(0, 24));
                    edited("input_change");
                  }}
                  placeholder={op.operand === "length" ? "2 7/16" : "5"}
                  className={inputClass}
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-[var(--text-muted)] mr-1">Try:</span>
              {INCH_EXAMPLES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  data-inches-example={ex.id}
                  onClick={() => {
                    setA(ex.input.a);
                    setB(ex.input.b);
                    setOperator(ex.input.operator);
                    setActiveExample(ex.id);
                    setCopied(false);
                    track("generate_success", { generator: GEN, action: "example", example: ex.id });
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-mono ${
                    activeExample === ex.id ? "border-yellow-300 text-yellow-200" : "border-white/15 text-[var(--text-secondary)] hover:border-white/40"
                  }`}
                >
                  {ex.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Type lengths the way you&apos;d say them: 5 3/8, 5-3/8, 0.75, 2&apos; 4 1/2&quot;, 2ft 4in, or metric like 5 cm. × and ÷ take a plain number (3, 1.5, 1/2).
            </p>
          </>
        ) : (
          <div className="grid grid-cols-[1fr_auto] gap-3 items-end">
            <label className="space-y-1 min-w-0">
              <span className="control-label block">Value</span>
              <input
                data-inches-convert
                type="text"
                inputMode="decimal"
                value={convertRaw}
                onChange={(e) => {
                  setConvertRaw(e.target.value.replace(/[^0-9./-]/g, "").slice(0, 14));
                  edited("convert_change");
                }}
                className={inputClass}
              />
            </label>
            <select
              data-inches-unit
              value={unit}
              onChange={(e) => {
                setUnit(e.target.value as ConvertUnit);
                edited("convert_unit");
              }}
              className="rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-[0.95rem] text-[var(--text-primary)]"
            >
              {CONVERT_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="rounded-2xl border border-white/10 bg-[rgba(8,8,15,0.6)] p-4 sm:p-5">
          <ResultPanel result={result} precision={precision} onCopy={copy} copied={copied} />
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  CPI_MAX_YEAR,
  CPI_MIN_YEAR,
  DEFAULT_FORECAST_INPUT,
  DEFAULT_INFLATION_INPUT,
  FORECAST_RATE_CHIPS,
  INFLATION_DISCLAIMER,
  INFLATION_PRESETS,
  InflationMode,
  calculateInflation,
  formatInflationSummary,
  formatInflationUsd,
  formatSignedPercent,
} from "@/lib/generators/inflationCalculator";
import { track } from "@/lib/track";

function parseNumber(raw: string): number {
  const cleaned = raw.replace(/[^0-9.-]/g, "");
  if (!cleaned || cleaned === "-" || cleaned === ".") return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parsePositive(raw: string): number {
  const v = parseNumber(raw);
  return v >= 0 ? v : 0;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

const ALL_CPI_YEARS: number[] = [];
for (let y = CPI_MAX_YEAR; y >= CPI_MIN_YEAR; y--) ALL_CPI_YEARS.push(y);

export default function InflationCalculatorApp() {
  const [mode, setMode] = useState<InflationMode>("historical");
  const [amountInput, setAmountInput] = useState<string>(
    String(DEFAULT_INFLATION_INPUT.amount),
  );
  const [startYear, setStartYear] = useState<number>(
    DEFAULT_INFLATION_INPUT.startYear,
  );
  const [endYear, setEndYear] = useState<number>(DEFAULT_INFLATION_INPUT.endYear);
  const [forecastRateInput, setForecastRateInput] = useState<string>(
    String(DEFAULT_FORECAST_INPUT.annualInflationPercent),
  );
  const [forecastYearsInput, setForecastYearsInput] = useState<string>(
    String(DEFAULT_FORECAST_INPUT.years),
  );
  const [activePreset, setActivePreset] = useState<string | null>("since-2000");
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const amount = parsePositive(amountInput);
    if (mode === "historical") {
      return calculateInflation({
        mode: "historical",
        amount,
        startYear,
        endYear,
      });
    }
    return calculateInflation({
      mode: "forecast",
      amount,
      annualInflationPercent: parseNumber(forecastRateInput),
      years: parsePositive(forecastYearsInput),
      baseYear: CPI_MAX_YEAR,
    });
  }, [mode, amountInput, startYear, endYear, forecastRateInput, forecastYearsInput]);

  const applyPreset = (presetId: string) => {
    const preset = INFLATION_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setMode(preset.input.mode);
    setAmountInput(String(preset.input.amount));
    if (preset.input.mode === "historical") {
      setStartYear(preset.input.startYear);
      setEndYear(preset.input.endYear);
    } else {
      setForecastRateInput(String(preset.input.annualInflationPercent));
      setForecastYearsInput(String(preset.input.years));
    }
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "inflation-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleSwapYears = () => {
    setStartYear(endYear);
    setEndYear(startYear);
    setActivePreset(null);
    setCopied(false);
  };

  const handleReset = () => {
    setMode("historical");
    setAmountInput(String(DEFAULT_INFLATION_INPUT.amount));
    setStartYear(DEFAULT_INFLATION_INPUT.startYear);
    setEndYear(DEFAULT_INFLATION_INPUT.endYear);
    setForecastRateInput(String(DEFAULT_FORECAST_INPUT.annualInflationPercent));
    setForecastYearsInput(String(DEFAULT_FORECAST_INPUT.years));
    setActivePreset("since-2000");
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const summary = formatInflationSummary(result);
    const ok = await copyText(summary);
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", {
      generator: "inflation-calculator",
      mode,
    });
    track("generate_success", {
      generator: "inflation-calculator",
      action: "copy_summary",
    });
  };

  // Sample timeline for readable table when span > 15 years
  const tableRows = useMemo(() => {
    const tl = result.timeline;
    if (tl.length <= 15) return tl;
    const step = tl.length <= 40 ? 2 : tl.length <= 75 ? 5 : 10;
    return tl.filter((pt, i) => i === 0 || i === tl.length - 1 || pt.year % step === 0);
  }, [result.timeline]);

  // Pure SVG Purchasing Power Trajectory Chart (fixed viewBox => 0 CLS)
  const chartW = 640;
  const chartH = 215;
  const padL = 62;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const pts = result.timeline;
  const maxVal = Math.max(
    1,
    result.amount,
    ...pts.map((p) => Math.max(p.equivalentCost, p.purchasingPowerOfCash)),
  );
  const xForIdx = (idx: number) =>
    pts.length <= 1 ? padL : padL + (idx / (pts.length - 1)) * plotW;
  const yForVal = (val: number) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

  const equivPath = pts
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForIdx(i).toFixed(1)},${yForVal(pt.equivalentCost).toFixed(1)}`,
    )
    .join(" ");

  const powerPath = pts
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForIdx(i).toFixed(1)},${yForVal(pt.purchasingPowerOfCash).toFixed(1)}`,
    )
    .join(" ");

  const xLabelIndices =
    pts.length <= 1
      ? [0]
      : [...new Set([0, Math.floor((pts.length - 1) * 0.25), Math.floor((pts.length - 1) * 0.5), Math.floor((pts.length - 1) * 0.75), pts.length - 1])];

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-inflation-calculator-app
    >
      {/* Quick Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick US Inflation Scenarios</span>
          <button
            type="button"
            data-inflation-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {INFLATION_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-inflation-preset={preset.id}
                aria-pressed={isActive}
                onClick={() => applyPreset(preset.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left border transition-all min-w-0 ${
                  isActive
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] shadow-[0_0_14px_rgba(0,229,255,0.16)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] hover:border-[var(--neon-cyan)]/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {preset.label}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--neon-cyan)] shrink-0">
                    {preset.badge}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1 leading-snug">
                  {preset.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Input + Result Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Mode Toggle + Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/10">
            <button
              type="button"
              data-inflation-mode="historical"
              aria-pressed={mode === "historical"}
              onClick={() => {
                setMode("historical");
                setActivePreset(null);
              }}
              className={`rounded-lg py-2 px-2.5 text-xs font-bold transition-all ${
                mode === "historical"
                  ? "bg-[rgba(0,229,255,0.18)] text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/50"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent"
              }`}
            >
              Historical CPI (1913–2026)
            </button>
            <button
              type="button"
              data-inflation-mode="forecast"
              aria-pressed={mode === "forecast"}
              onClick={() => {
                setMode("forecast");
                setActivePreset(null);
              }}
              className={`rounded-lg py-2 px-2.5 text-xs font-bold transition-all ${
                mode === "forecast"
                  ? "bg-[rgba(0,229,255,0.18)] text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/50"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent"
              }`}
            >
              Future Forecast (%)
            </button>
          </div>

          {/* Dollar Amount */}
          <div className="space-y-1.5">
            <label htmlFor="inf-amount" className="control-label block">
              US Dollar Amount ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="inf-amount"
                data-inflation-input="amount"
                type="number"
                inputMode="decimal"
                min={1}
                step={10}
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {mode === "historical" ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="inf-start-year" className="control-label block">
                    Start Year
                  </label>
                  <select
                    id="inf-start-year"
                    data-inflation-input="startYear"
                    value={startYear}
                    onChange={(e) => {
                      setStartYear(Number(e.target.value));
                      setActivePreset(null);
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  >
                    {ALL_CPI_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="inf-end-year" className="control-label block">
                    End Year
                  </label>
                  <select
                    id="inf-end-year"
                    data-inflation-input="endYear"
                    value={endYear}
                    onChange={(e) => {
                      setEndYear(Number(e.target.value));
                      setActivePreset(null);
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  >
                    {ALL_CPI_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                data-inflation-swap
                onClick={handleSwapYears}
                className="w-full rounded-xl border border-white/15 bg-[rgba(8,8,15,0.55)] hover:border-[var(--neon-cyan)]/50 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] transition-colors"
              >
                ⇄ Swap Years ({startYear} ↔ {endYear})
              </button>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <label htmlFor="inf-forecast-rate" className="control-label block">
                  Expected Annual Inflation Rate (%)
                </label>
                <div className="relative">
                  <input
                    id="inf-forecast-rate"
                    data-inflation-input="forecastRate"
                    type="number"
                    inputMode="decimal"
                    min={-10}
                    max={30}
                    step={0.1}
                    value={forecastRateInput}
                    onChange={(e) => {
                      setForecastRateInput(e.target.value);
                      setActivePreset(null);
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                    %
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {FORECAST_RATE_CHIPS.map((chip) => {
                    const selected = Math.abs(parseNumber(forecastRateInput) - chip.rate) < 0.01;
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => {
                          setForecastRateInput(String(chip.rate));
                          setActivePreset(null);
                        }}
                        className={`rounded-lg px-2 py-1 text-xs font-mono border transition-colors ${
                          selected
                            ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                            : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="inf-forecast-years" className="control-label">
                    Forecast Horizon (Years)
                  </label>
                  <span className="text-xs font-mono text-[var(--neon-cyan)]">
                    {Math.max(1, Math.min(50, Math.round(parsePositive(forecastYearsInput) || 10)))}{" "}
                    yrs ({CPI_MAX_YEAR} →{" "}
                    {CPI_MAX_YEAR +
                      Math.max(1, Math.min(50, Math.round(parsePositive(forecastYearsInput) || 10)))}
                    )
                  </span>
                </div>
                <input
                  id="inf-forecast-years"
                  data-inflation-input="forecastYears"
                  type="range"
                  min={1}
                  max={50}
                  step={1}
                  value={Math.max(1, Math.min(50, Math.round(parsePositive(forecastYearsInput) || 10)))}
                  onChange={(e) => {
                    setForecastYearsInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full accent-[var(--neon-cyan)]"
                />
              </div>
            </>
          )}
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          {!result.valid ? (
            <div className="glass-card p-6 border border-amber-400/40 text-amber-200 text-sm">
              {result.error}
            </div>
          ) : (
            <>
              <div className="glass-card p-5 sm:p-6 space-y-4" data-inflation-result>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                      {formatInflationUsd(result.amount)} in {result.startYear} equals in{" "}
                      {result.endYear}
                    </p>
                    <p
                      className="text-3xl sm:text-4xl font-extrabold gradient-text mt-1 tabular-nums"
                      style={{ fontFamily: "var(--font-display)" }}
                      data-inflation-equivalent
                    >
                      {formatInflationUsd(result.equivalentAmount)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2 text-right shrink-0">
                    <p className="text-[11px] uppercase tracking-wider text-amber-200/80">
                      Cumulative Inflation
                    </p>
                    <p
                      className="text-lg font-extrabold font-mono text-amber-300 tabular-nums"
                      data-inflation-cumulative
                    >
                      {formatSignedPercent(result.cumulativeInflationPercent, 1)}
                    </p>
                  </div>
                </div>

                {/* 4 Metric Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Purchasing Power Lost
                    </p>
                    <p
                      className="text-sm sm:text-base font-bold font-mono text-rose-300 mt-0.5 tabular-nums"
                      data-inflation-loss
                    >
                      {result.purchasingPowerLossPercent.toFixed(1)}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Real Value of Cash
                    </p>
                    <p className="text-sm sm:text-base font-bold font-mono text-[var(--neon-cyan)] mt-0.5 tabular-nums">
                      {formatInflationUsd(result.purchasingPowerRemaining)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Avg. Annual Rate
                    </p>
                    <p className="text-sm sm:text-base font-bold font-mono text-[var(--text-primary)] mt-0.5 tabular-nums">
                      {result.averageAnnualRatePercent.toFixed(2)}%/yr
                    </p>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Price Multiplier
                    </p>
                    <p className="text-sm sm:text-base font-bold font-mono text-emerald-300 mt-0.5 tabular-nums">
                      {result.multiplier.toFixed(2)}×
                    </p>
                  </div>
                </div>

                {/* CPI Context Strip */}
                <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.45)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                  <span>
                    CPI-U Index:{" "}
                    <strong className="font-mono text-[var(--text-primary)]">
                      {result.startCpi.toFixed(1)}
                    </strong>{" "}
                    ({result.startYear}) →{" "}
                    <strong className="font-mono text-[var(--neon-cyan)]">
                      {result.endCpi.toFixed(1)}
                    </strong>{" "}
                    ({result.endYear})
                  </span>
                  <span className="font-mono text-[var(--text-muted)]">
                    Span: {result.yearSpan} {result.yearSpan === 1 ? "yr" : "yrs"}
                  </span>
                </div>

                {/* Copy Summary */}
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    data-inflation-copy
                    onClick={handleCopySummary}
                    className="btn-primary text-xs sm:text-sm px-4 py-2"
                  >
                    {copied ? "Copied Summary!" : "Copy Summary"}
                  </button>
                </div>
              </div>

              {/* Pure SVG Purchasing Power Chart */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Equivalent Cost vs. Cash Purchasing Power
                  </h3>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-amber-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      Equivalent Cost
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[var(--neon-cyan)]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--neon-cyan)]" />
                      Cash Purchasing Power
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Line chart of inflation-adjusted equivalent cost and shrinking cash purchasing power"
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                    const val = maxVal * t;
                    const y = yForVal(val);
                    return (
                      <g key={t}>
                        <line
                          x1={padL}
                          x2={chartW - padR}
                          y1={y}
                          y2={y}
                          stroke="rgba(255,255,255,0.08)"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          fill="rgba(255,255,255,0.55)"
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {val >= 1000
                            ? `$${(val / 1000).toFixed(1)}k`
                            : `$${Math.round(val)}`}
                        </text>
                      </g>
                    );
                  })}
                  {xLabelIndices.map((idx) => (
                    <text
                      key={idx}
                      x={xForIdx(idx)}
                      y={chartH - 10}
                      textAnchor="middle"
                      fill="rgba(255,255,255,0.55)"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {pts[idx]?.year}
                    </text>
                  ))}
                  {pts.length > 1 && (
                    <>
                      <path
                        d={equivPath}
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={powerPath}
                        fill="none"
                        stroke="#00e5ff"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </>
                  )}
                </svg>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Timeline Breakdown Table */}
      {result.valid && tableRows.length > 0 && (
        <div className="glass-card p-5 space-y-3" data-inflation-timeline-table>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {mode === "historical"
                ? `Historical US CPI-U Timeline (${result.startYear} → ${result.endYear})`
                : `Projected Inflation Timeline (${result.startYear} → ${result.endYear})`}
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
              Base: 1982–84 = 100
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse tabular-nums">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Year</th>
                  <th className="py-2 pr-3">CPI-U Index</th>
                  <th className="py-2 pr-3">Equivalent Cost</th>
                  <th className="py-2 pr-3">Cash Value</th>
                  <th className="py-2">Cum. Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {tableRows.map((row) => (
                  <tr key={row.year}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.year}
                    </td>
                    <td className="py-2 pr-3 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                      {row.cpiIndex.toFixed(1)}
                    </td>
                    <td className="py-2 pr-3 font-mono text-amber-300 whitespace-nowrap">
                      {formatInflationUsd(row.equivalentCost)}
                    </td>
                    <td className="py-2 pr-3 font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                      {formatInflationUsd(row.purchasingPowerOfCash)}
                    </td>
                    <td className="py-2 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                      {formatSignedPercent(row.cumulativeInflationPercent, 1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            {INFLATION_DISCLAIMER}
          </p>
        </div>
      )}
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  CAGR_DISCLAIMER,
  CAGR_PRESETS,
  type CagrMode,
  DEFAULT_CAGR_INPUT,
  calculateCagr,
  formatCagrSummary,
  formatSignedPercent,
  formatUsd,
} from "@/lib/generators/cagrCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function parseSigned(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "-") return 0;
  const parsed = Number.parseFloat(trimmed.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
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

const YEAR_CHIPS = [3, 5, 10, 15, 20, 30];
const RATE_CHIPS = [6, 8, 10, 12, 15, 20];

export default function CagrCalculatorApp() {
  const [mode, setMode] = useState<CagrMode>(DEFAULT_CAGR_INPUT.mode);
  const [beginningInput, setBeginningInput] = useState<string>(
    String(DEFAULT_CAGR_INPUT.beginningValue),
  );
  const [endingInput, setEndingInput] = useState<string>(
    String(DEFAULT_CAGR_INPUT.endingValue),
  );
  const [cagrInput, setCagrInput] = useState<string>(
    String(DEFAULT_CAGR_INPUT.cagrPercent),
  );
  const [yearsInput, setYearsInput] = useState<string>(
    String(DEFAULT_CAGR_INPUT.years),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    CAGR_PRESETS[0].id,
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateCagr({
        mode,
        beginningValue: parseNonNegative(beginningInput),
        endingValue: parseNonNegative(endingInput),
        cagrPercent: parseSigned(cagrInput),
        years: parseNonNegative(yearsInput),
      }),
    [mode, beginningInput, endingInput, cagrInput, yearsInput],
  );

  const applyPreset = (presetId: string) => {
    const preset = CAGR_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setMode(preset.input.mode);
    setBeginningInput(String(preset.input.beginningValue));
    setEndingInput(String(preset.input.endingValue));
    setCagrInput(String(preset.input.cagrPercent));
    setYearsInput(String(preset.input.years));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "cagr-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleModeSwitch = (nextMode: CagrMode) => {
    if (nextMode === mode) return;
    if (nextMode === "project-ending" && result.valid) {
      setCagrInput(Number(result.cagrPercent.toFixed(2)).toString());
    } else if (nextMode === "solve-cagr" && result.valid) {
      setEndingInput(Number(result.endingValue.toFixed(2)).toString());
    }
    setMode(nextMode);
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "cagr-calculator",
      action: "switch_mode",
      mode: nextMode,
    });
  };

  const handleReset = () => {
    applyPreset(CAGR_PRESETS[0].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatCagrSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "cagr-calculator" });
    track("generate_success", {
      generator: "cagr-calculator",
      action: "copy_summary",
    });
  };

  // Pure SVG trajectory points (Year 0 + schedule rows)
  const chartPoints = useMemo(() => {
    if (!result.valid || result.schedule.length === 0) return [];
    const pts = [
      { year: 0, value: result.beginningValue },
      ...result.schedule.map((row) => ({ year: row.year, value: row.endValue })),
    ];
    const maxVal = Math.max(...pts.map((p) => p.value), 1);
    const minVal = Math.min(...pts.map((p) => p.value), 0);
    const range = Math.max(maxVal - minVal, 1);
    const width = 560;
    const height = 160;
    const padX = 28;
    const padY = 18;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;
    return pts.map((p, idx) => {
      const x =
        pts.length === 1
          ? padX
          : padX + (idx / (pts.length - 1)) * innerW;
      const y = padY + innerH - ((p.value - minVal) / range) * innerH;
      return { ...p, x, y };
    });
  }, [result]);

  const polylineStr = chartPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const areaStr =
    chartPoints.length >= 2
      ? `${chartPoints[0].x.toFixed(1)},142 ${polylineStr} ${chartPoints[chartPoints.length - 1].x.toFixed(1)},142`
      : "";

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-cagr-app
    >
      {/* 3 Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Growth &amp; Forecast Presets</span>
          <button
            type="button"
            data-cagr-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {CAGR_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-cagr-preset={preset.id}
                aria-pressed={isActive}
                onClick={() => applyPreset(preset.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left border transition-all min-w-0 ${
                  isActive
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] shadow-[0_0_14px_rgba(0,229,255,0.16)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] hover:border-[var(--neon-cyan)]/50"
                }`}
              >
                <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {preset.label}
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1 leading-snug">
                  {preset.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Dual-Mode Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <div className="space-y-2">
            <span className="control-label block">Calculation Mode</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                data-cagr-mode="solve-cagr"
                aria-pressed={mode === "solve-cagr"}
                onClick={() => handleModeSwitch("solve-cagr")}
                className={`rounded-xl px-3 py-2.5 text-left border transition-colors ${
                  mode === "solve-cagr"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <div className="text-xs font-bold">Start + End → CAGR %</div>
                <div className="text-[11px] opacity-80">Solve growth rate</div>
              </button>
              <button
                type="button"
                data-cagr-mode="project-ending"
                aria-pressed={mode === "project-ending"}
                onClick={() => handleModeSwitch("project-ending")}
                className={`rounded-xl px-3 py-2.5 text-left border transition-colors ${
                  mode === "project-ending"
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-100"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <div className="text-xs font-bold">Start + CAGR → Future</div>
                <div className="text-[11px] opacity-80">Forecast ending value</div>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cagr-beginning" className="control-label block">
              Beginning Value ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="cagr-beginning"
                data-cagr-input="beginningValue"
                type="number"
                inputMode="decimal"
                min={0}
                step={500}
                value={beginningInput}
                onChange={(e) => {
                  setBeginningInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {mode === "solve-cagr" ? (
            <div className="space-y-1.5">
              <label htmlFor="cagr-ending" className="control-label block">
                Ending Value ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="cagr-ending"
                  data-cagr-input="endingValue"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={500}
                  value={endingInput}
                  onChange={(e) => {
                    setEndingInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="cagr-rate" className="control-label block">
                Expected Annual CAGR (%)
              </label>
              <div className="relative">
                <input
                  id="cagr-rate"
                  data-cagr-input="cagrPercent"
                  type="number"
                  inputMode="decimal"
                  min={-99}
                  max={500}
                  step={0.5}
                  value={cagrInput}
                  onChange={(e) => {
                    setCagrInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-9 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-emerald-400"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  %
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {RATE_CHIPS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => {
                      setCagrInput(String(rate));
                      setActivePreset(null);
                    }}
                    className="rounded-lg px-2.5 py-1 text-xs font-mono border border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-emerald-400/50 transition-colors"
                  >
                    {rate}%
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="cagr-years" className="control-label block">
              Number of Years (1–60)
            </label>
            <input
              id="cagr-years"
              data-cagr-input="years"
              type="number"
              inputMode="decimal"
              min={0.5}
              max={60}
              step={1}
              value={yearsInput}
              onChange={(e) => {
                setYearsInput(e.target.value);
                setActivePreset(null);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {YEAR_CHIPS.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setYearsInput(String(yr));
                    setActivePreset(null);
                  }}
                  className="rounded-lg px-2.5 py-1 text-xs font-mono border border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                >
                  {yr}y
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.5)] p-3.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
            <div className="font-semibold text-[var(--text-primary)]">
              Active Formula
            </div>
            {mode === "solve-cagr" ? (
              <p className="font-mono text-[11px] text-[var(--neon-cyan)]">
                CAGR = ((Ending ÷ Beginning)^(1 ÷ Years) − 1) × 100
              </p>
            ) : (
              <p className="font-mono text-[11px] text-emerald-300">
                Ending Value = Beginning × (1 + CAGR ÷ 100)^Years
              </p>
            )}
          </div>
        </div>

        {/* Right: Results Dashboard + SVG Curve + Year-by-Year Schedule */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card p-5 sm:p-6 space-y-5">
            {!result.valid && result.error && (
              <div
                role="alert"
                className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200"
              >
                {result.error}
              </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="control-label block">
                  {mode === "solve-cagr"
                    ? "Compound Annual Growth Rate (CAGR)"
                    : "Projected Ending Value"}
                </span>
                <div
                  className={`text-3xl sm:text-4xl font-extrabold font-mono mt-1 tabular-nums ${
                    result.isDecline
                      ? "text-rose-300"
                      : mode === "project-ending"
                        ? "text-emerald-300"
                        : "text-[var(--neon-cyan)]"
                  }`}
                  data-cagr-primary
                >
                  {!result.valid
                    ? "—"
                    : mode === "solve-cagr"
                      ? formatSignedPercent(result.cagrPercent)
                      : formatUsd(result.endingValue)}
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {result.valid
                    ? `${formatUsd(result.beginningValue)} → ${formatUsd(result.endingValue)} over ${result.years} ${result.years === 1 ? "year" : "years"} (${formatSignedPercent(result.cagrPercent)}/yr)`
                    : "Enter values to calculate CAGR and schedule"}
                </p>
              </div>
              <button
                type="button"
                data-cagr-copy
                onClick={handleCopySummary}
                disabled={!result.valid}
                className="rounded-xl px-4 py-2 text-xs font-semibold border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.22)] transition-colors disabled:opacity-40"
              >
                {copied ? "Copied Summary ✓" : "Copy Summary"}
              </button>
            </div>

            {/* 3 KPI Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-emerald-300">
                  Total Dollar Growth
                </div>
                <div
                  className={`text-lg font-bold font-mono mt-1 ${
                    result.isDecline ? "text-rose-300" : "text-emerald-300"
                  }`}
                  data-cagr-total-gain
                >
                  {result.valid
                    ? `${result.totalGain > 0 ? "+" : ""}${formatUsd(result.totalGain)}`
                    : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {result.valid
                    ? `${formatSignedPercent(result.totalGrowthPercent)} cumulative`
                    : "—"}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Growth Multiple
                </div>
                <div
                  className="text-lg font-bold font-mono text-amber-300 mt-1"
                  data-cagr-multiple
                >
                  {result.valid ? `${result.growthMultiple.toFixed(2)}×` : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Ending ÷ Beginning
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Doubling Time
                </div>
                <div
                  className="text-lg font-bold font-mono text-[var(--text-primary)] mt-1"
                  data-cagr-doubling
                >
                  {result.valid && result.doublingYears !== null
                    ? `${result.doublingYears.toFixed(1)} yrs`
                    : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Exact ln(2) ÷ ln(1 + r)
                </div>
              </div>
            </div>

            {/* Pure SVG Compound Growth Trajectory */}
            {result.valid && chartPoints.length >= 2 && (
              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span className="font-semibold uppercase tracking-wider">
                    Compound Growth Trajectory (Year 0 → Year {result.years})
                  </span>
                  <span className="font-mono text-[var(--neon-cyan)]">
                    {formatUsd(result.beginningValue, 0)} →{" "}
                    {formatUsd(result.endingValue, 0)}
                  </span>
                </div>
                <svg
                  viewBox="0 0 560 160"
                  role="img"
                  aria-label="Compound annual growth curve from Year 0 to Ending Value"
                  className="w-full h-auto block"
                  data-cagr-chart
                >
                  <defs>
                    <linearGradient id="cagrFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <line
                    x1="28"
                    y1="142"
                    x2="532"
                    y2="142"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1"
                  />
                  <polygon points={areaStr} fill="url(#cagrFill)" />
                  <polyline
                    fill="none"
                    stroke={result.isDecline ? "#fda4af" : "#00e5ff"}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={polylineStr}
                  />
                  {chartPoints.length <= 25 &&
                    chartPoints.map((pt) => (
                      <circle
                        key={pt.year}
                        cx={pt.x}
                        cy={pt.y}
                        r="3"
                        fill={result.isDecline ? "#fda4af" : "#34d399"}
                      />
                    ))}
                </svg>
              </div>
            )}

            {/* Year-by-Year Compounding Schedule */}
            {result.valid && result.schedule.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Year-by-Year Compounding Table ({result.schedule.length}{" "}
                    {result.schedule.length === 1 ? "Period" : "Periods"})
                  </span>
                  <span className="text-[11px] font-mono text-emerald-300">
                    {formatSignedPercent(result.cagrPercent)} / yr
                  </span>
                </div>
                <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-lg border border-white/10">
                  <table
                    className="w-full text-xs border-collapse tabular-nums"
                    data-cagr-schedule-table
                  >
                    <thead className="sticky top-0 bg-[rgba(12,12,24,0.96)]">
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 px-2.5">Period</th>
                        <th className="py-2 px-2.5 text-right">Start Value</th>
                        <th className="py-2 px-2.5 text-right">Annual Growth</th>
                        <th className="py-2 px-2.5 text-right">End Value</th>
                        <th className="py-2 px-2.5 text-right">Total Return</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      {result.schedule.map((row) => (
                        <tr key={row.year} className="hover:bg-white/[0.03]">
                          <td className="py-1.5 px-2.5 font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                            {row.label}
                          </td>
                          <td className="py-1.5 px-2.5 text-right text-[var(--text-secondary)]">
                            {formatUsd(row.startValue)}
                          </td>
                          <td
                            className={`py-1.5 px-2.5 text-right ${
                              row.annualGrowth < 0
                                ? "text-rose-300"
                                : "text-emerald-300"
                            }`}
                          >
                            {row.annualGrowth >= 0 ? "+" : ""}
                            {formatUsd(row.annualGrowth)}
                          </td>
                          <td className="py-1.5 px-2.5 text-right font-semibold text-[var(--text-primary)]">
                            {formatUsd(row.endValue)}
                          </td>
                          <td className="py-1.5 px-2.5 text-right text-amber-200">
                            {formatSignedPercent(row.cumulativeReturnPercent, 1)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1 border-t border-white/10">
              {CAGR_DISCLAIMER}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

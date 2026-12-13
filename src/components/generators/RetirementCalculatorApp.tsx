"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_RETIREMENT_INPUT,
  RETIREMENT_DISCLAIMER,
  RETIREMENT_PRESETS,
  buildRetirementCsv,
  calculateRetirement,
  formatRetirementCompactUsd,
  formatRetirementSummary,
  formatRetirementUsd,
} from "@/lib/generators/retirementCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function parseAge(raw: string, fallback: number, min: number, max: number): number {
  const cleaned = raw.replace(/[^0-9]/g, "");
  if (!cleaned) return fallback;
  const parsed = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function triggerCsvDownload(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function RetirementCalculatorApp() {
  const [currentAgeInput, setCurrentAgeInput] = useState<string>(
    String(DEFAULT_RETIREMENT_INPUT.currentAge),
  );
  const [retirementAgeInput, setRetirementAgeInput] = useState<string>(
    String(DEFAULT_RETIREMENT_INPUT.retirementAge),
  );
  const [savingsInput, setSavingsInput] = useState<string>(
    String(DEFAULT_RETIREMENT_INPUT.currentSavings),
  );
  const [monthlyInput, setMonthlyInput] = useState<string>(
    String(DEFAULT_RETIREMENT_INPUT.monthlyContribution),
  );
  const [returnInput, setReturnInput] = useState<string>(
    String(DEFAULT_RETIREMENT_INPUT.expectedReturnPercent),
  );
  const [inflationInput, setInflationInput] = useState<string>(
    String(DEFAULT_RETIREMENT_INPUT.inflationRatePercent),
  );
  const [swrInput, setSwrInput] = useState<string>(
    String(DEFAULT_RETIREMENT_INPUT.withdrawalRatePercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [hoveredAge, setHoveredAge] = useState<number | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateRetirement({
        currentAge: parseAge(currentAgeInput, 30, 18, 85),
        retirementAge: parseAge(retirementAgeInput, 65, 18, 95),
        currentSavings: parseNonNegative(savingsInput),
        monthlyContribution: parseNonNegative(monthlyInput),
        expectedReturnPercent: parseNonNegative(returnInput),
        inflationRatePercent: parseNonNegative(inflationInput),
        withdrawalRatePercent: parseNonNegative(swrInput),
      }),
    [
      currentAgeInput,
      retirementAgeInput,
      savingsInput,
      monthlyInput,
      returnInput,
      inflationInput,
      swrInput,
    ],
  );

  const handlePreset = (presetId: string) => {
    const preset = RETIREMENT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setCurrentAgeInput(String(preset.input.currentAge));
    setRetirementAgeInput(String(preset.input.retirementAge));
    setSavingsInput(String(preset.input.currentSavings));
    setMonthlyInput(String(preset.input.monthlyContribution));
    setReturnInput(String(preset.input.expectedReturnPercent));
    setInflationInput(String(preset.input.inflationRatePercent));
    setSwrInput(String(preset.input.withdrawalRatePercent));
    setActivePreset(preset.id);
    setHoveredAge(null);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "retirement-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setCurrentAgeInput(String(DEFAULT_RETIREMENT_INPUT.currentAge));
    setRetirementAgeInput(String(DEFAULT_RETIREMENT_INPUT.retirementAge));
    setSavingsInput(String(DEFAULT_RETIREMENT_INPUT.currentSavings));
    setMonthlyInput(String(DEFAULT_RETIREMENT_INPUT.monthlyContribution));
    setReturnInput(String(DEFAULT_RETIREMENT_INPUT.expectedReturnPercent));
    setInflationInput(String(DEFAULT_RETIREMENT_INPUT.inflationRatePercent));
    setSwrInput(String(DEFAULT_RETIREMENT_INPUT.withdrawalRatePercent));
    setActivePreset(null);
    setHoveredAge(null);
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const summary = formatRetirementSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "retirement-calculator",
      years: result.yearsToRetirement,
    });
    track("generate_success", {
      generator: "retirement-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildRetirementCsv(result);
    triggerCsvDownload(csv, "retirement-savings-schedule.csv");
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "retirement-calculator",
      action: "export_csv",
      years: result.yearsToRetirement,
    });
  };

  // Pure SVG Stacked Bar Chart + Today's Dollars Line geometry
  const chartWidth = 680;
  const chartHeight = 278;
  const padLeft = 64;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 36;
  const plotWidth = chartWidth - padLeft - padRight;
  const plotHeight = chartHeight - padTop - padBottom;
  const maxBalance = Math.max(
    1,
    ...result.schedule.map((row) => row.nominalBalance),
  );
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    ratio,
    value: maxBalance * ratio,
    y: padTop + plotHeight * (1 - ratio),
  }));

  const barCount = result.schedule.length;
  const slotWidth = barCount > 0 ? plotWidth / barCount : plotWidth;
  const barWidth = Math.max(4, Math.min(36, slotWidth * 0.72));
  const xTickStep =
    barCount <= 10 ? 1 : barCount <= 20 ? 2 : barCount <= 35 ? 5 : 10;

  const realLinePoints = result.schedule
    .map((row, idx) => {
      const cx = padLeft + slotWidth * (idx + 0.5);
      const y =
        padTop + plotHeight - (row.inflationAdjustedBalance / maxBalance) * plotHeight;
      return `${cx.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const inspectedRow =
    (hoveredAge !== null
      ? result.schedule.find((r) => r.age === hoveredAge)
      : null) ?? result.schedule[result.schedule.length - 1];

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-retirement-calculator-app
    >
      {/* 3 Quick Retirement Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick US Retirement Presets</span>
          <button
            type="button"
            data-retirement-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {RETIREMENT_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-retirement-preset={preset.id}
                aria-pressed={isActive}
                onClick={() => handlePreset(preset.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left border transition-all min-w-0 ${
                  isActive
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] shadow-[0_0_14px_rgba(0,229,255,0.16)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] hover:border-[var(--neon-cyan)]/50"
                }`}
              >
                <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                  {preset.label}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5 truncate">
                  {preset.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4 min-w-0">
          {/* Ages row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ret-current-age" className="control-label block">
                Current Age
              </label>
              <input
                id="ret-current-age"
                data-retirement-current-age
                type="text"
                inputMode="numeric"
                value={currentAgeInput}
                onChange={(e) => {
                  setCurrentAgeInput(e.target.value);
                  setActivePreset(null);
                  setHoveredAge(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "retirement-calculator",
                    action: "age_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ret-target-age" className="control-label block">
                Retirement Age
              </label>
              <input
                id="ret-target-age"
                data-retirement-target-age
                type="text"
                inputMode="numeric"
                value={retirementAgeInput}
                onChange={(e) => {
                  setRetirementAgeInput(e.target.value);
                  setActivePreset(null);
                  setHoveredAge(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "retirement-calculator",
                    action: "retirement_age_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {result.alreadyAtRetirement && (
            <p
              data-retirement-age-warning
              role="status"
              className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
            >
              Target retirement age is at or below current age — showing immediate{" "}
              {result.withdrawalRatePercent}% withdrawal income on your current savings.
            </p>
          )}

          {/* Current Retirement Savings */}
          <div className="space-y-1.5">
            <label htmlFor="ret-current-savings" className="control-label block">
              Current 401(k) / IRA Savings
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="ret-current-savings"
                data-retirement-savings
                type="text"
                inputMode="decimal"
                value={savingsInput}
                onChange={(e) => {
                  setSavingsInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "retirement-calculator",
                    action: "savings_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Monthly Contribution (incl. employer match) */}
          <div className="space-y-1.5">
            <label htmlFor="ret-monthly" className="control-label block">
              Monthly Contribution (incl. Employer Match)
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="ret-monthly"
                data-retirement-monthly
                type="text"
                inputMode="decimal"
                value={monthlyInput}
                onChange={(e) => {
                  setMonthlyInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "retirement-calculator",
                    action: "monthly_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-14 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-muted)]"
              >
                /mo
              </span>
            </div>
          </div>

          {/* Expected Return, Inflation, Safe Withdrawal Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ret-return" className="control-label block">
                Annual Return
              </label>
              <div className="relative">
                <input
                  id="ret-return"
                  data-retirement-return
                  type="text"
                  inputMode="decimal"
                  value={returnInput}
                  onChange={(e) => {
                    setReturnInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "retirement-calculator",
                      action: "return_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  %
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ret-inflation" className="control-label block">
                Inflation Rate
              </label>
              <div className="relative">
                <input
                  id="ret-inflation"
                  data-retirement-inflation
                  type="text"
                  inputMode="decimal"
                  value={inflationInput}
                  onChange={(e) => {
                    setInflationInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "retirement-calculator",
                      action: "inflation_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  %
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ret-swr" className="control-label block">
                Safe Withdrawal
              </label>
              <div className="relative">
                <input
                  id="ret-swr"
                  data-retirement-swr
                  type="text"
                  inputMode="decimal"
                  value={swrInput}
                  onChange={(e) => {
                    setSwrInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "retirement-calculator",
                      action: "swr_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  %
                </span>
              </div>
            </div>
          </div>

          {/* Quick SWR chips */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--text-muted)]">SWR presets:</span>
            {[
              { label: "3.5% FIRE", val: "3.5" },
              { label: "4% Rule", val: "4" },
              { label: "4.5% Flex", val: "4.5" },
            ].map((chip) => (
              <button
                key={chip.val}
                type="button"
                onClick={() => {
                  setSwrInput(chip.val);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className={`rounded-lg border px-2.5 py-1 font-semibold tabular-nums transition-all ${
                  Number.parseFloat(swrInput) === Number.parseFloat(chip.val)
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              data-retirement-export-csv
              disabled={!result.valid}
              onClick={handleExportCsv}
              className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {exported ? "✓ Exported CSV!" : "Export CSV"}
            </button>
            <button
              type="button"
              data-retirement-copy
              disabled={!result.valid}
              onClick={handleCopySummary}
              className="w-full rounded-xl border border-white/15 bg-[rgba(8,8,15,0.65)] hover:border-[var(--neon-cyan)]/60 py-2.5 px-4 text-xs sm:text-sm font-bold text-[var(--text-primary)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copied ? "✓ Copied Summary!" : "Copy Summary"}
            </button>
          </div>
        </div>

        {/* Right: KPIs + Pure SVG Year-by-Year Stacked Bar Chart */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Primary Nest Egg Hero: Nominal + Today's Dollars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.06)] p-4 space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                  Projected Nest Egg (Age {result.retirementAge})
                </span>
              </div>
              <p
                data-retirement-nest-egg
                className="text-2xl sm:text-4xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)] break-words"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatRetirementUsd(result.projectedNestEgg)}
              </p>
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                Nominal future dollars ·{" "}
                <strong className="text-emerald-300">
                  {result.growthSharePercent.toFixed(1)}%
                </strong>{" "}
                compound growth
              </p>
            </div>

            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/[0.07] p-4 space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-widest text-amber-300 font-bold">
                  Today&apos;s Dollars (Inflation-Adjusted)
                </span>
              </div>
              <p
                data-retirement-real-nest-egg
                className="text-2xl sm:text-4xl font-extrabold tabular-nums tracking-tight text-amber-200 break-words"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatRetirementUsd(result.inflationAdjustedNestEgg)}
              </p>
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                Adjusted for {result.inflationRatePercent}% inflation (
                {result.realAnnualReturnPercent >= 0 ? "+" : ""}
                {result.realAnnualReturnPercent.toFixed(2)}% real return)
              </p>
            </div>
          </div>

          {/* 4% Rule Monthly Income Dual Showcase */}
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.07] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-wider text-emerald-300 font-bold">
                Estimated Monthly Retirement Income ({result.withdrawalRatePercent}% Rule)
              </span>
              <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                {result.yearsToRetirement}{" "}
                {result.yearsToRetirement === 1 ? "year" : "years"} of compounding
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
              <div className="rounded-xl bg-[rgba(8,8,15,0.55)] border border-white/10 p-3 min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Nominal Monthly Income
                </p>
                <p
                  data-retirement-monthly-nominal
                  className="mt-0.5 text-xl sm:text-2xl font-extrabold tabular-nums text-emerald-300 truncate"
                >
                  {formatRetirementUsd(result.monthlyIncomeNominal)}/mo
                </p>
                <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {formatRetirementUsd(result.annualIncomeNominal)}/yr at Age{" "}
                  {result.retirementAge}
                </p>
              </div>
              <div className="rounded-xl bg-[rgba(8,8,15,0.55)] border border-white/10 p-3 min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Today&apos;s Purchasing Power
                </p>
                <p
                  data-retirement-monthly-real
                  className="mt-0.5 text-xl sm:text-2xl font-extrabold tabular-nums text-amber-200 truncate"
                >
                  {formatRetirementUsd(result.monthlyIncomeReal)}/mo
                </p>
                <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {formatRetirementUsd(result.annualIncomeReal)}/yr in today&apos;s $
                </p>
              </div>
            </div>
          </div>

          {/* 2 Secondary KPIs: Total Contributions vs Compound Growth */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total Principal Contributed
              </p>
              <p
                data-retirement-total-principal
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--neon-cyan)] truncate"
              >
                {formatRetirementUsd(result.totalPrincipal)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {result.principalSharePercent.toFixed(1)}% of final balance
              </p>
            </div>

            <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-emerald-300/90">
                Compound Investment Growth
              </p>
              <p
                data-retirement-total-growth
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-emerald-300 truncate"
              >
                {formatRetirementUsd(result.totalGrowth)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {result.growthSharePercent.toFixed(1)}% of final balance
              </p>
            </div>
          </div>

          {/* Pure SVG Year-by-Year Stacked Bar Chart */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Retirement Growth by Age (Principal vs. Compound Growth)
              </span>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#00e5ff]" />
                  Principal
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#34d399]" />
                  Compound Growth
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-3.5 bg-[#fbbf24]" />
                  Today&apos;s $
                </span>
              </div>
            </div>

            {inspectedRow && (
              <div
                data-retirement-chart-readout
                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg bg-white/[0.04] px-3 py-1.5 text-xs tabular-nums"
              >
                <span className="font-bold text-[var(--text-primary)]">
                  Age {inspectedRow.age}
                </span>
                <span className="text-[var(--neon-cyan)]">
                  Principal: {formatRetirementUsd(inspectedRow.totalPrincipal)}
                </span>
                <span className="text-emerald-300">
                  Growth: {formatRetirementUsd(inspectedRow.totalGrowth)}
                </span>
                <span className="text-amber-200">
                  Today&apos;s $:{" "}
                  {formatRetirementUsd(inspectedRow.inflationAdjustedBalance)}
                </span>
              </div>
            )}

            <div className="w-full overflow-hidden">
              <svg
                data-retirement-svg-chart
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Stacked bar chart showing retirement savings growth from age ${result.currentAge} to age ${result.retirementAge} reaching ${formatRetirementUsd(result.projectedNestEgg)}`}
                onMouseLeave={() => setHoveredAge(null)}
              >
                {/* Y-axis gridlines & labels */}
                {yTicks.map((tick) => (
                  <g key={tick.ratio}>
                    <line
                      x1={padLeft}
                      y1={tick.y}
                      x2={chartWidth - padRight}
                      y2={tick.y}
                      stroke="rgba(255,255,255,0.10)"
                      strokeDasharray={tick.ratio === 0 ? undefined : "3 3"}
                    />
                    <text
                      x={padLeft - 8}
                      y={tick.y + 4}
                      textAnchor="end"
                      fill="rgba(226,232,240,0.68)"
                      fontSize="11"
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                    >
                      {formatRetirementCompactUsd(tick.value)}
                    </text>
                  </g>
                ))}

                {/* Stacked Bars */}
                {result.schedule.map((row, idx) => {
                  const centerX = padLeft + slotWidth * (idx + 0.5);
                  const x = centerX - barWidth / 2;
                  const principalHeight =
                    (row.totalPrincipal / maxBalance) * plotHeight;
                  const growthHeight =
                    (row.totalGrowth / maxBalance) * plotHeight;
                  const principalY = padTop + plotHeight - principalHeight;
                  const growthY = principalY - growthHeight;
                  const isHovered = hoveredAge === row.age;
                  const showLabel =
                    idx === 0 ||
                    idx === result.schedule.length - 1 ||
                    idx % xTickStep === 0;

                  return (
                    <g
                      key={row.age}
                      data-retirement-bar-age={row.age}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredAge(row.age)}
                      onClick={() => setHoveredAge(row.age)}
                    >
                      <rect
                        x={padLeft + slotWidth * idx}
                        y={padTop}
                        width={slotWidth}
                        height={plotHeight}
                        fill={
                          isHovered ? "rgba(255,255,255,0.05)" : "transparent"
                        }
                      />
                      <rect
                        x={x}
                        y={principalY}
                        width={barWidth}
                        height={Math.max(0, principalHeight)}
                        rx={growthHeight > 0.5 ? 0 : 2}
                        fill="#00e5ff"
                        fillOpacity={isHovered ? 1 : 0.85}
                      />
                      {growthHeight > 0 && (
                        <rect
                          x={x}
                          y={growthY}
                          width={barWidth}
                          height={Math.max(0, growthHeight)}
                          rx={2}
                          fill="#34d399"
                          fillOpacity={isHovered ? 1 : 0.92}
                        />
                      )}
                      {showLabel && (
                        <text
                          x={centerX}
                          y={chartHeight - 12}
                          textAnchor="middle"
                          fill={
                            isHovered ? "#ffffff" : "rgba(226,232,240,0.68)"
                          }
                          fontSize="11"
                          fontFamily="ui-monospace, SFMono-Regular, monospace"
                        >
                          {row.age}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Inflation-adjusted Today's Dollars overlay line */}
                {result.schedule.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="2.2"
                    strokeDasharray="5 3"
                    points={realLinePoints}
                    pointerEvents="none"
                  />
                )}
              </svg>
            </div>
          </div>

          {/* Non-Financial Advice Disclaimer */}
          <div
            data-retirement-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{RETIREMENT_DISCLAIMER}</strong>{" "}
            Projections assume steady monthly compounding and exclude sequence-of-returns
            risk, plan fees, Social Security benefits, and federal or state taxes on
            401(k)/IRA withdrawals.
          </div>
        </div>
      </div>

      {/* Year-by-Year Retirement Growth Table */}
      <div className="glass-card p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Year-by-Year Retirement Schedule (Age {result.currentAge} →{" "}
            {result.retirementAge})
          </h2>
          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            {result.expectedReturnPercent}% return · {result.inflationRatePercent}% inflation ·{" "}
            {result.withdrawalRatePercent}% SWR
          </span>
        </div>

        <div className="overflow-x-auto max-h-[420px] overflow-y-auto rounded-xl border border-white/10">
          <table
            data-retirement-schedule-table
            className="w-full text-xs sm:text-sm border-collapse"
          >
            <thead className="sticky top-0 z-10 bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
              <tr>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Age</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Total Principal
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Compound Growth
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Nominal Balance
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Today&apos;s Dollars
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] tabular-nums">
              {result.schedule.map((row) => (
                <tr
                  key={row.age}
                  className="hover:bg-white/[0.03] transition-colors"
                >
                  <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                    Age {row.age}
                    <span className="text-[11px] text-[var(--text-muted)] ml-1.5">
                      (Y{row.year})
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                    {formatRetirementUsd(row.totalPrincipal)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-emerald-300 whitespace-nowrap">
                    {formatRetirementUsd(row.totalGrowth)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                    {formatRetirementUsd(row.nominalBalance)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-amber-200 whitespace-nowrap">
                    {formatRetirementUsd(row.inflationAdjustedBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

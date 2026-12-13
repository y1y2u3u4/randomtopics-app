"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_SAVINGS_INPUT,
  SAVINGS_COMPOUNDING_OPTIONS,
  SAVINGS_DISCLAIMER,
  SAVINGS_PRESETS,
  SavingsCompoundingFrequency,
  buildSavingsCsv,
  calculateSavings,
  formatSavingsCompactUsd,
  formatSavingsSummary,
  formatSavingsUsd,
} from "@/lib/generators/savingsCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function parseYears(raw: string): number {
  const cleaned = raw.replace(/[^0-9]/g, "");
  if (!cleaned) return 1;
  const parsed = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(parsed)) return 1;
  return Math.min(40, Math.max(1, parsed));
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

export default function SavingsCalculatorApp() {
  const [initialInput, setInitialInput] = useState<string>(
    String(DEFAULT_SAVINGS_INPUT.initialDeposit),
  );
  const [monthlyInput, setMonthlyInput] = useState<string>(
    String(DEFAULT_SAVINGS_INPUT.monthlyContribution),
  );
  const [rateInput, setRateInput] = useState<string>(
    String(DEFAULT_SAVINGS_INPUT.annualRatePercent),
  );
  const [yearsInput, setYearsInput] = useState<string>(
    String(DEFAULT_SAVINGS_INPUT.years),
  );
  const [compounding, setCompounding] = useState<SavingsCompoundingFrequency>(
    DEFAULT_SAVINGS_INPUT.compounding,
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateSavings({
        initialDeposit: parseNonNegative(initialInput),
        monthlyContribution: parseNonNegative(monthlyInput),
        annualRatePercent: parseNonNegative(rateInput),
        years: parseYears(yearsInput),
        compounding,
      }),
    [initialInput, monthlyInput, rateInput, yearsInput, compounding],
  );

  const handlePreset = (presetId: string) => {
    const preset = SAVINGS_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setInitialInput(String(preset.input.initialDeposit));
    setMonthlyInput(String(preset.input.monthlyContribution));
    setRateInput(String(preset.input.annualRatePercent));
    setYearsInput(String(preset.input.years));
    setCompounding(preset.input.compounding);
    setActivePreset(preset.id);
    setHoveredYear(null);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "savings-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setInitialInput(String(DEFAULT_SAVINGS_INPUT.initialDeposit));
    setMonthlyInput(String(DEFAULT_SAVINGS_INPUT.monthlyContribution));
    setRateInput(String(DEFAULT_SAVINGS_INPUT.annualRatePercent));
    setYearsInput(String(DEFAULT_SAVINGS_INPUT.years));
    setCompounding(DEFAULT_SAVINGS_INPUT.compounding);
    setActivePreset(null);
    setHoveredYear(null);
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const summary = formatSavingsSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "savings-calculator",
      compounding,
    });
    track("generate_success", {
      generator: "savings-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildSavingsCsv(result);
    triggerCsvDownload(csv, "savings-growth-schedule.csv");
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "savings-calculator",
      action: "export_csv",
      years: result.years,
    });
  };

  // Pure SVG Stacked Bar Chart geometry
  const chartWidth = 680;
  const chartHeight = 270;
  const padLeft = 64;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 36;
  const plotWidth = chartWidth - padLeft - padRight;
  const plotHeight = chartHeight - padTop - padBottom;
  const maxBalance = Math.max(
    1,
    ...result.schedule.map((row) => row.endingBalance),
  );
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    ratio,
    value: maxBalance * ratio,
    y: padTop + plotHeight * (1 - ratio),
  }));

  const barCount = result.schedule.length;
  const slotWidth = barCount > 0 ? plotWidth / barCount : plotWidth;
  const barWidth = Math.max(5, Math.min(38, slotWidth * 0.72));
  const xTickStep =
    barCount <= 10 ? 1 : barCount <= 20 ? 2 : barCount <= 30 ? 5 : 10;

  const inspectedRow =
    (hoveredYear !== null
      ? result.schedule.find((r) => r.year === hoveredYear)
      : null) ?? result.schedule[result.schedule.length - 1];

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-savings-calculator-app
    >
      {/* 3 Quick Goal Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick Savings Goal Presets</span>
          <button
            type="button"
            data-savings-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SAVINGS_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-savings-preset={preset.id}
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
          {/* Initial Deposit */}
          <div className="space-y-1.5">
            <label htmlFor="savings-initial" className="control-label block">
              Initial Deposit
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="savings-initial"
                data-savings-initial
                type="text"
                inputMode="decimal"
                value={initialInput}
                onChange={(e) => {
                  setInitialInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "savings-calculator",
                    action: "initial_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Monthly Contribution */}
          <div className="space-y-1.5">
            <label htmlFor="savings-monthly" className="control-label block">
              Monthly Contribution
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="savings-monthly"
                data-savings-monthly
                type="text"
                inputMode="decimal"
                value={monthlyInput}
                onChange={(e) => {
                  setMonthlyInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "savings-calculator",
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

          {/* Annual Interest Rate APY */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="savings-rate" className="control-label">
                Annual Interest Rate (APY)
              </label>
              <span className="text-[11px] tabular-nums text-emerald-300">
                Eff. APY: {result.effectiveApyPercent.toFixed(2)}%
              </span>
            </div>
            <div className="relative">
              <input
                id="savings-rate"
                data-savings-rate
                type="text"
                inputMode="decimal"
                value={rateInput}
                onChange={(e) => {
                  setRateInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "savings-calculator",
                    action: "rate_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-4 pr-10 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                %
              </span>
            </div>
          </div>

          {/* Time Period (1–40 Years) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="savings-years" className="control-label">
                Time Period (1–40 Years)
              </label>
              <span className="text-sm font-bold tabular-nums text-[var(--neon-cyan)]">
                {result.years} {result.years === 1 ? "year" : "years"}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                aria-label="Savings time period slider in years"
                data-savings-years-slider
                type="range"
                min={1}
                max={40}
                step={1}
                value={result.years}
                onChange={(e) => {
                  setYearsInput(e.target.value);
                  setActivePreset(null);
                  setHoveredYear(null);
                  setCopied(false);
                }}
                className="flex-1 accent-[var(--neon-cyan)] cursor-pointer"
              />
              <input
                id="savings-years"
                data-savings-years
                type="text"
                inputMode="numeric"
                value={yearsInput}
                onChange={(e) => {
                  setYearsInput(e.target.value);
                  setActivePreset(null);
                  setHoveredYear(null);
                  setCopied(false);
                }}
                className="w-20 rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2 text-center text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Compounding Frequency */}
          <div className="space-y-2">
            <span className="control-label block">Compounding Frequency</span>
            <div
              role="group"
              aria-label="Compounding frequency"
              className="grid grid-cols-2 gap-2"
            >
              {SAVINGS_COMPOUNDING_OPTIONS.map((opt) => {
                const selected = compounding === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-savings-compounding={opt.id}
                    aria-pressed={selected}
                    onClick={() => {
                      setCompounding(opt.id);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "savings-calculator",
                        action: "compounding_change",
                        compounding: opt.id,
                      });
                    }}
                    className={`rounded-xl py-2 px-3 text-xs sm:text-sm font-bold border transition-all ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)] text-[var(--text-primary)] shadow-[0_0_12px_rgba(0,229,255,0.18)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              data-savings-export-csv
              disabled={!result.valid}
              onClick={handleExportCsv}
              className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {exported ? "✓ Exported CSV!" : "Export CSV"}
            </button>
            <button
              type="button"
              data-savings-copy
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
          {/* Primary Final Savings Balance Hero */}
          <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.06)] p-4 sm:p-5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                Final Savings Balance (Year {result.years})
              </span>
              <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 tabular-nums">
                {result.interestSharePercent.toFixed(1)}% from interest
              </span>
            </div>
            <p
              data-savings-final-balance
              className="text-3xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)] break-words"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {result.valid ? formatSavingsUsd(result.finalBalance) : "$0.00"}
            </p>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              Final-year interest pace:{" "}
              <strong className="text-emerald-300">
                +{formatSavingsUsd(result.finalYearMonthlyInterest)}/mo
              </strong>{" "}
              avg interest earned
            </p>
          </div>

          {/* 3 Secondary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total Principal Contributed
              </p>
              <p
                data-savings-total-principal
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--neon-cyan)] truncate"
              >
                {formatSavingsUsd(result.totalPrincipal)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {result.principalSharePercent.toFixed(1)}% of balance
              </p>
            </div>

            <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.07] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-emerald-300/90">
                Total Interest Earned
              </p>
              <p
                data-savings-total-interest
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-emerald-300 truncate"
              >
                {formatSavingsUsd(result.totalInterestEarned)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {result.compoundingLabel} compounding
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Effective APY
              </p>
              <p
                data-savings-effective-apy
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text-primary)] truncate"
              >
                {result.effectiveApyPercent.toFixed(2)}%
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {result.periodsPerYear}× / year
              </p>
            </div>
          </div>

          {/* Pure SVG Year-by-Year Stacked Bar Chart */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Year-by-Year Savings Growth (Principal vs. Interest)
              </span>
              <div className="flex items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#00e5ff]" />
                  Principal
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#34d399]" />
                  Interest Earned
                </span>
              </div>
            </div>

            {inspectedRow && (
              <div
                data-savings-chart-readout
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-white/[0.04] px-3 py-1.5 text-xs tabular-nums"
              >
                <span className="font-bold text-[var(--text-primary)]">
                  Year {inspectedRow.year}
                </span>
                <span className="text-[var(--neon-cyan)]">
                  Principal: {formatSavingsUsd(inspectedRow.totalPrincipal, 0)}
                </span>
                <span className="text-emerald-300">
                  Interest: {formatSavingsUsd(inspectedRow.totalInterest, 0)}
                </span>
                <span className="font-bold text-[var(--text-primary)]">
                  Balance: {formatSavingsUsd(inspectedRow.endingBalance, 0)}
                </span>
              </div>
            )}

            <div className="w-full overflow-hidden">
              <svg
                data-savings-svg-chart
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Stacked bar chart showing ${result.years}-year savings growth reaching ${formatSavingsUsd(result.finalBalance)}`}
                onMouseLeave={() => setHoveredYear(null)}
              >
                {/* Horizontal gridlines & Y ticks */}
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
                      {formatSavingsCompactUsd(tick.value)}
                    </text>
                  </g>
                ))}

                {/* Stacked Bars */}
                {result.schedule.map((row, idx) => {
                  const centerX = padLeft + slotWidth * (idx + 0.5);
                  const x = centerX - barWidth / 2;
                  const principalHeight =
                    (row.totalPrincipal / maxBalance) * plotHeight;
                  const interestHeight =
                    (row.totalInterest / maxBalance) * plotHeight;
                  const principalY = padTop + plotHeight - principalHeight;
                  const interestY = principalY - interestHeight;
                  const isHovered = hoveredYear === row.year;
                  const showLabel =
                    row.year === 1 ||
                    row.year === result.years ||
                    row.year % xTickStep === 0;

                  return (
                    <g
                      key={row.year}
                      data-savings-bar-year={row.year}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredYear(row.year)}
                      onClick={() => setHoveredYear(row.year)}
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
                        rx={interestHeight > 0.5 ? 0 : 2}
                        fill="#00e5ff"
                        fillOpacity={isHovered ? 1 : 0.86}
                      />
                      {interestHeight > 0 && (
                        <rect
                          x={x}
                          y={interestY}
                          width={barWidth}
                          height={Math.max(0, interestHeight)}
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
                          Y{row.year}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Non-Financial Advice Disclaimer */}
          <div
            data-savings-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{SAVINGS_DISCLAIMER}</strong>{" "}
            Projections assume a steady annual rate and exclude bank fees,
            inflation, and federal or state interest income taxes (Form 1099-INT).
          </div>
        </div>
      </div>

      {/* Year-by-Year Growth Table */}
      <div className="glass-card p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Yearly Savings Growth Breakdown ({result.years}{" "}
            {result.years === 1 ? "Year" : "Years"})
          </h2>
          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            {result.compoundingLabel} compounding · {result.annualRatePercent}% rate ({result.effectiveApyPercent.toFixed(2)}% APY)
          </span>
        </div>

        <div className="overflow-x-auto max-h-[420px] overflow-y-auto rounded-xl border border-white/10">
          <table
            data-savings-schedule-table
            className="w-full text-xs sm:text-sm border-collapse"
          >
            <thead className="sticky top-0 z-10 bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
              <tr>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Year</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Yearly Deposit
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Total Principal
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Total Interest
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Ending Balance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] tabular-nums">
              {result.schedule.map((row) => (
                <tr
                  key={row.year}
                  className="hover:bg-white/[0.03] transition-colors"
                >
                  <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                    Year {row.year}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-[var(--text-secondary)] whitespace-nowrap">
                    {formatSavingsUsd(row.yearlyDeposit)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                    {formatSavingsUsd(row.totalPrincipal)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-emerald-300 whitespace-nowrap">
                    {formatSavingsUsd(row.totalInterest)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                    {formatSavingsUsd(row.endingBalance)}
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

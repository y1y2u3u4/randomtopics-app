"use client";

import { useMemo, useState } from "react";
import {
  COMPOUND_FREQUENCY_LABELS,
  CONTRIBUTION_FREQUENCY_LABELS,
  DEFAULT_INVESTMENT_INPUT,
  INVESTMENT_DISCLAIMER,
  INVESTMENT_PRESETS,
  buildInvestmentCsv,
  calculateInvestment,
  formatInvestmentCompactUsd,
  formatInvestmentSummary,
  formatInvestmentUsd,
  type CompoundFrequency,
  type ContributionFrequency,
} from "@/lib/generators/investmentCalculator";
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

const CONTRIBUTION_FREQUENCIES: ContributionFrequency[] = [
  "monthly",
  "biweekly",
  "quarterly",
  "annually",
];

const COMPOUND_FREQUENCIES: CompoundFrequency[] = [
  "monthly",
  "quarterly",
  "annually",
];

export default function InvestmentCalculatorApp() {
  const [startingInput, setStartingInput] = useState<string>(
    String(DEFAULT_INVESTMENT_INPUT.startingAmount),
  );
  const [contributionInput, setContributionInput] = useState<string>(
    String(DEFAULT_INVESTMENT_INPUT.additionalContribution),
  );
  const [contributionFrequency, setContributionFrequency] =
    useState<ContributionFrequency>(
      DEFAULT_INVESTMENT_INPUT.contributionFrequency,
    );
  const [returnInput, setReturnInput] = useState<string>(
    String(DEFAULT_INVESTMENT_INPUT.expectedReturnPercent),
  );
  const [yearsInput, setYearsInput] = useState<string>(
    String(DEFAULT_INVESTMENT_INPUT.years),
  );
  const [compoundFrequency, setCompoundFrequency] = useState<CompoundFrequency>(
    DEFAULT_INVESTMENT_INPUT.compoundFrequency,
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateInvestment({
        startingAmount: parseNonNegative(startingInput),
        additionalContribution: parseNonNegative(contributionInput),
        contributionFrequency,
        expectedReturnPercent: parseNonNegative(returnInput),
        years: parseYears(yearsInput),
        compoundFrequency,
      }),
    [
      startingInput,
      contributionInput,
      contributionFrequency,
      returnInput,
      yearsInput,
      compoundFrequency,
    ],
  );

  const handlePreset = (presetId: string) => {
    const preset = INVESTMENT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setStartingInput(String(preset.input.startingAmount));
    setContributionInput(String(preset.input.additionalContribution));
    setContributionFrequency(preset.input.contributionFrequency);
    setReturnInput(String(preset.input.expectedReturnPercent));
    setYearsInput(String(preset.input.years));
    setCompoundFrequency(preset.input.compoundFrequency);
    setActivePreset(preset.id);
    setHoveredYear(null);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "investment-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setStartingInput(String(DEFAULT_INVESTMENT_INPUT.startingAmount));
    setContributionInput(String(DEFAULT_INVESTMENT_INPUT.additionalContribution));
    setContributionFrequency(DEFAULT_INVESTMENT_INPUT.contributionFrequency);
    setReturnInput(String(DEFAULT_INVESTMENT_INPUT.expectedReturnPercent));
    setYearsInput(String(DEFAULT_INVESTMENT_INPUT.years));
    setCompoundFrequency(DEFAULT_INVESTMENT_INPUT.compoundFrequency);
    setActivePreset(null);
    setHoveredYear(null);
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const summary = formatInvestmentSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "investment-calculator",
      years: result.years,
    });
    track("generate_success", {
      generator: "investment-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildInvestmentCsv(result);
    triggerCsvDownload(csv, "investment-return-schedule.csv");
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "investment-calculator",
      action: "export_csv",
      years: result.years,
    });
  };

  // Pure SVG Stacked Bar Chart geometry
  const chartWidth = 680;
  const chartHeight = 276;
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
  const barWidth = Math.max(4, Math.min(36, slotWidth * 0.72));
  const xTickStep =
    barCount <= 10 ? 1 : barCount <= 20 ? 2 : barCount <= 35 ? 5 : 10;

  const inspectedRow =
    (hoveredYear !== null
      ? result.schedule.find((r) => r.year === hoveredYear)
      : null) ?? result.schedule[result.schedule.length - 1];

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-investment-calculator-app
    >
      {/* 3 Quick Index Fund & Investment Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick US Investment Presets</span>
          <button
            type="button"
            data-investment-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {INVESTMENT_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-investment-preset={preset.id}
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
          {/* Starting Amount */}
          <div className="space-y-1.5">
            <label htmlFor="inv-starting" className="control-label block">
              Starting Amount (Initial Principal)
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="inv-starting"
                data-investment-starting
                type="text"
                inputMode="decimal"
                value={startingInput}
                onChange={(e) => {
                  setStartingInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "investment-calculator",
                    action: "starting_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Additional Contribution + Contribution Frequency */}
          <div className="space-y-2">
            <label htmlFor="inv-contribution" className="control-label block">
              Additional Contribution
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="inv-contribution"
                data-investment-contribution
                type="text"
                inputMode="decimal"
                value={contributionInput}
                onChange={(e) => {
                  setContributionInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "investment-calculator",
                    action: "contribution_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {CONTRIBUTION_FREQUENCIES.map((freq) => {
                const isSelected = contributionFrequency === freq;
                return (
                  <button
                    key={freq}
                    type="button"
                    data-investment-contrib-freq={freq}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setContributionFrequency(freq);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "investment-calculator",
                        action: "contrib_freq_change",
                        frequency: freq,
                      });
                    }}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition-all ${
                      isSelected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {CONTRIBUTION_FREQUENCY_LABELS[freq]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Expected Return Rate % + Investment Length (1-40 Years) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="inv-return" className="control-label block">
                Expected Return
              </label>
              <div className="relative">
                <input
                  id="inv-return"
                  data-investment-return
                  type="text"
                  inputMode="decimal"
                  value={returnInput}
                  onChange={(e) => {
                    setReturnInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "investment-calculator",
                      action: "return_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  %
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inv-years" className="control-label block">
                Length (1–40 Yrs)
              </label>
              <div className="relative">
                <input
                  id="inv-years"
                  data-investment-years
                  type="text"
                  inputMode="numeric"
                  value={yearsInput}
                  onChange={(e) => {
                    setYearsInput(e.target.value);
                    setActivePreset(null);
                    setHoveredYear(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "investment-calculator",
                      action: "years_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-11 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-muted)]"
                >
                  yrs
                </span>
              </div>
            </div>
          </div>

          {/* Quick Return Rate Chips */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--text-muted)]">Return benchmarks:</span>
            {[
              { label: "6% Balanced", val: "6" },
              { label: "8% S&P Real", val: "8" },
              { label: "10% S&P Hist.", val: "10" },
            ].map((chip) => (
              <button
                key={chip.val}
                type="button"
                onClick={() => {
                  setReturnInput(chip.val);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className={`rounded-lg border px-2.5 py-1 font-semibold tabular-nums transition-all ${
                  Number.parseFloat(returnInput) === Number.parseFloat(chip.val)
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Compound Frequency */}
          <div className="space-y-1.5">
            <span className="control-label block">Compound Frequency</span>
            <div className="grid grid-cols-3 gap-2">
              {COMPOUND_FREQUENCIES.map((freq) => {
                const isSelected = compoundFrequency === freq;
                return (
                  <button
                    key={freq}
                    type="button"
                    data-investment-compound-freq={freq}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setCompoundFrequency(freq);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "investment-calculator",
                        action: "compound_freq_change",
                        frequency: freq,
                      });
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-all ${
                      isSelected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {COMPOUND_FREQUENCY_LABELS[freq]}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
              Effective Annual Yield (APY):{" "}
              <strong className="text-[var(--text-primary)]">
                {result.effectiveAnnualRatePercent.toFixed(2)}%
              </strong>{" "}
              · Annual Additions:{" "}
              <strong className="text-[var(--text-primary)]">
                {formatInvestmentUsd(result.annualContribution)}/yr
              </strong>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              data-investment-export-csv
              disabled={!result.valid}
              onClick={handleExportCsv}
              className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {exported ? "✓ Exported CSV!" : "Export CSV"}
            </button>
            <button
              type="button"
              data-investment-copy
              disabled={!result.valid}
              onClick={handleCopySummary}
              className="w-full rounded-xl border border-white/15 bg-[rgba(8,8,15,0.65)] hover:border-[var(--neon-cyan)]/60 py-2.5 px-4 text-xs sm:text-sm font-bold text-[var(--text-primary)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copied ? "✓ Copied Summary!" : "Copy Summary"}
            </button>
          </div>
        </div>

        {/* Right: KPIs + 3-Scenario Comparison Cards + SVG Stacked Bar Chart */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Primary Ending Balance + ROI Hero */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.06)] p-4 space-y-1 min-w-0">
              <span className="text-[11px] uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                Ending Balance (Year {result.years})
              </span>
              <p
                data-investment-ending-balance
                className="text-2xl sm:text-4xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)] break-words"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatInvestmentUsd(result.endingBalance)}
              </p>
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                {result.expectedReturnPercent}% annual return ·{" "}
                {COMPOUND_FREQUENCY_LABELS[result.compoundFrequency]} compounding
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.07] p-4 space-y-1 min-w-0">
              <span className="text-[11px] uppercase tracking-widest text-emerald-300 font-bold">
                Total Return Earned &amp; ROI
              </span>
              <p
                data-investment-total-return
                className="text-2xl sm:text-4xl font-extrabold tabular-nums tracking-tight text-emerald-300 break-words"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatInvestmentUsd(result.totalReturnEarned)}
              </p>
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                Total ROI:{" "}
                <strong
                  data-investment-roi
                  className="text-emerald-200 font-bold"
                >
                  {result.roiPercent.toFixed(1)}%
                </strong>{" "}
                ({result.returnSharePercent.toFixed(1)}% of ending balance)
              </p>
            </div>
          </div>

          {/* Contributions Breakdown Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total Contributions (Principal)
              </p>
              <p
                data-investment-total-contributions
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--neon-cyan)] truncate"
              >
                {formatInvestmentUsd(result.totalContributions)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {formatInvestmentUsd(result.startingAmount)} start +{" "}
                {formatInvestmentUsd(result.totalAdditions)} added (
                {result.contributionsSharePercent.toFixed(1)}%)
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Growth Multiplier
              </p>
              <p className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-amber-200 truncate">
                {result.totalContributions > 0
                  ? `${(result.endingBalance / result.totalContributions).toFixed(2)}×`
                  : "0.00×"}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                Every $1 contributed grows to $
                {result.totalContributions > 0
                  ? (result.endingBalance / result.totalContributions).toFixed(2)
                  : "0.00"}
              </p>
            </div>
          </div>

          {/* 3-Scenario Return Comparison Cards (-2% Conservative / Base / +2% Optimistic) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                3-Scenario Return Comparison (-2% / Base / +2%)
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Same contributions · {result.years}-yr horizon
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {result.scenarios.map((scenario) => {
                const styleMap = {
                  conservative:
                    "border-amber-400/30 bg-amber-500/[0.06] text-amber-200",
                  base: "border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.10)] text-[var(--neon-cyan)]",
                  optimistic:
                    "border-emerald-400/35 bg-emerald-500/[0.08] text-emerald-300",
                }[scenario.id];

                return (
                  <div
                    key={scenario.id}
                    data-investment-scenario={scenario.id}
                    className={`rounded-xl border p-3 space-y-1 min-w-0 ${styleMap}`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px] font-bold uppercase tracking-wider">
                      <span>{scenario.label}</span>
                      <span className="tabular-nums">
                        {scenario.ratePercent}% ({scenario.deltaLabel})
                      </span>
                    </div>
                    <p className="text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text-primary)] truncate">
                      {formatInvestmentUsd(scenario.endingBalance)}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)] tabular-nums truncate">
                      Return: {formatInvestmentUsd(scenario.totalReturnEarned)} ·{" "}
                      {scenario.roiPercent.toFixed(0)}% ROI
                    </p>
                    <p className="text-[11px] tabular-nums text-[var(--text-muted)] truncate">
                      {scenario.id === "base"
                        ? "Current target baseline"
                        : `${scenario.deltaVsBase >= 0 ? "+" : "-"}${formatInvestmentUsd(Math.abs(scenario.deltaVsBase))} vs. Base`}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pure SVG Year-by-Year Stacked Bar Chart */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Year-by-Year Growth (Contributions vs. Return Earned)
              </span>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#00e5ff]" />
                  Contributions
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#34d399]" />
                  Return Earned
                </span>
              </div>
            </div>

            {inspectedRow && (
              <div
                data-investment-chart-readout
                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg bg-white/[0.04] px-3 py-1.5 text-xs tabular-nums"
              >
                <span className="font-bold text-[var(--text-primary)]">
                  Year {inspectedRow.year}
                </span>
                <span className="text-[var(--neon-cyan)]">
                  Contributions:{" "}
                  {formatInvestmentUsd(inspectedRow.totalContributions)}
                </span>
                <span className="text-emerald-300">
                  Return: {formatInvestmentUsd(inspectedRow.totalReturn)}
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  Balance: {formatInvestmentUsd(inspectedRow.endingBalance)}
                </span>
              </div>
            )}

            <div className="w-full overflow-hidden">
              <svg
                data-investment-svg-chart
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Stacked bar chart showing investment growth over ${result.years} years reaching ${formatInvestmentUsd(result.endingBalance)}`}
                onMouseLeave={() => setHoveredYear(null)}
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
                      {formatInvestmentCompactUsd(tick.value)}
                    </text>
                  </g>
                ))}

                {/* Stacked Bars */}
                {result.schedule.map((row, idx) => {
                  const centerX = padLeft + slotWidth * (idx + 0.5);
                  const x = centerX - barWidth / 2;
                  const contribHeight =
                    (row.totalContributions / maxBalance) * plotHeight;
                  const returnHeight =
                    (row.totalReturn / maxBalance) * plotHeight;
                  const contribY = padTop + plotHeight - contribHeight;
                  const returnY = contribY - returnHeight;
                  const isHovered = hoveredYear === row.year;
                  const showLabel =
                    idx === 0 ||
                    idx === result.schedule.length - 1 ||
                    idx % xTickStep === 0;

                  return (
                    <g
                      key={row.year}
                      data-investment-bar-year={row.year}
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
                        y={contribY}
                        width={barWidth}
                        height={Math.max(0, contribHeight)}
                        rx={returnHeight > 0.5 ? 0 : 2}
                        fill="#00e5ff"
                        fillOpacity={isHovered ? 1 : 0.85}
                      />
                      {returnHeight > 0 && (
                        <rect
                          x={x}
                          y={returnY}
                          width={barWidth}
                          height={Math.max(0, returnHeight)}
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
            data-investment-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{INVESTMENT_DISCLAIMER}</strong>{" "}
            Projections assume a constant nominal rate of return and do not
            reflect stock market volatility, expense ratios, dividend taxes, or
            capital gains taxes.
          </div>
        </div>
      </div>

      {/* Year-by-Year Investment Growth Schedule */}
      <div className="glass-card p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Year-by-Year Investment Schedule (Years 1–{result.years})
          </h2>
          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            {result.expectedReturnPercent}% return ·{" "}
            {CONTRIBUTION_FREQUENCY_LABELS[result.contributionFrequency]} DCA ·{" "}
            {COMPOUND_FREQUENCY_LABELS[result.compoundFrequency]} compounding
          </span>
        </div>

        <div className="overflow-x-auto max-h-[420px] overflow-y-auto rounded-xl border border-white/10">
          <table
            data-investment-schedule-table
            className="w-full text-xs sm:text-sm border-collapse"
          >
            <thead className="sticky top-0 z-10 bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
              <tr>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                  Year
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Annual Added
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Total Contributions
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Yearly Return
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Total Return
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
                    {formatInvestmentUsd(row.yearlyContribution)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                    {formatInvestmentUsd(row.totalContributions)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-emerald-200/90 whitespace-nowrap">
                    {formatInvestmentUsd(row.yearlyReturn)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-emerald-300 whitespace-nowrap">
                    {formatInvestmentUsd(row.totalReturn)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                    {formatInvestmentUsd(row.endingBalance)}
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

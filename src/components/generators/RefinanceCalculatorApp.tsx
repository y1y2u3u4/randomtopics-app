"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_REFINANCE_INPUT,
  REFINANCE_DISCLAIMER,
  REFINANCE_PRESETS,
  REFI_CLOSING_COST_CHIPS,
  REFI_NEW_TERM_CHIPS,
  REFI_REMAINING_TERM_CHIPS,
  calculateRefinance,
  formatBreakEvenLabel,
  formatRefinanceSummary,
  formatUsd,
} from "@/lib/generators/refinanceCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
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

export default function RefinanceCalculatorApp() {
  const [balanceInput, setBalanceInput] = useState<string>(
    String(DEFAULT_REFINANCE_INPUT.currentBalance),
  );
  const [currentRateInput, setCurrentRateInput] = useState<string>(
    String(DEFAULT_REFINANCE_INPUT.currentRatePercent),
  );
  const [remainingYearsInput, setRemainingYearsInput] = useState<string>(
    String(DEFAULT_REFINANCE_INPUT.remainingYears),
  );
  const [newRateInput, setNewRateInput] = useState<string>(
    String(DEFAULT_REFINANCE_INPUT.newRatePercent),
  );
  const [newTermInput, setNewTermInput] = useState<string>(
    String(DEFAULT_REFINANCE_INPUT.newTermYears),
  );
  const [closingCostsInput, setClosingCostsInput] = useState<string>(
    String(DEFAULT_REFINANCE_INPUT.closingCosts),
  );
  const [rollIntoLoan, setRollIntoLoan] = useState<boolean>(
    Boolean(DEFAULT_REFINANCE_INPUT.rollClosingCostsIntoLoan),
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateRefinance({
        currentBalance: parseNonNegative(balanceInput),
        currentRatePercent: parseNonNegative(currentRateInput),
        remainingYears: parseNonNegative(remainingYearsInput),
        newRatePercent: parseNonNegative(newRateInput),
        newTermYears: parseNonNegative(newTermInput),
        closingCosts: parseNonNegative(closingCostsInput),
        rollClosingCostsIntoLoan: rollIntoLoan,
      }),
    [
      balanceInput,
      currentRateInput,
      remainingYearsInput,
      newRateInput,
      newTermInput,
      closingCostsInput,
      rollIntoLoan,
    ],
  );

  const applyPreset = (presetId: string) => {
    const preset = REFINANCE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setBalanceInput(String(preset.input.currentBalance));
    setCurrentRateInput(String(preset.input.currentRatePercent));
    setRemainingYearsInput(String(preset.input.remainingYears));
    setNewRateInput(String(preset.input.newRatePercent));
    setNewTermInput(String(preset.input.newTermYears));
    setClosingCostsInput(String(preset.input.closingCosts));
    setRollIntoLoan(Boolean(preset.input.rollClosingCostsIntoLoan));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "refinance-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setBalanceInput(String(DEFAULT_REFINANCE_INPUT.currentBalance));
    setCurrentRateInput(String(DEFAULT_REFINANCE_INPUT.currentRatePercent));
    setRemainingYearsInput(String(DEFAULT_REFINANCE_INPUT.remainingYears));
    setNewRateInput(String(DEFAULT_REFINANCE_INPUT.newRatePercent));
    setNewTermInput(String(DEFAULT_REFINANCE_INPUT.newTermYears));
    setClosingCostsInput(String(DEFAULT_REFINANCE_INPUT.closingCosts));
    setRollIntoLoan(Boolean(DEFAULT_REFINANCE_INPUT.rollClosingCostsIntoLoan));
    setActivePreset(null);
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatRefinanceSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "refinance-calculator" });
    track("generate_success", {
      generator: "refinance-calculator",
      action: "copy_summary",
    });
  };

  // Fixed viewBox SVG Total Cost Comparison (Current vs Refinanced Loan, 0 CLS)
  const chartW = 560;
  const chartH = 92;
  const maxCost = Math.max(
    1,
    result.currentTotalRemainingPayments,
    result.newTotalCostWithClosing,
  );
  const barMaxW = 390;
  const curW = Math.round(
    (result.currentTotalRemainingPayments / maxCost) * barMaxW,
  );
  const newW = Math.round(
    (result.newTotalCostWithClosing / maxCost) * barMaxW,
  );

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-refinance-app
    >
      {/* 3 US Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Refinance Scenarios</span>
          <button
            type="button"
            data-refi-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {REFINANCE_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-refi-preset={preset.id}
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

      {/* Main Input + Output Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Current vs New Loan Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
            1. Current Mortgage
          </p>

          <div className="space-y-1.5">
            <label htmlFor="refi-balance" className="control-label block">
              Current Loan Balance ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="refi-balance"
                data-refi-input="currentBalance"
                type="number"
                inputMode="decimal"
                min={10000}
                step={5000}
                value={balanceInput}
                onChange={(e) => {
                  setBalanceInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="refi-cur-rate" className="control-label block">
                Current Rate (%)
              </label>
              <div className="relative">
                <input
                  id="refi-cur-rate"
                  data-refi-input="currentRatePercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={25}
                  step={0.125}
                  value={currentRateInput}
                  onChange={(e) => {
                    setCurrentRateInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="refi-rem-yrs" className="control-label block">
                Remaining Years
              </label>
              <input
                id="refi-rem-yrs"
                data-refi-input="remainingYears"
                type="number"
                inputMode="decimal"
                min={1}
                max={40}
                step={1}
                value={remainingYearsInput}
                onChange={(e) => {
                  setRemainingYearsInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {REFI_REMAINING_TERM_CHIPS.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => {
                  setRemainingYearsInput(String(yr));
                  setActivePreset(null);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-colors ${
                  Math.round(parseNonNegative(remainingYearsInput)) === yr
                    ? "border-amber-300 bg-amber-400/15 text-amber-200"
                    : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {yr} yrs left
              </button>
            ))}
          </div>

          <hr className="border-white/10" />

          <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
            2. New Refinance Loan
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="refi-new-rate" className="control-label block">
                New Rate (%)
              </label>
              <div className="relative">
                <input
                  id="refi-new-rate"
                  data-refi-input="newRatePercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={25}
                  step={0.125}
                  value={newRateInput}
                  onChange={(e) => {
                    setNewRateInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="control-label block">New Term (Yrs)</span>
              <div className="flex gap-1.5 pt-0.5">
                {REFI_NEW_TERM_CHIPS.map((yr) => {
                  const selected =
                    Math.round(parseNonNegative(newTermInput)) === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      data-refi-new-term={yr}
                      onClick={() => {
                        setNewTermInput(String(yr));
                        setActivePreset(null);
                      }}
                      className={`flex-1 rounded-xl py-2.5 text-xs font-mono font-bold border transition-colors ${
                        selected
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                          : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {yr}y
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="refi-closing" className="control-label block">
              Closing Costs ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="refi-closing"
                data-refi-input="closingCosts"
                type="number"
                inputMode="decimal"
                min={0}
                step={250}
                value={closingCostsInput}
                onChange={(e) => {
                  setClosingCostsInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {REFI_CLOSING_COST_CHIPS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setClosingCostsInput(String(amt));
                    setActivePreset(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-colors ${
                    Math.abs(parseNonNegative(closingCostsInput) - amt) < 1
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {formatUsd(amt)}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              data-refi-roll-toggle
              checked={rollIntoLoan}
              onChange={(e) => {
                setRollIntoLoan(e.target.checked);
                setActivePreset(null);
              }}
              className="accent-[var(--neon-cyan)] w-4 h-4 rounded"
            />
            <span>Roll closing costs into the new loan balance</span>
          </label>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4">
          {!result.valid ? (
            <div className="glass-card p-6 border border-rose-400/40 text-sm text-rose-200">
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero Summary Card */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="control-label">
                      {result.monthlySavings >= 0
                        ? "Estimated Monthly Savings"
                        : "Monthly Payment Change (Shorter Term)"}
                    </p>
                    <p
                      data-refi-headline
                      className={`text-3xl sm:text-4xl font-black tabular-nums mt-1 ${
                        result.monthlySavings >= 0
                          ? "text-emerald-300"
                          : "text-amber-300"
                      }`}
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {result.monthlySavings >= 0
                        ? `${formatUsd(result.monthlySavings, 0)}/mo`
                        : `+${formatUsd(Math.abs(result.monthlySavings), 0)}/mo`}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Current P&amp;I:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatUsd(result.currentMonthlyPI, 2)}/mo
                      </strong>{" "}
                      → New P&amp;I:{" "}
                      <strong className="text-[var(--neon-cyan)]">
                        {formatUsd(result.newMonthlyPI, 2)}/mo
                      </strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    data-refi-copy
                    onClick={handleCopySummary}
                    className="rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
                  >
                    {copied ? "Copied Summary!" : "Copy Summary"}
                  </button>
                </div>

                {/* 3 Key Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Break-Even Point
                    </p>
                    <p
                      data-refi-breakeven
                      className="text-lg font-bold font-mono text-[var(--neon-cyan)] tabular-nums mt-1"
                    >
                      {formatBreakEvenLabel(result.breakEvenMonths)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      To recoup {formatUsd(result.closingCosts)} closing
                    </p>
                  </div>

                  <div
                    className={`rounded-xl border p-3.5 ${
                      result.netLifetimeSavings >= 0
                        ? "border-emerald-400/35 bg-[rgba(16,185,129,0.08)]"
                        : "border-rose-400/35 bg-[rgba(244,63,94,0.08)]"
                    }`}
                  >
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Lifetime Net Savings
                    </p>
                    <p
                      data-refi-net-savings
                      className={`text-lg font-bold font-mono tabular-nums mt-1 ${
                        result.netLifetimeSavings >= 0
                          ? "text-emerald-300"
                          : "text-rose-300"
                      }`}
                    >
                      {result.netLifetimeSavings >= 0 ? "+" : "-"}
                      {formatUsd(Math.abs(result.netLifetimeSavings))}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      After closing costs
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      5-Year Net Benefit
                    </p>
                    <p
                      data-refi-five-year
                      className={`text-lg font-bold font-mono tabular-nums mt-1 ${
                        result.fiveYearNetSavings >= 0
                          ? "text-emerald-300"
                          : "text-amber-300"
                      }`}
                    >
                      {result.fiveYearNetSavings >= 0 ? "+" : "-"}
                      {formatUsd(Math.abs(result.fiveYearNetSavings))}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      Cash flow + equity vs old loan
                    </p>
                  </div>
                </div>

                {/* Fixed viewBox SVG Total Cost Comparison (0 CLS) */}
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    Total Remaining Outlay (Principal + Interest + Closing)
                  </p>
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="w-full h-[92px] block"
                    role="img"
                    aria-label="Current mortgage total remaining cost vs refinanced loan total cost"
                  >
                    <text
                      x={0}
                      y={24}
                      fill="#9ca3af"
                      fontSize="12"
                      fontFamily="monospace"
                    >
                      Current ({result.remainingYears}y)
                    </text>
                    <rect
                      x={155}
                      y={8}
                      width={Math.max(8, curW)}
                      height={24}
                      rx={6}
                      fill="#f59e0b"
                    />
                    <text
                      x={163}
                      y={24}
                      fill="#0b0b12"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {formatUsd(result.currentTotalRemainingPayments)}
                    </text>

                    <text
                      x={0}
                      y={66}
                      fill="#9ca3af"
                      fontSize="12"
                      fontFamily="monospace"
                    >
                      New ({result.newTermYears}y)
                    </text>
                    <rect
                      x={155}
                      y={50}
                      width={Math.max(8, newW)}
                      height={24}
                      rx={6}
                      fill="#00e5ff"
                    />
                    <text
                      x={163}
                      y={66}
                      fill="#0b0b12"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {formatUsd(result.newTotalCostWithClosing)}
                    </text>
                  </svg>
                </div>
              </div>

              {/* Side-by-Side Loan Breakdown & Rate Sensitivity */}
              <div className="glass-card p-5 space-y-4">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Current Loan vs. New Refinance Side-by-Side
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse tabular-nums">
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Metric</th>
                        <th className="py-2 pr-3">Current Loan</th>
                        <th className="py-2 pr-3">New Loan</th>
                        <th className="py-2">Difference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      <tr>
                        <td className="py-2 pr-3 font-sans text-[var(--text-secondary)]">
                          Loan Principal
                        </td>
                        <td className="py-2 pr-3 text-[var(--text-primary)]">
                          {formatUsd(result.currentBalance)}
                        </td>
                        <td className="py-2 pr-3 text-[var(--neon-cyan)]">
                          {formatUsd(result.newLoanBalance)}
                        </td>
                        <td className="py-2 text-[var(--text-muted)]">
                          {result.rollClosingCostsIntoLoan
                            ? `+${formatUsd(result.closingCosts)} rolled`
                            : "$0"}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-sans text-[var(--text-secondary)]">
                          Interest Rate / Term
                        </td>
                        <td className="py-2 pr-3 text-[var(--text-primary)]">
                          {result.currentRatePercent.toFixed(3)}% ·{" "}
                          {result.remainingYears}y
                        </td>
                        <td className="py-2 pr-3 text-[var(--neon-cyan)]">
                          {result.newRatePercent.toFixed(3)}% ·{" "}
                          {result.newTermYears}y
                        </td>
                        <td className="py-2 text-emerald-300">
                          {result.rateDropPercent >= 0 ? "-" : "+"}
                          {Math.abs(result.rateDropPercent).toFixed(3)}% APR
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-sans text-[var(--text-secondary)]">
                          Monthly Payment (P&amp;I)
                        </td>
                        <td className="py-2 pr-3 text-[var(--text-primary)]">
                          {formatUsd(result.currentMonthlyPI, 2)}/mo
                        </td>
                        <td className="py-2 pr-3 text-[var(--neon-cyan)]">
                          {formatUsd(result.newMonthlyPI, 2)}/mo
                        </td>
                        <td
                          className={`py-2 font-bold ${
                            result.monthlySavings >= 0
                              ? "text-emerald-300"
                              : "text-amber-300"
                          }`}
                        >
                          {result.monthlySavings >= 0
                            ? `Save ${formatUsd(result.monthlySavings, 2)}`
                            : `+${formatUsd(Math.abs(result.monthlySavings), 2)}`}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-sans text-[var(--text-secondary)]">
                          Total Interest Remaining
                        </td>
                        <td className="py-2 pr-3 text-amber-300">
                          {formatUsd(result.currentTotalRemainingInterest)}
                        </td>
                        <td className="py-2 pr-3 text-[var(--neon-cyan)]">
                          {formatUsd(result.newTotalInterest)}
                        </td>
                        <td
                          className={`py-2 font-bold ${
                            result.grossInterestSaved >= 0
                              ? "text-emerald-300"
                              : "text-rose-300"
                          }`}
                        >
                          {result.grossInterestSaved >= 0 ? "Save " : "+"}
                          {formatUsd(Math.abs(result.grossInterestSaved))}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {result.rateSensitivityRows.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <h4 className="text-xs font-bold text-[var(--text-primary)]">
                      Rate-Drop Sensitivity ({result.newTermYears}-Yr New Loan)
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border-collapse tabular-nums">
                        <thead>
                          <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                            <th className="py-1.5 pr-3">New Rate</th>
                            <th className="py-1.5 pr-3">New P&amp;I</th>
                            <th className="py-1.5 pr-3">Monthly Diff</th>
                            <th className="py-1.5 pr-3">Break-Even</th>
                            <th className="py-1.5">Net Savings</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06] font-mono">
                          {result.rateSensitivityRows.map((row) => (
                            <tr key={row.rateLabel}>
                              <td className="py-1.5 pr-3 text-[var(--text-primary)] whitespace-nowrap">
                                {row.rateLabel}{" "}
                                <span className="text-[var(--text-muted)]">
                                  ({row.rateDropLabel})
                                </span>
                              </td>
                              <td className="py-1.5 pr-3 text-[var(--neon-cyan)] whitespace-nowrap">
                                {formatUsd(row.newMonthlyPI, 0)}/mo
                              </td>
                              <td
                                className={`py-1.5 pr-3 whitespace-nowrap ${
                                  row.monthlySavings >= 0
                                    ? "text-emerald-300"
                                    : "text-amber-300"
                                }`}
                              >
                                {row.monthlySavings >= 0
                                  ? `Save ${formatUsd(row.monthlySavings, 0)}`
                                  : `+${formatUsd(Math.abs(row.monthlySavings), 0)}`}
                              </td>
                              <td className="py-1.5 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                                {formatBreakEvenLabel(row.breakEvenMonths)}
                              </td>
                              <td
                                className={`py-1.5 font-semibold whitespace-nowrap ${
                                  row.netLifetimeSavings >= 0
                                    ? "text-emerald-300"
                                    : "text-rose-300"
                                }`}
                              >
                                {row.netLifetimeSavings >= 0 ? "+" : "-"}
                                {formatUsd(Math.abs(row.netLifetimeSavings))}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {REFINANCE_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  AmortizationView,
  DEFAULT_LOAN_INPUT,
  EXTRA_PAYMENT_CHIPS,
  LOAN_DISCLAIMER,
  LOAN_PRESETS,
  LoanTermUnit,
  buildLoanAmortizationCsv,
  calculateLoan,
  formatLoanSummary,
  formatLoanUsd,
  formatMonthsDuration,
} from "@/lib/generators/loanCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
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

export default function LoanCalculatorApp() {
  const [loanAmountInput, setLoanAmountInput] = useState<string>(
    String(DEFAULT_LOAN_INPUT.loanAmount),
  );
  const [rateInput, setRateInput] = useState<string>(
    String(DEFAULT_LOAN_INPUT.annualRatePercent),
  );
  const [termValueInput, setTermValueInput] = useState<string>(
    String(DEFAULT_LOAN_INPUT.termValue),
  );
  const [termUnit, setTermUnit] = useState<LoanTermUnit>(
    DEFAULT_LOAN_INPUT.termUnit,
  );
  const [extraPaymentInput, setExtraPaymentInput] = useState<string>(
    String(DEFAULT_LOAN_INPUT.extraMonthlyPayment),
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [scheduleView, setScheduleView] = useState<AmortizationView>("yearly");
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateLoan({
        loanAmount: parseNonNegative(loanAmountInput),
        annualRatePercent: parseNonNegative(rateInput),
        termValue: parseNonNegative(termValueInput),
        termUnit,
        extraMonthlyPayment: parseNonNegative(extraPaymentInput),
      }),
    [loanAmountInput, rateInput, termValueInput, termUnit, extraPaymentInput],
  );

  const handleTermUnitSwitch = (nextUnit: LoanTermUnit) => {
    if (nextUnit === termUnit) return;
    const current = parseNonNegative(termValueInput);
    if (nextUnit === "months") {
      const converted = Math.max(1, Math.min(600, Math.round(current * 12)));
      setTermValueInput(String(converted));
    } else {
      const converted = Math.max(
        1,
        Math.min(50, Math.round((current / 12) * 10) / 10),
      );
      setTermValueInput(String(converted));
    }
    setTermUnit(nextUnit);
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "loan-calculator",
      action: "term_unit_switch",
      unit: nextUnit,
    });
  };

  const handlePreset = (presetId: string) => {
    const preset = LOAN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setLoanAmountInput(String(preset.loanAmount));
    setRateInput(String(preset.annualRatePercent));
    setTermValueInput(String(preset.termValue));
    setTermUnit(preset.termUnit);
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "loan-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setLoanAmountInput(String(DEFAULT_LOAN_INPUT.loanAmount));
    setRateInput(String(DEFAULT_LOAN_INPUT.annualRatePercent));
    setTermValueInput(String(DEFAULT_LOAN_INPUT.termValue));
    setTermUnit(DEFAULT_LOAN_INPUT.termUnit);
    setExtraPaymentInput(String(DEFAULT_LOAN_INPUT.extraMonthlyPayment));
    setActivePreset(null);
    setScheduleView("yearly");
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const summary = formatLoanSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "loan-calculator",
      hasExtra: result.extraMonthlyPayment > 0,
    });
    track("generate_success", {
      generator: "loan-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildLoanAmortizationCsv(result, scheduleView);
    triggerCsvDownload(csv, `loan-amortization-${scheduleView}.csv`);
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "loan-calculator",
      action: "export_csv",
      view: scheduleView,
    });
  };

  const hasExtraSavings =
    result.valid &&
    result.extraMonthlyPayment > 0 &&
    (result.interestSaved > 0 || result.monthsSaved > 0);

  // Pure SVG Principal vs Interest proportion bar coordinates
  const svgW = 600;
  const svgH = 44;
  const principalW = Math.max(
    0,
    Math.min(svgW, (result.principalSharePercent / 100) * svgW),
  );
  const interestW = Math.max(0, svgW - principalW);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-loan-calculator-app
    >
      {/* Quick Loan Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick Loan Presets</span>
          <button
            type="button"
            data-loan-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {LOAN_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-loan-preset={preset.id}
                aria-pressed={isActive}
                onClick={() => handlePreset(preset.id)}
                className={`rounded-xl px-3 py-2.5 text-left border transition-all min-w-0 ${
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
          {/* Loan Amount */}
          <div className="space-y-1.5">
            <label htmlFor="loan-amount" className="control-label block">
              Loan Amount
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="loan-amount"
                data-loan-amount
                type="text"
                inputMode="decimal"
                value={loanAmountInput}
                onChange={(e) => {
                  setLoanAmountInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "loan-calculator",
                    action: "amount_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Annual Interest Rate */}
          <div className="space-y-1.5">
            <label htmlFor="loan-rate" className="control-label block">
              Annual Interest Rate (APR)
            </label>
            <div className="relative">
              <input
                id="loan-rate"
                data-loan-rate
                type="text"
                inputMode="decimal"
                value={rateInput}
                onChange={(e) => {
                  setRateInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "loan-calculator",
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

          {/* Loan Term (Years or Months) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="loan-term" className="control-label">
                Loan Term
              </label>
              <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                {result.originalTermMonths} total months
              </span>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <input
                id="loan-term"
                data-loan-term-value
                type="text"
                inputMode="decimal"
                value={termValueInput}
                onChange={(e) => {
                  setTermValueInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="col-span-6 rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <div
                role="group"
                aria-label="Loan term unit"
                className="col-span-6 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
              >
                <button
                  type="button"
                  data-loan-term-unit="years"
                  aria-pressed={termUnit === "years"}
                  onClick={() => handleTermUnitSwitch("years")}
                  className={`rounded-lg text-xs font-bold transition-all ${
                    termUnit === "years"
                      ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Years
                </button>
                <button
                  type="button"
                  data-loan-term-unit="months"
                  aria-pressed={termUnit === "months"}
                  onClick={() => handleTermUnitSwitch("months")}
                  className={`rounded-lg text-xs font-bold transition-all ${
                    termUnit === "months"
                      ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Months
                </button>
              </div>
            </div>
          </div>

          {/* Optional Extra Monthly Payment */}
          <div className="space-y-2 pt-1 border-t border-white/10">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="loan-extra" className="control-label text-emerald-300">
                Optional Extra Monthly Payment
              </label>
              <span className="text-[11px] text-emerald-300/80">
                100% to principal
              </span>
            </div>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-emerald-300/80"
              >
                $
              </span>
              <input
                id="loan-extra"
                data-loan-extra
                type="text"
                inputMode="decimal"
                value={extraPaymentInput}
                onChange={(e) => {
                  setExtraPaymentInput(e.target.value);
                  setCopied(false);
                  track("generate_success", {
                    generator: "loan-calculator",
                    action: "extra_payment_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-emerald-400/30 pl-8 pr-14 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-emerald-400"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-muted)]"
              >
                /mo
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {EXTRA_PAYMENT_CHIPS.map((amt) => {
                const selected = parseNonNegative(extraPaymentInput) === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    data-loan-extra-chip={amt}
                    onClick={() => {
                      setExtraPaymentInput(String(amt));
                      setCopied(false);
                      track("generate_success", {
                        generator: "loan-calculator",
                        action: "extra_chip",
                        amount: amt,
                      });
                    }}
                    className={`rounded-lg py-1.5 text-xs font-bold tabular-nums border transition-all ${
                      selected
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {amt === 0 ? "$0" : `+$${amt}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              data-loan-export-csv
              disabled={!result.valid}
              onClick={handleExportCsv}
              className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {exported ? "✓ Exported CSV!" : "Export Amortization CSV"}
            </button>
            <button
              type="button"
              data-loan-copy
              disabled={!result.valid}
              onClick={handleCopySummary}
              className="w-full rounded-xl border border-white/15 bg-[rgba(8,8,15,0.65)] hover:border-[var(--neon-cyan)]/60 py-2.5 px-4 text-xs sm:text-sm font-bold text-[var(--text-primary)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copied ? "✓ Copied Summary!" : "Copy Summary"}
            </button>
          </div>
        </div>

        {/* Right: KPIs + Extra Payment Savings + Pure SVG Principal vs Interest Bar */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Primary Monthly Payment Card */}
          <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.06)] p-4 sm:p-5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                Scheduled Monthly Payment
              </span>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                Payoff: {formatMonthsDuration(result.monthsToPayoff)} (
                {result.monthsToPayoff} mos)
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p
                data-loan-monthly-payment
                className="text-3xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {result.valid ? formatLoanUsd(result.monthlyPayment) : "$0.00"}
              </p>
              <span className="text-sm text-[var(--text-muted)]">/month</span>
            </div>
            {result.valid && result.extraMonthlyPayment > 0 && (
              <p className="text-xs text-emerald-300 tabular-nums font-semibold">
                With +{formatLoanUsd(result.extraMonthlyPayment)}/mo extra:{" "}
                {formatLoanUsd(result.effectiveMonthlyOutflow)}/mo total outflow
              </p>
            )}
          </div>

          {/* Total Interest & Total Cost */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-amber-300/90">
                Total Interest Paid
              </p>
              <p
                data-loan-total-interest
                className="mt-1 text-xl sm:text-2xl font-extrabold tabular-nums text-amber-300 truncate"
              >
                {formatLoanUsd(result.totalInterestPaid)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {result.interestSharePercent.toFixed(1)}% of total cost
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total Cost (Principal + Interest)
              </p>
              <p
                data-loan-total-cost
                className="mt-1 text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--text-primary)] truncate"
              >
                {formatLoanUsd(result.totalCost)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                Principal: {formatLoanUsd(result.loanAmount, 0)}
              </p>
            </div>
          </div>

          {/* Extra Monthly Payment Savings Highlight (Green Badge) */}
          <div
            data-loan-savings-card
            className={`rounded-xl border p-4 transition-all ${
              hasExtraSavings
                ? "border-emerald-400/55 bg-emerald-500/15 shadow-[0_0_18px_rgba(16,185,129,0.16)]"
                : "border-white/10 bg-[rgba(8,8,15,0.45)]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span
                className={`text-xs font-bold uppercase tracking-wider ${
                  hasExtraSavings
                    ? "text-emerald-300"
                    : "text-[var(--text-muted)]"
                }`}
              >
                Extra Payment Payoff Savings
              </span>
              {hasExtraSavings && (
                <span
                  data-loan-savings-badge
                  className="rounded-full border border-emerald-400/60 bg-emerald-500/25 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200"
                >
                  Early Payoff Active
                </span>
              )}
            </div>

            {hasExtraSavings ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-emerald-200/80">
                    Interest Saved
                  </p>
                  <p
                    data-loan-interest-saved
                    className="text-2xl font-extrabold text-emerald-300"
                  >
                    {formatLoanUsd(result.interestSaved)}
                  </p>
                  <p className="text-[11px] text-emerald-200/75 mt-0.5">
                    Down from {formatLoanUsd(result.baselineTotalInterest)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-emerald-200/80">
                    Months Shaved Off
                  </p>
                  <p
                    data-loan-months-saved
                    className="text-2xl font-extrabold text-emerald-300"
                  >
                    {result.monthsSaved}{" "}
                    {result.monthsSaved === 1 ? "mo" : "mos"}
                  </p>
                  <p className="text-[11px] text-emerald-200/75 mt-0.5">
                    {formatMonthsDuration(result.monthsSaved)} faster payoff
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Enter an <strong className="text-[var(--text-primary)]">Extra Monthly Payment</strong>{" "}
                (e.g., <code className="text-emerald-300">+$250/mo</code>) on the
                left to see exact interest saved and months shaved off your loan.
              </p>
            )}
          </div>

          {/* Pure SVG Principal vs Interest Proportion Bar */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Principal vs. Interest Breakdown
              </span>
              <span className="text-xs tabular-nums text-[var(--text-muted)]">
                {result.principalSharePercent.toFixed(1)}% Principal ·{" "}
                {result.interestSharePercent.toFixed(1)}% Interest
              </span>
            </div>

            <div className="w-full overflow-hidden">
              <svg
                data-loan-svg-bar
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Principal ${result.principalSharePercent.toFixed(1)}% (${formatLoanUsd(result.loanAmount)}) vs Interest ${result.interestSharePercent.toFixed(1)}% (${formatLoanUsd(result.totalInterestPaid)})`}
              >
                <defs>
                  <clipPath id="loan-bar-clip">
                    <rect x="0" y="6" width={svgW} height="32" rx="10" ry="10" />
                  </clipPath>
                </defs>
                <g clipPath="url(#loan-bar-clip)">
                  <rect
                    x="0"
                    y="6"
                    width={principalW}
                    height="32"
                    fill="#00e5ff"
                    fillOpacity="0.9"
                  />
                  <rect
                    x={principalW}
                    y="6"
                    width={interestW}
                    height="32"
                    fill="#f59e0b"
                    fillOpacity="0.9"
                  />
                </g>
                {principalW >= 85 && (
                  <text
                    x={principalW / 2}
                    y="26"
                    textAnchor="middle"
                    fill="#07111c"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {result.principalSharePercent.toFixed(1)}%
                  </text>
                )}
                {interestW >= 85 && (
                  <text
                    x={principalW + interestW / 2}
                    y="26"
                    textAnchor="middle"
                    fill="#1a1103"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {result.interestSharePercent.toFixed(1)}%
                  </text>
                )}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#00e5ff]" />
                Principal:{" "}
                <strong className="text-[var(--text-primary)]">
                  {formatLoanUsd(result.loanAmount)}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#f59e0b]" />
                Interest:{" "}
                <strong className="text-amber-300">
                  {formatLoanUsd(result.totalInterestPaid)}
                </strong>
              </span>
            </div>
          </div>

          {/* Financial Disclaimer */}
          <div
            data-loan-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{LOAN_DISCLAIMER}</strong>{" "}
            Estimates cover principal and interest only and exclude property
            taxes, homeowners insurance, PMI, HOA dues, or lender origination
            fees.
          </div>
        </div>
      </div>

      {/* Yearly / Monthly Amortization Schedule Table */}
      <div className="glass-card p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Amortization Schedule (
              {scheduleView === "yearly"
                ? `${result.yearlySchedule.length} Years`
                : `${result.monthlySchedule.length} Months`}
              )
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Toggle between annual summary and full month-by-month breakdown.
            </p>
          </div>
          <div
            role="group"
            aria-label="Amortization schedule granularity"
            className="inline-grid grid-cols-2 gap-1 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
          >
            <button
              type="button"
              data-loan-view-yearly
              aria-pressed={scheduleView === "yearly"}
              onClick={() => setScheduleView("yearly")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                scheduleView === "yearly"
                  ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                  : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Yearly
            </button>
            <button
              type="button"
              data-loan-view-monthly
              aria-pressed={scheduleView === "monthly"}
              onClick={() => setScheduleView("monthly")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                scheduleView === "monthly"
                  ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                  : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[440px] overflow-y-auto rounded-xl border border-white/10">
          <table
            data-loan-amortization-table
            data-schedule-view={scheduleView}
            className="w-full text-xs sm:text-sm border-collapse"
          >
            <thead className="sticky top-0 z-10 bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
              <tr>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                  {scheduleView === "yearly" ? "Year" : "Month"}
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Payment
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Principal
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Interest
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] tabular-nums">
              {scheduleView === "yearly"
                ? result.yearlySchedule.map((row) => (
                    <tr
                      key={`y-${row.year}`}
                      className="hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        Year {row.year}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[var(--text-secondary)] whitespace-nowrap">
                        {formatLoanUsd(row.totalPayment)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                        {formatLoanUsd(row.principalPaid)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-amber-300 whitespace-nowrap">
                        {formatLoanUsd(row.interestPaid)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                        {formatLoanUsd(row.endingBalance)}
                      </td>
                    </tr>
                  ))
                : result.monthlySchedule.map((row) => (
                    <tr
                      key={`m-${row.month}`}
                      className="hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        Mo {row.month}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[var(--text-secondary)] whitespace-nowrap">
                        {formatLoanUsd(row.payment)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                        {formatLoanUsd(row.principalPaid)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-amber-300 whitespace-nowrap">
                        {formatLoanUsd(row.interestPaid)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                        {formatLoanUsd(row.endingBalance)}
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

"use client";

import { useMemo, useState } from "react";
import {
  CREDIT_CARD_PAYOFF_DISCLAIMER,
  CREDIT_CARD_PRESETS,
  CreditCardPayoffMode,
  DEFAULT_CREDIT_CARD_INPUT,
  TARGET_MONTH_CHIPS,
  buildCreditCardPayoffCsv,
  calculateCreditCardPayoff,
  formatCreditCardPayoffSummary,
  formatCreditCardUsd,
} from "@/lib/generators/creditCardPayoffCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function parseTargetMonths(raw: string): number {
  const cleaned = raw.replace(/[^0-9]/g, "");
  if (!cleaned) return 1;
  const parsed = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(parsed)) return 1;
  return Math.min(600, Math.max(1, parsed));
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

export default function CreditCardPayoffCalculatorApp() {
  const [mode, setMode] = useState<CreditCardPayoffMode>(
    DEFAULT_CREDIT_CARD_INPUT.mode,
  );
  const [balanceInput, setBalanceInput] = useState<string>(
    String(DEFAULT_CREDIT_CARD_INPUT.balance),
  );
  const [aprInput, setAprInput] = useState<string>(
    String(DEFAULT_CREDIT_CARD_INPUT.aprPercent),
  );
  const [paymentInput, setPaymentInput] = useState<string>(
    String(DEFAULT_CREDIT_CARD_INPUT.monthlyPayment),
  );
  const [targetMonthsInput, setTargetMonthsInput] = useState<string>(
    String(DEFAULT_CREDIT_CARD_INPUT.targetMonths),
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateCreditCardPayoff({
        mode,
        balance: parseNonNegative(balanceInput),
        aprPercent: parseNonNegative(aprInput),
        monthlyPayment: parseNonNegative(paymentInput),
        targetMonths: parseTargetMonths(targetMonthsInput),
      }),
    [mode, balanceInput, aprInput, paymentInput, targetMonthsInput],
  );

  const handleModeSwitch = (nextMode: CreditCardPayoffMode) => {
    setMode(nextMode);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "credit-card-payoff-calculator",
      action: "mode_switch",
      mode: nextMode,
    });
  };

  const handlePreset = (presetId: string) => {
    const preset = CREDIT_CARD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setBalanceInput(String(preset.input.balance));
    setAprInput(String(preset.input.aprPercent));
    setPaymentInput(String(preset.input.monthlyPayment));
    setTargetMonthsInput(String(preset.input.targetMonths));
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "credit-card-payoff-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setMode(DEFAULT_CREDIT_CARD_INPUT.mode);
    setBalanceInput(String(DEFAULT_CREDIT_CARD_INPUT.balance));
    setAprInput(String(DEFAULT_CREDIT_CARD_INPUT.aprPercent));
    setPaymentInput(String(DEFAULT_CREDIT_CARD_INPUT.monthlyPayment));
    setTargetMonthsInput(String(DEFAULT_CREDIT_CARD_INPUT.targetMonths));
    setActivePreset(null);
    setCopied(false);
    setExported(false);
  };

  const handleApplyExtraPayment = (newPayment: number, extraAmount: number) => {
    setMode("payment");
    setPaymentInput(String(Math.round(newPayment * 100) / 100));
    setActivePreset(null);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "credit-card-payoff-calculator",
      action: "apply_extra_payment",
      extraAmount,
    });
  };

  const handleCopySummary = async () => {
    if (!result.valid) return;
    const summary = formatCreditCardPayoffSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "credit-card-payoff-calculator",
      mode,
    });
    track("generate_success", {
      generator: "credit-card-payoff-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    if (!result.valid) return;
    const csv = buildCreditCardPayoffCsv(result);
    triggerCsvDownload(csv, "credit-card-payoff-schedule.csv");
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "credit-card-payoff-calculator",
      action: "export_csv",
      months: result.monthsToPayoff,
    });
  };

  // Pure SVG Principal vs. Interest Horizontal Stacked Bar geometry
  const barSvgWidth = 600;
  const barSvgHeight = 44;
  const principalWidth = Math.max(
    0,
    Math.min(barSvgWidth, (result.principalSharePercent / 100) * barSvgWidth),
  );
  const interestWidth = Math.max(0, barSvgWidth - principalWidth);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-cc-calculator-app
    >
      {/* 3 Quick Card Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick US Credit Card Examples</span>
          <button
            type="button"
            data-cc-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {CREDIT_CARD_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-cc-preset={preset.id}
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
        {/* Left: Mode Switch + Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4 min-w-0">
          {/* Dual Mode Switcher */}
          <div className="space-y-1.5">
            <span className="control-label block">Calculation Mode</span>
            <div
              role="group"
              aria-label="Credit card payoff calculation mode"
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                data-cc-mode="payment"
                aria-pressed={mode === "payment"}
                onClick={() => handleModeSwitch("payment")}
                className={`rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold border transition-all ${
                  mode === "payment"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)] text-[var(--text-primary)] shadow-[0_0_12px_rgba(0,229,255,0.18)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                By Monthly Payment
              </button>
              <button
                type="button"
                data-cc-mode="target_months"
                aria-pressed={mode === "target_months"}
                onClick={() => handleModeSwitch("target_months")}
                className={`rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold border transition-all ${
                  mode === "target_months"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)] text-[var(--text-primary)] shadow-[0_0_12px_rgba(0,229,255,0.18)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                By Target Months
              </button>
            </div>
          </div>

          {/* Card Balance */}
          <div className="space-y-1.5">
            <label htmlFor="cc-balance" className="control-label block">
              Card Balance
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="cc-balance"
                data-cc-balance
                type="text"
                inputMode="decimal"
                value={balanceInput}
                onChange={(e) => {
                  setBalanceInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "credit-card-payoff-calculator",
                    action: "balance_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Interest Rate APR % */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="cc-apr" className="control-label">
                Interest Rate (APR)
              </label>
              <span className="text-[11px] tabular-nums text-amber-300">
                1st mo interest: {formatCreditCardUsd(result.firstMonthInterest)}
              </span>
            </div>
            <div className="relative">
              <input
                id="cc-apr"
                data-cc-apr
                type="text"
                inputMode="decimal"
                value={aprInput}
                onChange={(e) => {
                  setAprInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "credit-card-payoff-calculator",
                    action: "apr_change",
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

          {/* Mode-Specific Input: Monthly Payment OR Target Payoff Months */}
          {mode === "payment" ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="cc-payment" className="control-label">
                  Monthly Payment
                </label>
                {result.aprPercent > 0 && result.balance > 0 && (
                  <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                    Must be &gt; {formatCreditCardUsd(result.firstMonthInterest)}
                  </span>
                )}
              </div>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
                >
                  $
                </span>
                <input
                  id="cc-payment"
                  data-cc-payment
                  type="text"
                  inputMode="decimal"
                  value={paymentInput}
                  onChange={(e) => {
                    setPaymentInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "credit-card-payoff-calculator",
                      action: "payment_change",
                    });
                  }}
                  className={`w-full rounded-xl bg-[rgba(8,8,15,0.75)] border pl-8 pr-14 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none ${
                    result.paymentTooLow
                      ? "border-rose-400 focus:border-rose-400"
                      : "border-white/15 focus:border-[var(--neon-cyan)]"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-muted)]"
                >
                  /mo
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="cc-target-months" className="control-label">
                  Target Payoff Months
                </label>
                <span className="text-xs font-bold tabular-nums text-[var(--neon-cyan)]">
                  {result.targetMonths}{" "}
                  {result.targetMonths === 1 ? "month" : "months"}
                </span>
              </div>
              <input
                id="cc-target-months"
                data-cc-target-months
                type="text"
                inputMode="numeric"
                value={targetMonthsInput}
                onChange={(e) => {
                  setTargetMonthsInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "credit-card-payoff-calculator",
                    action: "target_months_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {TARGET_MONTH_CHIPS.map((m) => {
                  const selected = result.targetMonths === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      data-cc-target-chip={m}
                      aria-pressed={selected}
                      onClick={() => {
                        setTargetMonthsInput(String(m));
                        setActivePreset(null);
                        setCopied(false);
                        track("generate_success", {
                          generator: "credit-card-payoff-calculator",
                          action: "target_chip",
                          months: m,
                        });
                      }}
                      className={`rounded-lg py-1.5 text-xs font-bold tabular-nums border transition-all ${
                        selected
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)] text-[var(--text-primary)]"
                          : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {m}m
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Safety Warning when Monthly Payment <= Monthly Interest */}
          {result.error && (
            <div
              data-cc-warning
              role="alert"
              className="rounded-xl border border-rose-400/50 bg-rose-500/15 px-3.5 py-3 text-xs sm:text-sm font-semibold text-rose-200 leading-relaxed"
            >
              {result.error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              data-cc-export-csv
              disabled={!result.valid}
              onClick={handleExportCsv}
              className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {exported ? "✓ Exported CSV!" : "Export CSV"}
            </button>
            <button
              type="button"
              data-cc-copy
              disabled={!result.valid}
              onClick={handleCopySummary}
              className="w-full rounded-xl border border-white/15 bg-[rgba(8,8,15,0.65)] hover:border-[var(--neon-cyan)]/60 py-2.5 px-4 text-xs sm:text-sm font-bold text-[var(--text-primary)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copied ? "✓ Copied Summary!" : "Copy Summary"}
            </button>
          </div>
        </div>

        {/* Right: KPIs + Extra Monthly Savings Cards + SVG Principal vs. Interest Bar */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Primary Hero Result */}
          <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.06)] p-4 sm:p-5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                {mode === "payment"
                  ? "Time to Debt-Free"
                  : `Required Monthly Payment (${result.targetMonths} Months)`}
              </span>
              {result.valid && (
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 tabular-nums">
                  Est. Payoff: {result.payoffDateLabel}
                </span>
              )}
            </div>
            <p
              data-cc-primary-output
              className="text-3xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)] break-words"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {!result.valid
                ? "—"
                : mode === "payment"
                  ? `${result.monthsToPayoff} ${result.monthsToPayoff === 1 ? "Month" : "Months"}`
                  : `${formatCreditCardUsd(result.monthlyPayment)}/mo`}
            </p>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              {result.valid ? (
                mode === "payment" ? (
                  <>
                    Payoff duration:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {result.yearsLabel}
                    </strong>{" "}
                    at{" "}
                    <strong className="text-[var(--neon-cyan)]">
                      {formatCreditCardUsd(result.monthlyPayment)}/mo
                    </strong>
                  </>
                ) : (
                  <>
                    Debt-free in{" "}
                    <strong className="text-[var(--text-primary)]">
                      {result.monthsToPayoff} months ({result.yearsLabel})
                    </strong>{" "}
                    by{" "}
                    <strong className="text-emerald-300">
                      {result.payoffDateLabel}
                    </strong>
                  </>
                )
              ) : (
                "Adjust your payment above the monthly interest charge to see your payoff timeline."
              )}
            </p>
          </div>

          {/* 3 Secondary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.07] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-amber-300/90">
                Total Interest Paid
              </p>
              <p
                data-cc-total-interest
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-amber-300 truncate"
              >
                {result.valid ? formatCreditCardUsd(result.totalInterest) : "—"}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {result.valid
                  ? `${result.interestSharePercent.toFixed(1)}% of total paid`
                  : "Interest cost"}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total Paid
              </p>
              <p
                data-cc-total-paid
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text-primary)] truncate"
              >
                {result.valid ? formatCreditCardUsd(result.totalPaid) : "—"}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                Principal + interest
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Payoff Date
              </p>
              <p
                data-cc-payoff-date
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--neon-cyan)] truncate"
              >
                {result.valid ? result.payoffDateLabel : "—"}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {result.valid ? result.yearsLabel : "Timeline"}
              </p>
            </div>
          </div>

          {/* +$50 / +$100 Extra Monthly Instant Interest Savings Cards */}
          {result.valid && result.extraComparisons.length > 0 && (
            <div className="space-y-2.5" data-cc-extra-cards>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Instant Extra-Payment Savings (+$50 / +$100 Monthly)
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Tap a card to apply
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.extraComparisons.map((extra) => (
                  <button
                    key={extra.extraAmount}
                    type="button"
                    data-cc-extra-card={extra.extraAmount}
                    onClick={() =>
                      handleApplyExtraPayment(
                        extra.newMonthlyPayment,
                        extra.extraAmount,
                      )
                    }
                    className="rounded-xl border border-emerald-400/35 bg-emerald-500/[0.08] hover:bg-emerald-500/[0.14] hover:border-emerald-300/70 p-3.5 text-left transition-all min-w-0 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-emerald-400/20 px-2 py-0.5 text-xs font-extrabold text-emerald-200 tabular-nums">
                        +${extra.extraAmount}/mo Extra
                      </span>
                      <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                        {formatCreditCardUsd(extra.newMonthlyPayment)}/mo
                      </span>
                    </div>
                    <p className="text-lg sm:text-xl font-extrabold text-emerald-300 tabular-nums">
                      Save {formatCreditCardUsd(extra.interestSaved)}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                      Finish{" "}
                      <strong className="text-[var(--text-primary)]">
                        {extra.monthsSaved}{" "}
                        {extra.monthsSaved === 1 ? "month" : "months"} sooner
                      </strong>{" "}
                      ({extra.newMonths} mos · {extra.newPayoffDateLabel})
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Pure SVG Principal vs. Interest Proportion Bar */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Principal vs. Interest Breakdown
              </span>
              <div className="flex items-center gap-3 text-[11px] text-[var(--text-secondary)] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#00e5ff]" />
                  Principal ({result.principalSharePercent.toFixed(1)}%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#fbbf24]" />
                  Interest ({result.interestSharePercent.toFixed(1)}%)
                </span>
              </div>
            </div>

            <div className="w-full overflow-hidden">
              <svg
                data-cc-svg-chart
                viewBox={`0 0 ${barSvgWidth} ${barSvgHeight}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Principal vs interest breakdown: ${result.principalSharePercent.toFixed(1)}% principal (${formatCreditCardUsd(result.balance)}) and ${result.interestSharePercent.toFixed(1)}% interest (${formatCreditCardUsd(result.totalInterest)})`}
              >
                <rect
                  x={0}
                  y={6}
                  width={barSvgWidth}
                  height={32}
                  rx={8}
                  fill="rgba(255,255,255,0.08)"
                />
                {result.valid && principalWidth > 0 && (
                  <rect
                    x={0}
                    y={6}
                    width={principalWidth}
                    height={32}
                    rx={interestWidth > 0 ? 0 : 8}
                    fill="#00e5ff"
                    fillOpacity={0.9}
                  />
                )}
                {result.valid && interestWidth > 0 && (
                  <rect
                    x={principalWidth}
                    y={6}
                    width={interestWidth}
                    height={32}
                    fill="#fbbf24"
                    fillOpacity={0.92}
                  />
                )}
                {result.valid && principalWidth > 110 && (
                  <text
                    x={principalWidth / 2}
                    y={26}
                    textAnchor="middle"
                    fill="#04131c"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {formatCreditCardUsd(result.balance, 0)} Principal
                  </text>
                )}
                {result.valid && interestWidth > 110 && (
                  <text
                    x={principalWidth + interestWidth / 2}
                    y={26}
                    textAnchor="middle"
                    fill="#1f1402"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {formatCreditCardUsd(result.totalInterest, 0)} Interest
                  </text>
                )}
              </svg>
            </div>
          </div>

          {/* Non-Financial Advice Disclaimer */}
          <div
            data-cc-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">
              {CREDIT_CARD_PAYOFF_DISCLAIMER}
            </strong>{" "}
            Estimates assume a fixed APR, no new card purchases, and monthly
            compounding. Check your cardholder agreement for daily periodic rate
            rules, annual fees, or promotional APR expiration terms.
          </div>
        </div>
      </div>

      {/* Month-by-Month Amortization Schedule Table */}
      {result.valid && result.schedule.length > 0 && (
        <div className="glass-card p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Monthly Payoff Amortization Schedule ({result.schedule.length}{" "}
              {result.schedule.length === 1 ? "Month" : "Months"})
            </h2>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              {formatCreditCardUsd(result.balance)} @ {result.aprPercent.toFixed(2)}% APR ·{" "}
              {formatCreditCardUsd(result.monthlyPayment)}/mo
            </span>
          </div>

          <div className="overflow-x-auto max-h-[420px] overflow-y-auto rounded-xl border border-white/10">
            <table
              data-cc-schedule-table
              className="w-full text-xs sm:text-sm border-collapse"
            >
              <thead className="sticky top-0 z-10 bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
                <tr>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                    Month
                  </th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                    Date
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
                {result.schedule.map((row) => (
                  <tr
                    key={row.month}
                    className="hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      #{row.month}
                    </td>
                    <td className="py-2 px-3 text-[var(--text-secondary)] whitespace-nowrap">
                      {row.dateLabel}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-[var(--text-primary)] whitespace-nowrap">
                      {formatCreditCardUsd(row.payment)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                      {formatCreditCardUsd(row.principal)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-amber-300 whitespace-nowrap">
                      {formatCreditCardUsd(row.interest)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-emerald-300 whitespace-nowrap">
                      {formatCreditCardUsd(row.remainingBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

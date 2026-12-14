"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_STUDENT_LOAN_INPUT,
  STUDENT_LOAN_DISCLAIMER,
  STUDENT_LOAN_EXTRA_CHIPS,
  STUDENT_LOAN_PRESETS,
  STUDENT_LOAN_TERM_CHIPS,
  StudentLoanScheduleView,
  buildStudentLoanCsv,
  calculateStudentLoan,
  formatStudentLoanDuration,
  formatStudentLoanSummary,
  formatStudentLoanUsd,
} from "@/lib/generators/studentLoanCalculator";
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

export default function StudentLoanCalculatorApp() {
  const [loanAmountInput, setLoanAmountInput] = useState<string>(
    String(DEFAULT_STUDENT_LOAN_INPUT.loanAmount),
  );
  const [rateInput, setRateInput] = useState<string>(
    String(DEFAULT_STUDENT_LOAN_INPUT.annualRatePercent),
  );
  const [termYearsInput, setTermYearsInput] = useState<string>(
    String(DEFAULT_STUDENT_LOAN_INPUT.termYears),
  );
  const [extraPaymentInput, setExtraPaymentInput] = useState<string>(
    String(DEFAULT_STUDENT_LOAN_INPUT.extraMonthlyPayment),
  );
  const [activePreset, setActivePreset] = useState<string | null>("undergrad-37k");
  const [scheduleView, setScheduleView] =
    useState<StudentLoanScheduleView>("yearly");
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateStudentLoan({
        loanAmount: parseNonNegative(loanAmountInput),
        annualRatePercent: parseNonNegative(rateInput),
        termYears: parseNonNegative(termYearsInput),
        extraMonthlyPayment: parseNonNegative(extraPaymentInput),
      }),
    [loanAmountInput, rateInput, termYearsInput, extraPaymentInput],
  );

  const handlePreset = (presetId: string) => {
    const preset = STUDENT_LOAN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setLoanAmountInput(String(preset.input.loanAmount));
    setRateInput(String(preset.input.annualRatePercent));
    setTermYearsInput(String(preset.input.termYears));
    setExtraPaymentInput(String(preset.input.extraMonthlyPayment));
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "student-loan-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setLoanAmountInput(String(DEFAULT_STUDENT_LOAN_INPUT.loanAmount));
    setRateInput(String(DEFAULT_STUDENT_LOAN_INPUT.annualRatePercent));
    setTermYearsInput(String(DEFAULT_STUDENT_LOAN_INPUT.termYears));
    setExtraPaymentInput(String(DEFAULT_STUDENT_LOAN_INPUT.extraMonthlyPayment));
    setActivePreset("undergrad-37k");
    setScheduleView("yearly");
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const summary = formatStudentLoanSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "student-loan-calculator",
      hasExtra: result.extraMonthlyPayment > 0,
    });
    track("generate_success", {
      generator: "student-loan-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildStudentLoanCsv(result, scheduleView);
    if (!csv) return;
    triggerCsvDownload(csv, `student-loan-amortization-${scheduleView}.csv`);
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "student-loan-calculator",
      action: "export_csv",
      view: scheduleView,
    });
  };

  const hasExtraSavings =
    result.valid &&
    result.extraMonthlyPayment > 0 &&
    (result.interestSaved > 0 || result.monthsSaved > 0);

  // Pure SVG Principal vs. Remaining Balance Trajectory Chart (fixed viewBox => 0 CLS)
  const chartW = 640;
  const chartH = 220;
  const padL = 56;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxY = Math.max(1, result.loanAmount);
  const maxYear = Math.max(1, result.termYears);

  const xForYear = (year: number) => padL + (year / maxYear) * plotW;
  const yForAmount = (amount: number) =>
    padT + plotH - (Math.max(0, Math.min(maxY, amount)) / maxY) * plotH;

  const balancePath = result.balanceCurve
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForYear(pt.year).toFixed(1)},${yForAmount(pt.balance).toFixed(1)}`,
    )
    .join(" ");

  const balanceAreaPath =
    result.balanceCurve.length > 1
      ? `${balancePath} L${xForYear(result.balanceCurve[result.balanceCurve.length - 1].year).toFixed(1)},${(padT + plotH).toFixed(1)} L${xForYear(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : "";

  const principalPath = result.balanceCurve
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForYear(pt.year).toFixed(1)},${yForAmount(pt.cumulativePrincipal).toFixed(1)}`,
    )
    .join(" ");

  const standardPath = result.balanceCurve
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForYear(pt.year).toFixed(1)},${yForAmount(pt.standardBalance).toFixed(1)}`,
    )
    .join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTickStep = maxYear <= 10 ? 2 : maxYear <= 20 ? 5 : 6;
  const xTicks: number[] = [];
  for (let y = 0; y <= maxYear; y += xTickStep) xTicks.push(y);
  if (xTicks[xTicks.length - 1] !== maxYear) xTicks.push(maxYear);

  const clampedTermForSlider = Math.max(
    5,
    Math.min(30, Math.round(parseNonNegative(termYearsInput) || 10)),
  );

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-student-loan-calculator-app
    >
      {/* 3 Typical US Student Loan Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Student Loan Presets</span>
          <button
            type="button"
            data-student-loan-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {STUDENT_LOAN_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-student-loan-preset={preset.id}
                aria-pressed={isActive}
                onClick={() => handlePreset(preset.id)}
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

      {/* Main Input + Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <h2
            className="text-base font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Loan Details
          </h2>

          {/* Loan Principal */}
          <div className="space-y-1.5">
            <label
              htmlFor="sl-principal"
              className="control-label flex items-center justify-between"
            >
              <span>Loan Principal ($)</span>
              <span className="text-[11px] text-[var(--text-muted)] font-mono">
                {formatStudentLoanUsd(parseNonNegative(loanAmountInput), 0)}
              </span>
            </label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]"
                aria-hidden="true"
              >
                $
              </span>
              <input
                id="sl-principal"
                data-student-loan-amount
                type="number"
                inputMode="decimal"
                min="100"
                max="1000000"
                step="500"
                value={loanAmountInput}
                onChange={(e) => {
                  setLoanAmountInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-white/15 bg-[rgba(8,8,15,0.7)] pl-8 pr-3.5 py-2.5 text-base font-mono text-[var(--text-primary)] focus:border-[var(--neon-cyan)] focus:outline-none tabular-nums"
              />
            </div>
          </div>

          {/* Annual Interest Rate APR % */}
          <div className="space-y-1.5">
            <label
              htmlFor="sl-apr"
              className="control-label flex items-center justify-between"
            >
              <span>Interest Rate (APR %)</span>
              <span className="text-[11px] text-[var(--text-muted)]">
                0% – 25%
              </span>
            </label>
            <div className="relative">
              <input
                id="sl-apr"
                data-student-loan-apr
                type="number"
                inputMode="decimal"
                min="0"
                max="35"
                step="0.05"
                value={rateInput}
                onChange={(e) => {
                  setRateInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-white/15 bg-[rgba(8,8,15,0.7)] pl-3.5 pr-9 py-2.5 text-base font-mono text-[var(--text-primary)] focus:border-[var(--neon-cyan)] focus:outline-none tabular-nums"
              />
              <span
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]"
                aria-hidden="true"
              >
                %
              </span>
            </div>
          </div>

          {/* Repayment Term (5-30 Years) */}
          <div className="space-y-2">
            <label
              htmlFor="sl-term"
              className="control-label flex items-center justify-between"
            >
              <span>Repayment Term (5–30 Years)</span>
              <span className="text-[11px] font-mono text-[var(--neon-cyan)]">
                {clampedTermForSlider} yrs ({clampedTermForSlider * 12} mos)
              </span>
            </label>
            <div className="flex items-center gap-3">
              <input
                aria-label="Repayment Term Slider"
                type="range"
                min={5}
                max={30}
                step={1}
                value={clampedTermForSlider}
                onChange={(e) => {
                  setTermYearsInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="flex-1 accent-[var(--neon-cyan)]"
              />
              <input
                id="sl-term"
                data-student-loan-term
                type="number"
                inputMode="numeric"
                min="5"
                max="30"
                step="1"
                value={termYearsInput}
                onChange={(e) => {
                  setTermYearsInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-20 rounded-xl border border-white/15 bg-[rgba(8,8,15,0.7)] px-3 py-2 text-sm font-mono text-[var(--text-primary)] text-center focus:border-[var(--neon-cyan)] focus:outline-none tabular-nums"
              />
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {STUDENT_LOAN_TERM_CHIPS.map((yr) => {
                const selected = Math.round(parseNonNegative(termYearsInput)) === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    data-student-loan-term-chip={yr}
                    aria-pressed={selected}
                    onClick={() => {
                      setTermYearsInput(String(yr));
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "student-loan-calculator",
                        action: "term_chip",
                        years: yr,
                      });
                    }}
                    className={`rounded-lg py-1.5 text-xs font-mono border transition-colors ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)] font-bold"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-secondary)] hover:border-white/25"
                    }`}
                  >
                    {yr}y
                  </button>
                );
              })}
            </div>
          </div>

          {/* Extra Monthly Payment */}
          <div className="space-y-2 pt-1 border-t border-white/10">
            <label
              htmlFor="sl-extra"
              className="control-label flex items-center justify-between"
            >
              <span>Extra Monthly Payment ($)</span>
              <span className="text-[11px] text-emerald-300">
                100% goes to principal
              </span>
            </label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-emerald-300"
                aria-hidden="true"
              >
                +$
              </span>
              <input
                id="sl-extra"
                data-student-loan-extra
                type="number"
                inputMode="decimal"
                min="0"
                max="50000"
                step="25"
                value={extraPaymentInput}
                onChange={(e) => {
                  setExtraPaymentInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-white/15 bg-[rgba(8,8,15,0.7)] pl-9 pr-3.5 py-2.5 text-base font-mono text-[var(--text-primary)] focus:border-emerald-400 focus:outline-none tabular-nums"
              />
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {STUDENT_LOAN_EXTRA_CHIPS.map((amt) => {
                const selected = Math.round(parseNonNegative(extraPaymentInput)) === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    data-student-loan-extra-chip={amt}
                    aria-pressed={selected}
                    onClick={() => {
                      setExtraPaymentInput(String(amt));
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "student-loan-calculator",
                        action: "extra_chip",
                        extra: amt,
                      });
                    }}
                    className={`rounded-lg py-1.5 text-xs font-mono border transition-colors ${
                      selected
                        ? "border-emerald-400 bg-emerald-500/15 text-emerald-300 font-bold"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-secondary)] hover:border-white/25"
                    }`}
                  >
                    +${amt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: KPI Results + Balance SVG Chart */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          {!result.valid ? (
            <div
              role="alert"
              className="glass-card p-6 border-amber-400/40 bg-amber-500/10 text-sm text-amber-200"
            >
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero Monthly Payment + Summary KPIs */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                      Standard Monthly Payment
                    </p>
                    <p
                      data-student-loan-monthly
                      className="text-3xl sm:text-4xl font-extrabold text-[var(--neon-cyan)] tabular-nums mt-1"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {formatStudentLoanUsd(result.monthlyPayment)}
                      <span className="text-sm font-normal text-[var(--text-muted)]">
                        {" "}
                        /mo
                      </span>
                    </p>
                    {result.extraMonthlyPayment > 0 && (
                      <p className="text-xs text-emerald-300 font-mono mt-1 tabular-nums">
                        Total monthly with extra:{" "}
                        <strong>
                          {formatStudentLoanUsd(result.totalMonthlyPayment)}/mo
                        </strong>
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-student-loan-copy
                      onClick={handleCopySummary}
                      className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.1)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
                    >
                      {copied ? "Copied ✓" : "Copy Summary"}
                    </button>
                    <button
                      type="button"
                      data-student-loan-csv
                      onClick={handleExportCsv}
                      className="rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] transition-colors"
                    >
                      {exported ? "Exported CSV ✓" : "Export CSV"}
                    </button>
                  </div>
                </div>

                {/* 3 Core Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Total Interest
                    </p>
                    <p
                      data-student-loan-interest
                      className="text-lg font-bold text-amber-300 font-mono tabular-nums mt-1"
                    >
                      {formatStudentLoanUsd(result.totalInterest)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                      {result.interestSharePercent.toFixed(1)}% of total cost
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Total Paid
                    </p>
                    <p
                      data-student-loan-total
                      className="text-lg font-bold text-[var(--text-primary)] font-mono tabular-nums mt-1"
                    >
                      {formatStudentLoanUsd(result.totalPaid)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                      Principal {result.principalSharePercent.toFixed(1)}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Payoff Time
                    </p>
                    <p
                      data-student-loan-payoff
                      className="text-lg font-bold text-emerald-300 font-mono tabular-nums mt-1"
                    >
                      {formatStudentLoanDuration(result.actualMonths)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                      {result.actualMonths} monthly payments
                    </p>
                  </div>
                </div>

                {/* Early Payoff Savings Banner */}
                {hasExtraSavings ? (
                  <div
                    data-student-loan-savings
                    className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-emerald-300">
                        Interest Saved with +
                        {formatStudentLoanUsd(result.extraMonthlyPayment, 0)}/mo
                      </p>
                      <p
                        data-student-loan-interest-saved
                        className="text-2xl font-extrabold text-emerald-300 font-mono tabular-nums mt-0.5"
                      >
                        {formatStudentLoanUsd(result.interestSaved)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-emerald-300">
                        Time Shaved Off
                      </p>
                      <p
                        data-student-loan-months-saved
                        className="text-2xl font-extrabold text-emerald-200 font-mono tabular-nums mt-0.5"
                      >
                        {result.monthsSaved} mos{" "}
                        <span className="text-sm font-normal text-emerald-300/90">
                          ({formatStudentLoanDuration(result.monthsSaved)} faster)
                        </span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-[var(--text-muted)]">
                    Tip: Add an <strong>Extra Monthly Payment</strong> (e.g.{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setExtraPaymentInput("100");
                        setActivePreset(null);
                      }}
                      className="text-emerald-300 underline hover:text-emerald-200"
                    >
                      +$100/mo
                    </button>
                    ) to see exact interest saved and months shaved off your loan.
                  </div>
                )}
              </div>

              {/* Principal & Remaining Balance SVG Trend Chart */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Remaining Balance &amp; Principal Paid Trajectory
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--neon-cyan)]" />
                      Remaining Balance
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      Principal Paid
                    </span>
                    {hasExtraSavings && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-0.5 w-3.5 border-t-2 border-dashed border-amber-300" />
                        Standard Balance
                      </span>
                    )}
                  </div>
                </div>
                <div className="w-full overflow-hidden">
                  <svg
                    data-student-loan-svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    width={chartW}
                    height={chartH}
                    role="img"
                    aria-label="Student loan remaining balance and cumulative principal paid chart over the loan term"
                    className="w-full h-auto block"
                  >
                    <defs>
                      <linearGradient id="slBalanceGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Grid Lines + Y Labels */}
                    {yTicks.map((t) => {
                      const val = maxY * t;
                      const y = yForAmount(val);
                      const label =
                        val >= 1000
                          ? `$${Math.round(val / 1000)}k`
                          : `$${Math.round(val)}`;
                      return (
                        <g key={t}>
                          <line
                            x1={padL}
                            y1={y}
                            x2={chartW - padR}
                            y2={y}
                            stroke="rgba(255,255,255,0.08)"
                            strokeWidth="1"
                          />
                          <text
                            x={padL - 8}
                            y={y + 4}
                            textAnchor="end"
                            fill="rgba(226,232,240,0.65)"
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            {label}
                          </text>
                        </g>
                      );
                    })}

                    {/* X Axis Labels */}
                    {xTicks.map((yr) => (
                      <text
                        key={yr}
                        x={xForYear(yr)}
                        y={chartH - 10}
                        textAnchor="middle"
                        fill="rgba(226,232,240,0.65)"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        Yr {yr}
                      </text>
                    ))}

                    {/* Balance Area Fill */}
                    {balanceAreaPath && (
                      <path d={balanceAreaPath} fill="url(#slBalanceGrad)" />
                    )}

                    {/* Standard Baseline Dashed Line when Extra Payment Active */}
                    {hasExtraSavings && standardPath && (
                      <path
                        d={standardPath}
                        fill="none"
                        stroke="#fcd34d"
                        strokeWidth="2"
                        strokeDasharray="5 4"
                      />
                    )}

                    {/* Cumulative Principal Paid Line */}
                    {principalPath && (
                      <path
                        d={principalPath}
                        fill="none"
                        stroke="#34d399"
                        strokeWidth="2.5"
                      />
                    )}

                    {/* Remaining Balance Line */}
                    {balancePath && (
                      <path
                        d={balancePath}
                        fill="none"
                        stroke="#00e5ff"
                        strokeWidth="2.75"
                      />
                    )}
                  </svg>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Switchable Yearly / Monthly Amortization Schedule */}
      {result.valid && (
        <div className="glass-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className="text-base font-bold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Amortization Schedule
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {scheduleView === "yearly"
                  ? `${result.yearlySchedule.length} yearly summary rows`
                  : `${result.monthlySchedule.length} monthly payment rows`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-white/15 bg-[rgba(8,8,15,0.6)] p-1">
                {(["yearly", "monthly"] as const).map((view) => {
                  const active = scheduleView === view;
                  return (
                    <button
                      key={view}
                      type="button"
                      data-student-loan-view={view}
                      aria-pressed={active}
                      onClick={() => {
                        setScheduleView(view);
                        track("generate_success", {
                          generator: "student-loan-calculator",
                          action: "schedule_view",
                          view,
                        });
                      }}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                        active
                          ? "bg-[var(--neon-cyan)] text-[#061018]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {view}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="rounded-xl border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] transition-colors"
              >
                {exported ? "Exported CSV ✓" : "Download CSV"}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[380px] overflow-y-auto rounded-xl border border-white/10">
            <table
              className="w-full text-sm border-collapse tabular-nums"
              data-student-loan-schedule-table
            >
              <thead className="sticky top-0 bg-[#0d1020] z-10">
                <tr className="text-left text-xs text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2.5 px-3">
                    {scheduleView === "yearly" ? "Year" : "Month"}
                  </th>
                  <th className="py-2.5 px-3">Payment</th>
                  <th className="py-2.5 px-3">Principal</th>
                  <th className="py-2.5 px-3">Interest</th>
                  <th className="py-2.5 px-3">Extra</th>
                  <th className="py-2.5 px-3 text-right">Remaining Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {scheduleView === "yearly"
                  ? result.yearlySchedule.map((row) => (
                      <tr key={row.year} className="hover:bg-white/[0.02]">
                        <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                          Year {row.year}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                          {formatStudentLoanUsd(row.totalPayment)}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                          {formatStudentLoanUsd(row.principalPaid)}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                          {formatStudentLoanUsd(row.interestPaid)}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs text-emerald-200 whitespace-nowrap">
                          {formatStudentLoanUsd(row.extraPaid)}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs font-semibold text-[var(--neon-cyan)] text-right whitespace-nowrap">
                          {formatStudentLoanUsd(row.endingBalance)}
                        </td>
                      </tr>
                    ))
                  : result.monthlySchedule.map((row) => (
                      <tr key={row.month} className="hover:bg-white/[0.02]">
                        <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                          Mo {row.month}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                          {formatStudentLoanUsd(row.payment)}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                          {formatStudentLoanUsd(row.principalPaid)}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                          {formatStudentLoanUsd(row.interestPaid)}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs text-emerald-200 whitespace-nowrap">
                          {formatStudentLoanUsd(row.extraPaid)}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs font-semibold text-[var(--neon-cyan)] text-right whitespace-nowrap">
                          {formatStudentLoanUsd(row.endingBalance)}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-[var(--text-muted)]">
            {STUDENT_LOAN_DISCLAIMER}
          </p>
        </div>
      )}
    </section>
  );
}

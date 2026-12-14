"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_PERSONAL_LOAN_INPUT,
  PERSONAL_LOAN_DISCLAIMER,
  PERSONAL_LOAN_PRESETS,
  PERSONAL_LOAN_TERM_CHIPS,
  type PersonalLoanFeeHandling,
  buildPersonalLoanCsv,
  calculatePersonalLoan,
  formatPersonalLoanSummary,
  formatUsd,
} from "@/lib/generators/personalLoanCalculator";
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

function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function PersonalLoanCalculatorApp() {
  const [loanAmountInput, setLoanAmountInput] = useState<string>(
    String(DEFAULT_PERSONAL_LOAN_INPUT.loanAmount),
  );
  const [aprInput, setAprInput] = useState<string>(
    String(DEFAULT_PERSONAL_LOAN_INPUT.aprPercent),
  );
  const [termMonthsInput, setTermMonthsInput] = useState<string>(
    String(DEFAULT_PERSONAL_LOAN_INPUT.termMonths),
  );
  const [feePercentInput, setFeePercentInput] = useState<string>(
    String(DEFAULT_PERSONAL_LOAN_INPUT.originationFeePercent),
  );
  const [feeHandling, setFeeHandling] = useState<PersonalLoanFeeHandling>(
    DEFAULT_PERSONAL_LOAN_INPUT.feeHandling ?? "deducted",
  );
  const [scheduleView, setScheduleView] = useState<"yearly" | "monthly">(
    "yearly",
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    "debt-consolidation",
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculatePersonalLoan({
        loanAmount: parseNonNegative(loanAmountInput),
        aprPercent: parseNonNegative(aprInput),
        termMonths: Math.round(parseNonNegative(termMonthsInput)),
        originationFeePercent: parseNonNegative(feePercentInput),
        feeHandling,
      }),
    [loanAmountInput, aprInput, termMonthsInput, feePercentInput, feeHandling],
  );

  const applyPreset = (presetId: string) => {
    const preset = PERSONAL_LOAN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setLoanAmountInput(String(preset.input.loanAmount));
    setAprInput(String(preset.input.aprPercent));
    setTermMonthsInput(String(preset.input.termMonths));
    setFeePercentInput(String(preset.input.originationFeePercent));
    setFeeHandling(preset.input.feeHandling ?? "deducted");
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "personal-loan-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    applyPreset("debt-consolidation");
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatPersonalLoanSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", {
      generator: "personal-loan-calculator",
      termMonths: result.input.termMonths,
    });
    track("generate_success", {
      generator: "personal-loan-calculator",
      action: "copy_summary",
    });
  };

  const handleDownloadCsv = () => {
    if (!result.valid) return;
    downloadCsv("personal-loan-amortization.csv", buildPersonalLoanCsv(result));
    track("generate_success", {
      generator: "personal-loan-calculator",
      action: "download_csv",
    });
  };

  // Fixed-viewBox SVG cost breakdown bar (0 CLS)
  const barW = 560;
  const barH = 34;
  const totalOut = Math.max(1, result.totalPayments);
  const netW = Math.round((result.netProceeds / totalOut) * barW);
  const feeW = Math.round((result.originationFeeAmount / totalOut) * barW);
  const intW = Math.max(0, barW - netW - feeW);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-personal-loan-app
    >
      {/* 3 US Personal Loan Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Personal Loan Presets</span>
          <button
            type="button"
            data-pl-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {PERSONAL_LOAN_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-pl-preset={preset.id}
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
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="pl-loan-amount" className="control-label block">
              Loan Amount ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="pl-loan-amount"
                data-pl-input="loanAmount"
                type="number"
                inputMode="decimal"
                min={500}
                max={500000}
                step={500}
                value={loanAmountInput}
                onChange={(e) => {
                  setLoanAmountInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="pl-apr" className="control-label block">
                Interest Rate / APR (%)
              </label>
              <input
                id="pl-apr"
                data-pl-input="aprPercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={45}
                step={0.25}
                value={aprInput}
                onChange={(e) => {
                  setAprInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="pl-fee" className="control-label block">
                Origination Fee (%)
              </label>
              <input
                id="pl-fee"
                data-pl-input="originationFeePercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={15}
                step={0.25}
                value={feePercentInput}
                onChange={(e) => {
                  setFeePercentInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Loan Term (12–84 months) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="pl-term" className="control-label">
                Loan Term (12–84 Months)
              </label>
              <span className="text-xs font-mono text-[var(--neon-cyan)]">
                {termMonthsInput || 0} mos (
                {(parseNonNegative(termMonthsInput) / 12).toFixed(1)} yrs)
              </span>
            </div>
            <input
              id="pl-term"
              data-pl-input="termMonths"
              type="number"
              inputMode="numeric"
              min={12}
              max={84}
              step={1}
              value={termMonthsInput}
              onChange={(e) => {
                setTermMonthsInput(e.target.value);
                setActivePreset(null);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {PERSONAL_LOAN_TERM_CHIPS.map((m) => {
                const selected = Number(termMonthsInput) === m;
                return (
                  <button
                    key={m}
                    type="button"
                    data-pl-term-chip={m}
                    onClick={() => {
                      setTermMonthsInput(String(m));
                      setActivePreset(null);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                    }`}
                  >
                    {m}m
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fee Handling */}
          <div className="space-y-1.5">
            <span className="control-label block">Origination Fee Handling</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-pl-fee-mode="deducted"
                aria-pressed={feeHandling === "deducted"}
                onClick={() => {
                  setFeeHandling("deducted");
                  setActivePreset(null);
                }}
                className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-all ${
                  feeHandling === "deducted"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.6)] text-[var(--text-muted)] hover:border-white/25"
                }`}
              >
                Deducted from Proceeds
              </button>
              <button
                type="button"
                data-pl-fee-mode="financed"
                aria-pressed={feeHandling === "financed"}
                onClick={() => {
                  setFeeHandling("financed");
                  setActivePreset(null);
                }}
                className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-all ${
                  feeHandling === "financed"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.6)] text-[var(--text-muted)] hover:border-white/25"
                }`}
              >
                Added to Loan Balance
              </button>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] leading-snug">
              {feeHandling === "deducted"
                ? "Standard US lender method: origination fee is subtracted from cash deposited into your bank account."
                : "Full loan amount is deposited into your account while the origination fee is financed on top."}
            </p>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          {!result.valid ? (
            <div className="glass-card p-6 border-rose-500/40 text-sm text-rose-300">
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero Output Card */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      Estimated Monthly Payment ({result.input.termMonths} Months)
                    </span>
                    <div
                      data-pl-monthly-payment
                      className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--neon-cyan)] tabular-nums mt-1"
                    >
                      {formatUsd(result.monthlyPayment, 2)}/mo
                    </div>
                    <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
                      Effective True APR (incl. fee):{" "}
                      <strong
                        data-pl-effective-apr
                        className="text-amber-300"
                      >
                        {result.effectiveAprPercent.toFixed(2)}%
                      </strong>
                      {result.aprFeeSpreadBps > 0
                        ? ` (+${result.aprFeeSpreadBps} bps above stated rate)`
                        : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-pl-copy-summary
                      onClick={handleCopySummary}
                      className="rounded-xl px-3.5 py-2 text-xs font-bold border border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-all"
                    >
                      {copied ? "Copied Summary ✓" : "Copy Summary"}
                    </button>
                    <button
                      type="button"
                      data-pl-download-csv
                      onClick={handleDownloadCsv}
                      className="rounded-xl px-3.5 py-2 text-xs font-semibold border border-white/15 bg-[rgba(8,8,15,0.65)] text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-all"
                    >
                      Download CSV
                    </button>
                  </div>
                </div>

                {/* 4 Key KPI Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono tabular-nums">
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3">
                    <span className="text-[11px] text-emerald-300 block">
                      Net Proceeds
                    </span>
                    <span
                      data-pl-net-proceeds
                      className="text-base sm:text-lg font-extrabold text-emerald-300"
                    >
                      {formatUsd(result.netProceeds, 0)}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Fee: {formatUsd(result.originationFeeAmount, 0)}
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Total Interest
                    </span>
                    <span
                      data-pl-total-interest
                      className="text-base sm:text-lg font-extrabold text-amber-300"
                    >
                      {formatUsd(result.totalInterest, 2)}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Over {result.input.termMonths} mos
                    </span>
                  </div>
                  <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3">
                    <span className="text-[11px] text-rose-300 block">
                      True Cost (Int+Fee)
                    </span>
                    <span
                      data-pl-true-cost
                      className="text-base sm:text-lg font-extrabold text-rose-300"
                    >
                      {formatUsd(result.totalBorrowingCost, 2)}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Cost above cash
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Total Repaid
                    </span>
                    <span
                      data-pl-total-repaid
                      className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]"
                    >
                      {formatUsd(result.totalPayments, 2)}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Financed {formatUsd(result.principalFinanced, 0)}
                    </span>
                  </div>
                </div>

                {/* Fixed-viewBox SVG Total Repayment Bar (0 CLS) */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Total Repayment Breakdown
                    </span>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-[#34d399] inline-block" />
                        Net Cash ({formatUsd(result.netProceeds, 0)})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-[#f43f5e] inline-block" />
                        Fee ({formatUsd(result.originationFeeAmount, 0)})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-[#f59e0b] inline-block" />
                        Interest ({formatUsd(result.totalInterest, 0)})
                      </span>
                    </div>
                  </div>
                  <svg
                    viewBox={`0 0 ${barW} ${barH}`}
                    width={barW}
                    height={barH}
                    className="w-full h-7 rounded-lg overflow-hidden"
                    role="img"
                    aria-label="Personal loan net proceeds, origination fee, and total interest bar"
                  >
                    <rect x={0} y={0} width={netW} height={barH} fill="#34d399" />
                    <rect x={netW} y={0} width={feeW} height={barH} fill="#f43f5e" />
                    <rect
                      x={netW + feeW}
                      y={0}
                      width={intW}
                      height={barH}
                      fill="#f59e0b"
                    />
                  </svg>
                </div>
              </div>

              {/* 12–84 Month Term Comparison */}
              <div className="glass-card p-5 space-y-3">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Compare 12 to 84-Month Repayment Terms
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse tabular-nums">
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Term</th>
                        <th className="py-2 pr-3">Monthly</th>
                        <th className="py-2 pr-3">Total Interest</th>
                        <th className="py-2 pr-3">Int + Fee Cost</th>
                        <th className="py-2">Eff. APR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      {result.termComparisons.map((row) => (
                        <tr
                          key={row.termMonths}
                          className={
                            row.termMonths === result.input.termMonths
                              ? "bg-[rgba(0,229,255,0.08)]"
                              : ""
                          }
                        >
                          <td className="py-2 pr-3 font-bold text-[var(--text-primary)] whitespace-nowrap">
                            {row.termMonths} mos
                          </td>
                          <td className="py-2 pr-3 font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                            {formatUsd(row.monthlyPayment, 2)}/mo
                          </td>
                          <td className="py-2 pr-3 text-amber-200 whitespace-nowrap">
                            {formatUsd(row.totalInterest, 0)}
                          </td>
                          <td className="py-2 pr-3 text-rose-300 whitespace-nowrap">
                            {formatUsd(row.totalBorrowingCost, 0)}
                          </td>
                          <td className="py-2 text-[var(--text-secondary)] whitespace-nowrap">
                            {row.effectiveAprPercent.toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Amortization Schedule (Yearly / Monthly Toggle + CSV) */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Amortization Schedule
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-pl-view="yearly"
                      onClick={() => setScheduleView("yearly")}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                        scheduleView === "yearly"
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                          : "border-white/10 text-[var(--text-muted)]"
                      }`}
                    >
                      Yearly
                    </button>
                    <button
                      type="button"
                      data-pl-view="monthly"
                      onClick={() => setScheduleView("monthly")}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                        scheduleView === "monthly"
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                          : "border-white/10 text-[var(--text-muted)]"
                      }`}
                    >
                      Monthly ({result.monthlySchedule.length})
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto max-h-80 overflow-y-auto">
                  {scheduleView === "yearly" ? (
                    <table
                      className="w-full text-xs border-collapse tabular-nums"
                      data-pl-amortization-table
                    >
                      <thead>
                        <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                          <th className="py-2 pr-3">Year</th>
                          <th className="py-2 pr-3">Total Paid</th>
                          <th className="py-2 pr-3">Principal</th>
                          <th className="py-2 pr-3">Interest</th>
                          <th className="py-2">Ending Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] font-mono">
                        {result.yearlySchedule.map((row) => (
                          <tr key={row.year}>
                            <td className="py-2 pr-3 font-bold text-[var(--text-primary)] whitespace-nowrap">
                              Year {row.year}
                            </td>
                            <td className="py-2 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                              {formatUsd(row.totalPayment, 2)}
                            </td>
                            <td className="py-2 pr-3 text-emerald-300 whitespace-nowrap">
                              {formatUsd(row.principalPaid, 2)}
                            </td>
                            <td className="py-2 pr-3 text-amber-200 whitespace-nowrap">
                              {formatUsd(row.interestPaid, 2)}
                            </td>
                            <td className="py-2 font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                              {formatUsd(row.endingBalance, 2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <table
                      className="w-full text-xs border-collapse tabular-nums"
                      data-pl-amortization-table
                    >
                      <thead>
                        <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                          <th className="py-2 pr-3">Mo</th>
                          <th className="py-2 pr-3">Payment</th>
                          <th className="py-2 pr-3">Principal</th>
                          <th className="py-2 pr-3">Interest</th>
                          <th className="py-2">Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] font-mono">
                        {result.monthlySchedule.map((row) => (
                          <tr key={row.month}>
                            <td className="py-2 pr-3 font-bold text-[var(--text-primary)] whitespace-nowrap">
                              #{row.month}
                            </td>
                            <td className="py-2 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                              {formatUsd(row.payment, 2)}
                            </td>
                            <td className="py-2 pr-3 text-emerald-300 whitespace-nowrap">
                              {formatUsd(row.principal, 2)}
                            </td>
                            <td className="py-2 pr-3 text-amber-200 whitespace-nowrap">
                              {formatUsd(row.interest, 2)}
                            </td>
                            <td className="py-2 font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                              {formatUsd(row.remainingBalance, 2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {PERSONAL_LOAN_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

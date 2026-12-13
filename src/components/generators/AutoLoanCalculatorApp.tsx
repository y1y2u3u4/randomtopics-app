"use client";

import { useMemo, useState } from "react";
import {
  AUTO_LOAN_DISCLAIMER,
  AUTO_LOAN_PRESETS,
  AUTO_LOAN_TERM_CHIPS,
  DEFAULT_AUTO_LOAN_INPUT,
  buildAutoLoanCsv,
  calculateAutoLoan,
  formatAutoLoanSummary,
  formatAutoUsd,
} from "@/lib/generators/autoLoanCalculator";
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

export default function AutoLoanCalculatorApp() {
  const [vehiclePriceInput, setVehiclePriceInput] = useState<string>(
    String(DEFAULT_AUTO_LOAN_INPUT.vehiclePrice),
  );
  const [downPaymentInput, setDownPaymentInput] = useState<string>(
    String(DEFAULT_AUTO_LOAN_INPUT.downPayment),
  );
  const [tradeInInput, setTradeInInput] = useState<string>(
    String(DEFAULT_AUTO_LOAN_INPUT.tradeInValue),
  );
  const [salesTaxInput, setSalesTaxInput] = useState<string>(
    String(DEFAULT_AUTO_LOAN_INPUT.salesTaxRatePercent),
  );
  const [financeSalesTax, setFinanceSalesTax] = useState<boolean>(
    DEFAULT_AUTO_LOAN_INPUT.financeSalesTax,
  );
  const [termMonths, setTermMonths] = useState<number>(
    DEFAULT_AUTO_LOAN_INPUT.termMonths,
  );
  const [aprInput, setAprInput] = useState<string>(
    String(DEFAULT_AUTO_LOAN_INPUT.aprPercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>("new-suv");
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateAutoLoan({
        vehiclePrice: parseNonNegative(vehiclePriceInput),
        downPayment: parseNonNegative(downPaymentInput),
        tradeInValue: parseNonNegative(tradeInInput),
        salesTaxRatePercent: parseNonNegative(salesTaxInput),
        financeSalesTax,
        termMonths,
        aprPercent: parseNonNegative(aprInput),
      }),
    [
      vehiclePriceInput,
      downPaymentInput,
      tradeInInput,
      salesTaxInput,
      financeSalesTax,
      termMonths,
      aprInput,
    ],
  );

  const handlePreset = (presetId: string) => {
    const preset = AUTO_LOAN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setVehiclePriceInput(String(preset.input.vehiclePrice));
    setDownPaymentInput(String(preset.input.downPayment));
    setTradeInInput(String(preset.input.tradeInValue));
    setSalesTaxInput(String(preset.input.salesTaxRatePercent));
    setFinanceSalesTax(preset.input.financeSalesTax);
    setTermMonths(preset.input.termMonths);
    setAprInput(String(preset.input.aprPercent));
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "auto-loan-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setVehiclePriceInput(String(DEFAULT_AUTO_LOAN_INPUT.vehiclePrice));
    setDownPaymentInput(String(DEFAULT_AUTO_LOAN_INPUT.downPayment));
    setTradeInInput(String(DEFAULT_AUTO_LOAN_INPUT.tradeInValue));
    setSalesTaxInput(String(DEFAULT_AUTO_LOAN_INPUT.salesTaxRatePercent));
    setFinanceSalesTax(DEFAULT_AUTO_LOAN_INPUT.financeSalesTax);
    setTermMonths(DEFAULT_AUTO_LOAN_INPUT.termMonths);
    setAprInput(String(DEFAULT_AUTO_LOAN_INPUT.aprPercent));
    setActivePreset("new-suv");
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const summary = formatAutoLoanSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "auto-loan-calculator",
      termMonths: result.termMonths,
    });
    track("generate_success", {
      generator: "auto-loan-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildAutoLoanCsv(result);
    triggerCsvDownload(csv, `auto-loan-amortization-${result.termMonths}m.csv`);
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "auto-loan-calculator",
      action: "export_csv",
      termMonths: result.termMonths,
    });
  };

  // Pure SVG Principal vs Interest proportion bar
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
      data-auto-loan-calculator-app
    >
      {/* 3 Quick Scenario Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick Car Buyer Scenarios</span>
          <button
            type="button"
            data-auto-loan-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {AUTO_LOAN_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-auto-loan-preset={preset.id}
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
          {/* Vehicle Price */}
          <div className="space-y-1.5">
            <label htmlFor="auto-vehicle-price" className="control-label block">
              Vehicle Price
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="auto-vehicle-price"
                data-auto-vehicle-price
                type="text"
                inputMode="decimal"
                value={vehiclePriceInput}
                onChange={(e) => {
                  setVehiclePriceInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "auto-loan-calculator",
                    action: "price_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Down Payment & Trade-in Value */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5 min-w-0">
              <label htmlFor="auto-down-payment" className="control-label block">
                Down Payment
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  $
                </span>
                <input
                  id="auto-down-payment"
                  data-auto-down-payment
                  type="text"
                  inputMode="decimal"
                  value={downPaymentInput}
                  onChange={(e) => {
                    setDownPaymentInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "auto-loan-calculator",
                      action: "down_payment_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label htmlFor="auto-trade-in" className="control-label block">
                Trade-in Value
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  $
                </span>
                <input
                  id="auto-trade-in"
                  data-auto-trade-in
                  type="text"
                  inputMode="decimal"
                  value={tradeInInput}
                  onChange={(e) => {
                    setTradeInInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "auto-loan-calculator",
                      action: "trade_in_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          {result.tradeInTaxSavings > 0 && (
            <p
              data-auto-trade-in-tax-savings
              className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 tabular-nums"
            >
              US Trade-in Tax Credit: reduces taxable price to{" "}
              <strong>{formatAutoUsd(result.taxableAmount, 0)}</strong> (saves{" "}
              <strong>{formatAutoUsd(result.tradeInTaxSavings)}</strong> in sales tax)
            </p>
          )}

          {/* Sales Tax Rate + Finance vs Pay Upfront Toggle */}
          <div className="space-y-2 pt-1 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="auto-sales-tax" className="control-label">
                Sales Tax Rate
              </label>
              <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                Est. Tax: {formatAutoUsd(result.salesTaxAmount)}
              </span>
            </div>
            <div className="relative">
              <input
                id="auto-sales-tax"
                data-auto-sales-tax
                type="text"
                inputMode="decimal"
                value={salesTaxInput}
                onChange={(e) => {
                  setSalesTaxInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "auto-loan-calculator",
                    action: "tax_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-4 pr-10 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                %
              </span>
            </div>

            <div
              role="group"
              aria-label="Sales tax payment option"
              className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
            >
              <button
                type="button"
                data-auto-tax-mode="finance"
                aria-pressed={financeSalesTax}
                onClick={() => {
                  setFinanceSalesTax(true);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "auto-loan-calculator",
                    action: "tax_mode_finance",
                  });
                }}
                className={`rounded-lg py-1.5 px-2 text-xs font-bold transition-all ${
                  financeSalesTax
                    ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Roll Tax into Loan
              </button>
              <button
                type="button"
                data-auto-tax-mode="upfront"
                aria-pressed={!financeSalesTax}
                onClick={() => {
                  setFinanceSalesTax(false);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "auto-loan-calculator",
                    action: "tax_mode_upfront",
                  });
                }}
                className={`rounded-lg py-1.5 px-2 text-xs font-bold transition-all ${
                  !financeSalesTax
                    ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Pay Tax Upfront
              </button>
            </div>
          </div>

          {/* Loan Term Quick Buttons (36 / 48 / 60 / 72 / 84 mos) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="control-label">Loan Term (Months)</span>
              <span className="text-[11px] tabular-nums text-[var(--neon-cyan)] font-semibold">
                {termMonths} mos ({(termMonths / 12).toFixed(termMonths % 12 === 0 ? 0 : 1)} yrs)
              </span>
            </div>
            <div
              role="group"
              aria-label="Auto loan term in months"
              className="grid grid-cols-5 gap-1.5"
            >
              {AUTO_LOAN_TERM_CHIPS.map((months) => {
                const selected = termMonths === months;
                return (
                  <button
                    key={months}
                    type="button"
                    data-auto-term={months}
                    aria-pressed={selected}
                    onClick={() => {
                      setTermMonths(months);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "auto-loan-calculator",
                        action: "term_change",
                        termMonths: months,
                      });
                    }}
                    className={`rounded-xl py-2 text-xs sm:text-sm font-bold tabular-nums border transition-all ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)] text-[var(--text-primary)] shadow-[0_0_12px_rgba(0,229,255,0.18)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {months}m
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interest Rate APR */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="auto-apr" className="control-label">
                Interest Rate (APR)
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                0% promo supported
              </span>
            </div>
            <div className="relative">
              <input
                id="auto-apr"
                data-auto-apr
                type="text"
                inputMode="decimal"
                value={aprInput}
                onChange={(e) => {
                  setAprInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "auto-loan-calculator",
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

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              data-auto-loan-export-csv
              disabled={!result.valid || result.yearlySchedule.length === 0}
              onClick={handleExportCsv}
              className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {exported ? "✓ Exported CSV!" : "Export Yearly CSV"}
            </button>
            <button
              type="button"
              data-auto-loan-copy
              disabled={!result.valid}
              onClick={handleCopySummary}
              className="w-full rounded-xl border border-white/15 bg-[rgba(8,8,15,0.65)] hover:border-[var(--neon-cyan)]/60 py-2.5 px-4 text-xs sm:text-sm font-bold text-[var(--text-primary)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copied ? "✓ Copied Summary!" : "Copy Summary"}
            </button>
          </div>
        </div>

        {/* Right: KPIs + SVG Principal vs Interest Bar + 48/60/72 Term Comparison */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Monthly Payment Hero */}
          <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.06)] p-4 sm:p-5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                Estimated Monthly Payment
              </span>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {result.termMonths} mos @ {result.aprPercent}% APR
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p
                data-auto-monthly-payment
                className="text-3xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {result.valid ? formatAutoUsd(result.monthlyPayment) : "$0.00"}
              </p>
              <span className="text-sm text-[var(--text-muted)]">/month</span>
            </div>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              Due at signing:{" "}
              <strong className="text-[var(--text-primary)]">
                {formatAutoUsd(result.upfrontCashDue)}
              </strong>{" "}
              ({result.financeSalesTax ? "down payment only; sales tax financed" : "down payment + sales tax paid upfront"})
            </p>
          </div>

          {/* 3 Core KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total Loan Amount
              </p>
              <p
                data-auto-total-loan
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--neon-cyan)] truncate"
              >
                {formatAutoUsd(result.totalLoanAmount)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                Tax: {formatAutoUsd(result.salesTaxAmount, 0)}
              </p>
            </div>

            <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-amber-300/90">
                Total Interest Paid
              </p>
              <p
                data-auto-total-interest
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-amber-300 truncate"
              >
                {formatAutoUsd(result.totalInterestPaid)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {result.interestSharePercent.toFixed(1)}% of loan payments
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total Cost of Car
              </p>
              <p
                data-auto-total-cost
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text-primary)] truncate"
              >
                {formatAutoUsd(result.totalCostOfCar)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                Price + tax + interest
              </p>
            </div>
          </div>

          {/* Pure SVG Principal vs Interest Proportion Bar */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Loan Principal vs. Interest Split
              </span>
              <span className="text-xs tabular-nums text-[var(--text-muted)]">
                {result.principalSharePercent.toFixed(1)}% Principal ·{" "}
                {result.interestSharePercent.toFixed(1)}% Interest
              </span>
            </div>

            <div className="w-full overflow-hidden">
              <svg
                data-auto-loan-svg-bar
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Principal ${result.principalSharePercent.toFixed(1)}% (${formatAutoUsd(result.totalLoanAmount)}) vs Interest ${result.interestSharePercent.toFixed(1)}% (${formatAutoUsd(result.totalInterestPaid)})`}
              >
                <defs>
                  <clipPath id="auto-loan-bar-clip">
                    <rect x="0" y="6" width={svgW} height="32" rx="10" ry="10" />
                  </clipPath>
                </defs>
                <g clipPath="url(#auto-loan-bar-clip)">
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
                  {formatAutoUsd(result.totalLoanAmount)}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#f59e0b]" />
                Interest:{" "}
                <strong className="text-amber-300">
                  {formatAutoUsd(result.totalInterestPaid)}
                </strong>
              </span>
            </div>
          </div>

          {/* 48 / 60 / 72 Month Term Comparison Table */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                48 vs. 60 vs. 72-Month Comparison
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Tap a row to switch term
              </span>
            </div>
            <div className="overflow-x-auto">
              <table
                data-auto-loan-term-comparison
                className="w-full text-xs border-collapse"
              >
                <thead>
                  <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                    <th className="py-2 pr-3 font-semibold whitespace-nowrap">Term</th>
                    <th className="py-2 pr-3 font-semibold text-right whitespace-nowrap">
                      Monthly
                    </th>
                    <th className="py-2 pr-3 font-semibold text-right whitespace-nowrap">
                      Total Interest
                    </th>
                    <th className="py-2 font-semibold text-right whitespace-nowrap">
                      vs. 48m Interest
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] tabular-nums">
                  {result.termComparison.map((row) => {
                    const isSelected = row.termMonths === result.termMonths;
                    return (
                      <tr
                        key={row.termMonths}
                        data-auto-compare-term={row.termMonths}
                        onClick={() => {
                          setTermMonths(row.termMonths);
                          setActivePreset(null);
                          setCopied(false);
                          track("generate_success", {
                            generator: "auto-loan-calculator",
                            action: "compare_term_click",
                            termMonths: row.termMonths,
                          });
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[rgba(0,229,255,0.10)]"
                            : "hover:bg-white/[0.04]"
                        }`}
                      >
                        <td className="py-2 pr-3 font-bold text-[var(--text-primary)] whitespace-nowrap">
                          {row.termMonths} mos
                          {isSelected && (
                            <span className="ml-1.5 text-[10px] text-[var(--neon-cyan)]">
                              ●
                            </span>
                          )}
                        </td>
                        <td className="py-2 pr-3 text-right font-mono font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                          {formatAutoUsd(row.monthlyPayment)}/mo
                        </td>
                        <td className="py-2 pr-3 text-right font-mono text-amber-300 whitespace-nowrap">
                          {formatAutoUsd(row.totalInterestPaid)}
                        </td>
                        <td className="py-2 text-right font-mono text-[var(--text-secondary)] whitespace-nowrap">
                          {row.interestVs48Months === 0
                            ? "Baseline"
                            : `+${formatAutoUsd(row.interestVs48Months)}`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Non-Financial Advice Disclaimer */}
          <div
            data-auto-loan-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{AUTO_LOAN_DISCLAIMER}</strong>{" "}
            Sales tax rules on trade-ins vary by US state (most states tax only
            the net difference, while a few like California tax the full vehicle
            price). Dealer doc, title, and registration fees are excluded.
          </div>
        </div>
      </div>

      {/* Yearly Amortization Schedule Table */}
      <div className="glass-card p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Yearly Auto Loan Amortization Schedule (
              {result.yearlySchedule.length}{" "}
              {result.yearlySchedule.length === 1 ? "Year" : "Years"})
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Annual principal reduction, interest charges, and remaining loan
              balance until payoff.
            </p>
          </div>
          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            Loan: {formatAutoUsd(result.totalLoanAmount)} · {result.aprPercent}% APR
          </span>
        </div>

        <div className="overflow-x-auto max-h-[400px] overflow-y-auto rounded-xl border border-white/10">
          <table
            data-auto-loan-amortization-table
            className="w-full text-xs sm:text-sm border-collapse"
          >
            <thead className="sticky top-0 z-10 bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
              <tr>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Year</th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Total Payment
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Principal
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Interest
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  Ending Balance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] tabular-nums">
              {result.yearlySchedule.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-4 px-3 text-center text-xs text-[var(--text-muted)]"
                  >
                    No financed balance — down payment and trade-in cover the
                    full purchase price.
                  </td>
                </tr>
              ) : (
                result.yearlySchedule.map((row) => (
                  <tr
                    key={row.year}
                    className="hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      Year {row.year}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-[var(--text-secondary)] whitespace-nowrap">
                      {formatAutoUsd(row.totalPayment)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                      {formatAutoUsd(row.principalPaid)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-amber-300 whitespace-nowrap">
                      {formatAutoUsd(row.interestPaid)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                      {formatAutoUsd(row.endingBalance)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

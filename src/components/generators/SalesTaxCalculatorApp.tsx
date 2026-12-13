"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_SALES_TAX_INPUT,
  QUICK_AMOUNT_CHIPS,
  SALES_TAX_DISCLAIMER,
  STATE_BASE_RATE_NOTICE,
  SalesTaxMode,
  US_STATE_TAX_CHIPS,
  calculateSalesTax,
  formatSalesTaxSummary,
  formatSalesTaxUsd,
  formatTaxRate,
  swapSalesTaxMode,
} from "@/lib/generators/salesTaxCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parts = cleaned.split(".");
  const normalized =
    parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export default function SalesTaxCalculatorApp() {
  const [mode, setMode] = useState<SalesTaxMode>(DEFAULT_SALES_TAX_INPUT.mode);
  const [amountInput, setAmountInput] = useState<string>(
    String(DEFAULT_SALES_TAX_INPUT.amount),
  );
  const [taxRateInput, setTaxRateInput] = useState<string>(
    String(DEFAULT_SALES_TAX_INPUT.taxRatePercent),
  );
  const [activeStateId, setActiveStateId] = useState<string | null>("ca");
  const [copied, setCopied] = useState<boolean>(false);

  const parsedAmount = parseNonNegative(amountInput);
  const parsedRate = parseNonNegative(taxRateInput);

  const result = useMemo(
    () =>
      calculateSalesTax({
        mode,
        amount: parsedAmount,
        taxRatePercent: parsedRate,
      }),
    [mode, parsedAmount, parsedRate],
  );

  const activeChip = useMemo(
    () => US_STATE_TAX_CHIPS.find((c) => c.id === activeStateId) ?? null,
    [activeStateId],
  );

  const handleModeSwitch = (nextMode: SalesTaxMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setCopied(false);
    track("generate_success", {
      generator: "sales-tax-calculator",
      action: "mode_switch",
      mode: nextMode,
    });
  };

  const handleSwapModeAndValue = () => {
    const swapped = swapSalesTaxMode(
      {
        mode,
        amount: parsedAmount,
        taxRatePercent: parsedRate,
      },
      result,
    );
    setMode(swapped.mode);
    setAmountInput(swapped.amount.toFixed(2));
    setCopied(false);
    track("generate_success", {
      generator: "sales-tax-calculator",
      action: "swap_mode_value",
      nextMode: swapped.mode,
    });
  };

  const handleStateSelect = (chipId: string, rate: number) => {
    setTaxRateInput(String(rate));
    setActiveStateId(chipId);
    setCopied(false);
    track("generate_success", {
      generator: "sales-tax-calculator",
      action: "state_chip",
      state: chipId,
      rate,
    });
  };

  const handleReset = () => {
    setMode(DEFAULT_SALES_TAX_INPUT.mode);
    setAmountInput(String(DEFAULT_SALES_TAX_INPUT.amount));
    setTaxRateInput(String(DEFAULT_SALES_TAX_INPUT.taxRatePercent));
    setActiveStateId("ca");
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const text = formatSalesTaxSummary(result);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "sales-tax-calculator",
      mode,
    });
    track("generate_success", {
      generator: "sales-tax-calculator",
      action: "copy_summary",
      mode,
    });
  };

  // Pure SVG Pre-Tax vs Sales Tax bar
  const svgW = 600;
  const svgH = 38;
  const preTaxW = (result.preTaxSharePercent / 100) * svgW;
  const taxW = Math.max(0, svgW - preTaxW);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-sales-tax-calculator-app
    >
      {/* Mode Switcher Tabs + Swap Value Button */}
      <div className="glass-card p-2 sm:p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div
          role="tablist"
          aria-label="Sales tax calculation mode"
          className="grid grid-cols-2 gap-1.5 flex-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "add"}
            data-sales-tax-tab="add"
            onClick={() => handleModeSwitch("add")}
            className={`rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold transition-all ${
              mode === "add"
                ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)] shadow-[0_0_16px_rgba(0,229,255,0.16)]"
                : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            Add Sales Tax (Forward)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "reverse"}
            data-sales-tax-tab="reverse"
            onClick={() => handleModeSwitch("reverse")}
            className={`rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold transition-all ${
              mode === "reverse"
                ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)] shadow-[0_0_16px_rgba(0,229,255,0.16)]"
                : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            Reverse Sales Tax (Pre-Tax)
          </button>
        </div>

        <button
          type="button"
          data-sales-tax-swap
          onClick={handleSwapModeAndValue}
          className="rounded-xl border border-white/15 bg-white/[0.05] hover:border-[var(--neon-cyan)]/60 px-3.5 py-2.5 text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap transition-all"
        >
          ⇅ Swap &amp; Carry Value
        </button>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Amount, Tax Rate & US State Base Chips */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sales-tax-amount" className="control-label">
              {mode === "add" ? "Pre-Tax Price ($)" : "Total After Tax ($)"}
            </label>
            <button
              type="button"
              data-sales-tax-reset
              onClick={handleReset}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
            >
              Reset
            </button>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="sales-tax-amount"
                data-sales-tax-amount-input
                type="text"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  setCopied(false);
                  track("generate_success", {
                    generator: "sales-tax-calculator",
                    action: "amount_change",
                    mode,
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {QUICK_AMOUNT_CHIPS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  data-sales-tax-amt-chip={amt}
                  onClick={() => {
                    setAmountInput(String(amt));
                    setCopied(false);
                    track("generate_success", {
                      generator: "sales-tax-calculator",
                      action: "amount_chip",
                      amount: amt,
                    });
                  }}
                  className={`rounded-lg py-1.5 text-xs font-bold tabular-nums border transition-all ${
                    parsedAmount === amt
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Decimal Tax Rate Input */}
          <div className="space-y-1.5 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sales-tax-rate" className="control-label">
                Sales Tax Rate (%)
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                Any decimal (e.g. 8.875%)
              </span>
            </div>
            <div className="relative">
              <input
                id="sales-tax-rate"
                data-sales-tax-rate-input
                type="text"
                inputMode="decimal"
                value={taxRateInput}
                onChange={(e) => {
                  setTaxRateInput(e.target.value);
                  setActiveStateId(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "sales-tax-calculator",
                    action: "rate_change",
                    mode,
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-4 pr-9 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                %
              </span>
            </div>
          </div>

          {/* US State Base Rate Quick Chips */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="control-label">Popular US State Rates</span>
              <span
                data-state-base-rate-note
                className="text-[11px] font-semibold text-amber-300"
              >
                {STATE_BASE_RATE_NOTICE}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {US_STATE_TAX_CHIPS.map((chip) => {
                const selected = activeStateId === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    data-state-tax-chip={chip.id}
                    aria-pressed={selected}
                    onClick={() => handleStateSelect(chip.id, chip.rate)}
                    className={`rounded-lg px-2.5 py-2 text-xs font-bold tabular-nums border transition-all text-left truncate ${
                      chip.taxFree ? "col-span-2 sm:col-span-3" : ""
                    } ${
                      selected
                        ? chip.taxFree
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                          : "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40"
                    }`}
                  >
                    {chip.label}
                    {chip.taxFree ? " (Tax-Free States)" : ""}
                  </button>
                );
              })}
            </div>

            {activeChip && (
              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                {activeChip.note}.
              </p>
            )}
          </div>

          {/* Copy Summary */}
          <button
            type="button"
            data-sales-tax-copy
            disabled={!result.valid}
            onClick={handleCopySummary}
            className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {copied ? "✓ Copied Tax Summary!" : "Copy Summary"}
          </button>
        </div>

        {/* Right Column: Live Results + Formula + SVG Bar + State Comparison */}
        <div
          className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0"
          aria-live="polite"
        >
          {result.valid ? (
            <>
              {/* Hero Primary Card */}
              <div className="rounded-2xl border border-[var(--neon-cyan)]/35 bg-gradient-to-br from-[rgba(0,229,255,0.1)] to-[rgba(255,46,151,0.05)] p-4 sm:p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-[var(--neon-cyan)]">
                    {mode === "add"
                      ? "Total After Sales Tax"
                      : "Pre-Tax Original Price"}
                  </span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    Rate: {formatTaxRate(result.taxRatePercent)}
                  </span>
                </div>
                <p
                  data-sales-tax-hero-value
                  className="text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {mode === "add"
                    ? formatSalesTaxUsd(result.totalAfterTax)
                    : formatSalesTaxUsd(result.preTaxPrice)}
                </p>
                <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                  {mode === "add"
                    ? `${formatSalesTaxUsd(result.preTaxPrice)} pre-tax + ${formatSalesTaxUsd(result.salesTaxAmount)} sales tax`
                    : `Extracted from ${formatSalesTaxUsd(result.totalAfterTax)} after-tax total (${formatSalesTaxUsd(result.salesTaxAmount)} included tax)`}
                </p>
              </div>

              {/* 3 Breakdown KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Pre-Tax Price
                  </p>
                  <p
                    data-sales-tax-pretax
                    className="mt-1 text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] truncate"
                  >
                    {formatSalesTaxUsd(result.preTaxPrice)}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {result.preTaxSharePercent.toFixed(1)}% of total
                  </p>
                </div>

                <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-3.5 min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-amber-300">
                    Sales Tax ({formatTaxRate(result.taxRatePercent)})
                  </p>
                  <p
                    data-sales-tax-amount
                    className="mt-1 text-xl sm:text-2xl font-extrabold text-amber-300 truncate"
                  >
                    {formatSalesTaxUsd(result.salesTaxAmount)}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {result.taxSharePercent.toFixed(1)}% of total
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] p-3.5 min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-emerald-300">
                    Total After Tax
                  </p>
                  <p
                    data-sales-tax-total
                    className="mt-1 text-xl sm:text-2xl font-extrabold text-emerald-300 truncate"
                  >
                    {formatSalesTaxUsd(result.totalAfterTax)}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Final receipt amount
                  </p>
                </div>
              </div>

              {/* Exact Step-by-Step Formula Box */}
              <div
                data-sales-tax-formula
                className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-1.5 text-xs tabular-nums"
              >
                <p className="font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
                  Live Formula Breakdown
                </p>
                {mode === "add" ? (
                  <>
                    <p className="font-mono text-[var(--text-primary)]">
                      Sales Tax = {formatSalesTaxUsd(result.preTaxPrice)} × (
                      {formatTaxRate(result.taxRatePercent)}) ={" "}
                      <strong className="text-amber-300">
                        {formatSalesTaxUsd(result.salesTaxAmount)}
                      </strong>
                    </p>
                    <p className="font-mono text-[var(--text-secondary)]">
                      Total After Tax = {formatSalesTaxUsd(result.preTaxPrice)} +{" "}
                      {formatSalesTaxUsd(result.salesTaxAmount)} ={" "}
                      <strong className="text-emerald-300">
                        {formatSalesTaxUsd(result.totalAfterTax)}
                      </strong>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-mono text-[var(--text-primary)]">
                      Pre-Tax Price = {formatSalesTaxUsd(result.totalAfterTax)} ÷ (1 +{" "}
                      {(result.taxRatePercent / 100).toFixed(4).replace(/0+$/, "").replace(/\.$/, "") || "0"}
                      ) ={" "}
                      <strong className="text-[var(--neon-cyan)]">
                        {formatSalesTaxUsd(result.preTaxPrice)}
                      </strong>
                    </p>
                    <p className="font-mono text-[var(--text-secondary)]">
                      Included Tax = {formatSalesTaxUsd(result.totalAfterTax)} −{" "}
                      {formatSalesTaxUsd(result.preTaxPrice)} ={" "}
                      <strong className="text-amber-300">
                        {formatSalesTaxUsd(result.salesTaxAmount)}
                      </strong>
                    </p>
                    {result.trapDifference > 0 && (
                      <p className="text-[11px] text-[var(--text-muted)] pt-1 border-t border-white/[0.06]">
                        Why not subtract {formatTaxRate(result.taxRatePercent)} directly?
                        Subtracting gives {formatSalesTaxUsd(result.wrongSubtractionTrap)} (off
                        by {formatSalesTaxUsd(result.trapDifference)}), because sales tax is
                        charged on the smaller pre-tax subtotal.
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Pure SVG Pre-Tax vs Sales Tax Bar */}
              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Receipt Cost Split (Pre-Tax vs. Tax)
                  </span>
                  <span className="tabular-nums text-[var(--text-muted)]">
                    Item {result.preTaxSharePercent.toFixed(1)}% · Tax{" "}
                    {result.taxSharePercent.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full overflow-hidden">
                  <svg
                    data-sales-tax-svg-bar
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    className="w-full h-auto block"
                    role="img"
                    aria-label={`Receipt split: Pre-tax item ${result.preTaxSharePercent.toFixed(1)}% and sales tax ${result.taxSharePercent.toFixed(1)}%`}
                  >
                    <defs>
                      <clipPath id="sales-tax-split-clip">
                        <rect x="0" y="5" width={svgW} height="28" rx="9" ry="9" />
                      </clipPath>
                    </defs>
                    <g clipPath="url(#sales-tax-split-clip)">
                      <rect
                        x="0"
                        y="5"
                        width={preTaxW}
                        height="28"
                        fill="#00e5ff"
                        fillOpacity="0.9"
                      />
                      <rect
                        x={preTaxW}
                        y="5"
                        width={taxW}
                        height="28"
                        fill="#f59e0b"
                        fillOpacity="0.92"
                      />
                    </g>
                    {preTaxW >= 120 && (
                      <text
                        x={preTaxW / 2}
                        y="23"
                        textAnchor="middle"
                        fill="#07111c"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="ui-monospace, SFMono-Regular, monospace"
                      >
                        Pre-Tax {formatSalesTaxUsd(result.preTaxPrice)}
                      </text>
                    )}
                    {taxW >= 54 && (
                      <text
                        x={preTaxW + taxW / 2}
                        y="23"
                        textAnchor="middle"
                        fill="#1a1103"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="ui-monospace, SFMono-Regular, monospace"
                      >
                        Tax
                      </text>
                    )}
                  </svg>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              {result.error}
            </div>
          )}

          {/* State Base Rate & Tax Disclaimer */}
          <div
            data-sales-tax-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{STATE_BASE_RATE_NOTICE}.</strong>{" "}
            {SALES_TAX_DISCLAIMER} Many US counties, cities, and special
            districts add local surtaxes on top of the statewide base rate—type
            your exact local percentage above for receipt-level accuracy.
          </div>
        </div>
      </div>
    </section>
  );
}

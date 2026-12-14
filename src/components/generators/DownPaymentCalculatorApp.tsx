"use client";

import { useMemo, useState } from "react";
import {
  CLOSING_COST_PCT_CHIPS,
  DEFAULT_DOWN_PAYMENT_INPUT,
  DOWN_PAYMENT_DISCLAIMER,
  DOWN_PAYMENT_PCT_CHIPS,
  DOWN_PAYMENT_PRESETS,
  DOWN_PAYMENT_TERM_CHIPS,
  type DownPaymentMode,
  calculateDownPayment,
  formatDownPaymentSummary,
  formatUsd,
} from "@/lib/generators/downPaymentCalculator";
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

export default function DownPaymentCalculatorApp() {
  const [mode, setMode] = useState<DownPaymentMode>(DEFAULT_DOWN_PAYMENT_INPUT.mode);
  const [homePriceInput, setHomePriceInput] = useState<string>(
    String(DEFAULT_DOWN_PAYMENT_INPUT.homePrice),
  );
  const [availableCashInput, setAvailableCashInput] = useState<string>(
    String(DEFAULT_DOWN_PAYMENT_INPUT.availableCash),
  );
  const [downPctInput, setDownPctInput] = useState<string>(
    String(DEFAULT_DOWN_PAYMENT_INPUT.downPaymentPercent),
  );
  const [closingPctInput, setClosingPctInput] = useState<string>(
    String(DEFAULT_DOWN_PAYMENT_INPUT.closingCostsPercent),
  );
  const [rateInput, setRateInput] = useState<string>(
    String(DEFAULT_DOWN_PAYMENT_INPUT.mortgageRatePercent),
  );
  const [termYearsInput, setTermYearsInput] = useState<string>(
    String(DEFAULT_DOWN_PAYMENT_INPUT.loanTermYears),
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateDownPayment({
        mode,
        homePrice: parseNonNegative(homePriceInput),
        availableCash: parseNonNegative(availableCashInput),
        downPaymentPercent: parseNonNegative(downPctInput),
        closingCostsPercent: parseNonNegative(closingPctInput),
        mortgageRatePercent: parseNonNegative(rateInput),
        loanTermYears: parseNonNegative(termYearsInput),
      }),
    [
      mode,
      homePriceInput,
      availableCashInput,
      downPctInput,
      closingPctInput,
      rateInput,
      termYearsInput,
    ],
  );

  const switchMode = (nextMode: DownPaymentMode) => {
    setMode(nextMode);
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "down-payment-calculator",
      action: "mode_switch",
      mode: nextMode,
    });
  };

  const applyPreset = (presetId: string) => {
    const preset = DOWN_PAYMENT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setMode(preset.input.mode);
    setHomePriceInput(String(preset.input.homePrice));
    setAvailableCashInput(String(preset.input.availableCash));
    setDownPctInput(String(preset.input.downPaymentPercent));
    setClosingPctInput(String(preset.input.closingCostsPercent));
    setRateInput(String(preset.input.mortgageRatePercent));
    setTermYearsInput(String(preset.input.loanTermYears));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "down-payment-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setMode(DEFAULT_DOWN_PAYMENT_INPUT.mode);
    setHomePriceInput(String(DEFAULT_DOWN_PAYMENT_INPUT.homePrice));
    setAvailableCashInput(String(DEFAULT_DOWN_PAYMENT_INPUT.availableCash));
    setDownPctInput(String(DEFAULT_DOWN_PAYMENT_INPUT.downPaymentPercent));
    setClosingPctInput(String(DEFAULT_DOWN_PAYMENT_INPUT.closingCostsPercent));
    setRateInput(String(DEFAULT_DOWN_PAYMENT_INPUT.mortgageRatePercent));
    setTermYearsInput(String(DEFAULT_DOWN_PAYMENT_INPUT.loanTermYears));
    setActivePreset(null);
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatDownPaymentSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "down-payment-calculator", mode });
    track("generate_success", {
      generator: "down-payment-calculator",
      action: "copy_summary",
    });
  };

  // Fixed viewBox SVG Cash-to-Close Split Bar (0 CLS)
  const barW = 560;
  const barH = 34;
  const totalCash = Math.max(1, result.totalCashNeeded);
  const downShare = Math.min(1, Math.max(0, result.downPaymentAmount / totalCash));
  const downW = Math.round(barW * downShare);
  const closeW = Math.max(0, barW - downW);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-down-payment-app
    >
      {/* 3 US Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Homebuyer Presets</span>
          <button
            type="button"
            data-dp-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {DOWN_PAYMENT_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-dp-preset={preset.id}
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
        {/* Left: Dual-Mode Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          {/* Dual Mode Switcher */}
          <div className="space-y-1.5">
            <span className="control-label block">Calculation Mode</span>
            <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Down Payment Mode">
              <button
                type="button"
                role="tab"
                data-dp-mode="from-price"
                aria-selected={mode === "from-price"}
                onClick={() => switchMode("from-price")}
                className={`rounded-xl px-3 py-2 text-xs font-bold border transition-colors ${
                  mode === "from-price"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                By Home Price
              </button>
              <button
                type="button"
                role="tab"
                data-dp-mode="from-cash"
                aria-selected={mode === "from-cash"}
                onClick={() => switchMode("from-cash")}
                className={`rounded-xl px-3 py-2 text-xs font-bold border transition-colors ${
                  mode === "from-cash"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                By Available Cash
              </button>
            </div>
          </div>

          {/* Primary Amount Input */}
          {mode === "from-price" ? (
            <div className="space-y-1.5">
              <label htmlFor="dp-home-price" className="control-label block">
                Target Home Purchase Price ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="dp-home-price"
                  data-dp-input="homePrice"
                  type="number"
                  inputMode="decimal"
                  min={25000}
                  step={5000}
                  value={homePriceInput}
                  onChange={(e) => {
                    setHomePriceInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="dp-available-cash" className="control-label block">
                Total Available Cash for Closing ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="dp-available-cash"
                  data-dp-input="availableCash"
                  type="number"
                  inputMode="decimal"
                  min={1000}
                  step={2500}
                  value={availableCashInput}
                  onChange={(e) => {
                    setAvailableCashInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Covers both down payment + closing costs
              </p>
            </div>
          )}

          {/* Down Payment % */}
          <div className="space-y-1.5">
            <label htmlFor="dp-percent" className="control-label block">
              Down Payment (%)
            </label>
            <div className="relative">
              <input
                id="dp-percent"
                data-dp-input="downPaymentPercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={99}
                step={0.5}
                value={downPctInput}
                onChange={(e) => {
                  setDownPctInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                %
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DOWN_PAYMENT_PCT_CHIPS.map((pct) => {
                const selected = Math.abs(parseNonNegative(downPctInput) - pct) < 0.01;
                return (
                  <button
                    key={pct}
                    type="button"
                    data-dp-pct-chip={pct}
                    onClick={() => {
                      setDownPctInput(String(pct));
                      setActivePreset(null);
                      track("generate_success", {
                        generator: "down-payment-calculator",
                        action: "pct_chip",
                        pct,
                      });
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-colors ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {pct}%{pct === 20 ? " (No PMI)" : ""}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Closing Costs % (2%–5%) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="dp-closing-pct" className="control-label">
                Estimated Closing Costs (%)
              </label>
              <span className="text-xs font-mono text-[var(--neon-cyan)]">
                {parseNonNegative(closingPctInput).toFixed(1)}%
              </span>
            </div>
            <input
              id="dp-closing-pct"
              data-dp-input="closingCostsPercent"
              type="range"
              min={2}
              max={5}
              step={0.5}
              value={Math.min(5, Math.max(2, parseNonNegative(closingPctInput) || 3))}
              onChange={(e) => {
                setClosingPctInput(e.target.value);
                setActivePreset(null);
              }}
              className="w-full accent-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {CLOSING_COST_PCT_CHIPS.map((pct) => {
                const selected = Math.abs(parseNonNegative(closingPctInput) - pct) < 0.01;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setClosingPctInput(String(pct));
                      setActivePreset(null);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-colors ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {pct}%
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mortgage APR & Loan Term */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="dp-apr" className="control-label block">
                Mortgage APR (%)
              </label>
              <div className="relative">
                <input
                  id="dp-apr"
                  data-dp-input="mortgageRatePercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={25}
                  step={0.125}
                  value={rateInput}
                  onChange={(e) => {
                    setRateInput(e.target.value);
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
              <label htmlFor="dp-term" className="control-label block">
                Loan Term (Yrs)
              </label>
              <div className="flex gap-1.5 pt-0.5">
                {DOWN_PAYMENT_TERM_CHIPS.map((yr) => {
                  const selected = Math.round(parseNonNegative(termYearsInput)) === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => {
                        setTermYearsInput(String(yr));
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
                      {mode === "from-price"
                        ? "Total Cash Needed at Closing"
                        : "Max Affordable Home Price"}
                    </p>
                    <p
                      data-dp-headline
                      className="text-3xl sm:text-4xl font-black text-[var(--neon-cyan)] tabular-nums mt-1"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {mode === "from-price"
                        ? formatUsd(result.totalCashNeeded)
                        : formatUsd(result.homePrice)}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Down Payment ({result.downPaymentPercent}%):{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatUsd(result.downPaymentAmount)}
                      </strong>{" "}
                      + Closing Costs ({result.closingCostsPercent}%):{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatUsd(result.closingCostsAmount)}
                      </strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    data-dp-copy
                    onClick={handleCopySummary}
                    className="rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
                  >
                    {copied ? "Copied Summary!" : "Copy Summary"}
                  </button>
                </div>

                {/* Cash-to-Close SVG Bar */}
                <div className="space-y-1.5">
                  <svg
                    viewBox={`0 0 ${barW} ${barH}`}
                    className="w-full h-7 block rounded-lg overflow-hidden"
                    role="img"
                    aria-label="Down payment vs closing costs cash split"
                  >
                    <rect x={0} y={0} width={downW} height={barH} fill="#00e5ff" />
                    <rect x={downW} y={0} width={closeW} height={barH} fill="#f59e0b" />
                  </svg>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                    <span className="flex items-center gap-1.5 text-[var(--neon-cyan)]">
                      <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[var(--neon-cyan)]" />
                      Down Payment: {formatUsd(result.downPaymentAmount)}
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-sm bg-amber-400" />
                      Closing Costs: {formatUsd(result.closingCostsAmount)}
                    </span>
                  </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Mortgage Loan
                    </p>
                    <p
                      data-dp-loan-amount
                      className="text-lg font-bold font-mono text-[var(--text-primary)] tabular-nums mt-1"
                    >
                      {formatUsd(result.loanAmount)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      {result.ltvPercent.toFixed(1)}% LTV · {result.loanTermYears}-yr fixed
                    </p>
                  </div>

                  <div
                    className={`rounded-xl border p-3.5 ${
                      result.requiresPmi
                        ? "border-amber-400/35 bg-[rgba(245,158,11,0.08)]"
                        : "border-emerald-400/35 bg-[rgba(16,185,129,0.08)]"
                    }`}
                  >
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      PMI Status
                    </p>
                    <p
                      data-dp-pmi-status
                      className={`text-lg font-bold font-mono tabular-nums mt-1 ${
                        result.requiresPmi ? "text-amber-300" : "text-emerald-300"
                      }`}
                    >
                      {result.requiresPmi
                        ? `${formatUsd(result.monthlyPmi, 0)}/mo`
                        : "No PMI ($0)"}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      {result.requiresPmi
                        ? `~${result.monthsToRemovePmi} mos until 80% LTV`
                        : "20%+ down avoids PMI"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Est. Monthly Payment
                    </p>
                    <p
                      data-dp-monthly-payment
                      className="text-lg font-bold font-mono text-[var(--neon-cyan)] tabular-nums mt-1"
                    >
                      {formatUsd(result.monthlyPiPlusPmi, 0)}/mo
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      P&amp;I {formatUsd(result.monthlyPI, 0)} · Est. PITI{" "}
                      {formatUsd(result.estimatedTotalMonthlyPiti, 0)}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3% / 5% / 10% / 20% Side-by-Side Comparison */}
              <div className="glass-card p-5 space-y-3">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  {mode === "from-price"
                    ? `Down Payment Tiers for a ${formatUsd(result.homePrice)} Home`
                    : `What ${formatUsd(result.totalCashNeeded)} Cash Buys by Down Payment %`}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse tabular-nums">
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Down %</th>
                        <th className="py-2 pr-3">
                          {mode === "from-price" ? "Down ($)" : "Max Home"}
                        </th>
                        <th className="py-2 pr-3">Closing</th>
                        <th className="py-2 pr-3">
                          {mode === "from-price" ? "Total Cash" : "Down ($)"}
                        </th>
                        <th className="py-2 pr-3">PMI</th>
                        <th className="py-2">P&amp;I + PMI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      {result.comparisonRows.map((row) => {
                        const isSelected =
                          Math.abs(row.downPaymentPercent - result.downPaymentPercent) < 0.01;
                        return (
                          <tr
                            key={row.downPaymentPercent}
                            className={isSelected ? "bg-[rgba(0,229,255,0.08)]" : ""}
                          >
                            <td className="py-2 pr-3 font-bold text-[var(--text-primary)]">
                              {row.downPaymentPercent}%
                            </td>
                            <td className="py-2 pr-3 text-[var(--neon-cyan)]">
                              {mode === "from-price"
                                ? formatUsd(row.downPaymentAmount)
                                : formatUsd(row.homePrice)}
                            </td>
                            <td className="py-2 pr-3 text-[var(--text-secondary)]">
                              {formatUsd(row.closingCostsAmount)}
                            </td>
                            <td className="py-2 pr-3 text-[var(--text-primary)]">
                              {mode === "from-price"
                                ? formatUsd(row.totalCashNeeded)
                                : formatUsd(row.downPaymentAmount)}
                            </td>
                            <td className="py-2 pr-3">
                              <span
                                className={
                                  row.requiresPmi ? "text-amber-300" : "text-emerald-300"
                                }
                              >
                                {row.requiresPmi ? `${formatUsd(row.monthlyPmi, 0)}/mo` : "$0"}
                              </span>
                            </td>
                            <td className="py-2 font-semibold text-[var(--text-primary)]">
                              {formatUsd(row.monthlyPiPlusPmi, 0)}/mo
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {DOWN_PAYMENT_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

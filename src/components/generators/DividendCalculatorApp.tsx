"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_DIVIDEND_INPUT,
  DIVIDEND_DISCLAIMER,
  DIVIDEND_FREQUENCY_OPTIONS,
  DIVIDEND_PRESETS,
  DIVIDEND_YEAR_CHIPS,
  type DividendInputMode,
  type DividendPayoutFrequency,
  buildDividendCsv,
  calculateDividendDrip,
  formatDividendSummary,
  formatPercent,
  formatUsd,
} from "@/lib/generators/dividendCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function parseSigned(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "-" || trimmed === ".") return 0;
  const parsed = Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? parsed : 0;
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

export default function DividendCalculatorApp() {
  const [inputMode, setInputMode] = useState<DividendInputMode>(
    DEFAULT_DIVIDEND_INPUT.inputMode,
  );
  const [initialAmountInput, setInitialAmountInput] = useState<string>(
    String(DEFAULT_DIVIDEND_INPUT.initialAmount),
  );
  const [initialSharesInput, setInitialSharesInput] = useState<string>(
    String(DEFAULT_DIVIDEND_INPUT.initialShares),
  );
  const [sharePriceInput, setSharePriceInput] = useState<string>(
    String(DEFAULT_DIVIDEND_INPUT.sharePrice),
  );
  const [yieldInput, setYieldInput] = useState<string>(
    String(DEFAULT_DIVIDEND_INPUT.dividendYieldPercent),
  );
  const [divGrowthInput, setDivGrowthInput] = useState<string>(
    String(DEFAULT_DIVIDEND_INPUT.dividendGrowthPercent),
  );
  const [priceGrowthInput, setPriceGrowthInput] = useState<string>(
    String(DEFAULT_DIVIDEND_INPUT.sharePriceGrowthPercent),
  );
  const [monthlyInput, setMonthlyInput] = useState<string>(
    String(DEFAULT_DIVIDEND_INPUT.monthlyContribution),
  );
  const [yearsInput, setYearsInput] = useState<string>(
    String(DEFAULT_DIVIDEND_INPUT.years),
  );
  const [payoutFrequency, setPayoutFrequency] =
    useState<DividendPayoutFrequency>(DEFAULT_DIVIDEND_INPUT.payoutFrequency);
  const [reinvestDividends, setReinvestDividends] = useState<boolean>(
    DEFAULT_DIVIDEND_INPUT.reinvestDividends,
  );
  const [activePreset, setActivePreset] = useState<string | null>("blue-chip");
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateDividendDrip({
        inputMode,
        initialAmount: parseNonNegative(initialAmountInput),
        initialShares: parseNonNegative(initialSharesInput),
        sharePrice: parseNonNegative(sharePriceInput),
        dividendYieldPercent: parseNonNegative(yieldInput),
        dividendGrowthPercent: parseSigned(divGrowthInput),
        sharePriceGrowthPercent: parseSigned(priceGrowthInput),
        monthlyContribution: parseNonNegative(monthlyInput),
        years: Math.max(1, Math.round(parseNonNegative(yearsInput))),
        payoutFrequency,
        reinvestDividends,
      }),
    [
      inputMode,
      initialAmountInput,
      initialSharesInput,
      sharePriceInput,
      yieldInput,
      divGrowthInput,
      priceGrowthInput,
      monthlyInput,
      yearsInput,
      payoutFrequency,
      reinvestDividends,
    ],
  );

  const applyPreset = (presetId: string) => {
    const preset = DIVIDEND_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setInputMode(preset.input.inputMode);
    setInitialAmountInput(String(preset.input.initialAmount));
    setInitialSharesInput(String(preset.input.initialShares));
    setSharePriceInput(String(preset.input.sharePrice));
    setYieldInput(String(preset.input.dividendYieldPercent));
    setDivGrowthInput(String(preset.input.dividendGrowthPercent));
    setPriceGrowthInput(String(preset.input.sharePriceGrowthPercent));
    setMonthlyInput(String(preset.input.monthlyContribution));
    setYearsInput(String(preset.input.years));
    setPayoutFrequency(preset.input.payoutFrequency);
    setReinvestDividends(preset.input.reinvestDividends);
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "dividend-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    applyPreset("blue-chip");
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatDividendSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", {
      generator: "dividend-calculator",
      drip: reinvestDividends ? "on" : "off",
    });
    track("generate_success", {
      generator: "dividend-calculator",
      action: "copy_summary",
    });
  };

  const handleDownloadCsv = () => {
    if (!result.valid) return;
    downloadCsv("dividend-drip-schedule.csv", buildDividendCsv(result));
    track("generate_success", {
      generator: "dividend-calculator",
      action: "download_csv",
    });
  };

  // Fixed viewBox SVG yearly growth bars (0 CLS)
  const chartW = 560;
  const chartH = 190;
  const padL = 10;
  const padR = 10;
  const padT = 14;
  const padB = 26;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const maxVal = Math.max(
    1,
    ...result.schedule.map((r) => Math.max(r.totalWealthWithCash, r.endingPortfolioValue)),
  );
  const barCount = Math.max(1, result.schedule.length);
  const slotW = innerW / barCount;
  const barW = Math.max(4, Math.min(24, slotW * 0.72));

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-dividend-app
    >
      {/* 3 Dividend Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Dividend Portfolio Presets</span>
          <button
            type="button"
            data-div-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {DIVIDEND_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-div-preset={preset.id}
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
          {/* Input Mode Toggle: Dollar Amount vs Share Count */}
          <div className="space-y-1.5">
            <span className="control-label block">Starting Position Mode</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-div-mode="amount"
                aria-pressed={inputMode === "amount"}
                onClick={() => {
                  setInputMode("amount");
                  setActivePreset(null);
                }}
                className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-all ${
                  inputMode === "amount"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.6)] text-[var(--text-muted)] hover:border-white/25"
                }`}
              >
                By Dollar Amount ($)
              </button>
              <button
                type="button"
                data-div-mode="shares"
                aria-pressed={inputMode === "shares"}
                onClick={() => {
                  const sp = Math.max(0.01, parseNonNegative(sharePriceInput));
                  const amt = parseNonNegative(initialAmountInput);
                  if (inputMode === "amount" && amt > 0) {
                    setInitialSharesInput(String(Math.round((amt / sp) * 100) / 100));
                  }
                  setInputMode("shares");
                  setActivePreset(null);
                }}
                className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-all ${
                  inputMode === "shares"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.6)] text-[var(--text-muted)] hover:border-white/25"
                }`}
              >
                By Share Count
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {inputMode === "amount" ? (
              <div className="space-y-1.5">
                <label htmlFor="div-initial-amount" className="control-label block">
                  Initial Investment ($)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                    $
                  </span>
                  <input
                    id="div-initial-amount"
                    data-div-input="initialAmount"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={1000}
                    value={initialAmountInput}
                    onChange={(e) => {
                      setInitialAmountInput(e.target.value);
                      setActivePreset(null);
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label htmlFor="div-initial-shares" className="control-label block">
                  Initial Shares
                </label>
                <input
                  id="div-initial-shares"
                  data-div-input="initialShares"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={10}
                  value={initialSharesInput}
                  onChange={(e) => {
                    setInitialSharesInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="div-share-price" className="control-label block">
                Share Price ($)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="div-share-price"
                  data-div-input="sharePrice"
                  type="number"
                  inputMode="decimal"
                  min={0.01}
                  step={1}
                  value={sharePriceInput}
                  onChange={(e) => {
                    setSharePriceInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[var(--text-muted)] -mt-2 font-mono tabular-nums">
            Starting position: {result.startingShares.toFixed(2)} shares (
            {formatUsd(result.startingInvestment, 0)}) · Year-1 DPS{" "}
            {formatUsd(result.startingAnnualDividendPerShare, 2)}/sh
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="space-y-1.5">
              <label htmlFor="div-yield" className="control-label block">
                Div Yield (%)
              </label>
              <input
                id="div-yield"
                data-div-input="dividendYieldPercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={40}
                step={0.1}
                value={yieldInput}
                onChange={(e) => {
                  setYieldInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="div-growth" className="control-label block">
                Div Growth (%)
              </label>
              <input
                id="div-growth"
                data-div-input="dividendGrowthPercent"
                type="number"
                inputMode="decimal"
                min={-20}
                max={30}
                step={0.5}
                value={divGrowthInput}
                onChange={(e) => {
                  setDivGrowthInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="div-price-growth" className="control-label block">
                Price Growth %
              </label>
              <input
                id="div-price-growth"
                data-div-input="sharePriceGrowthPercent"
                type="number"
                inputMode="decimal"
                min={-20}
                max={30}
                step={0.5}
                value={priceGrowthInput}
                onChange={(e) => {
                  setPriceGrowthInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="div-monthly" className="control-label block">
                Monthly Contribution ($)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="div-monthly"
                  data-div-input="monthlyContribution"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={50}
                  value={monthlyInput}
                  onChange={(e) => {
                    setMonthlyInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="div-frequency" className="control-label block">
                Payout Schedule
              </label>
              <select
                id="div-frequency"
                data-div-select="payoutFrequency"
                value={payoutFrequency}
                onChange={(e) => {
                  setPayoutFrequency(e.target.value as DividendPayoutFrequency);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              >
                {DIVIDEND_FREQUENCY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Investment Horizon + Quick Chips */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="div-years" className="control-label">
                Investment Horizon (Years)
              </label>
              <span className="text-xs font-mono text-[var(--neon-cyan)]">
                {yearsInput || 0} yrs
              </span>
            </div>
            <input
              id="div-years"
              data-div-input="years"
              type="number"
              inputMode="numeric"
              min={1}
              max={50}
              step={1}
              value={yearsInput}
              onChange={(e) => {
                setYearsInput(e.target.value);
                setActivePreset(null);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {DIVIDEND_YEAR_CHIPS.map((yr) => {
                const selected = Number(yearsInput) === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    data-div-year-chip={yr}
                    onClick={() => {
                      setYearsInput(String(yr));
                      setActivePreset(null);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                    }`}
                  >
                    {yr}y
                  </button>
                );
              })}
            </div>
          </div>

          {/* DRIP Toggle */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.6)] p-3.5 flex items-center justify-between gap-3">
            <div>
              <span className="text-sm font-bold text-[var(--text-primary)] block">
                Reinvest Dividends (DRIP)
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                {reinvestDividends
                  ? "Auto-buy fractional shares every dividend payout"
                  : "Collect dividends as cash payouts instead of reinvesting"}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={reinvestDividends}
              data-div-drip-toggle
              onClick={() => {
                setReinvestDividends((prev) => !prev);
                setActivePreset(null);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all ${
                reinvestDividends
                  ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-300"
                  : "border-amber-400/50 bg-amber-500/15 text-amber-200"
              }`}
            >
              {reinvestDividends ? "DRIP ON" : "DRIP OFF"}
            </button>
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
              {/* Hero KPI Card */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      {reinvestDividends
                        ? `Ending Portfolio Value (Year ${result.input.years}, DRIP ON)`
                        : `Ending Stock Portfolio (Year ${result.input.years}, DRIP OFF)`}
                    </span>
                    <div
                      data-div-ending-value
                      className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--neon-cyan)] tabular-nums mt-1"
                    >
                      {formatUsd(result.endingPortfolioValue, 0)}
                    </div>
                    {!reinvestDividends && (
                      <p className="text-xs font-mono text-amber-200 mt-1">
                        + {formatUsd(result.cashDividendsHeld, 0)} cash dividends ={" "}
                        <strong>{formatUsd(result.totalWealthWithCash, 0)}</strong> total wealth
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-div-copy-summary
                      onClick={handleCopySummary}
                      className="rounded-xl px-3.5 py-2 text-xs font-bold border border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-all"
                    >
                      {copied ? "Copied Summary ✓" : "Copy Summary"}
                    </button>
                    <button
                      type="button"
                      data-div-download-csv
                      onClick={handleDownloadCsv}
                      className="rounded-xl px-3.5 py-2 text-xs font-semibold border border-white/15 bg-[rgba(8,8,15,0.65)] text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-all"
                    >
                      Export CSV
                    </button>
                  </div>
                </div>

                {/* 4 KPI tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono tabular-nums">
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3">
                    <span className="text-[11px] text-emerald-300 block">
                      Yr {result.input.years} Annual Dividend
                    </span>
                    <span
                      data-div-annual-income
                      className="text-base sm:text-lg font-extrabold text-emerald-300"
                    >
                      {formatUsd(result.finalAnnualDividendIncome, 0)}/yr
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      {formatUsd(result.finalMonthlyDividendIncome, 0)}/mo
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Yield on Cost
                    </span>
                    <span
                      data-div-yoc
                      className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]"
                    >
                      {formatPercent(result.yieldOnCostPercent, 1)}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      vs {formatPercent(result.input.dividendYieldPercent, 1)} start
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Total Dividends
                    </span>
                    <span
                      data-div-total-dividends
                      className="text-base sm:text-lg font-extrabold text-amber-300"
                    >
                      {formatUsd(result.totalDividendsEarned, 0)}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      {result.endingShares.toFixed(1)} shares end
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Total Contributed
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                      {formatUsd(result.totalContributions, 0)}
                    </span>
                    <span className="text-[11px] text-emerald-300 block">
                      +{formatPercent(result.totalReturnPercent, 0)} ROI
                    </span>
                  </div>
                </div>

                {/* DRIP ON vs DRIP OFF comparison banner */}
                <div className="rounded-xl border border-[var(--neon-cyan)]/25 bg-[rgba(0,229,255,0.06)] p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      DRIP ON Portfolio
                    </span>
                    <span className="font-bold text-[var(--neon-cyan)]">
                      {formatUsd(result.dripComparison.withDripEndingValue, 0)} (
                      {formatUsd(result.dripComparison.withDripAnnualDividend, 0)}/yr)
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      DRIP OFF (Stock + Cash)
                    </span>
                    <span className="font-bold text-[var(--text-secondary)]">
                      {formatUsd(result.dripComparison.withoutDripTotalWealth, 0)} (
                      {formatUsd(result.dripComparison.withoutDripAnnualDividend, 0)}/yr)
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-emerald-300 block">
                      DRIP Compounding Edge
                    </span>
                    <span
                      data-div-drip-edge
                      className="font-bold text-emerald-300"
                    >
                      +{formatUsd(result.dripComparison.dripTotalWealthAdvantage, 0)} · +
                      {formatUsd(result.dripComparison.dripIncomeAdvantage, 0)}/yr
                    </span>
                  </div>
                </div>

                {/* Fixed-viewBox SVG Yearly Growth Chart (0 CLS) */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Yearly Portfolio Growth (Contributions vs. Growth &amp; Dividends)
                    </span>
                    <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-[#38bdf8] inline-block" />
                        Contributions
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-[#34d399] inline-block" />
                        Dividends + Appreciation
                      </span>
                    </div>
                  </div>
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    width={chartW}
                    height={chartH}
                    className="w-full h-auto rounded-lg bg-[rgba(8,8,15,0.55)] border border-white/10"
                    role="img"
                    aria-label="Yearly dividend portfolio compounding bar chart"
                  >
                    {result.schedule.map((row, idx) => {
                      const x = padL + idx * slotW + (slotW - barW) / 2;
                      const totalVal = Math.max(0, row.totalWealthWithCash);
                      const totalH = (totalVal / maxVal) * innerH;
                      const contribH = Math.min(
                        totalH,
                        (row.totalContributions / maxVal) * innerH,
                      );
                      const gainH = Math.max(0, totalH - contribH);
                      const baseY = padT + innerH;
                      const showLabel =
                        result.schedule.length <= 12 ||
                        row.year === 1 ||
                        row.year === result.schedule.length ||
                        row.year % 5 === 0;
                      return (
                        <g key={row.year}>
                          <rect
                            x={x}
                            y={baseY - contribH}
                            width={barW}
                            height={contribH}
                            fill="#38bdf8"
                            rx={1.5}
                          />
                          <rect
                            x={x}
                            y={baseY - contribH - gainH}
                            width={barW}
                            height={gainH}
                            fill="#34d399"
                            rx={1.5}
                          />
                          {showLabel && (
                            <text
                              x={x + barW / 2}
                              y={chartH - 8}
                              textAnchor="middle"
                              fontSize="10"
                              fill="#94a3b8"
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

              {/* Year-by-Year Compounding Schedule */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Year-by-Year DRIP Compounding Table
                  </h3>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {result.schedule.length} years · DRIP{" "}
                    {reinvestDividends ? "ON" : "OFF"}
                  </span>
                </div>
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                  <table
                    className="w-full text-xs border-collapse tabular-nums"
                    data-div-schedule-table
                  >
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Yr</th>
                        <th className="py-2 pr-3">Share $</th>
                        <th className="py-2 pr-3">Shares</th>
                        <th className="py-2 pr-3">Annual Div</th>
                        <th className="py-2 pr-3">Cumul. Div</th>
                        <th className="py-2 pr-3">Portfolio</th>
                        <th className="py-2">YoC %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      {result.schedule.map((row) => (
                        <tr key={row.year}>
                          <td className="py-2 pr-3 font-bold text-[var(--text-primary)] whitespace-nowrap">
                            Year {row.year}
                          </td>
                          <td className="py-2 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                            {formatUsd(row.sharePrice, 2)}
                          </td>
                          <td className="py-2 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                            {row.endingShares.toFixed(1)}
                          </td>
                          <td className="py-2 pr-3 font-semibold text-emerald-300 whitespace-nowrap">
                            {formatUsd(row.annualDividend, 0)}
                          </td>
                          <td className="py-2 pr-3 text-amber-200 whitespace-nowrap">
                            {formatUsd(row.cumulativeDividends, 0)}
                          </td>
                          <td className="py-2 pr-3 font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                            {formatUsd(row.endingPortfolioValue, 0)}
                          </td>
                          <td className="py-2 text-[var(--text-secondary)] whitespace-nowrap">
                            {row.yieldOnCostPercent.toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {DIVIDEND_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

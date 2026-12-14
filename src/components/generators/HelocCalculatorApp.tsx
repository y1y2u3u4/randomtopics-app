"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_HELOC_INPUT,
  HELOC_DISCLAIMER,
  HELOC_DRAW_YEAR_CHIPS,
  HELOC_LTV_CHIPS,
  HELOC_PRESETS,
  HELOC_REPAYMENT_YEAR_CHIPS,
  buildHelocCsv,
  calculateHeloc,
  formatHelocSummary,
  formatPercent,
  formatUsd,
} from "@/lib/generators/helocCalculator";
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

export default function HelocCalculatorApp() {
  const [homeValueInput, setHomeValueInput] = useState<string>(
    String(DEFAULT_HELOC_INPUT.homeValue),
  );
  const [mortgageBalanceInput, setMortgageBalanceInput] = useState<string>(
    String(DEFAULT_HELOC_INPUT.mortgageBalance),
  );
  const [maxLtvInput, setMaxLtvInput] = useState<string>(
    String(DEFAULT_HELOC_INPUT.maxLtvPercent),
  );
  const [aprInput, setAprInput] = useState<string>(
    String(DEFAULT_HELOC_INPUT.aprPercent),
  );
  const [drawYearsInput, setDrawYearsInput] = useState<string>(
    String(DEFAULT_HELOC_INPUT.drawYears),
  );
  const [repaymentYearsInput, setRepaymentYearsInput] = useState<string>(
    String(DEFAULT_HELOC_INPUT.repaymentYears),
  );
  const [useCustomDraw, setUseCustomDraw] = useState<boolean>(false);
  const [customDrawInput, setCustomDrawInput] = useState<string>("75000");
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);
  const [showFullSchedule, setShowFullSchedule] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateHeloc({
        homeValue: parseNonNegative(homeValueInput),
        mortgageBalance: parseNonNegative(mortgageBalanceInput),
        maxLtvPercent: parseNonNegative(maxLtvInput),
        aprPercent: parseNonNegative(aprInput),
        drawYears: parseNonNegative(drawYearsInput),
        repaymentYears: parseNonNegative(repaymentYearsInput),
        customDrawAmount: useCustomDraw ? parseNonNegative(customDrawInput) : null,
      }),
    [
      homeValueInput,
      mortgageBalanceInput,
      maxLtvInput,
      aprInput,
      drawYearsInput,
      repaymentYearsInput,
      useCustomDraw,
      customDrawInput,
    ],
  );

  const applyPreset = (presetId: string) => {
    const preset = HELOC_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setHomeValueInput(String(preset.input.homeValue));
    setMortgageBalanceInput(String(preset.input.mortgageBalance));
    setMaxLtvInput(String(preset.input.maxLtvPercent));
    setAprInput(String(preset.input.aprPercent));
    setDrawYearsInput(String(preset.input.drawYears));
    setRepaymentYearsInput(String(preset.input.repaymentYears));
    setUseCustomDraw(false);
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "heloc-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setHomeValueInput(String(DEFAULT_HELOC_INPUT.homeValue));
    setMortgageBalanceInput(String(DEFAULT_HELOC_INPUT.mortgageBalance));
    setMaxLtvInput(String(DEFAULT_HELOC_INPUT.maxLtvPercent));
    setAprInput(String(DEFAULT_HELOC_INPUT.aprPercent));
    setDrawYearsInput(String(DEFAULT_HELOC_INPUT.drawYears));
    setRepaymentYearsInput(String(DEFAULT_HELOC_INPUT.repaymentYears));
    setUseCustomDraw(false);
    setCustomDrawInput("75000");
    setActivePreset(null);
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatHelocSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "heloc-calculator" });
    track("generate_success", {
      generator: "heloc-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildHelocCsv(result);
    if (!csv) return;
    triggerCsvDownload(csv, `heloc-schedule-${result.drawYears}draw-${result.repaymentYears}repay.csv`);
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "heloc-calculator",
      action: "export_csv",
    });
  };

  // Pure SVG Dual-Phase Balance & Cumulative Interest Chart (fixed viewBox => 0 CLS)
  const chartW = 640;
  const chartH = 220;
  const padL = 62;
  const padR = 18;
  const padT = 20;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const chartPoints = useMemo(() => {
    if (!result.valid || result.schedule.length === 0) return [];
    return [
      { year: 0, balance: result.borrowedAmount, cumInterest: 0 },
      ...result.schedule.map((r) => ({
        year: r.year,
        balance: r.endingBalance,
        cumInterest: r.cumulativeInterest,
      })),
    ];
  }, [result]);

  const maxYear = Math.max(1, result.totalTermYears);
  const maxVal = Math.max(
    1000,
    ...chartPoints.map((p) => Math.max(p.balance, p.cumInterest)),
  );
  const xForYear = (yr: number) => padL + (yr / maxYear) * plotW;
  const yForVal = (v: number) => padT + plotH - (v / maxVal) * plotH;

  const balancePath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForYear(pt.year).toFixed(1)},${yForVal(pt.balance).toFixed(1)}`,
    )
    .join(" ");
  const interestPath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForYear(pt.year).toFixed(1)},${yForVal(pt.cumInterest).toFixed(1)}`,
    )
    .join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const visibleRows = showFullSchedule
    ? result.schedule
    : result.schedule.filter(
        (r) =>
          r.year === 1 ||
          r.year === result.drawYears ||
          r.year === result.drawYears + 1 ||
          r.year % 5 === 0 ||
          r.year === result.totalTermYears,
      );

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-heloc-app
    >
      {/* 3 US HELOC Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Home Equity Presets</span>
          <button
            type="button"
            data-heloc-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {HELOC_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-heloc-preset={preset.id}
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
          <h2
            className="text-base font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Home Equity &amp; HELOC Terms
          </h2>

          {/* Home Value */}
          <div className="space-y-1.5">
            <label htmlFor="heloc-home-value" className="control-label block">
              Estimated Home Value ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="heloc-home-value"
                data-heloc-input="homeValue"
                type="number"
                inputMode="decimal"
                min={10000}
                step={5000}
                value={homeValueInput}
                onChange={(e) => {
                  setHomeValueInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Existing Mortgage Balance */}
          <div className="space-y-1.5">
            <label htmlFor="heloc-mortgage-balance" className="control-label block">
              Existing Mortgage Balance ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="heloc-mortgage-balance"
                data-heloc-input="mortgageBalance"
                type="number"
                inputMode="decimal"
                min={0}
                step={5000}
                value={mortgageBalanceInput}
                onChange={(e) => {
                  setMortgageBalanceInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            {result.valid && (
              <p className="text-[11px] font-mono text-[var(--text-muted)]">
                Current Equity: {formatUsd(result.currentEquity)} · Current LTV:{" "}
                {formatPercent(result.currentLtvPercent, 1)}
              </p>
            )}
          </div>

          {/* Max LTV Limit & APR */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="heloc-max-ltv" className="control-label block">
                Max CLTV Limit (%)
              </label>
              <div className="relative">
                <input
                  id="heloc-max-ltv"
                  data-heloc-input="maxLtvPercent"
                  type="number"
                  inputMode="decimal"
                  min={50}
                  max={95}
                  step={1}
                  value={maxLtvInput}
                  onChange={(e) => {
                    setMaxLtvInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {HELOC_LTV_CHIPS.map((ltv) => {
                  const selected = Math.round(parseNonNegative(maxLtvInput)) === ltv;
                  return (
                    <button
                      key={ltv}
                      type="button"
                      data-heloc-ltv-chip={ltv}
                      onClick={() => {
                        setMaxLtvInput(String(ltv));
                        setActivePreset(null);
                        track("generate_success", {
                          generator: "heloc-calculator",
                          action: "ltv_chip",
                          ltv,
                        });
                      }}
                      className={`rounded-lg px-2 py-1 text-xs font-mono border transition-colors ${
                        selected
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                          : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {ltv}%
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="heloc-apr" className="control-label block">
                HELOC Rate (APR %)
              </label>
              <div className="relative">
                <input
                  id="heloc-apr"
                  data-heloc-input="aprPercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={35}
                  step={0.125}
                  value={aprInput}
                  onChange={(e) => {
                    setAprInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Variable Prime-indexed
              </p>
            </div>
          </div>

          {/* Draw Period & Repayment Period */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="heloc-draw-years" className="control-label block">
                Draw Period (Yrs)
              </label>
              <input
                id="heloc-draw-years"
                data-heloc-input="drawYears"
                type="number"
                inputMode="numeric"
                min={1}
                max={15}
                step={1}
                value={drawYearsInput}
                onChange={(e) => {
                  setDrawYearsInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <div className="flex flex-wrap gap-1">
                {HELOC_DRAW_YEAR_CHIPS.map((yr) => {
                  const selected = Math.round(parseNonNegative(drawYearsInput)) === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => {
                        setDrawYearsInput(String(yr));
                        setActivePreset(null);
                      }}
                      className={`rounded-lg px-2 py-1 text-xs font-mono border transition-colors ${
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

            <div className="space-y-1.5">
              <label htmlFor="heloc-repay-years" className="control-label block">
                Repayment (Yrs)
              </label>
              <input
                id="heloc-repay-years"
                data-heloc-input="repaymentYears"
                type="number"
                inputMode="numeric"
                min={1}
                max={30}
                step={1}
                value={repaymentYearsInput}
                onChange={(e) => {
                  setRepaymentYearsInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <div className="flex flex-wrap gap-1">
                {HELOC_REPAYMENT_YEAR_CHIPS.map((yr) => {
                  const selected = Math.round(parseNonNegative(repaymentYearsInput)) === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => {
                        setRepaymentYearsInput(String(yr));
                        setActivePreset(null);
                      }}
                      className={`rounded-lg px-2 py-1 text-xs font-mono border transition-colors ${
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

          {/* Optional Custom Planned Draw */}
          <div className="pt-2 border-t border-white/10 space-y-2">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Model a smaller draw than max credit line
              </span>
              <input
                type="checkbox"
                checked={useCustomDraw}
                onChange={(e) => setUseCustomDraw(e.target.checked)}
                className="accent-[var(--neon-cyan)] h-4 w-4"
              />
            </label>
            {useCustomDraw && (
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="heloc-custom-draw"
                  data-heloc-input="customDrawAmount"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={1000}
                  value={customDrawInput}
                  onChange={(e) => setCustomDrawInput(e.target.value)}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Real-time Results */}
        <div className="lg:col-span-7 space-y-4">
          {!result.valid ? (
            <div className="glass-card p-6 border border-rose-400/40 text-sm text-rose-200">
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero Credit Line + Monthly Payments Card */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="control-label">Max Available HELOC Credit Line</p>
                    <p
                      data-heloc-max-line
                      className="text-3xl sm:text-4xl font-black text-[var(--neon-cyan)] tabular-nums mt-1"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {formatUsd(result.maxCreditLine)}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      {result.maxLtvPercent}% CLTV cap ({formatUsd(result.maxCombinedDebt)}) minus{" "}
                      {formatUsd(result.mortgageBalance)} mortgage
                      {useCustomDraw && result.borrowedAmount < result.maxCreditLine
                        ? ` · Modeling ${formatUsd(result.borrowedAmount)} draw`
                        : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-heloc-copy
                      onClick={handleCopySummary}
                      className="rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
                    >
                      {copied ? "Copied Summary!" : "Copy Summary"}
                    </button>
                    <button
                      type="button"
                      data-heloc-csv
                      onClick={handleExportCsv}
                      className="rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30 hover:text-[var(--text-primary)] transition-colors"
                    >
                      {exported ? "CSV Saved!" : "Export CSV"}
                    </button>
                  </div>
                </div>

                {/* Draw vs Repayment Monthly Payment Comparison */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Draw Period ({result.drawYears} yrs · Int-Only)
                    </p>
                    <p
                      data-heloc-draw-payment
                      className="text-xl font-bold font-mono text-emerald-300 tabular-nums mt-1"
                    >
                      {formatUsd(result.drawMonthlyPayment, 2)}/mo
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      Interest: {formatUsd(result.drawTotalInterest)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-400/25 bg-[rgba(245,158,11,0.08)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-amber-200/80">
                      Repayment ({result.repaymentYears} yrs · P&amp;I)
                    </p>
                    <p
                      data-heloc-repay-payment
                      className="text-xl font-bold font-mono text-amber-300 tabular-nums mt-1"
                    >
                      {formatUsd(result.repaymentMonthlyPayment, 2)}/mo
                    </p>
                    <p className="text-[11px] text-amber-200/80 mt-1">
                      +{formatUsd(Math.max(0, result.monthlyPaymentJump), 0)}/mo jump
                      {result.drawMonthlyPayment > 0
                        ? ` (+${result.monthlyPaymentJumpPercent.toFixed(0)}%)`
                        : ""}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Total Interest ({result.totalTermYears} yrs)
                    </p>
                    <p
                      data-heloc-total-interest
                      className="text-xl font-bold font-mono text-[var(--text-primary)] tabular-nums mt-1"
                    >
                      {formatUsd(result.totalInterest)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      Total Paid: {formatUsd(result.totalPaid)}
                    </p>
                  </div>
                </div>

                {result.maxCreditLine === 0 && (
                  <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                    Your current LTV ({formatPercent(result.currentLtvPercent, 1)}) already
                    equals or exceeds the {result.maxLtvPercent}% CLTV limit. Try raising the
                    max LTV limit to 85% or 90%, or lowering the mortgage balance to see
                    available equity.
                  </div>
                )}
              </div>

              {/* Pure SVG Balance & Cumulative Interest Chart */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    HELOC Balance vs. Cumulative Interest ({result.totalTermYears}-Year Lifecycle)
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] font-mono">
                    <span className="flex items-center gap-1.5 text-[var(--neon-cyan)]">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-[var(--neon-cyan)]" />
                      Balance
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-300" />
                      Cum. Interest
                    </span>
                  </div>
                </div>
                <div className="w-full overflow-hidden">
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="w-full h-auto block"
                    role="img"
                    aria-label="HELOC remaining balance and cumulative interest across draw and repayment periods"
                  >
                    {/* Draw period shaded background */}
                    <rect
                      x={padL}
                      y={padT}
                      width={Math.max(0, xForYear(result.drawYears) - padL)}
                      height={plotH}
                      fill="rgba(0,229,255,0.05)"
                    />
                    <line
                      x1={xForYear(result.drawYears)}
                      y1={padT}
                      x2={xForYear(result.drawYears)}
                      y2={padT + plotH}
                      stroke="rgba(255,255,255,0.22)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padL + 6}
                      y={padT + 12}
                      fill="rgba(0,229,255,0.75)"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      Draw ({result.drawYears}y)
                    </text>
                    <text
                      x={xForYear(result.drawYears) + 6}
                      y={padT + 12}
                      fill="rgba(251,191,36,0.8)"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      Repayment ({result.repaymentYears}y)
                    </text>

                    {yTicks.map((t) => {
                      const val = maxVal * t;
                      const y = yForVal(val);
                      return (
                        <g key={t}>
                          <line
                            x1={padL}
                            y1={y}
                            x2={chartW - padR}
                            y2={y}
                            stroke="rgba(255,255,255,0.08)"
                          />
                          <text
                            x={padL - 8}
                            y={y + 3}
                            textAnchor="end"
                            fill="rgba(255,255,255,0.55)"
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            ${Math.round(val / 1000)}k
                          </text>
                        </g>
                      );
                    })}

                    {[0, result.drawYears, result.totalTermYears].map((yr) => (
                      <text
                        key={yr}
                        x={xForYear(yr)}
                        y={chartH - 10}
                        textAnchor="middle"
                        fill="rgba(255,255,255,0.55)"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        Yr {yr}
                      </text>
                    ))}

                    {balancePath && (
                      <path
                        d={balancePath}
                        fill="none"
                        stroke="#00e5ff"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                    )}
                    {interestPath && (
                      <path
                        d={interestPath}
                        fill="none"
                        stroke="#fcd34d"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                    )}
                  </svg>
                </div>
              </div>

              {/* Milestone / Yearly Schedule */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Yearly HELOC Schedule
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowFullSchedule((s) => !s)}
                    className="text-xs font-semibold text-[var(--neon-cyan)] hover:underline"
                  >
                    {showFullSchedule
                      ? "Show Key Milestones"
                      : `Show All ${result.totalTermYears} Years`}
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse tabular-nums">
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Year</th>
                        <th className="py-2 pr-3">Phase</th>
                        <th className="py-2 pr-3">Annual Pay</th>
                        <th className="py-2 pr-3">Principal</th>
                        <th className="py-2 pr-3">Interest</th>
                        <th className="py-2">End Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      {visibleRows.map((row) => (
                        <tr key={row.year}>
                          <td className="py-1.5 pr-3 text-[var(--text-primary)]">Yr {row.year}</td>
                          <td className="py-1.5 pr-3 whitespace-nowrap">
                            <span
                              className={
                                row.phase === "draw" ? "text-emerald-300" : "text-amber-300"
                              }
                            >
                              {row.phase === "draw" ? "Draw (I/O)" : "Repay (P&I)"}
                            </span>
                          </td>
                          <td className="py-1.5 pr-3 text-[var(--text-secondary)]">
                            {formatUsd(row.annualPayment)}
                          </td>
                          <td className="py-1.5 pr-3 text-[var(--neon-cyan)]">
                            {formatUsd(row.principalPaid)}
                          </td>
                          <td className="py-1.5 pr-3 text-amber-200">
                            {formatUsd(row.interestPaid)}
                          </td>
                          <td className="py-1.5 text-[var(--text-primary)]">
                            {formatUsd(row.endingBalance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {HELOC_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

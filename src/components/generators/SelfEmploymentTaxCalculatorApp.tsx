"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_SE_TAX_INPUT,
  INCOME_TAX_RATE_CHIPS,
  SE_FILING_STATUS_LABELS,
  SE_TAX_DISCLAIMER,
  SE_TAX_PRESETS,
  SS_WAGE_BASE_CAP_2026,
  type SeFilingStatus,
  calculateSelfEmploymentTax,
  formatSeUsd,
  formatSelfEmploymentTaxSummary,
} from "@/lib/generators/selfEmploymentTaxCalculator";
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

const FILING_OPTIONS: { value: SeFilingStatus; short: string; threshold: string }[] = [
  { value: "single", short: "Single", threshold: "$200k" },
  { value: "mfj", short: "Married Joint", threshold: "$250k" },
  { value: "hoh", short: "Head of House", threshold: "$200k" },
  { value: "mfs", short: "Married Sep.", threshold: "$125k" },
];

export default function SelfEmploymentTaxCalculatorApp() {
  const [netSeInput, setNetSeInput] = useState<string>(
    String(DEFAULT_SE_TAX_INPUT.netSeIncome),
  );
  const [filingStatus, setFilingStatus] = useState<SeFilingStatus>(
    DEFAULT_SE_TAX_INPUT.filingStatus,
  );
  const [w2WagesInput, setW2WagesInput] = useState<string>(
    String(DEFAULT_SE_TAX_INPUT.w2Wages),
  );
  const [incomeTaxRateInput, setIncomeTaxRateInput] = useState<string>(
    String(DEFAULT_SE_TAX_INPUT.estimatedIncomeTaxRatePercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    SE_TAX_PRESETS[1].id,
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateSelfEmploymentTax({
        netSeIncome: parseNonNegative(netSeInput),
        filingStatus,
        w2Wages: parseNonNegative(w2WagesInput),
        estimatedIncomeTaxRatePercent: parseNonNegative(incomeTaxRateInput),
      }),
    [netSeInput, filingStatus, w2WagesInput, incomeTaxRateInput],
  );

  const applyPreset = (presetId: string) => {
    const preset = SE_TAX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setNetSeInput(String(preset.input.netSeIncome));
    setFilingStatus(preset.input.filingStatus);
    setW2WagesInput(String(preset.input.w2Wages));
    setIncomeTaxRateInput(String(preset.input.estimatedIncomeTaxRatePercent));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "self-employment-tax-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    applyPreset(SE_TAX_PRESETS[1].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatSelfEmploymentTaxSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "self-employment-tax-calculator" });
    track("generate_success", {
      generator: "self-employment-tax-calculator",
      action: "copy_summary",
    });
  };

  const parsedIncomeTaxRate = parseNonNegative(incomeTaxRateInput);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-se-tax-app
    >
      {/* 3 1099 Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US 1099 Taxpayer Presets (2026)</span>
          <button
            type="button"
            data-se-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SE_TAX_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-se-preset={preset.id}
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
                  {preset.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <span className="control-label block">
            1099 Profit &amp; Filing Profile
          </span>

          {/* Net Self-Employment Income */}
          <div className="space-y-1">
            <label
              htmlFor="se-net-income"
              className="text-xs font-semibold text-[var(--text-primary)] block"
            >
              Net Self-Employment Income (Schedule C Profit $)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="se-net-income"
                data-se-input="netSeIncome"
                type="number"
                inputMode="decimal"
                min={0}
                step={2500}
                value={netSeInput}
                onChange={(e) => {
                  setNetSeInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Gross 1099 revenue minus deductible business expenses. IRS applies SE tax to 92.35% of net profit.
            </p>
          </div>

          {/* Filing Status */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Filing Status
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Sets 0.9% Addl. Medicare threshold
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {FILING_OPTIONS.map((opt) => {
                const isSelected = filingStatus === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    data-se-filing={opt.value}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setFilingStatus(opt.value);
                      setActivePreset(null);
                      setCopied(false);
                    }}
                    className={`rounded-xl px-3 py-2 text-left border transition-all ${
                      isSelected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.short}</div>
                    <div className="text-[10px] font-mono text-[var(--text-muted)]">
                      +0.9% &gt; {opt.threshold}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional W-2 Wages */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="se-w2-wages"
                className="text-xs font-semibold text-[var(--text-primary)]"
              >
                Optional W-2 Wages ($)
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                2026 SS cap: {formatSeUsd(SS_WAGE_BASE_CAP_2026, 0)}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="se-w2-wages"
                data-se-input="w2Wages"
                type="number"
                inputMode="decimal"
                min={0}
                step={5000}
                value={w2WagesInput}
                onChange={(e) => {
                  setW2WagesInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              W-2 wages already taxed for Social Security reduce the remaining 12.4% Social Security wage base.
            </p>
          </div>

          {/* Optional Income Tax Rate for Quarterly 1040-ES Planning */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="se-income-tax"
                className="text-xs font-semibold text-[var(--text-primary)]"
              >
                Est. Income Tax Rate for 1040-ES (%)
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                Optional Fed + State
              </span>
            </div>
            <div className="relative">
              <input
                id="se-income-tax"
                data-se-input="estimatedIncomeTaxRatePercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={60}
                step={1}
                value={incomeTaxRateInput}
                onChange={(e) => {
                  setIncomeTaxRateInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                %
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INCOME_TAX_RATE_CHIPS.map((chip) => (
                <button
                  key={chip.rate}
                  type="button"
                  onClick={() => {
                    setIncomeTaxRateInput(String(chip.rate));
                    setActivePreset(null);
                    setCopied(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                    Math.abs(parsedIncomeTaxRate - chip.rate) < 0.01
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4">
          {!result.valid ? (
            <div
              className="glass-card p-6 border border-rose-400/40 text-sm text-rose-200"
              role="alert"
            >
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero Summary Card */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="control-label block">
                      Total 2026 Self-Employment Tax
                    </span>
                    <div
                      className="text-4xl sm:text-5xl font-black font-mono text-[var(--neon-cyan)] tabular-nums mt-1"
                      data-se-total-tax
                    >
                      {formatSeUsd(result.totalSeTax)}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      {result.belowThreshold ? (
                        <>
                          Net SE income under <strong>$400</strong> is exempt from IRS Schedule SE tax.
                        </>
                      ) : (
                        <>
                          Effective SE tax rate:{" "}
                          <strong className="text-[var(--text-primary)]">
                            {result.effectiveSeTaxRatePercent.toFixed(2)}%
                          </strong>{" "}
                          of net 1099 income ({SE_FILING_STATUS_LABELS[result.filingStatus]}).
                        </>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-se-copy
                    onClick={handleCopySummary}
                    className="rounded-xl px-4 py-2 text-xs font-bold border border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)] hover:bg-[rgba(0,229,255,0.24)] transition-all shrink-0"
                  >
                    {copied ? "Copied!" : "Copy Summary"}
                  </button>
                </div>

                {/* Key IRS Schedule SE KPI Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      92.35% SE Base
                    </div>
                    <div
                      className="text-base font-bold font-mono text-[var(--text-primary)] tabular-nums mt-0.5"
                      data-se-taxable-base
                    >
                      {formatSeUsd(result.seTaxableBase, 0)}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      Schedule SE Line 4a
                    </div>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      50% SE Deduction
                    </div>
                    <div
                      className="text-base font-bold font-mono text-emerald-300 tabular-nums mt-0.5"
                      data-se-deduction
                    >
                      {formatSeUsd(result.seTaxDeduction50Percent)}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      Schedule 1 Line 15
                    </div>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Quarterly SE Tax
                    </div>
                    <div
                      className="text-base font-bold font-mono text-amber-300 tabular-nums mt-0.5"
                      data-se-quarterly-only
                    >
                      {formatSeUsd(result.quarterlySeTaxOnly)}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      4× Form 1040-ES
                    </div>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Total Qtr Reserve
                    </div>
                    <div
                      className="text-base font-bold font-mono text-[var(--neon-cyan)] tabular-nums mt-0.5"
                      data-se-quarterly-total
                    >
                      {formatSeUsd(result.quarterlyTotalEstimatedTax)}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      SE + {result.estimatedIncomeTaxRatePercent}% inc. tax
                    </div>
                  </div>
                </div>

                {/* Cap / Surtax Badges */}
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span
                    className={`rounded-lg px-2.5 py-1 border font-mono ${
                      result.ssCapReached
                        ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                        : "border-white/10 bg-white/5 text-[var(--text-muted)]"
                    }`}
                  >
                    {result.ssCapReached
                      ? `Social Security Cap Hit ($184,500) — 12.4% stops above cap`
                      : `Social Security Base Used: ${formatSeUsd(result.ssTaxableEarnings, 0)} / $184,500`}
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-1 border font-mono ${
                      result.additionalMedicareTriggered
                        ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                        : "border-white/10 bg-white/5 text-[var(--text-muted)]"
                    }`}
                  >
                    {result.additionalMedicareTriggered
                      ? `0.9% Addl. Medicare Active (+${formatSeUsd(result.additionalMedicareTax)})`
                      : `0.9% Addl. Medicare Threshold: ${formatSeUsd(result.additionalMedicareThreshold, 0)}`}
                  </span>
                </div>
              </div>

              {/* Line-by-Line IRS Schedule SE Breakdown */}
              <div className="glass-card p-5 space-y-3">
                <span className="control-label block">
                  IRS Schedule SE &amp; Form 8959 Tax Breakdown
                </span>
                <div className="divide-y divide-white/[0.06] text-sm tabular-nums">
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      Taxable SE Earnings (92.35% of Net Profit)
                    </span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {formatSeUsd(result.seTaxableBase)}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      Social Security Tax (12.4% on{" "}
                      {formatSeUsd(result.ssTaxableEarnings, 0)})
                    </span>
                    <span
                      className="font-mono font-semibold text-[var(--text-primary)]"
                      data-se-ss-tax
                    >
                      {formatSeUsd(result.socialSecurityTax)}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      Regular Medicare Tax (2.9% on all SE base)
                    </span>
                    <span
                      className="font-mono font-semibold text-[var(--text-primary)]"
                      data-se-medicare-tax
                    >
                      {formatSeUsd(result.regularMedicareTax)}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-secondary)]">
                      Additional Medicare Tax (0.9% over{" "}
                      {formatSeUsd(result.additionalMedicareThreshold, 0)})
                    </span>
                    <span
                      className="font-mono font-semibold text-amber-300"
                      data-se-addl-medicare
                    >
                      {formatSeUsd(result.additionalMedicareTax)}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Total Self-Employment Tax
                    </span>
                    <span className="font-mono font-bold text-[var(--neon-cyan)]">
                      {formatSeUsd(result.totalSeTax)}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-emerald-300">
                      50% Deductible SE Tax (reduces AGI, excludes 0.9% surtax)
                    </span>
                    <span className="font-mono font-bold text-emerald-300">
                      −{formatSeUsd(result.seTaxDeduction50Percent)}
                    </span>
                  </div>
                  {result.estimatedIncomeTax > 0 && (
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-[var(--text-secondary)]">
                        Est. Income Tax ({result.estimatedIncomeTaxRatePercent}% on{" "}
                        {formatSeUsd(result.adjustedIncomeAfterSeDeduction, 0)})
                      </span>
                      <span className="font-mono font-semibold text-amber-200">
                        {formatSeUsd(result.estimatedIncomeTax)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quarterly Estimated Tax Calendar */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="control-label">
                    Quarterly Estimated Tax Schedule (IRS Form 1040-ES)
                  </span>
                  <span className="text-[11px] font-mono text-emerald-300">
                    Est. Net Kept: {formatSeUsd(result.estimatedNetAfterAllTax, 0)}/yr
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="text-left text-xs text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Quarter</th>
                        <th className="py-2 pr-3">Income Period</th>
                        <th className="py-2 pr-3">IRS Due Date</th>
                        <th className="py-2 pr-3">SE Tax Only</th>
                        <th className="py-2">Total Est. Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] tabular-nums">
                      {result.quarterlySchedule.map((row) => (
                        <tr key={row.quarter}>
                          <td className="py-2 pr-3 font-bold text-[var(--neon-cyan)]">
                            {row.quarter}
                          </td>
                          <td className="py-2 pr-3 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                            {row.period}
                          </td>
                          <td className="py-2 pr-3 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
                            {row.dueDate}
                          </td>
                          <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                            {formatSeUsd(row.seTaxAmount)}
                          </td>
                          <td className="py-2 font-mono text-xs font-bold text-emerald-300 whitespace-nowrap">
                            {formatSeUsd(row.totalEstimatedAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {SE_TAX_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

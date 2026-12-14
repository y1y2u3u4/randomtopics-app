"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_ROTH_IRA_INPUT,
  IRS_ROTH_IRA_LIMITS,
  MARGINAL_TAX_RATE_CHIPS,
  ROTH_CONTRIBUTION_CHIPS,
  ROTH_IRA_DISCLAIMER,
  ROTH_IRA_PRESETS,
  buildRothIraCsv,
  calculateRothIra,
  formatCompactUsd,
  formatPercent,
  formatRothIraSummary,
  formatUsd,
} from "@/lib/generators/rothIraCalculator";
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

export default function RothIraCalculatorApp() {
  const [currentAgeInput, setCurrentAgeInput] = useState<string>(
    String(DEFAULT_ROTH_IRA_INPUT.currentAge),
  );
  const [retirementAgeInput, setRetirementAgeInput] = useState<string>(
    String(DEFAULT_ROTH_IRA_INPUT.retirementAge),
  );
  const [currentBalanceInput, setCurrentBalanceInput] = useState<string>(
    String(DEFAULT_ROTH_IRA_INPUT.currentBalance),
  );
  const [annualContribInput, setAnnualContribInput] = useState<string>(
    String(DEFAULT_ROTH_IRA_INPUT.annualContribution),
  );
  const [returnPctInput, setReturnPctInput] = useState<string>(
    String(DEFAULT_ROTH_IRA_INPUT.annualReturnPercent),
  );
  const [taxRateInput, setTaxRateInput] = useState<string>(
    String(DEFAULT_ROTH_IRA_INPUT.retirementMarginalTaxRatePercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);
  const [showFullSchedule, setShowFullSchedule] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateRothIra({
        currentAge: parseNonNegative(currentAgeInput),
        retirementAge: parseNonNegative(retirementAgeInput),
        currentBalance: parseNonNegative(currentBalanceInput),
        annualContribution: parseNonNegative(annualContribInput),
        annualReturnPercent: parseNonNegative(returnPctInput),
        retirementMarginalTaxRatePercent: parseNonNegative(taxRateInput),
      }),
    [
      currentAgeInput,
      retirementAgeInput,
      currentBalanceInput,
      annualContribInput,
      returnPctInput,
      taxRateInput,
    ],
  );

  const applyPreset = (presetId: string) => {
    const preset = ROTH_IRA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setCurrentAgeInput(String(preset.input.currentAge));
    setRetirementAgeInput(String(preset.input.retirementAge));
    setCurrentBalanceInput(String(preset.input.currentBalance));
    setAnnualContribInput(String(preset.input.annualContribution));
    setReturnPctInput(String(preset.input.annualReturnPercent));
    setTaxRateInput(String(preset.input.retirementMarginalTaxRatePercent));
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "roth-ira-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setCurrentAgeInput(String(DEFAULT_ROTH_IRA_INPUT.currentAge));
    setRetirementAgeInput(String(DEFAULT_ROTH_IRA_INPUT.retirementAge));
    setCurrentBalanceInput(String(DEFAULT_ROTH_IRA_INPUT.currentBalance));
    setAnnualContribInput(String(DEFAULT_ROTH_IRA_INPUT.annualContribution));
    setReturnPctInput(String(DEFAULT_ROTH_IRA_INPUT.annualReturnPercent));
    setTaxRateInput(
      String(DEFAULT_ROTH_IRA_INPUT.retirementMarginalTaxRatePercent),
    );
    setActivePreset(null);
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatRothIraSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "roth-ira-calculator" });
    track("generate_success", {
      generator: "roth-ira-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildRothIraCsv(result);
    if (!csv) return;
    triggerCsvDownload(
      csv,
      `roth-ira-vs-taxable-age-${result.currentAge}-to-${result.retirementAge}.csv`,
    );
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "roth-ira-calculator",
      action: "export_csv",
    });
  };

  // Pure SVG Dual-Curve Comparison Chart (fixed viewBox => 0 CLS)
  const chartW = 640;
  const chartH = 230;
  const padL = 64;
  const padR = 18;
  const padT = 20;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const chartPoints = useMemo(() => {
    if (!result.valid || result.schedule.length === 0) return [];
    return [
      {
        age: result.currentAge,
        roth: result.currentBalance,
        taxable: result.currentBalance,
        contrib: result.currentBalance,
      },
      ...result.schedule.map((r) => ({
        age: r.age,
        roth: r.rothBalance,
        taxable: r.taxableBalance,
        contrib: r.cumulativeContributions,
      })),
    ];
  }, [result]);

  const minAge = result.valid ? result.currentAge : 30;
  const maxAge = result.valid ? result.retirementAge : 65;
  const ageSpan = Math.max(1, maxAge - minAge);
  const maxVal = Math.max(10000, ...chartPoints.map((p) => p.roth));

  const xForAge = (age: number) => padL + ((age - minAge) / ageSpan) * plotW;
  const yForVal = (v: number) => padT + plotH - (v / maxVal) * plotH;

  const rothPath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForAge(pt.age).toFixed(1)},${yForVal(pt.roth).toFixed(1)}`,
    )
    .join(" ");
  const taxablePath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForAge(pt.age).toFixed(1)},${yForVal(pt.taxable).toFixed(1)}`,
    )
    .join(" ");
  const contribPath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForAge(pt.age).toFixed(1)},${yForVal(pt.contrib).toFixed(1)}`,
    )
    .join(" ");

  const advantageRibbonPath =
    chartPoints.length > 1
      ? `${rothPath} ${[...chartPoints]
          .reverse()
          .map(
            (pt) =>
              `L${xForAge(pt.age).toFixed(1)},${yForVal(pt.taxable).toFixed(1)}`,
          )
          .join(" ")} Z`
      : "";

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const visibleRows = showFullSchedule
    ? result.schedule
    : result.schedule.filter(
        (r) =>
          r.year === 1 ||
          r.age % 5 === 0 ||
          r.year === result.schedule.length,
      );

  const taxableRatioBarPct =
    result.valid && result.rothAfterTaxBalance > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (result.taxableAfterTaxBalance / result.rothAfterTaxBalance) * 100,
          ),
        )
      : 0;

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-roth-app
    >
      {/* 3 US Roth IRA Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Roth IRA Presets</span>
          <button
            type="button"
            data-roth-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {ROTH_IRA_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-roth-preset={preset.id}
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <h2
            className="text-base font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Roth IRA Growth &amp; Tax Inputs
          </h2>

          {/* Ages */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="roth-current-age" className="control-label block">
                Current Age
              </label>
              <input
                id="roth-current-age"
                data-roth-input="currentAge"
                type="number"
                inputMode="numeric"
                min={18}
                max={79}
                value={currentAgeInput}
                onChange={(e) => {
                  setCurrentAgeInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="roth-retire-age" className="control-label block">
                Retirement Age
              </label>
              <input
                id="roth-retire-age"
                data-roth-input="retirementAge"
                type="number"
                inputMode="numeric"
                min={19}
                max={85}
                value={retirementAgeInput}
                onChange={(e) => {
                  setRetirementAgeInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Current Balance */}
          <div className="space-y-1.5">
            <label htmlFor="roth-balance" className="control-label block">
              Current Roth IRA Balance ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="roth-balance"
                data-roth-input="currentBalance"
                type="number"
                inputMode="decimal"
                min={0}
                step={1000}
                value={currentBalanceInput}
                onChange={(e) => {
                  setCurrentBalanceInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Annual Contribution */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="roth-annual" className="control-label">
                Annual Contribution ($/yr)
              </label>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                2026 limit: {formatUsd(result.irsAnnualLimitForAge)}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="roth-annual"
                data-roth-input="annualContribution"
                type="number"
                inputMode="decimal"
                min={0}
                step={250}
                value={annualContribInput}
                onChange={(e) => {
                  setAnnualContribInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ROTH_CONTRIBUTION_CHIPS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setAnnualContribInput(String(amt));
                    setActivePreset(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-mono border transition-colors ${
                    Number(annualContribInput) === amt
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {formatUsd(amt)}
                </button>
              ))}
            </div>
            {result.valid && result.exceedsIrsAnnualLimit && (
              <p className="text-[11px] text-amber-300">
                Note: Exceeds the {formatUsd(result.irsAnnualLimitForAge)} single-person
                IRS IRA cap (valid if modeling a married couple&apos;s combined IRAs).
              </p>
            )}
          </div>

          {/* Expected Return % & Retirement Marginal Tax Rate % */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="roth-return" className="control-label block">
                Expected Return (%)
              </label>
              <div className="relative">
                <input
                  id="roth-return"
                  data-roth-input="annualReturnPercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={25}
                  step={0.25}
                  value={returnPctInput}
                  onChange={(e) => {
                    setReturnPctInput(e.target.value);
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
              <label htmlFor="roth-tax-rate" className="control-label block">
                Marginal Tax Rate (%)
              </label>
              <div className="relative">
                <input
                  id="roth-tax-rate"
                  data-roth-input="retirementMarginalTaxRatePercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={50}
                  step={1}
                  value={taxRateInput}
                  onChange={(e) => {
                    setTaxRateInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {MARGINAL_TAX_RATE_CHIPS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => {
                  setTaxRateInput(String(rate));
                  setActivePreset(null);
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-mono border transition-colors ${
                  Number(taxRateInput) === rate
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                    : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {rate}% Bracket
              </button>
            ))}
          </div>

          {/* IRS Reference Callout */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 text-[11px] text-[var(--text-muted)] leading-relaxed">
            <strong className="text-[var(--text-secondary)]">
              IRS Roth IRA Limits:
            </strong>{" "}
            2026 cap is{" "}
            <strong className="text-[var(--text-primary)]">
              {formatUsd(IRS_ROTH_IRA_LIMITS.year2026.under50)}
            </strong>{" "}
            (under 50) /{" "}
            <strong className="text-[var(--text-primary)]">
              {formatUsd(IRS_ROTH_IRA_LIMITS.year2026.age50Plus)}
            </strong>{" "}
            (age 50+). 2025 cap was {formatUsd(IRS_ROTH_IRA_LIMITS.year2025.under50)} /{" "}
            {formatUsd(IRS_ROTH_IRA_LIMITS.year2025.age50Plus)}.
          </div>
        </div>

        {/* Right: Side-by-Side Comparison & Chart */}
        <div className="lg:col-span-7 space-y-4">
          {!result.valid ? (
            <div className="glass-card p-6 border border-rose-500/40 bg-rose-500/10 text-sm text-rose-200">
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero Head-to-Head Comparison */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                      Roth IRA vs. Regular Taxable Account (Age {result.retirementAge})
                    </p>
                    <p
                      data-roth-advantage
                      className="text-sm font-bold text-emerald-300 mt-1 tabular-nums"
                    >
                      Roth IRA Tax-Free Advantage: +{formatUsd(result.rothTaxAdvantage)}{" "}
                      (+{formatPercent(result.rothAdvantagePercent, 1)} more take-home)
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-roth-copy
                      onClick={handleCopySummary}
                      className="rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
                    >
                      {copied ? "Copied!" : "Copy Summary"}
                    </button>
                    <button
                      type="button"
                      data-roth-csv
                      onClick={handleExportCsv}
                      className="rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-white/30 transition-colors"
                    >
                      {exported ? "CSV Saved!" : "Export CSV"}
                    </button>
                  </div>
                </div>

                {/* Side-by-Side Comparison Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 tabular-nums">
                  <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
                        Roth IRA (Tax-Free)
                      </span>
                      <span className="text-[11px] font-mono text-emerald-300">
                        {formatPercent(result.annualReturnPercent, 1)} net
                      </span>
                    </div>
                    <p
                      data-roth-balance
                      className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {formatUsd(result.rothAfterTaxBalance)}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Tax-Free Earnings:{" "}
                      <strong className="text-emerald-300">
                        +{formatUsd(result.rothTaxFreeGrowth)}
                      </strong>
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      4% Rule Monthly Income:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatUsd(result.rothMonthlyIncome4Pct)}/mo
                      </strong>
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                        Taxable Account (After-Tax)
                      </span>
                      <span className="text-[11px] font-mono text-amber-200">
                        {formatPercent(result.taxableEffectiveReturnPercent, 2)} net
                      </span>
                    </div>
                    <p
                      data-roth-taxable-balance
                      className="text-2xl sm:text-3xl font-extrabold text-amber-200"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {formatUsd(result.taxableAfterTaxBalance)}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      After-Tax Earnings:{" "}
                      <strong className="text-amber-200">
                        +{formatUsd(result.taxableAfterTaxGrowth)}
                      </strong>
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      4% Rule Monthly Income:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatUsd(result.taxableMonthlyIncome4Pct)}/mo
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Visual Side-by-Side Comparison Bars */}
                <div className="space-y-2 pt-1 tabular-nums">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[var(--neon-cyan)] font-semibold">
                        Roth IRA Take-Home (100%)
                      </span>
                      <span className="font-mono text-[var(--text-primary)]">
                        {formatUsd(result.rothAfterTaxBalance)}
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-amber-300 font-semibold">
                        Regular Taxable Account ({formatPercent(taxableRatioBarPct, 1)}{" "}
                        of Roth)
                      </span>
                      <span className="font-mono text-[var(--text-primary)]">
                        {formatUsd(result.taxableAfterTaxBalance)}
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        style={{ width: `${taxableRatioBarPct}%` }}
                        className="h-full bg-amber-400 rounded-full"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Total After-Tax Principal Contributed (identical in both accounts):{" "}
                    <strong className="text-[var(--text-primary)]">
                      {formatUsd(result.totalContributions)}
                    </strong>{" "}
                    over {result.yearsToRetirement} years.
                  </p>
                </div>
              </div>

              {/* Dual-Curve SVG Chart */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Tax-Free Compounding Gap Over Time
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-2 w-2 rounded-full bg-[var(--neon-cyan)]" />
                      Roth IRA
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
                      Taxable Account
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-2 w-2 rounded-full bg-white/50" />
                      Contributions
                    </span>
                  </div>
                </div>
                <div className="w-full overflow-hidden">
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="w-full h-auto block"
                    role="img"
                    aria-label="Line chart comparing Roth IRA tax-free balance against regular taxable account after-tax balance over retirement horizon"
                  >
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
                            strokeDasharray="3 3"
                          />
                          <text
                            x={padL - 8}
                            y={y + 4}
                            textAnchor="end"
                            fill="rgba(255,255,255,0.55)"
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            {formatCompactUsd(val)}
                          </text>
                        </g>
                      );
                    })}
                    {advantageRibbonPath && (
                      <path
                        d={advantageRibbonPath}
                        fill="rgba(52,211,153,0.16)"
                      />
                    )}
                    <path
                      d={contribPath}
                      fill="none"
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth="1.8"
                      strokeDasharray="4 3"
                    />
                    <path
                      d={taxablePath}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="2.4"
                    />
                    <path
                      d={rothPath}
                      fill="none"
                      stroke="#00e5ff"
                      strokeWidth="3"
                    />
                    {[
                      minAge,
                      Math.round(minAge + ageSpan * 0.33),
                      Math.round(minAge + ageSpan * 0.67),
                      maxAge,
                    ].map((age) => (
                      <text
                        key={age}
                        x={xForAge(age)}
                        y={chartH - 10}
                        textAnchor="middle"
                        fill="rgba(255,255,255,0.6)"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        Age {age}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              {/* Milestone Comparison Table */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Year-by-Year Roth IRA vs. Taxable Schedule
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowFullSchedule((prev) => !prev)}
                    className="text-xs text-[var(--neon-cyan)] hover:underline"
                  >
                    {showFullSchedule
                      ? "Show Milestones"
                      : `Show All ${result.schedule.length} Years`}
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse tabular-nums">
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Age</th>
                        <th className="py-2 pr-3">Total Contributed</th>
                        <th className="py-2 pr-3">Roth IRA</th>
                        <th className="py-2 pr-3">Taxable</th>
                        <th className="py-2 text-right">Tax Saved</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {visibleRows.map((row) => (
                        <tr key={row.year}>
                          <td className="py-2 pr-3 font-mono font-semibold text-[var(--text-primary)]">
                            {row.age}
                          </td>
                          <td className="py-2 pr-3 font-mono text-[var(--text-secondary)]">
                            {formatUsd(row.cumulativeContributions)}
                          </td>
                          <td className="py-2 pr-3 font-mono font-bold text-[var(--neon-cyan)]">
                            {formatUsd(row.rothBalance)}
                          </td>
                          <td className="py-2 pr-3 font-mono text-amber-200">
                            {formatUsd(row.taxableBalance)}
                          </td>
                          <td className="py-2 text-right font-mono font-semibold text-emerald-300">
                            +{formatUsd(row.rothAdvantage)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {ROTH_IRA_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_MORTGAGE_INPUT,
  DOWN_PAYMENT_CHIPS,
  MORTGAGE_DISCLAIMER,
  MORTGAGE_PRESETS,
  MortgageLoanTermYears,
  MortgageScheduleView,
  PropertyTaxMode,
  buildMortgageAmortizationCsv,
  calculateMortgage,
  formatMortgageSummary,
  formatMortgageUsd,
} from "@/lib/generators/mortgageCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function formatInputNumber(val: number, maxDecimals = 2): string {
  if (!Number.isFinite(val)) return "0";
  const rounded =
    Math.round((val + Number.EPSILON) * Math.pow(10, maxDecimals)) /
    Math.pow(10, maxDecimals);
  return String(rounded);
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

const LOAN_TERMS: readonly MortgageLoanTermYears[] = [30, 20, 15];

export default function MortgageCalculatorApp() {
  const [homePriceInput, setHomePriceInput] = useState<string>(
    String(DEFAULT_MORTGAGE_INPUT.homePrice),
  );
  const [downDollarInput, setDownDollarInput] = useState<string>(
    String(DEFAULT_MORTGAGE_INPUT.downPaymentDollar),
  );
  const [downPercentInput, setDownPercentInput] = useState<string>("20");
  const [downSyncAnchor, setDownSyncAnchor] = useState<"percent" | "dollar">(
    "percent",
  );
  const [loanTermYears, setLoanTermYears] = useState<MortgageLoanTermYears>(
    DEFAULT_MORTGAGE_INPUT.loanTermYears,
  );
  const [rateInput, setRateInput] = useState<string>(
    String(DEFAULT_MORTGAGE_INPUT.interestRatePercent),
  );
  const [propertyTaxInput, setPropertyTaxInput] = useState<string>(
    String(DEFAULT_MORTGAGE_INPUT.propertyTaxValue),
  );
  const [propertyTaxMode, setPropertyTaxMode] = useState<PropertyTaxMode>(
    DEFAULT_MORTGAGE_INPUT.propertyTaxMode,
  );
  const [insuranceInput, setInsuranceInput] = useState<string>(
    String(DEFAULT_MORTGAGE_INPUT.annualHomeInsurance),
  );
  const [hoaInput, setHoaInput] = useState<string>(
    String(DEFAULT_MORTGAGE_INPUT.monthlyHoa),
  );
  const [activePreset, setActivePreset] = useState<string | null>("median-450k");
  const [scheduleView, setScheduleView] =
    useState<MortgageScheduleView>("yearly");
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateMortgage({
        homePrice: parseNonNegative(homePriceInput),
        downPaymentDollar: parseNonNegative(downDollarInput),
        loanTermYears,
        interestRatePercent: parseNonNegative(rateInput),
        propertyTaxValue: parseNonNegative(propertyTaxInput),
        propertyTaxMode,
        annualHomeInsurance: parseNonNegative(insuranceInput),
        monthlyHoa: parseNonNegative(hoaInput),
      }),
    [
      homePriceInput,
      downDollarInput,
      loanTermYears,
      rateInput,
      propertyTaxInput,
      propertyTaxMode,
      insuranceInput,
      hoaInput,
    ],
  );

  const handleHomePriceChange = (raw: string) => {
    setHomePriceInput(raw);
    const nextPrice = parseNonNegative(raw);
    if (nextPrice > 0) {
      if (downSyncAnchor === "percent") {
        const pct = Math.min(100, parseNonNegative(downPercentInput));
        setDownDollarInput(formatInputNumber((nextPrice * pct) / 100, 0));
      } else {
        const dp = Math.min(nextPrice, parseNonNegative(downDollarInput));
        setDownPercentInput(formatInputNumber((dp / nextPrice) * 100, 1));
      }
    }
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "mortgage-calculator",
      action: "home_price_change",
    });
  };

  const handleDownDollarChange = (raw: string) => {
    setDownDollarInput(raw);
    setDownSyncAnchor("dollar");
    const price = parseNonNegative(homePriceInput);
    const dp = parseNonNegative(raw);
    if (price > 0) {
      const pct = Math.min(100, (dp / price) * 100);
      setDownPercentInput(formatInputNumber(pct, 1));
    }
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "mortgage-calculator",
      action: "down_dollar_change",
    });
  };

  const handleDownPercentChange = (raw: string) => {
    setDownPercentInput(raw);
    setDownSyncAnchor("percent");
    const price = parseNonNegative(homePriceInput);
    const pct = Math.min(100, parseNonNegative(raw));
    if (price > 0) {
      setDownDollarInput(formatInputNumber((price * pct) / 100, 0));
    }
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "mortgage-calculator",
      action: "down_percent_change",
    });
  };

  const handleDownChip = (pct: number) => {
    setDownSyncAnchor("percent");
    setDownPercentInput(String(pct));
    const price = parseNonNegative(homePriceInput);
    setDownDollarInput(formatInputNumber((price * pct) / 100, 0));
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "mortgage-calculator",
      action: "down_chip",
      percent: pct,
    });
  };

  const handlePropertyTaxModeSwitch = (nextMode: PropertyTaxMode) => {
    if (nextMode === propertyTaxMode) return;
    const price = parseNonNegative(homePriceInput);
    const current = parseNonNegative(propertyTaxInput);
    if (price > 0) {
      if (nextMode === "dollar") {
        setPropertyTaxInput(formatInputNumber((price * current) / 100, 0));
      } else {
        setPropertyTaxInput(formatInputNumber((current / price) * 100, 2));
      }
    }
    setPropertyTaxMode(nextMode);
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "mortgage-calculator",
      action: "tax_mode_switch",
      mode: nextMode,
    });
  };

  const handlePreset = (presetId: string) => {
    const preset = MORTGAGE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setHomePriceInput(String(preset.homePrice));
    setDownPercentInput(String(preset.downPaymentPercent));
    setDownDollarInput(
      formatInputNumber((preset.homePrice * preset.downPaymentPercent) / 100, 0),
    );
    setDownSyncAnchor("percent");
    setLoanTermYears(preset.loanTermYears);
    setRateInput(String(preset.interestRatePercent));
    setPropertyTaxMode(preset.propertyTaxMode);
    setPropertyTaxInput(String(preset.propertyTaxValue));
    setInsuranceInput(String(preset.annualHomeInsurance));
    setHoaInput(String(preset.monthlyHoa));
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "mortgage-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    handlePreset("median-450k");
    setScheduleView("yearly");
  };

  const handleCopySummary = async () => {
    const summary = formatMortgageSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "mortgage-calculator",
      pmiRequired: result.pmiRequired,
    });
    track("generate_success", {
      generator: "mortgage-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildMortgageAmortizationCsv(result, scheduleView);
    triggerCsvDownload(csv, `mortgage-amortization-${scheduleView}.csv`);
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "mortgage-calculator",
      action: "export_csv",
      view: scheduleView,
    });
  };

  // Pure SVG 4-part PITI stacked horizontal proportion bar
  const svgW = 600;
  const svgH = 44;
  const piW = Math.max(0, (result.piSharePercent / 100) * svgW);
  const taxW = Math.max(0, (result.taxSharePercent / 100) * svgW);
  const insW = Math.max(0, (result.insuranceSharePercent / 100) * svgW);
  const hoaPmiW = Math.max(0, svgW - piW - taxW - insW);

  const pmiDropYears =
    result.pmiDropMonth80Ltv !== null
      ? Math.floor(result.pmiDropMonth80Ltv / 12)
      : 0;
  const pmiDropRemMonths =
    result.pmiDropMonth80Ltv !== null ? result.pmiDropMonth80Ltv % 12 : 0;

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-mortgage-calculator-app
    >
      {/* 1-Click Scenario Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">1-Click US Home Scenarios</span>
          <button
            type="button"
            data-mortgage-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {MORTGAGE_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-mortgage-preset={preset.id}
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
        {/* Left: PITI Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4 min-w-0">
          {/* Home Price */}
          <div className="space-y-1.5">
            <label htmlFor="mortgage-home-price" className="control-label block">
              Home Price
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="mortgage-home-price"
                data-mortgage-home-price
                type="text"
                inputMode="decimal"
                value={homePriceInput}
                onChange={(e) => handleHomePriceChange(e.target.value)}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Down Payment ($ and % synced bidirectionally) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="mortgage-down-dollar" className="control-label">
                Down Payment ($ &amp; %)
              </label>
              <span
                data-mortgage-ltv
                className="text-[11px] tabular-nums text-[var(--text-muted)]"
              >
                LTV: {result.ltvPercent.toFixed(1)}%
              </span>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-7 relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  $
                </span>
                <input
                  id="mortgage-down-dollar"
                  data-mortgage-down-dollar
                  aria-label="Down Payment in dollars"
                  type="text"
                  inputMode="decimal"
                  value={downDollarInput}
                  onChange={(e) => handleDownDollarChange(e.target.value)}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
              <div className="col-span-5 relative">
                <input
                  id="mortgage-down-percent"
                  data-mortgage-down-percent
                  aria-label="Down Payment percentage"
                  type="text"
                  inputMode="decimal"
                  value={downPercentInput}
                  onChange={(e) => handleDownPercentChange(e.target.value)}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3 pr-7 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  %
                </span>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {DOWN_PAYMENT_CHIPS.map((pct) => {
                const selected = Math.abs(result.downPaymentPercent - pct) < 0.05;
                return (
                  <button
                    key={pct}
                    type="button"
                    data-mortgage-down-chip={pct}
                    onClick={() => handleDownChip(pct)}
                    className={`rounded-lg py-1.5 text-xs font-bold tabular-nums border transition-all ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {pct}%
                  </button>
                );
              })}
            </div>
            {result.pmiRequired ? (
              <div
                data-mortgage-pmi-alert
                role="status"
                className="rounded-lg border border-amber-400/45 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200 leading-snug"
              >
                <strong>PMI Triggered (&lt;20% Down):</strong> Estimated{" "}
                <strong className="tabular-nums">
                  {formatMortgageUsd(result.monthlyPmi)}/mo
                </strong>{" "}
                ({result.pmiAnnualRatePercent}%/yr of loan) added until LTV
                reaches 80%
                {result.pmiDropMonth80Ltv !== null
                  ? ` (~${pmiDropYears}y ${pmiDropRemMonths}m)`
                  : ""}
                .
              </div>
            ) : (
              <p
                data-mortgage-no-pmi
                className="text-[11px] text-emerald-300 font-medium"
              >
                ✓ 20%+ down payment — $0.00/mo PMI
              </p>
            )}
          </div>

          {/* Loan Term (30 / 20 / 15-Year Fixed) */}
          <div className="space-y-1.5">
            <span className="control-label block">Loan Term</span>
            <div
              role="group"
              aria-label="Mortgage loan term"
              className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
            >
              {LOAN_TERMS.map((yr) => {
                const selected = loanTermYears === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    data-mortgage-term={yr}
                    aria-pressed={selected}
                    onClick={() => {
                      setLoanTermYears(yr);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "mortgage-calculator",
                        action: "term_change",
                        years: yr,
                      });
                    }}
                    className={`rounded-lg py-2 text-xs font-bold transition-all ${
                      selected
                        ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                        : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {yr}-Year
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interest Rate */}
          <div className="space-y-1.5">
            <label htmlFor="mortgage-rate" className="control-label block">
              Interest Rate (APR)
            </label>
            <div className="relative">
              <input
                id="mortgage-rate"
                data-mortgage-rate
                type="text"
                inputMode="decimal"
                value={rateInput}
                onChange={(e) => {
                  setRateInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "mortgage-calculator",
                    action: "rate_change",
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

          {/* Property Tax (annual $ or %) */}
          <div className="space-y-1.5 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="mortgage-property-tax" className="control-label">
                Property Tax (Annual)
              </label>
              <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                {formatMortgageUsd(result.monthlyPropertyTax)}/mo
              </span>
            </div>
            <div className="grid grid-cols-12 gap-2">
              <input
                id="mortgage-property-tax"
                data-mortgage-property-tax
                type="text"
                inputMode="decimal"
                value={propertyTaxInput}
                onChange={(e) => {
                  setPropertyTaxInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "mortgage-calculator",
                    action: "property_tax_change",
                  });
                }}
                className="col-span-7 rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <div
                role="group"
                aria-label="Property tax unit"
                className="col-span-5 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
              >
                <button
                  type="button"
                  data-mortgage-tax-mode="percent"
                  aria-pressed={propertyTaxMode === "percent"}
                  onClick={() => handlePropertyTaxModeSwitch("percent")}
                  className={`rounded-lg text-xs font-bold transition-all ${
                    propertyTaxMode === "percent"
                      ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  %/yr
                </button>
                <button
                  type="button"
                  data-mortgage-tax-mode="dollar"
                  aria-pressed={propertyTaxMode === "dollar"}
                  onClick={() => handlePropertyTaxModeSwitch("dollar")}
                  className={`rounded-lg text-xs font-bold transition-all ${
                    propertyTaxMode === "dollar"
                      ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  $/yr
                </button>
              </div>
            </div>
          </div>

          {/* Homeowners Insurance ($/yr) & Monthly HOA ($) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="mortgage-insurance" className="control-label block">
                Insurance ($/yr)
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  $
                </span>
                <input
                  id="mortgage-insurance"
                  data-mortgage-insurance
                  type="text"
                  inputMode="decimal"
                  value={insuranceInput}
                  onChange={(e) => {
                    setInsuranceInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mortgage-hoa" className="control-label block">
                Monthly HOA ($)
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  $
                </span>
                <input
                  id="mortgage-hoa"
                  data-mortgage-hoa
                  type="text"
                  inputMode="decimal"
                  value={hoaInput}
                  onChange={(e) => {
                    setHoaInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              data-mortgage-export-csv
              disabled={!result.valid}
              onClick={handleExportCsv}
              className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {exported ? "✓ Exported CSV!" : "Export Amortization CSV"}
            </button>
            <button
              type="button"
              data-mortgage-copy
              disabled={!result.valid}
              onClick={handleCopySummary}
              className="w-full rounded-xl border border-white/15 bg-[rgba(8,8,15,0.65)] hover:border-[var(--neon-cyan)]/60 py-2.5 px-4 text-xs sm:text-sm font-bold text-[var(--text-primary)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copied ? "✓ Copied Summary!" : "Copy Summary"}
            </button>
          </div>
        </div>

        {/* Right: Total PITI Output + 4 Breakdown Cards + SVG Stacked Bar + Loan Totals */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Primary Total Monthly Payment (PITI) */}
          <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.06)] p-4 sm:p-5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                Total Monthly Payment (PITI)
              </span>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {result.loanTermYears}-Yr Fixed @ {result.interestRatePercent}%
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p
                data-mortgage-total-monthly
                className="text-3xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatMortgageUsd(result.totalMonthlyPayment)}
              </p>
              <span className="text-sm text-[var(--text-muted)]">/month</span>
            </div>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              Loan Amount:{" "}
              <strong className="text-[var(--text-primary)]">
                {formatMortgageUsd(result.loanAmount, 0)}
              </strong>{" "}
              · Down Payment:{" "}
              <strong className="text-[var(--text-primary)]">
                {formatMortgageUsd(result.downPaymentDollar, 0)} (
                {result.downPaymentPercent.toFixed(1)}%)
              </strong>
            </p>
          </div>

          {/* 4-Part PITI Breakdown */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--neon-cyan)]/25 bg-[rgba(0,229,255,0.05)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--neon-cyan)]">
                Principal &amp; Interest
              </p>
              <p
                data-mortgage-monthly-pi
                className="mt-1 text-lg sm:text-2xl font-extrabold tabular-nums text-[var(--text-primary)] truncate"
              >
                {formatMortgageUsd(result.monthlyPrincipalAndInterest)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {result.piSharePercent.toFixed(1)}% of monthly
              </p>
            </div>

            <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-amber-300">
                Property Tax
              </p>
              <p
                data-mortgage-monthly-tax
                className="mt-1 text-lg sm:text-2xl font-extrabold tabular-nums text-amber-300 truncate"
              >
                {formatMortgageUsd(result.monthlyPropertyTax)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {formatMortgageUsd(result.annualPropertyTax, 0)}/yr (
                {result.effectivePropertyTaxPercent.toFixed(2)}%)
              </p>
            </div>

            <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-emerald-300">
                Homeowners Insurance
              </p>
              <p
                data-mortgage-monthly-insurance
                className="mt-1 text-lg sm:text-2xl font-extrabold tabular-nums text-emerald-300 truncate"
              >
                {formatMortgageUsd(result.monthlyHomeInsurance)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {formatMortgageUsd(result.annualHomeInsurance, 0)}/yr
              </p>
            </div>

            <div className="rounded-xl border border-fuchsia-400/25 bg-fuchsia-500/[0.06] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-fuchsia-300">
                HOA &amp; PMI
              </p>
              <p
                data-mortgage-monthly-hoa-pmi
                className="mt-1 text-lg sm:text-2xl font-extrabold tabular-nums text-fuchsia-300 truncate"
              >
                {formatMortgageUsd(result.monthlyHoaAndPmi)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5 truncate">
                HOA {formatMortgageUsd(result.monthlyHoa, 0)} · PMI{" "}
                <span data-mortgage-monthly-pmi>
                  {formatMortgageUsd(result.monthlyPmi)}
                </span>
              </p>
            </div>
          </div>

          {/* Pure SVG Monthly PITI Proportion Bar */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Monthly Payment Composition (PITI)
              </span>
              <span className="text-xs tabular-nums text-[var(--text-muted)]">
                100% = {formatMortgageUsd(result.totalMonthlyPayment)}/mo
              </span>
            </div>

            <div className="w-full overflow-hidden">
              <svg
                data-mortgage-svg-bar
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Monthly PITI breakdown: Principal and Interest ${result.piSharePercent.toFixed(1)}%, Property Tax ${result.taxSharePercent.toFixed(1)}%, Insurance ${result.insuranceSharePercent.toFixed(1)}%, HOA and PMI ${result.hoaPmiSharePercent.toFixed(1)}%`}
              >
                <defs>
                  <clipPath id="mortgage-piti-bar-clip">
                    <rect x="0" y="6" width={svgW} height="32" rx="10" ry="10" />
                  </clipPath>
                </defs>
                <g clipPath="url(#mortgage-piti-bar-clip)">
                  <rect x="0" y="6" width={piW} height="32" fill="#00e5ff" fillOpacity="0.92" />
                  <rect x={piW} y="6" width={taxW} height="32" fill="#f59e0b" fillOpacity="0.92" />
                  <rect x={piW + taxW} y="6" width={insW} height="32" fill="#10b981" fillOpacity="0.92" />
                  <rect
                    x={piW + taxW + insW}
                    y="6"
                    width={hoaPmiW}
                    height="32"
                    fill="#d946ef"
                    fillOpacity="0.92"
                  />
                </g>
                {piW >= 70 && (
                  <text
                    x={piW / 2}
                    y="26"
                    textAnchor="middle"
                    fill="#07111c"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {result.piSharePercent.toFixed(0)}%
                  </text>
                )}
                {taxW >= 54 && (
                  <text
                    x={piW + taxW / 2}
                    y="26"
                    textAnchor="middle"
                    fill="#1a1103"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {result.taxSharePercent.toFixed(0)}%
                  </text>
                )}
                {insW >= 54 && (
                  <text
                    x={piW + taxW + insW / 2}
                    y="26"
                    textAnchor="middle"
                    fill="#041910"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {result.insuranceSharePercent.toFixed(0)}%
                  </text>
                )}
                {hoaPmiW >= 54 && (
                  <text
                    x={piW + taxW + insW + hoaPmiW / 2}
                    y="26"
                    textAnchor="middle"
                    fill="#1d0420"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {result.hoaPmiSharePercent.toFixed(0)}%
                  </text>
                )}
              </svg>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-sm bg-[#00e5ff]" />
                P&amp;I {result.piSharePercent.toFixed(1)}%
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-sm bg-[#f59e0b]" />
                Tax {result.taxSharePercent.toFixed(1)}%
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-sm bg-[#10b981]" />
                Ins. {result.insuranceSharePercent.toFixed(1)}%
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-sm bg-[#d946ef]" />
                HOA/PMI {result.hoaPmiSharePercent.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Lifetime Loan Totals */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Loan Amount
              </p>
              <p
                data-mortgage-loan-amount
                className="mt-1 text-lg font-extrabold tabular-nums text-[var(--text-primary)] truncate"
              >
                {formatMortgageUsd(result.loanAmount, 0)}
              </p>
            </div>

            <div className="rounded-xl border border-amber-400/20 bg-amber-500/[0.05] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-amber-300/90">
                Total Interest ({result.loanTermYears}y)
              </p>
              <p
                data-mortgage-total-interest
                className="mt-1 text-lg font-extrabold tabular-nums text-amber-300 truncate"
              >
                {formatMortgageUsd(result.totalInterestPaid, 0)}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total P&amp;I Paid
              </p>
              <p
                data-mortgage-total-pi
                className="mt-1 text-lg font-extrabold tabular-nums text-[var(--text-primary)] truncate"
              >
                {formatMortgageUsd(result.totalPrincipalAndInterestPaid, 0)}
              </p>
            </div>
          </div>

          {/* Financial & Tax Disclaimer */}
          <div
            data-mortgage-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{MORTGAGE_DISCLAIMER}</strong>{" "}
            Actual rates, property tax assessments, homeowners insurance
            premiums, PMI underwriting, and closing costs vary by lender and
            county.
          </div>
        </div>
      </div>

      {/* Yearly / Monthly Amortization Table */}
      <div className="glass-card p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Mortgage Amortization Schedule (
              {scheduleView === "yearly"
                ? `${result.yearlySchedule.length} Years`
                : `${result.monthlySchedule.length} Months`}
              )
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Year-by-year principal paydown and remaining mortgage balance.
            </p>
          </div>
          <div
            role="group"
            aria-label="Mortgage amortization granularity"
            className="inline-grid grid-cols-2 gap-1 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
          >
            <button
              type="button"
              data-mortgage-view-yearly
              aria-pressed={scheduleView === "yearly"}
              onClick={() => setScheduleView("yearly")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                scheduleView === "yearly"
                  ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                  : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Yearly
            </button>
            <button
              type="button"
              data-mortgage-view-monthly
              aria-pressed={scheduleView === "monthly"}
              onClick={() => setScheduleView("monthly")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                scheduleView === "monthly"
                  ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                  : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[440px] overflow-y-auto rounded-xl border border-white/10">
          <table
            data-mortgage-amortization-table
            data-schedule-view={scheduleView}
            className="w-full text-xs sm:text-sm border-collapse"
          >
            <thead className="sticky top-0 z-10 bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
              <tr>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                  {scheduleView === "yearly" ? "Year" : "Month"}
                </th>
                <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                  P&amp;I Paid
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
              {scheduleView === "yearly"
                ? result.yearlySchedule.map((row) => (
                    <tr
                      key={`y-${row.year}`}
                      className="hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        Year {row.year}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[var(--text-secondary)] whitespace-nowrap">
                        {formatMortgageUsd(row.annualPiPayment)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                        {formatMortgageUsd(row.principalPaid)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-amber-300 whitespace-nowrap">
                        {formatMortgageUsd(row.interestPaid)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                        {formatMortgageUsd(row.endingBalance)}
                      </td>
                    </tr>
                  ))
                : result.monthlySchedule.map((row) => (
                    <tr
                      key={`m-${row.month}`}
                      className="hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        Mo {row.month}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[var(--text-secondary)] whitespace-nowrap">
                        {formatMortgageUsd(row.piPayment)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                        {formatMortgageUsd(row.principalPaid)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-amber-300 whitespace-nowrap">
                        {formatMortgageUsd(row.interestPaid)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                        {formatMortgageUsd(row.endingBalance)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_RENTAL_PROPERTY_INPUT,
  RENTAL_DOWN_PCT_CHIPS,
  RENTAL_MGMT_CHIPS,
  RENTAL_PROPERTY_DISCLAIMER,
  RENTAL_PROPERTY_PRESETS,
  RENTAL_TERM_CHIPS,
  calculateRentalProperty,
  formatRentalPropertySummary,
  formatSignedUsd,
  formatUsd,
} from "@/lib/generators/rentalPropertyCalculator";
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

export default function RentalPropertyCalculatorApp() {
  const [priceInput, setPriceInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.purchasePrice),
  );
  const [downPctInput, setDownPctInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.downPaymentPercent),
  );
  const [closingRehabInput, setClosingRehabInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.closingAndRehabCosts),
  );
  const [rateInput, setRateInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.interestRatePercent),
  );
  const [termYearsInput, setTermYearsInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.loanTermYears),
  );
  const [rentInput, setRentInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.monthlyRent),
  );
  const [vacancyInput, setVacancyInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.vacancyRatePercent),
  );
  const [taxInput, setTaxInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.annualPropertyTax),
  );
  const [insuranceInput, setInsuranceInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.annualInsurance),
  );
  const [hoaInput, setHoaInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.monthlyHoa),
  );
  const [maintenanceInput, setMaintenanceInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.monthlyMaintenance),
  );
  const [mgmtFeeInput, setMgmtFeeInput] = useState<string>(
    String(DEFAULT_RENTAL_PROPERTY_INPUT.managementFeePercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    "single-family",
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateRentalProperty({
        purchasePrice: parseNonNegative(priceInput),
        downPaymentPercent: parseNonNegative(downPctInput),
        closingAndRehabCosts: parseNonNegative(closingRehabInput),
        interestRatePercent: parseNonNegative(rateInput),
        loanTermYears: parseNonNegative(termYearsInput),
        monthlyRent: parseNonNegative(rentInput),
        vacancyRatePercent: parseNonNegative(vacancyInput),
        annualPropertyTax: parseNonNegative(taxInput),
        annualInsurance: parseNonNegative(insuranceInput),
        monthlyHoa: parseNonNegative(hoaInput),
        monthlyMaintenance: parseNonNegative(maintenanceInput),
        managementFeePercent: parseNonNegative(mgmtFeeInput),
      }),
    [
      priceInput,
      downPctInput,
      closingRehabInput,
      rateInput,
      termYearsInput,
      rentInput,
      vacancyInput,
      taxInput,
      insuranceInput,
      hoaInput,
      maintenanceInput,
      mgmtFeeInput,
    ],
  );

  const applyPreset = (presetId: string) => {
    const preset = RENTAL_PROPERTY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setPriceInput(String(preset.input.purchasePrice));
    setDownPctInput(String(preset.input.downPaymentPercent));
    setClosingRehabInput(String(preset.input.closingAndRehabCosts));
    setRateInput(String(preset.input.interestRatePercent));
    setTermYearsInput(String(preset.input.loanTermYears));
    setRentInput(String(preset.input.monthlyRent));
    setVacancyInput(String(preset.input.vacancyRatePercent));
    setTaxInput(String(preset.input.annualPropertyTax));
    setInsuranceInput(String(preset.input.annualInsurance));
    setHoaInput(String(preset.input.monthlyHoa));
    setMaintenanceInput(String(preset.input.monthlyMaintenance));
    setMgmtFeeInput(String(preset.input.managementFeePercent));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "rental-property-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    applyPreset("single-family");
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatRentalPropertySummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "rental-property-calculator" });
    track("generate_success", {
      generator: "rental-property-calculator",
      action: "copy_summary",
    });
  };

  // Fixed viewBox SVG Monthly Rent Allocation Bar (0 CLS)
  const barW = 560;
  const barH = 34;
  const gross = Math.max(
    1,
    result.monthlyVacancyLoss +
      result.monthlyOperatingExpenses +
      result.monthlyMortgagePI +
      Math.max(0, result.monthlyCashFlow),
  );
  const vacW = Math.round((result.monthlyVacancyLoss / gross) * barW);
  const opexW = Math.round((result.monthlyOperatingExpenses / gross) * barW);
  const debtW = Math.round((result.monthlyMortgagePI / gross) * barW);
  const cfW = Math.max(0, barW - vacW - opexW - debtW);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-rental-property-app
    >
      {/* 3 Property Presets (Single-Family / Duplex / Condo) */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Rental Property Presets</span>
          <button
            type="button"
            data-rp-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {RENTAL_PROPERTY_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-rp-preset={preset.id}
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
        {/* Left: Purchase, Financing, Rent & Operating Expenses */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
            1. Purchase &amp; Financing
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="rp-price" className="control-label block">
                Purchase Price ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="rp-price"
                  data-rp-input="purchasePrice"
                  type="number"
                  inputMode="decimal"
                  min={25000}
                  step={5000}
                  value={priceInput}
                  onChange={(e) => {
                    setPriceInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rp-closing" className="control-label block">
                Closing &amp; Rehab ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="rp-closing"
                  data-rp-input="closingAndRehabCosts"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={500}
                  value={closingRehabInput}
                  onChange={(e) => {
                    setClosingRehabInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="rp-down" className="control-label">
                Down Payment (%)
              </label>
              <span className="text-xs font-mono text-[var(--neon-cyan)]">
                {formatUsd(result.downPaymentAmount)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <input
                  id="rp-down"
                  data-rp-input="downPaymentPercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step={5}
                  value={downPctInput}
                  onChange={(e) => {
                    setDownPctInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
              <div className="flex gap-1">
                {RENTAL_DOWN_PCT_CHIPS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setDownPctInput(String(pct));
                      setActivePreset(null);
                    }}
                    className={`flex-1 rounded-lg text-[11px] font-mono border transition-colors ${
                      Math.abs(parseNonNegative(downPctInput) - pct) < 0.01
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="rp-rate" className="control-label block">
                Mortgage APR (%)
              </label>
              <div className="relative">
                <input
                  id="rp-rate"
                  data-rp-input="interestRatePercent"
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
              <span className="control-label block">Loan Term</span>
              <div className="flex gap-1.5 pt-0.5">
                {RENTAL_TERM_CHIPS.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      setTermYearsInput(String(yr));
                      setActivePreset(null);
                    }}
                    className={`flex-1 rounded-xl py-2.5 text-xs font-mono font-bold border transition-colors ${
                      Math.round(parseNonNegative(termYearsInput)) === yr
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {yr}y
                  </button>
                ))}
              </div>
            </div>
          </div>

          <hr className="border-white/10" />

          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            2. Rental Income &amp; Operating Expenses
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="rp-rent" className="control-label block">
                Monthly Rent ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="rp-rent"
                  data-rp-input="monthlyRent"
                  type="number"
                  inputMode="decimal"
                  min={100}
                  step={50}
                  value={rentInput}
                  onChange={(e) => {
                    setRentInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rp-vacancy" className="control-label block">
                Vacancy Rate (%)
              </label>
              <div className="relative">
                <input
                  id="rp-vacancy"
                  data-rp-input="vacancyRatePercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={50}
                  step={1}
                  value={vacancyInput}
                  onChange={(e) => {
                    setVacancyInput(e.target.value);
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

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="rp-tax" className="control-label block">
                Property Tax ($/yr)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="rp-tax"
                  data-rp-input="annualPropertyTax"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={100}
                  value={taxInput}
                  onChange={(e) => {
                    setTaxInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rp-ins" className="control-label block">
                Insurance ($/yr)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="rp-ins"
                  data-rp-input="annualInsurance"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={100}
                  value={insuranceInput}
                  onChange={(e) => {
                    setInsuranceInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="rp-hoa" className="control-label block">
                HOA / Condo Fee ($/mo)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="rp-hoa"
                  data-rp-input="monthlyHoa"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={25}
                  value={hoaInput}
                  onChange={(e) => {
                    setHoaInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rp-maint" className="control-label block">
                Maintenance ($/mo)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="rp-maint"
                  data-rp-input="monthlyMaintenance"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={25}
                  value={maintenanceInput}
                  onChange={(e) => {
                    setMaintenanceInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="rp-mgmt" className="control-label">
                Property Management (% of collected rent)
              </label>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                {formatUsd(result.monthlyManagement, 0)}/mo
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <input
                  id="rp-mgmt"
                  data-rp-input="managementFeePercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={50}
                  step={1}
                  value={mgmtFeeInput}
                  onChange={(e) => {
                    setMgmtFeeInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
              <div className="flex gap-1">
                {RENTAL_MGMT_CHIPS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setMgmtFeeInput(String(pct));
                      setActivePreset(null);
                    }}
                    className={`flex-1 rounded-lg text-[11px] font-mono border transition-colors ${
                      Math.abs(parseNonNegative(mgmtFeeInput) - pct) < 0.01
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {pct === 0 ? "0%" : `${pct}%`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Cash Flow, NOI, Cap Rate & Cash-on-Cash Results */}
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
                    <p className="control-label">Estimated Monthly Cash Flow</p>
                    <p
                      data-rp-cashflow
                      className={`text-3xl sm:text-4xl font-black tabular-nums mt-1 ${
                        result.monthlyCashFlow >= 0
                          ? "text-emerald-300"
                          : "text-rose-300"
                      }`}
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {formatSignedUsd(result.monthlyCashFlow, 0)}/mo
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Annual Cash Flow:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatSignedUsd(result.annualCashFlow, 0)}/yr
                      </strong>{" "}
                      · Total Cash Invested:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatUsd(result.totalCashInvested)}
                      </strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    data-rp-copy
                    onClick={handleCopySummary}
                    className="rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
                  >
                    {copied ? "Copied Summary!" : "Copy Summary"}
                  </button>
                </div>

                {/* 3 Headline Investor Metrics: Annual NOI, Cap Rate %, Cash-on-Cash % */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Annual NOI
                    </p>
                    <p
                      data-rp-noi
                      className="text-lg font-bold font-mono text-[var(--text-primary)] tabular-nums mt-1"
                    >
                      {formatUsd(result.annualNoi, 0)}/yr
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      {formatUsd(result.monthlyNoi, 0)}/mo before mortgage
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Cap Rate
                    </p>
                    <p
                      data-rp-caprate
                      className="text-lg font-bold font-mono text-[var(--neon-cyan)] tabular-nums mt-1"
                    >
                      {result.capRatePercent.toFixed(2)}%
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      NOI ÷ Purchase Price
                    </p>
                  </div>

                  <div
                    className={`rounded-xl border p-3.5 ${
                      result.cashOnCashReturnPercent >= 0
                        ? "border-emerald-400/35 bg-[rgba(16,185,129,0.08)]"
                        : "border-rose-400/35 bg-[rgba(244,63,94,0.08)]"
                    }`}
                  >
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Cash-on-Cash Return
                    </p>
                    <p
                      data-rp-coc
                      className={`text-lg font-bold font-mono tabular-nums mt-1 ${
                        result.cashOnCashReturnPercent >= 0
                          ? "text-emerald-300"
                          : "text-rose-300"
                      }`}
                    >
                      {result.cashOnCashReturnPercent.toFixed(2)}%
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      Annual CF ÷ Cash Invested
                    </p>
                  </div>
                </div>

                {/* Secondary Deal Ratios */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.45)] p-2.5">
                    <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                      1% Rule Ratio
                    </span>
                    <span className="text-xs font-mono font-bold text-[var(--text-primary)] tabular-nums">
                      {result.onePercentRuleRatio.toFixed(2)}%
                    </span>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.45)] p-2.5">
                    <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                      DSCR
                    </span>
                    <span className="text-xs font-mono font-bold text-[var(--text-primary)] tabular-nums">
                      {result.dscr > 0 ? `${result.dscr.toFixed(2)}×` : "All-Cash"}
                    </span>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.45)] p-2.5">
                    <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                      GRM
                    </span>
                    <span className="text-xs font-mono font-bold text-[var(--text-primary)] tabular-nums">
                      {result.grossRentMultiplier.toFixed(1)}×
                    </span>
                  </div>
                </div>

                {/* Monthly Rent Allocation SVG Bar (0 CLS) */}
                <div className="space-y-1.5">
                  <svg
                    viewBox={`0 0 ${barW} ${barH}`}
                    className="w-full h-7 block rounded-lg overflow-hidden"
                    role="img"
                    aria-label="Monthly rental income allocation across vacancy, operating expenses, mortgage, and cash flow"
                  >
                    <rect x={0} y={0} width={vacW} height={barH} fill="#f43f5e" />
                    <rect
                      x={vacW}
                      y={0}
                      width={opexW}
                      height={barH}
                      fill="#f59e0b"
                    />
                    <rect
                      x={vacW + opexW}
                      y={0}
                      width={debtW}
                      height={barH}
                      fill="#00e5ff"
                    />
                    <rect
                      x={vacW + opexW + debtW}
                      y={0}
                      width={cfW}
                      height={barH}
                      fill="#10b981"
                    />
                  </svg>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                    <span className="text-rose-300">
                      Vacancy: {formatUsd(result.monthlyVacancyLoss, 0)}
                    </span>
                    <span className="text-amber-300">
                      OpEx: {formatUsd(result.monthlyOperatingExpenses, 0)}
                    </span>
                    <span className="text-[var(--neon-cyan)]">
                      Mortgage: {formatUsd(result.monthlyMortgagePI, 0)}
                    </span>
                    <span className="text-emerald-300">
                      Cash Flow: {formatSignedUsd(result.monthlyCashFlow, 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Monthly Income & Expense Waterfall + Rent Sensitivity */}
              <div className="glass-card p-5 space-y-4">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Monthly &amp; Annual Income / Expense Waterfall
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse tabular-nums">
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-1.5 pr-3">Line Item</th>
                        <th className="py-1.5 pr-3">Monthly</th>
                        <th className="py-1.5">Annual</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      <tr>
                        <td className="py-1.5 pr-3 font-sans text-[var(--text-primary)] font-semibold">
                          Gross Rental Income
                        </td>
                        <td className="py-1.5 pr-3 text-emerald-300">
                          {formatUsd(result.monthlyGrossRent, 0)}
                        </td>
                        <td className="py-1.5 text-emerald-300">
                          {formatUsd(result.annualGrossRent, 0)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 pr-3 font-sans text-[var(--text-secondary)]">
                          Less: Vacancy ({result.vacancyRatePercent}%)
                        </td>
                        <td className="py-1.5 pr-3 text-rose-300">
                          -{formatUsd(result.monthlyVacancyLoss, 0)}
                        </td>
                        <td className="py-1.5 text-rose-300">
                          -{formatUsd(result.monthlyVacancyLoss * 12, 0)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 pr-3 font-sans text-[var(--text-secondary)]">
                          Property Tax + Insurance
                        </td>
                        <td className="py-1.5 pr-3 text-amber-300">
                          -
                          {formatUsd(
                            result.monthlyPropertyTax + result.monthlyInsurance,
                            0,
                          )}
                        </td>
                        <td className="py-1.5 text-amber-300">
                          -
                          {formatUsd(
                            (result.monthlyPropertyTax +
                              result.monthlyInsurance) *
                              12,
                            0,
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 pr-3 font-sans text-[var(--text-secondary)]">
                          HOA + Maintenance + Management ({result.managementFeePercent}%)
                        </td>
                        <td className="py-1.5 pr-3 text-amber-300">
                          -
                          {formatUsd(
                            result.monthlyHoa +
                              result.monthlyMaintenance +
                              result.monthlyManagement,
                            0,
                          )}
                        </td>
                        <td className="py-1.5 text-amber-300">
                          -
                          {formatUsd(
                            (result.monthlyHoa +
                              result.monthlyMaintenance +
                              result.monthlyManagement) *
                              12,
                            0,
                          )}
                        </td>
                      </tr>
                      <tr className="bg-white/[0.03]">
                        <td className="py-1.5 pr-3 font-sans font-bold text-[var(--text-primary)]">
                          Net Operating Income (NOI)
                        </td>
                        <td className="py-1.5 pr-3 font-bold text-[var(--neon-cyan)]">
                          {formatUsd(result.monthlyNoi, 0)}
                        </td>
                        <td className="py-1.5 font-bold text-[var(--neon-cyan)]">
                          {formatUsd(result.annualNoi, 0)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 pr-3 font-sans text-[var(--text-secondary)]">
                          Less: Mortgage Debt Service (P&amp;I)
                        </td>
                        <td className="py-1.5 pr-3 text-[var(--text-secondary)]">
                          -{formatUsd(result.monthlyMortgagePI, 0)}
                        </td>
                        <td className="py-1.5 text-[var(--text-secondary)]">
                          -{formatUsd(result.annualDebtService, 0)}
                        </td>
                      </tr>
                      <tr className="bg-[rgba(0,229,255,0.06)]">
                        <td className="py-2 pr-3 font-sans font-bold text-[var(--text-primary)]">
                          Net Cash Flow
                        </td>
                        <td
                          className={`py-2 pr-3 font-bold ${
                            result.monthlyCashFlow >= 0
                              ? "text-emerald-300"
                              : "text-rose-300"
                          }`}
                        >
                          {formatSignedUsd(result.monthlyCashFlow, 0)}
                        </td>
                        <td
                          className={`py-2 font-bold ${
                            result.annualCashFlow >= 0
                              ? "text-emerald-300"
                              : "text-rose-300"
                          }`}
                        >
                          {formatSignedUsd(result.annualCashFlow, 0)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Rent Stress Test */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">
                    Rent Sensitivity Stress Test
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse tabular-nums">
                      <thead>
                        <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                          <th className="py-1.5 pr-3">Scenario</th>
                          <th className="py-1.5 pr-3">Rent/mo</th>
                          <th className="py-1.5 pr-3">Cash Flow/mo</th>
                          <th className="py-1.5 pr-3">Cap Rate</th>
                          <th className="py-1.5">Cash-on-Cash</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] font-mono">
                        {result.rentSensitivityRows.map((row) => (
                          <tr
                            key={row.label}
                            className={
                              row.label === "Base Rent"
                                ? "bg-[rgba(0,229,255,0.08)]"
                                : ""
                            }
                          >
                            <td className="py-1.5 pr-3 font-sans text-[var(--text-primary)]">
                              {row.label}
                            </td>
                            <td className="py-1.5 pr-3 text-[var(--text-secondary)]">
                              {formatUsd(row.monthlyRent)}
                            </td>
                            <td
                              className={`py-1.5 pr-3 font-semibold ${
                                row.monthlyCashFlow >= 0
                                  ? "text-emerald-300"
                                  : "text-rose-300"
                              }`}
                            >
                              {formatSignedUsd(row.monthlyCashFlow, 0)}
                            </td>
                            <td className="py-1.5 pr-3 text-[var(--neon-cyan)]">
                              {row.capRatePercent.toFixed(2)}%
                            </td>
                            <td
                              className={`py-1.5 font-semibold ${
                                row.cashOnCashPercent >= 0
                                  ? "text-emerald-300"
                                  : "text-rose-300"
                              }`}
                            >
                              {row.cashOnCashPercent.toFixed(2)}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {RENTAL_PROPERTY_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  AFFORDABILITY_TERM_CHIPS,
  DEFAULT_HOME_AFFORDABILITY_INPUT,
  HOME_AFFORDABILITY_DISCLAIMER,
  HOME_AFFORDABILITY_PRESETS,
  type AffordabilityTierId,
  calculateHomeAffordability,
  formatHomeAffordabilitySummary,
  formatUsd,
} from "@/lib/generators/homeAffordabilityCalculator";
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

export default function HomeAffordabilityCalculatorApp() {
  const [annualIncomeInput, setAnnualIncomeInput] = useState<string>(
    String(DEFAULT_HOME_AFFORDABILITY_INPUT.annualIncome),
  );
  const [monthlyDebtsInput, setMonthlyDebtsInput] = useState<string>(
    String(DEFAULT_HOME_AFFORDABILITY_INPUT.monthlyDebts),
  );
  const [downCashInput, setDownCashInput] = useState<string>(
    String(DEFAULT_HOME_AFFORDABILITY_INPUT.downPaymentCash),
  );
  const [aprInput, setAprInput] = useState<string>(
    String(DEFAULT_HOME_AFFORDABILITY_INPUT.interestRateApr),
  );
  const [termYearsInput, setTermYearsInput] = useState<string>(
    String(DEFAULT_HOME_AFFORDABILITY_INPUT.loanTermYears),
  );
  const [taxRateInput, setTaxRateInput] = useState<string>(
    String(DEFAULT_HOME_AFFORDABILITY_INPUT.propertyTaxRatePercent),
  );
  const [insuranceInput, setInsuranceInput] = useState<string>(
    String(DEFAULT_HOME_AFFORDABILITY_INPUT.annualInsurance),
  );
  const [hoaInput, setHoaInput] = useState<string>(
    String(DEFAULT_HOME_AFFORDABILITY_INPUT.monthlyHoa ?? 0),
  );
  const [selectedTier, setSelectedTier] =
    useState<AffordabilityTierId>("comfortable");
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateHomeAffordability({
        annualIncome: parseNonNegative(annualIncomeInput),
        monthlyDebts: parseNonNegative(monthlyDebtsInput),
        downPaymentCash: parseNonNegative(downCashInput),
        interestRateApr: parseNonNegative(aprInput),
        loanTermYears: parseNonNegative(termYearsInput),
        propertyTaxRatePercent: parseNonNegative(taxRateInput),
        annualInsurance: parseNonNegative(insuranceInput),
        monthlyHoa: parseNonNegative(hoaInput),
      }),
    [
      annualIncomeInput,
      monthlyDebtsInput,
      downCashInput,
      aprInput,
      termYearsInput,
      taxRateInput,
      insuranceInput,
      hoaInput,
    ],
  );

  const activeTier = result.tiers[selectedTier];

  const applyPreset = (presetId: string) => {
    const preset = HOME_AFFORDABILITY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setAnnualIncomeInput(String(preset.input.annualIncome));
    setMonthlyDebtsInput(String(preset.input.monthlyDebts));
    setDownCashInput(String(preset.input.downPaymentCash));
    setAprInput(String(preset.input.interestRateApr));
    setTermYearsInput(String(preset.input.loanTermYears));
    setTaxRateInput(String(preset.input.propertyTaxRatePercent));
    setInsuranceInput(String(preset.input.annualInsurance));
    setHoaInput(String(preset.input.monthlyHoa ?? 0));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "home-affordability-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setAnnualIncomeInput(String(DEFAULT_HOME_AFFORDABILITY_INPUT.annualIncome));
    setMonthlyDebtsInput(String(DEFAULT_HOME_AFFORDABILITY_INPUT.monthlyDebts));
    setDownCashInput(String(DEFAULT_HOME_AFFORDABILITY_INPUT.downPaymentCash));
    setAprInput(String(DEFAULT_HOME_AFFORDABILITY_INPUT.interestRateApr));
    setTermYearsInput(String(DEFAULT_HOME_AFFORDABILITY_INPUT.loanTermYears));
    setTaxRateInput(
      String(DEFAULT_HOME_AFFORDABILITY_INPUT.propertyTaxRatePercent),
    );
    setInsuranceInput(String(DEFAULT_HOME_AFFORDABILITY_INPUT.annualInsurance));
    setHoaInput(String(DEFAULT_HOME_AFFORDABILITY_INPUT.monthlyHoa ?? 0));
    setSelectedTier("comfortable");
    setActivePreset(null);
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(
      formatHomeAffordabilitySummary(result, selectedTier),
    );
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", {
      generator: "home-affordability-calculator",
      tier: selectedTier,
    });
    track("generate_success", {
      generator: "home-affordability-calculator",
      action: "copy_summary",
    });
  };

  // Fixed viewBox SVG PITI composition bar (0 CLS)
  const barW = 560;
  const barH = 34;
  const totalPiti = Math.max(1, activeTier.totalMonthlyPiti);
  const piW = Math.round((activeTier.monthlyPI / totalPiti) * barW);
  const taxW = Math.round((activeTier.monthlyTax / totalPiti) * barW);
  const insW = Math.round((activeTier.monthlyInsurance / totalPiti) * barW);
  const pmiW = Math.round((activeTier.monthlyPmi / totalPiti) * barW);
  const hoaW = Math.max(0, barW - piW - taxW - insW - pmiW);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-home-affordability-app
    >
      {/* 3 US Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Homebuyer Presets</span>
          <button
            type="button"
            data-ha-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {HOME_AFFORDABILITY_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-ha-preset={preset.id}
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
            <label htmlFor="ha-annual-income" className="control-label block">
              Annual Household Income (Gross $)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="ha-annual-income"
                data-ha-input="annualIncome"
                type="number"
                inputMode="decimal"
                min={10000}
                step={5000}
                value={annualIncomeInput}
                onChange={(e) => {
                  setAnnualIncomeInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Gross monthly income: {formatUsd(result.monthlyGrossIncome, 0)}/mo
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ha-monthly-debts" className="control-label block">
                Monthly Debts ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="ha-monthly-debts"
                  data-ha-input="monthlyDebts"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={50}
                  value={monthlyDebtsInput}
                  onChange={(e) => {
                    setMonthlyDebtsInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Auto, student &amp; card mins
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ha-down-cash" className="control-label block">
                Down Payment Cash ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="ha-down-cash"
                  data-ha-input="downPaymentCash"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={5000}
                  value={downCashInput}
                  onChange={(e) => {
                    setDownCashInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Auto PMI if &lt;20% down
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ha-apr" className="control-label block">
                Interest Rate APR (%)
              </label>
              <div className="relative">
                <input
                  id="ha-apr"
                  data-ha-input="interestRateApr"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={25}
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
            </div>

            <div className="space-y-1.5">
              <span className="control-label block">Loan Term (Yrs)</span>
              <div className="flex gap-1.5 pt-0.5">
                {AFFORDABILITY_TERM_CHIPS.map((yr) => {
                  const selected =
                    Math.round(parseNonNegative(termYearsInput)) === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      data-ha-term-chip={yr}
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

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ha-tax-rate" className="control-label block">
                Property Tax Rate (%/yr)
              </label>
              <div className="relative">
                <input
                  id="ha-tax-rate"
                  data-ha-input="propertyTaxRatePercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={10}
                  step={0.05}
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

            <div className="space-y-1.5">
              <label htmlFor="ha-insurance" className="control-label block">
                Home Insurance ($/yr)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="ha-insurance"
                  data-ha-input="annualInsurance"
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

          <div className="space-y-1.5">
            <label htmlFor="ha-hoa" className="control-label block">
              Monthly HOA Dues (Optional, $/mo)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="ha-hoa"
                data-ha-input="monthlyHoa"
                type="number"
                inputMode="decimal"
                min={0}
                step={25}
                value={hoaInput}
                onChange={(e) => {
                  setHoaInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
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
              {/* 3 Affordability Tiers */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="control-label">
                      {activeTier.label} Home Budget ({activeTier.frontEndLimitPercent}/
                      {activeTier.backEndLimitPercent} DTI)
                    </p>
                    <p
                      data-ha-headline
                      className="text-3xl sm:text-4xl font-black text-[var(--neon-cyan)] tabular-nums mt-1"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {formatUsd(activeTier.maxHomePrice)}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Est. Monthly PITI:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatUsd(activeTier.totalMonthlyPiti, 0)}/mo
                      </strong>{" "}
                      · Loan:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatUsd(activeTier.loanAmount)}
                      </strong>{" "}
                      ({activeTier.downPaymentPercent.toFixed(1)}% down)
                    </p>
                  </div>

                  <button
                    type="button"
                    data-ha-copy
                    onClick={handleCopySummary}
                    className="rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
                  >
                    {copied ? "Copied Summary!" : "Copy Summary"}
                  </button>
                </div>

                {/* Clickable Conservative / Comfortable / Stretch Cards */}
                <div
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                  role="tablist"
                  aria-label="Home Affordability Tiers"
                >
                  {result.orderedTiers.map((tier) => {
                    const isSelected = selectedTier === tier.id;
                    const accent =
                      tier.id === "conservative"
                        ? "text-emerald-300"
                        : tier.id === "comfortable"
                          ? "text-[var(--neon-cyan)]"
                          : "text-amber-300";
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        role="tab"
                        data-ha-tier={tier.id}
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedTier(tier.id);
                          track("generate_success", {
                            generator: "home-affordability-calculator",
                            action: "tier_select",
                            tier: tier.id,
                          });
                        }}
                        className={`rounded-xl p-3.5 text-left border transition-all ${
                          isSelected
                            ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)]"
                            : "border-white/10 bg-[rgba(8,8,15,0.55)] hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                            {tier.label}
                          </span>
                          <span className="text-[10px] font-mono text-[var(--text-muted)]">
                            {tier.frontEndLimitPercent}/{tier.backEndLimitPercent}
                          </span>
                        </div>
                        <p
                          data-ha-tier-price={tier.id}
                          className={`text-lg font-black font-mono tabular-nums mt-1 ${accent}`}
                        >
                          {formatUsd(tier.maxHomePrice)}
                        </p>
                        <p className="text-[11px] font-mono text-[var(--text-secondary)] mt-0.5 tabular-nums">
                          {formatUsd(tier.totalMonthlyPiti, 0)}/mo PITI
                        </p>
                        <p className="text-[10px] text-[var(--text-muted)] mt-1">
                          {tier.limitingFactor === "back-end"
                            ? "Capped by existing debts"
                            : "Capped by housing DTI"}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* PITI Composition SVG Bar */}
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      Monthly PITI Breakdown ({activeTier.label})
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                      Housing DTI {activeTier.actualFrontEndDtiPercent.toFixed(1)}% ·
                      Total DTI {activeTier.actualBackEndDtiPercent.toFixed(1)}%
                    </span>
                  </div>
                  <svg
                    viewBox={`0 0 ${barW} ${barH}`}
                    className="w-full h-7 block rounded-lg overflow-hidden"
                    role="img"
                    aria-label="Monthly PITI mortgage payment breakdown bar"
                  >
                    <rect x={0} y={0} width={piW} height={barH} fill="#00e5ff" />
                    <rect x={piW} y={0} width={taxW} height={barH} fill="#f59e0b" />
                    <rect
                      x={piW + taxW}
                      y={0}
                      width={insW}
                      height={barH}
                      fill="#10b981"
                    />
                    <rect
                      x={piW + taxW + insW}
                      y={0}
                      width={pmiW}
                      height={barH}
                      fill="#f43f5e"
                    />
                    <rect
                      x={piW + taxW + insW + pmiW}
                      y={0}
                      width={hoaW}
                      height={barH}
                      fill="#a855f7"
                    />
                  </svg>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                    <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.5)] px-3 py-2">
                      <span className="text-[11px] text-[var(--neon-cyan)] block">
                        Principal &amp; Interest
                      </span>
                      <span
                        data-ha-piti-pi
                        className="font-bold text-[var(--text-primary)]"
                      >
                        {formatUsd(activeTier.monthlyPI, 0)}/mo
                      </span>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.5)] px-3 py-2">
                      <span className="text-[11px] text-amber-300 block">
                        Property Tax
                      </span>
                      <span
                        data-ha-piti-tax
                        className="font-bold text-[var(--text-primary)]"
                      >
                        {formatUsd(activeTier.monthlyTax, 0)}/mo
                      </span>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.5)] px-3 py-2">
                      <span className="text-[11px] text-emerald-300 block">
                        Home Insurance
                      </span>
                      <span
                        data-ha-piti-ins
                        className="font-bold text-[var(--text-primary)]"
                      >
                        {formatUsd(activeTier.monthlyInsurance, 0)}/mo
                      </span>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.5)] px-3 py-2">
                      <span className="text-[11px] text-rose-300 block">
                        Est. PMI ({activeTier.requiresPmi ? "<20% down" : "None"})
                      </span>
                      <span
                        data-ha-piti-pmi
                        className="font-bold text-[var(--text-primary)]"
                      >
                        {activeTier.requiresPmi
                          ? `${formatUsd(activeTier.monthlyPmi, 0)}/mo`
                          : "$0/mo"}
                      </span>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.5)] px-3 py-2">
                      <span className="text-[11px] text-purple-300 block">
                        Monthly HOA
                      </span>
                      <span className="font-bold text-[var(--text-primary)]">
                        {formatUsd(activeTier.monthlyHoa, 0)}/mo
                      </span>
                    </div>
                    <div className="rounded-lg border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3 py-2">
                      <span className="text-[11px] text-[var(--neon-cyan)] block">
                        Total Monthly PITI
                      </span>
                      <span
                        data-ha-piti-total
                        className="font-bold text-[var(--neon-cyan)]"
                      >
                        {formatUsd(activeTier.totalMonthlyPiti, 0)}/mo
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Side-by-Side 3-Tier Comparison Table */}
              <div className="glass-card p-5 space-y-3">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Conservative vs. Comfortable vs. Stretch Comparison
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse tabular-nums">
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Tier (DTI)</th>
                        <th className="py-2 pr-3">Home Price</th>
                        <th className="py-2 pr-3">Loan Size</th>
                        <th className="py-2 pr-3">Down %</th>
                        <th className="py-2 pr-3">Monthly P&amp;I</th>
                        <th className="py-2">Total PITI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      {result.orderedTiers.map((tier) => (
                        <tr
                          key={tier.id}
                          className={
                            selectedTier === tier.id
                              ? "bg-[rgba(0,229,255,0.08)]"
                              : ""
                          }
                        >
                          <td className="py-2 pr-3 font-bold text-[var(--text-primary)] whitespace-nowrap">
                            {tier.label} ({tier.frontEndLimitPercent}/
                            {tier.backEndLimitPercent})
                          </td>
                          <td className="py-2 pr-3 font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                            {formatUsd(tier.maxHomePrice)}
                          </td>
                          <td className="py-2 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                            {formatUsd(tier.loanAmount)}
                          </td>
                          <td className="py-2 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                            {tier.downPaymentPercent.toFixed(1)}%
                          </td>
                          <td className="py-2 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                            {formatUsd(tier.monthlyPI, 0)}/mo
                          </td>
                          <td className="py-2 font-semibold text-emerald-300 whitespace-nowrap">
                            {formatUsd(tier.totalMonthlyPiti, 0)}/mo
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {HOME_AFFORDABILITY_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

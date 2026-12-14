"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_RENT_VS_BUY_INPUT,
  RENT_VS_BUY_DISCLAIMER,
  RENT_VS_BUY_HOLDING_CHIPS,
  RENT_VS_BUY_PRESETS,
  buildRentVsBuyCsv,
  calculateRentVsBuy,
  formatRentVsBuySummary,
  formatSignedUsd,
  formatUsd,
} from "@/lib/generators/rentVsBuyCalculator";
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

export default function RentVsBuyCalculatorApp() {
  const [homePriceInput, setHomePriceInput] = useState<string>(
    String(DEFAULT_RENT_VS_BUY_INPUT.homePrice),
  );
  const [downPaymentPctInput, setDownPaymentPctInput] = useState<string>(
    String(DEFAULT_RENT_VS_BUY_INPUT.downPaymentPercent),
  );
  const [mortgageRateInput, setMortgageRateInput] = useState<string>(
    String(DEFAULT_RENT_VS_BUY_INPUT.mortgageRatePercent),
  );
  const [holdingYearsInput, setHoldingYearsInput] = useState<string>(
    String(DEFAULT_RENT_VS_BUY_INPUT.holdingYears),
  );
  const [monthlyRentInput, setMonthlyRentInput] = useState<string>(
    String(DEFAULT_RENT_VS_BUY_INPUT.monthlyRent),
  );
  const [propertyTaxInput, setPropertyTaxInput] = useState<string>(
    String(DEFAULT_RENT_VS_BUY_INPUT.propertyTaxPercent),
  );
  const [maintenanceInput, setMaintenanceInput] = useState<string>(
    String(DEFAULT_RENT_VS_BUY_INPUT.maintenancePercent),
  );
  const [investmentReturnInput, setInvestmentReturnInput] = useState<string>(
    String(DEFAULT_RENT_VS_BUY_INPUT.investmentReturnPercent),
  );
  const [homeAppreciationInput, setHomeAppreciationInput] = useState<string>(
    String(DEFAULT_RENT_VS_BUY_INPUT.homeAppreciationPercent),
  );
  const [rentGrowthInput, setRentGrowthInput] = useState<string>(
    String(DEFAULT_RENT_VS_BUY_INPUT.rentGrowthPercent),
  );
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateRentVsBuy({
        homePrice: parseNonNegative(homePriceInput),
        downPaymentPercent: parseNonNegative(downPaymentPctInput),
        mortgageRatePercent: parseNonNegative(mortgageRateInput),
        holdingYears: parseNonNegative(holdingYearsInput),
        monthlyRent: parseNonNegative(monthlyRentInput),
        propertyTaxPercent: parseNonNegative(propertyTaxInput),
        maintenancePercent: parseNonNegative(maintenanceInput),
        investmentReturnPercent: parseNonNegative(investmentReturnInput),
        homeAppreciationPercent: parseNonNegative(homeAppreciationInput),
        rentGrowthPercent: parseNonNegative(rentGrowthInput),
      }),
    [
      homePriceInput,
      downPaymentPctInput,
      mortgageRateInput,
      holdingYearsInput,
      monthlyRentInput,
      propertyTaxInput,
      maintenanceInput,
      investmentReturnInput,
      homeAppreciationInput,
      rentGrowthInput,
    ],
  );

  const applyPreset = (presetId: string) => {
    const preset = RENT_VS_BUY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setHomePriceInput(String(preset.input.homePrice));
    setDownPaymentPctInput(String(preset.input.downPaymentPercent));
    setMortgageRateInput(String(preset.input.mortgageRatePercent));
    setHoldingYearsInput(String(preset.input.holdingYears));
    setMonthlyRentInput(String(preset.input.monthlyRent));
    setPropertyTaxInput(String(preset.input.propertyTaxPercent));
    setMaintenanceInput(String(preset.input.maintenancePercent));
    setInvestmentReturnInput(String(preset.input.investmentReturnPercent));
    setHomeAppreciationInput(
      String(preset.input.homeAppreciationPercent ?? DEFAULT_RENT_VS_BUY_INPUT.homeAppreciationPercent),
    );
    setRentGrowthInput(
      String(preset.input.rentGrowthPercent ?? DEFAULT_RENT_VS_BUY_INPUT.rentGrowthPercent),
    );
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "rent-vs-buy-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setHomePriceInput(String(DEFAULT_RENT_VS_BUY_INPUT.homePrice));
    setDownPaymentPctInput(String(DEFAULT_RENT_VS_BUY_INPUT.downPaymentPercent));
    setMortgageRateInput(String(DEFAULT_RENT_VS_BUY_INPUT.mortgageRatePercent));
    setHoldingYearsInput(String(DEFAULT_RENT_VS_BUY_INPUT.holdingYears));
    setMonthlyRentInput(String(DEFAULT_RENT_VS_BUY_INPUT.monthlyRent));
    setPropertyTaxInput(String(DEFAULT_RENT_VS_BUY_INPUT.propertyTaxPercent));
    setMaintenanceInput(String(DEFAULT_RENT_VS_BUY_INPUT.maintenancePercent));
    setInvestmentReturnInput(String(DEFAULT_RENT_VS_BUY_INPUT.investmentReturnPercent));
    setHomeAppreciationInput(String(DEFAULT_RENT_VS_BUY_INPUT.homeAppreciationPercent));
    setRentGrowthInput(String(DEFAULT_RENT_VS_BUY_INPUT.rentGrowthPercent));
    setActivePreset(null);
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const summary = formatRentVsBuySummary(result);
    const ok = await copyText(summary);
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", {
      generator: "rent-vs-buy-calculator",
      winner: result.winner,
    });
    track("generate_success", {
      generator: "rent-vs-buy-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildRentVsBuyCsv(result);
    if (!csv) return;
    triggerCsvDownload(csv, `rent-vs-buy-${result.holdingYears}yr.csv`);
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "rent-vs-buy-calculator",
      action: "export_csv",
    });
  };

  // Pure SVG Net Worth Trajectory Chart (fixed viewBox => 0 CLS)
  const chartW = 640;
  const chartH = 225;
  const padL = 62;
  const padR = 18;
  const padT = 20;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const chartPoints = useMemo(() => {
    if (!result.valid || result.yearlyRows.length === 0) return [];
    return [
      {
        year: 0,
        buyNetWorth: Math.max(0, result.downPaymentAmount - result.buyClosingCosts),
        rentNetWorth: result.upfrontBuyCash,
      },
      ...result.yearlyRows.map((r) => ({
        year: r.year,
        buyNetWorth: r.buyerTotalNetWorth,
        rentNetWorth: r.renterPortfolio,
      })),
    ];
  }, [result]);

  const maxYear = Math.max(1, result.holdingYears);
  const maxVal = Math.max(
    10000,
    ...chartPoints.map((p) => Math.max(p.buyNetWorth, p.rentNetWorth)),
  );
  const minVal = Math.min(0, ...chartPoints.map((p) => Math.min(p.buyNetWorth, p.rentNetWorth)));
  const spanY = Math.max(1, maxVal - minVal);

  const xForYear = (yr: number) => padL + (yr / maxYear) * plotW;
  const yForVal = (v: number) => padT + plotH - ((v - minVal) / spanY) * plotH;

  const buyLinePath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForYear(pt.year).toFixed(1)},${yForVal(pt.buyNetWorth).toFixed(1)}`,
    )
    .join(" ");

  const rentLinePath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForYear(pt.year).toFixed(1)},${yForVal(pt.rentNetWorth).toFixed(1)}`,
    )
    .join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTickStep = maxYear <= 7 ? 1 : maxYear <= 15 ? 3 : 5;
  const xTicks: number[] = [];
  for (let y = 0; y <= maxYear; y += xTickStep) xTicks.push(y);
  if (xTicks[xTicks.length - 1] !== maxYear) xTicks.push(maxYear);

  const breakEvenBadgeText =
    result.breakEvenYear !== null
      ? `Year ${result.breakEvenYear}`
      : result.extendedBreakEvenYear !== null
        ? `Year ${result.extendedBreakEvenYear} (> ${result.holdingYears} yr stay)`
        : "30+ yrs";

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-rent-vs-buy-app
    >
      {/* 3 Typical US Housing Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Housing Presets</span>
          <button
            type="button"
            data-rent-vs-buy-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {RENT_VS_BUY_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-rent-vs-buy-preset={preset.id}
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
            Home &amp; Rent Assumptions
          </h2>

          {/* Home Price */}
          <div className="space-y-1.5">
            <label htmlFor="rvb-home-price" className="control-label block">
              Home Purchase Price ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="rvb-home-price"
                data-rvb-input="homePrice"
                type="number"
                inputMode="decimal"
                min={50000}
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

          {/* Down Payment % & Mortgage Rate % */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="rvb-down-pct" className="control-label block">
                Down Payment (%)
              </label>
              <div className="relative">
                <input
                  id="rvb-down-pct"
                  data-rvb-input="downPaymentPercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step={1}
                  value={downPaymentPctInput}
                  onChange={(e) => {
                    setDownPaymentPctInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
              {result.valid && (
                <p className="text-[11px] font-mono text-[var(--text-muted)]">
                  {formatUsd(result.downPaymentAmount)} down
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rvb-mortgage-rate" className="control-label block">
                Mortgage Rate (APR %)
              </label>
              <div className="relative">
                <input
                  id="rvb-mortgage-rate"
                  data-rvb-input="mortgageRatePercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={25}
                  step={0.125}
                  value={mortgageRateInput}
                  onChange={(e) => {
                    setMortgageRateInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
              <p className="text-[11px] font-mono text-[var(--text-muted)]">
                30-yr fixed
              </p>
            </div>
          </div>

          {/* Holding Period */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="rvb-holding-years" className="control-label">
                Holding Period (Years)
              </label>
              <span className="text-xs font-mono text-[var(--neon-cyan)]">
                {Math.max(1, Math.min(30, Math.round(parseNonNegative(holdingYearsInput) || 10)))}{" "}
                yrs
              </span>
            </div>
            <input
              id="rvb-holding-years"
              data-rvb-input="holdingYears"
              type="range"
              min={1}
              max={30}
              step={1}
              value={Math.max(1, Math.min(30, Math.round(parseNonNegative(holdingYearsInput) || 10)))}
              onChange={(e) => {
                setHoldingYearsInput(e.target.value);
                setActivePreset(null);
              }}
              className="w-full accent-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {RENT_VS_BUY_HOLDING_CHIPS.map((yr) => {
                const selected = Math.round(parseNonNegative(holdingYearsInput)) === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      setHoldingYearsInput(String(yr));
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

          {/* Monthly Rent */}
          <div className="space-y-1.5">
            <label htmlFor="rvb-monthly-rent" className="control-label block">
              Comparable Monthly Rent ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="rvb-monthly-rent"
                data-rvb-input="monthlyRent"
                type="number"
                inputMode="decimal"
                min={0}
                step={50}
                value={monthlyRentInput}
                onChange={(e) => {
                  setMonthlyRentInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-14 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                /mo
              </span>
            </div>
          </div>

          {/* Property Tax & Maintenance/Insurance */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="rvb-prop-tax" className="control-label block">
                Property Tax (%/yr)
              </label>
              <div className="relative">
                <input
                  id="rvb-prop-tax"
                  data-rvb-input="propertyTaxPercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={10}
                  step={0.05}
                  value={propertyTaxInput}
                  onChange={(e) => {
                    setPropertyTaxInput(e.target.value);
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
              <label htmlFor="rvb-maint" className="control-label block">
                Maint. &amp; Ins. (%/yr)
              </label>
              <div className="relative">
                <input
                  id="rvb-maint"
                  data-rvb-input="maintenancePercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={10}
                  step={0.05}
                  value={maintenanceInput}
                  onChange={(e) => {
                    setMaintenanceInput(e.target.value);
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

          {/* Investment Return Rate */}
          <div className="space-y-1.5">
            <label htmlFor="rvb-invest-return" className="control-label block">
              Investment Return Rate (%/yr)
            </label>
            <div className="relative">
              <input
                id="rvb-invest-return"
                data-rvb-input="investmentReturnPercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={25}
                step={0.25}
                value={investmentReturnInput}
                onChange={(e) => {
                  setInvestmentReturnInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                %
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Annual return earned on down payment &amp; monthly savings if renting.
            </p>
          </div>

          {/* Optional Advanced Growth Assumptions */}
          <div className="pt-1 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="text-xs font-semibold text-[var(--neon-cyan)] hover:underline"
            >
              {showAdvanced
                ? "Hide Home Appreciation & Rent Growth"
                : "Edit Home Appreciation (3.5%) & Rent Growth (3.0%)"}
            </button>
            {showAdvanced && (
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div className="space-y-1">
                  <label htmlFor="rvb-appr" className="control-label block">
                    Home Growth (%/yr)
                  </label>
                  <input
                    id="rvb-appr"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={15}
                    step={0.25}
                    value={homeAppreciationInput}
                    onChange={(e) => {
                      setHomeAppreciationInput(e.target.value);
                      setActivePreset(null);
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="rvb-rent-growth" className="control-label block">
                    Rent Growth (%/yr)
                  </label>
                  <input
                    id="rvb-rent-growth"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={15}
                    step={0.25}
                    value={rentGrowthInput}
                    onChange={(e) => {
                      setRentGrowthInput(e.target.value);
                      setActivePreset(null);
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          {!result.valid ? (
            <div className="glass-card p-6 border border-amber-400/40 text-amber-200 text-sm">
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero Outcome Card */}
              <div
                className="glass-card p-5 sm:p-6 space-y-4"
                data-rent-vs-buy-result
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                      {result.holdingYears}-Year Verdict
                    </p>
                    <p
                      className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mt-1 tabular-nums"
                      style={{ fontFamily: "var(--font-display)" }}
                      data-rvb-verdict
                    >
                      {result.winner === "buy" ? (
                        <>
                          Buying wins by{" "}
                          <span className="text-emerald-300">
                            {formatUsd(result.winnerAmount)}
                          </span>
                        </>
                      ) : result.winner === "rent" ? (
                        <>
                          Renting wins by{" "}
                          <span className="text-[var(--neon-cyan)]">
                            {formatUsd(result.winnerAmount)}
                          </span>
                        </>
                      ) : (
                        <>Even Tie after {result.holdingYears} years</>
                      )}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-right shrink-0">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Break-Even Year
                    </p>
                    <p
                      className="text-lg font-extrabold font-mono text-[var(--neon-cyan)] tabular-nums"
                      data-rvb-breakeven
                    >
                      {breakEvenBadgeText}
                    </p>
                  </div>
                </div>

                {/* 4 Key Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Buyer Net Worth
                    </p>
                    <p className="text-base font-bold font-mono text-emerald-300 mt-0.5 tabular-nums">
                      {formatUsd(result.buyerTotalNetWorth)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      After 6% sell cost
                    </p>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Renter Portfolio
                    </p>
                    <p className="text-base font-bold font-mono text-[var(--neon-cyan)] mt-0.5 tabular-nums">
                      {formatUsd(result.renterTotalNetWorth)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Invested @ {result.input.investmentReturnPercent}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Total Buy Outflow
                    </p>
                    <p className="text-base font-bold font-mono text-[var(--text-primary)] mt-0.5 tabular-nums">
                      {formatUsd(result.totalBuyCashOut)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Net cost: {formatUsd(result.netBuyCost)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Total Rent Paid
                    </p>
                    <p className="text-base font-bold font-mono text-amber-300 mt-0.5 tabular-nums">
                      {formatUsd(result.totalRentCashOut)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Yr 1: {formatUsd(result.initialMonthlyRent)}/mo
                    </p>
                  </div>
                </div>

                {/* Year-1 Monthly Cash-Flow Comparison Strip */}
                <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.45)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-secondary)]">
                    Year-1 Monthly Buy:{" "}
                    <strong className="font-mono text-[var(--text-primary)]">
                      {formatUsd(result.initialMonthlyBuyTotal)}/mo
                    </strong>{" "}
                    (P&amp;I {formatUsd(result.monthlyMortgagePI)}
                    {result.initialMonthlyPmi > 0
                      ? ` + PMI ${formatUsd(result.initialMonthlyPmi)}`
                      : ""}
                    )
                  </span>
                  <span className="font-mono text-[var(--neon-cyan)]">
                    Net Worth Diff (Buy − Rent):{" "}
                    {formatSignedUsd(result.netWorthDifference)}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    data-rent-vs-buy-copy
                    onClick={handleCopySummary}
                    className="btn-primary text-xs sm:text-sm px-4 py-2"
                  >
                    {copied ? "Copied Summary!" : "Copy Summary"}
                  </button>
                  <button
                    type="button"
                    data-rent-vs-buy-csv
                    onClick={handleExportCsv}
                    className="rounded-xl border border-white/15 bg-[rgba(8,8,15,0.6)] hover:border-[var(--neon-cyan)]/50 px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] transition-colors"
                  >
                    {exported ? "CSV Downloaded" : "Export Yearly CSV"}
                  </button>
                </div>
              </div>

              {/* Pure SVG Net Worth Trajectory Chart */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Net Worth Trajectory: Buying vs. Renting + Investing
                  </h3>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-emerald-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      Buy Net Worth
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[var(--neon-cyan)]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--neon-cyan)]" />
                      Rent Portfolio
                    </span>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Line chart comparing buyer net worth against renter invested portfolio over the holding period"
                >
                  {yTicks.map((t) => {
                    const val = minVal + t * spanY;
                    const y = yForVal(val);
                    return (
                      <g key={t}>
                        <line
                          x1={padL}
                          x2={chartW - padR}
                          y1={y}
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
                          {val >= 1_000_000
                            ? `$${(val / 1_000_000).toFixed(1)}M`
                            : `$${Math.round(val / 1000)}k`}
                        </text>
                      </g>
                    );
                  })}
                  {xTicks.map((yr) => (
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
                  {result.breakEvenYear !== null && (
                    <line
                      x1={xForYear(result.breakEvenYear)}
                      x2={xForYear(result.breakEvenYear)}
                      y1={padT}
                      y2={padT + plotH}
                      stroke="rgba(250,204,21,0.75)"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                  )}
                  <path
                    d={rentLinePath}
                    fill="none"
                    stroke="#00e5ff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={buyLinePath}
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Year-by-Year Breakdown Table */}
      {result.valid && result.yearlyRows.length > 0 && (
        <div className="glass-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Year-by-Year Rent vs. Buy Breakdown ({result.holdingYears} Years)
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
              Includes 3% buy closing, 6% sell closing &amp; PMI under 20% down
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse tabular-nums">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Year</th>
                  <th className="py-2 pr-3">Home Value</th>
                  <th className="py-2 pr-3">Buy Net Worth</th>
                  <th className="py-2 pr-3">Rent Portfolio</th>
                  <th className="py-2 pr-3">Buy − Rent Diff</th>
                  <th className="py-2">Cum. Rent Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {result.yearlyRows.map((row) => {
                  const isBreakEven = result.breakEvenYear === row.year;
                  return (
                    <tr
                      key={row.year}
                      className={isBreakEven ? "bg-[rgba(250,204,21,0.08)]" : ""}
                    >
                      <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        Year {row.year}
                        {isBreakEven && (
                          <span className="ml-1.5 rounded px-1.5 py-0.5 text-[10px] font-mono bg-amber-400/20 text-amber-200">
                            Break-Even
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                        {formatUsd(row.homeValue)}
                      </td>
                      <td className="py-2 pr-3 font-mono text-emerald-300 whitespace-nowrap">
                        {formatUsd(row.buyerTotalNetWorth)}
                      </td>
                      <td className="py-2 pr-3 font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                        {formatUsd(row.renterPortfolio)}
                      </td>
                      <td
                        className={`py-2 pr-3 font-mono font-semibold whitespace-nowrap ${
                          row.netWorthAdvantageBuy >= 0
                            ? "text-emerald-300"
                            : "text-amber-300"
                        }`}
                      >
                        {formatSignedUsd(row.netWorthAdvantageBuy)}
                      </td>
                      <td className="py-2 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                        {formatUsd(row.cumulativeRentCashOut)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            {RENT_VS_BUY_DISCLAIMER}
          </p>
        </div>
      )}
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  CAR_LEASE_DISCLAIMER,
  CAR_LEASE_PRESETS,
  CAR_LEASE_TERM_CHIPS,
  DEFAULT_CAR_LEASE_INPUT,
  aprToMoneyFactor,
  calculateCarLease,
  formatCarLeaseSummary,
  formatUsd,
  moneyFactorToApr,
} from "@/lib/generators/carLeaseCalculator";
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

export default function CarLeaseCalculatorApp() {
  const [msrpInput, setMsrpInput] = useState<string>(
    String(DEFAULT_CAR_LEASE_INPUT.msrp),
  );
  const [negotiatedInput, setNegotiatedInput] = useState<string>(
    String(DEFAULT_CAR_LEASE_INPUT.negotiatedPrice),
  );
  const [downPaymentInput, setDownPaymentInput] = useState<string>(
    String(DEFAULT_CAR_LEASE_INPUT.downPayment),
  );
  const [tradeInInput, setTradeInInput] = useState<string>(
    String(DEFAULT_CAR_LEASE_INPUT.tradeInCredit),
  );
  const [acquisitionFeeInput, setAcquisitionFeeInput] = useState<string>(
    String(DEFAULT_CAR_LEASE_INPUT.acquisitionFee ?? 0),
  );
  const [residualPercentInput, setResidualPercentInput] = useState<string>(
    String(DEFAULT_CAR_LEASE_INPUT.residualPercent),
  );
  const [moneyFactorInput, setMoneyFactorInput] = useState<string>(
    DEFAULT_CAR_LEASE_INPUT.moneyFactor.toFixed(5),
  );
  const [equivAprInput, setEquivAprInput] = useState<string>(
    moneyFactorToApr(DEFAULT_CAR_LEASE_INPUT.moneyFactor).toFixed(2),
  );
  const [termMonthsInput, setTermMonthsInput] = useState<string>(
    String(DEFAULT_CAR_LEASE_INPUT.termMonths),
  );
  const [salesTaxInput, setSalesTaxInput] = useState<string>(
    String(DEFAULT_CAR_LEASE_INPUT.salesTaxPercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateCarLease({
        msrp: parseNonNegative(msrpInput),
        negotiatedPrice: parseNonNegative(negotiatedInput),
        downPayment: parseNonNegative(downPaymentInput),
        tradeInCredit: parseNonNegative(tradeInInput),
        acquisitionFee: parseNonNegative(acquisitionFeeInput),
        residualPercent: parseNonNegative(residualPercentInput),
        moneyFactor: parseNonNegative(moneyFactorInput),
        termMonths: Math.round(parseNonNegative(termMonthsInput)),
        salesTaxPercent: parseNonNegative(salesTaxInput),
      }),
    [
      msrpInput,
      negotiatedInput,
      downPaymentInput,
      tradeInInput,
      acquisitionFeeInput,
      residualPercentInput,
      moneyFactorInput,
      termMonthsInput,
      salesTaxInput,
    ],
  );

  const handleMoneyFactorChange = (raw: string) => {
    setMoneyFactorInput(raw);
    const mf = parseNonNegative(raw);
    setEquivAprInput(moneyFactorToApr(mf).toFixed(2));
    setActivePreset(null);
  };

  const handleEquivAprChange = (raw: string) => {
    setEquivAprInput(raw);
    const apr = parseNonNegative(raw);
    setMoneyFactorInput(aprToMoneyFactor(apr).toFixed(5));
    setActivePreset(null);
  };

  const applyPreset = (presetId: string) => {
    const preset = CAR_LEASE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setMsrpInput(String(preset.input.msrp));
    setNegotiatedInput(String(preset.input.negotiatedPrice));
    setDownPaymentInput(String(preset.input.downPayment));
    setTradeInInput(String(preset.input.tradeInCredit));
    setAcquisitionFeeInput(String(preset.input.acquisitionFee ?? 0));
    setResidualPercentInput(String(preset.input.residualPercent));
    setMoneyFactorInput(preset.input.moneyFactor.toFixed(5));
    setEquivAprInput(moneyFactorToApr(preset.input.moneyFactor).toFixed(2));
    setTermMonthsInput(String(preset.input.termMonths));
    setSalesTaxInput(String(preset.input.salesTaxPercent));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "car-lease-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setMsrpInput(String(DEFAULT_CAR_LEASE_INPUT.msrp));
    setNegotiatedInput(String(DEFAULT_CAR_LEASE_INPUT.negotiatedPrice));
    setDownPaymentInput(String(DEFAULT_CAR_LEASE_INPUT.downPayment));
    setTradeInInput(String(DEFAULT_CAR_LEASE_INPUT.tradeInCredit));
    setAcquisitionFeeInput(String(DEFAULT_CAR_LEASE_INPUT.acquisitionFee ?? 0));
    setResidualPercentInput(String(DEFAULT_CAR_LEASE_INPUT.residualPercent));
    setMoneyFactorInput(DEFAULT_CAR_LEASE_INPUT.moneyFactor.toFixed(5));
    setEquivAprInput(
      moneyFactorToApr(DEFAULT_CAR_LEASE_INPUT.moneyFactor).toFixed(2),
    );
    setTermMonthsInput(String(DEFAULT_CAR_LEASE_INPUT.termMonths));
    setSalesTaxInput(String(DEFAULT_CAR_LEASE_INPUT.salesTaxPercent));
    setActivePreset(null);
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatCarLeaseSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", {
      generator: "car-lease-calculator",
      termMonths: result.input.termMonths,
    });
    track("generate_success", {
      generator: "car-lease-calculator",
      action: "copy_summary",
    });
  };

  // Fixed-viewBox SVG monthly payment split bar (0 CLS)
  const barW = 560;
  const barH = 34;
  const totalMo = Math.max(0.01, result.monthlyLeasePayment);
  const depW = Math.round((result.monthlyDepreciation / totalMo) * barW);
  const finW = Math.round((result.monthlyFinanceFee / totalMo) * barW);
  const taxW = Math.max(0, barW - depW - finW);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-car-lease-app
    >
      {/* 3 US Car Lease Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Car Lease Presets</span>
          <button
            type="button"
            data-cl-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {CAR_LEASE_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-cl-preset={preset.id}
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
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cl-msrp" className="control-label block">
                MSRP (Sticker $)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="cl-msrp"
                  data-cl-input="msrp"
                  type="number"
                  inputMode="decimal"
                  min={5000}
                  step={500}
                  value={msrpInput}
                  onChange={(e) => {
                    setMsrpInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cl-negotiated" className="control-label block">
                Negotiated Price ($)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="cl-negotiated"
                  data-cl-input="negotiatedPrice"
                  type="number"
                  inputMode="decimal"
                  min={1000}
                  step={500}
                  value={negotiatedInput}
                  onChange={(e) => {
                    setNegotiatedInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cl-down" className="control-label block">
                Down Payment ($)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="cl-down"
                  data-cl-input="downPayment"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={250}
                  value={downPaymentInput}
                  onChange={(e) => {
                    setDownPaymentInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cl-tradein" className="control-label block">
                Trade-In / Rebates ($)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="cl-tradein"
                  data-cl-input="tradeInCredit"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={500}
                  value={tradeInInput}
                  onChange={(e) => {
                    setTradeInInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          {/* Money Factor <-> Equivalent APR Two-Way Converter */}
          <div className="rounded-xl border border-[var(--neon-cyan)]/25 bg-[rgba(0,229,255,0.05)] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                Money Factor ↔ Equivalent APR
              </span>
              <span className="text-[11px] font-mono text-[var(--neon-cyan)]">
                APR = MF × 2,400
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="cl-mf" className="control-label block">
                  Money Factor
                </label>
                <input
                  id="cl-mf"
                  data-cl-input="moneyFactor"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={0.025}
                  step={0.0001}
                  value={moneyFactorInput}
                  onChange={(e) => handleMoneyFactorChange(e.target.value)}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="cl-apr" className="control-label block">
                  Equivalent APR (%)
                </label>
                <input
                  id="cl-apr"
                  data-cl-input="equivalentApr"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={60}
                  step={0.1}
                  value={equivAprInput}
                  onChange={(e) => handleEquivAprChange(e.target.value)}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-sm font-mono text-amber-200 focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="space-y-1.5">
              <label htmlFor="cl-residual" className="control-label block">
                Residual (%)
              </label>
              <input
                id="cl-residual"
                data-cl-input="residualPercent"
                type="number"
                inputMode="decimal"
                min={10}
                max={85}
                step={1}
                value={residualPercentInput}
                onChange={(e) => {
                  setResidualPercentInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cl-tax" className="control-label block">
                Sales Tax (%)
              </label>
              <input
                id="cl-tax"
                data-cl-input="salesTaxPercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={15}
                step={0.25}
                value={salesTaxInput}
                onChange={(e) => {
                  setSalesTaxInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cl-acq" className="control-label block">
                Acq. Fee ($)
              </label>
              <input
                id="cl-acq"
                data-cl-input="acquisitionFee"
                type="number"
                inputMode="decimal"
                min={0}
                step={50}
                value={acquisitionFeeInput}
                onChange={(e) => {
                  setAcquisitionFeeInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Lease Term (24 / 36 / 48 mos) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="cl-term" className="control-label">
                Lease Term (Months)
              </label>
              <span className="text-xs font-mono text-[var(--neon-cyan)]">
                {termMonthsInput || 0} months
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {CAR_LEASE_TERM_CHIPS.map((m) => {
                const selected = Number(termMonthsInput) === m;
                return (
                  <button
                    key={m}
                    type="button"
                    data-cl-term-chip={m}
                    aria-pressed={selected}
                    onClick={() => {
                      setTermMonthsInput(String(m));
                      setActivePreset(null);
                    }}
                    className={`rounded-xl py-2 text-xs font-mono font-bold border transition-all ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                    }`}
                  >
                    {m} Months
                  </button>
                );
              })}
            </div>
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
              {/* Hero Monthly Payment Card */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      Monthly Lease Payment (Incl. {result.input.salesTaxPercent}% Tax)
                    </span>
                    <div
                      data-cl-monthly-payment
                      className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--neon-cyan)] tabular-nums mt-1"
                    >
                      {formatUsd(result.monthlyLeasePayment, 2)}/mo
                    </div>
                    <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
                      Pre-tax: {formatUsd(result.preTaxMonthlyLease, 2)}/mo · Effective:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatUsd(result.effectiveMonthlyCost, 2)}/mo
                      </strong>{" "}
                      ({result.onePercentRuleRatio.toFixed(2)}% of MSRP)
                    </p>
                  </div>
                  <button
                    type="button"
                    data-cl-copy-summary
                    onClick={handleCopySummary}
                    className="rounded-xl px-3.5 py-2 text-xs font-bold border border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-all"
                  >
                    {copied ? "Copied Summary ✓" : "Copy Summary"}
                  </button>
                </div>

                {/* Fixed-viewBox SVG Monthly Breakdown Bar (0 CLS) */}
                <div className="space-y-2.5">
                  <svg
                    viewBox={`0 0 ${barW} ${barH}`}
                    width={barW}
                    height={barH}
                    className="w-full h-7 rounded-lg overflow-hidden"
                    role="img"
                    aria-label="Monthly lease payment split between depreciation, finance fee, and sales tax"
                  >
                    <rect x={0} y={0} width={depW} height={barH} fill="#00e5ff" />
                    <rect x={depW} y={0} width={finW} height={barH} fill="#f59e0b" />
                    <rect
                      x={depW + finW}
                      y={0}
                      width={taxW}
                      height={barH}
                      fill="#a855f7"
                    />
                  </svg>

                  {/* 3 Monthly Component Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono tabular-nums">
                    <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                      <span className="text-[11px] text-[var(--neon-cyan)] block">
                        Monthly Depreciation
                      </span>
                      <span
                        data-cl-depreciation
                        className="text-base font-extrabold text-[var(--text-primary)]"
                      >
                        {formatUsd(result.monthlyDepreciation, 2)}/mo
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] block">
                        {formatUsd(result.totalDepreciationPaid, 0)} over{" "}
                        {result.input.termMonths}m
                      </span>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                      <span className="text-[11px] text-amber-300 block">
                        Finance Fee (Rent Charge)
                      </span>
                      <span
                        data-cl-finance-fee
                        className="text-base font-extrabold text-[var(--text-primary)]"
                      >
                        {formatUsd(result.monthlyFinanceFee, 2)}/mo
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] block">
                        MF {result.input.moneyFactor.toFixed(5)} (
                        {result.equivalentAprPercent.toFixed(2)}% APR)
                      </span>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                      <span className="text-[11px] text-purple-300 block">
                        Monthly Sales Tax
                      </span>
                      <span
                        data-cl-sales-tax
                        className="text-base font-extrabold text-[var(--text-primary)]"
                      >
                        {formatUsd(result.monthlySalesTax, 2)}/mo
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] block">
                        {formatUsd(result.totalSalesTaxPaid, 0)} total tax
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4 Lease Totals Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono tabular-nums">
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Adjusted Cap Cost
                    </span>
                    <span
                      data-cl-adj-cap
                      className="text-sm sm:text-base font-bold text-[var(--text-primary)]"
                    >
                      {formatUsd(result.adjustedCapCost, 0)}
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Residual / Buyout
                    </span>
                    <span
                      data-cl-residual
                      className="text-sm sm:text-base font-bold text-emerald-300"
                    >
                      {formatUsd(result.residualValue, 0)}
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
                    <span className="text-[11px] text-[var(--text-muted)] block">
                      Due at Signing
                    </span>
                    <span
                      data-cl-due-signing
                      className="text-sm sm:text-base font-bold text-amber-200"
                    >
                      {formatUsd(result.dueAtSigning, 0)}
                    </span>
                  </div>
                  <div className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] p-3">
                    <span className="text-[11px] text-[var(--neon-cyan)] block">
                      Total Lease Cost
                    </span>
                    <span
                      data-cl-total-cost
                      className="text-sm sm:text-base font-bold text-[var(--neon-cyan)]"
                    >
                      {formatUsd(result.totalLeaseCost, 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 24 vs 36 vs 48 Month Comparison Table */}
              <div className="glass-card p-5 space-y-3">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  24 vs. 36 vs. 48-Month Lease Comparison
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse tabular-nums">
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Term</th>
                        <th className="py-2 pr-3">Est. Residual</th>
                        <th className="py-2 pr-3">Deprec. / mo</th>
                        <th className="py-2 pr-3">Rent Chg / mo</th>
                        <th className="py-2 pr-3">Monthly w/ Tax</th>
                        <th className="py-2">Total Lease</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      {result.termComparisons.map((row) => (
                        <tr
                          key={row.termMonths}
                          className={
                            row.termMonths === result.input.termMonths
                              ? "bg-[rgba(0,229,255,0.08)]"
                              : ""
                          }
                        >
                          <td className="py-2 pr-3 font-bold text-[var(--text-primary)] whitespace-nowrap">
                            {row.termMonths} mos
                          </td>
                          <td className="py-2 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                            {row.residualPercent}% ({formatUsd(row.residualValue, 0)})
                          </td>
                          <td className="py-2 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                            {formatUsd(row.monthlyDepreciation, 2)}
                          </td>
                          <td className="py-2 pr-3 text-amber-200 whitespace-nowrap">
                            {formatUsd(row.monthlyFinanceFee, 2)}
                          </td>
                          <td className="py-2 pr-3 font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                            {formatUsd(row.monthlyPayment, 2)}/mo
                          </td>
                          <td className="py-2 font-semibold text-emerald-300 whitespace-nowrap">
                            {formatUsd(row.totalLeaseCost, 0)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {CAR_LEASE_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

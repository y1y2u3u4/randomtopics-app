"use client";

import { useMemo, useState } from "react";
import {
  APR_DISCLAIMER,
  APR_PRESETS,
  APR_TERM_CHIPS,
  type AprFeeHandling,
  DEFAULT_APR_INPUT,
  calculateApr,
  formatAprPct,
  formatAprSummary,
  formatUsd,
} from "@/lib/generators/aprCalculator";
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

export default function AprCalculatorApp() {
  const [loanAmountInput, setLoanAmountInput] = useState<string>(
    String(DEFAULT_APR_INPUT.loanAmount),
  );
  const [nominalRateInput, setNominalRateInput] = useState<string>(
    String(DEFAULT_APR_INPUT.nominalRatePercent),
  );
  const [termYearsInput, setTermYearsInput] = useState<string>(
    String(DEFAULT_APR_INPUT.loanTermYears),
  );
  const [originationFeeInput, setOriginationFeeInput] = useState<string>(
    String(DEFAULT_APR_INPUT.originationFee),
  );
  const [pointsInput, setPointsInput] = useState<string>(
    String(DEFAULT_APR_INPUT.discountPointsPercent),
  );
  const [otherFeesInput, setOtherFeesInput] = useState<string>(
    String(DEFAULT_APR_INPUT.otherFees),
  );
  const [feeHandling, setFeeHandling] = useState<AprFeeHandling>(
    DEFAULT_APR_INPUT.feeHandling,
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateApr({
        loanAmount: parseNonNegative(loanAmountInput),
        nominalRatePercent: parseNonNegative(nominalRateInput),
        loanTermYears: parseNonNegative(termYearsInput),
        originationFee: parseNonNegative(originationFeeInput),
        discountPointsPercent: parseNonNegative(pointsInput),
        otherFees: parseNonNegative(otherFeesInput),
        feeHandling,
      }),
    [
      loanAmountInput,
      nominalRateInput,
      termYearsInput,
      originationFeeInput,
      pointsInput,
      otherFeesInput,
      feeHandling,
    ],
  );

  const applyPreset = (presetId: string) => {
    const preset = APR_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setLoanAmountInput(String(preset.input.loanAmount));
    setNominalRateInput(String(preset.input.nominalRatePercent));
    setTermYearsInput(String(preset.input.loanTermYears));
    setOriginationFeeInput(String(preset.input.originationFee));
    setPointsInput(String(preset.input.discountPointsPercent));
    setOtherFeesInput(String(preset.input.otherFees));
    setFeeHandling(preset.input.feeHandling);
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "apr-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setLoanAmountInput(String(DEFAULT_APR_INPUT.loanAmount));
    setNominalRateInput(String(DEFAULT_APR_INPUT.nominalRatePercent));
    setTermYearsInput(String(DEFAULT_APR_INPUT.loanTermYears));
    setOriginationFeeInput(String(DEFAULT_APR_INPUT.originationFee));
    setPointsInput(String(DEFAULT_APR_INPUT.discountPointsPercent));
    setOtherFeesInput(String(DEFAULT_APR_INPUT.otherFees));
    setFeeHandling(DEFAULT_APR_INPUT.feeHandling);
    setActivePreset(null);
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatAprSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "apr-calculator" });
    track("generate_success", {
      generator: "apr-calculator",
      action: "copy_summary",
    });
  };

  // Fixed viewBox SVG Total Loan Cost Composition Bar (Principal vs Interest vs Upfront Fees) => 0 CLS
  const barW = 560;
  const barH = 34;
  const totalCost = Math.max(1, result.totalCostOfLoan);
  const principalW = Math.round(barW * (result.loanAmount / totalCost));
  const interestW = Math.round(barW * (result.totalInterest / totalCost));
  const feesW = Math.max(0, barW - principalW - interestW);

  // Rate comparison bar scaling
  const maxRateScale = Math.max(1, result.trueAprPercent * 1.15);
  const nominalPctW = Math.min(100, (result.nominalRatePercent / maxRateScale) * 100);
  const trueAprPctW = Math.min(100, (result.trueAprPercent / maxRateScale) * 100);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-apr-app
    >
      {/* 3 US Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Loan &amp; Mortgage Presets</span>
          <button
            type="button"
            data-apr-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {APR_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-apr-preset={preset.id}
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
            Loan Terms &amp; Lender Fees
          </h2>

          {/* Loan Principal */}
          <div className="space-y-1.5">
            <label htmlFor="apr-loan-amount" className="control-label block">
              Loan Principal ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="apr-loan-amount"
                data-apr-input="loanAmount"
                type="number"
                inputMode="decimal"
                min={500}
                step={5000}
                value={loanAmountInput}
                onChange={(e) => {
                  setLoanAmountInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Nominal Rate & Term */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="apr-nominal-rate" className="control-label block">
                Nominal Rate (%)
              </label>
              <div className="relative">
                <input
                  id="apr-nominal-rate"
                  data-apr-input="nominalRatePercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={50}
                  step={0.125}
                  value={nominalRateInput}
                  onChange={(e) => {
                    setNominalRateInput(e.target.value);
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
              <label htmlFor="apr-term-years" className="control-label block">
                Loan Term (Yrs)
              </label>
              <input
                id="apr-term-years"
                data-apr-input="loanTermYears"
                type="number"
                inputMode="numeric"
                min={1}
                max={40}
                step={1}
                value={termYearsInput}
                onChange={(e) => {
                  setTermYearsInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {APR_TERM_CHIPS.map((yr) => {
              const selected = Math.round(parseNonNegative(termYearsInput)) === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setTermYearsInput(String(yr));
                    setActivePreset(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-colors ${
                    selected
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {yr} yr
                </button>
              );
            })}
          </div>

          {/* Origination Fee & Discount Points */}
          <div className="grid grid-cols-2 gap-3 pt-1 border-t border-white/10">
            <div className="space-y-1.5">
              <label htmlFor="apr-origination-fee" className="control-label block">
                Origination Fee ($)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="apr-origination-fee"
                  data-apr-input="originationFee"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={100}
                  value={originationFeeInput}
                  onChange={(e) => {
                    setOriginationFeeInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="apr-points" className="control-label block">
                Discount Points (%)
              </label>
              <div className="relative">
                <input
                  id="apr-points"
                  data-apr-input="discountPointsPercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={15}
                  step={0.25}
                  value={pointsInput}
                  onChange={(e) => {
                    setPointsInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  pt
                </span>
              </div>
              {result.valid && (
                <p className="text-[11px] font-mono text-[var(--text-muted)]">
                  = {formatUsd(result.discountPointsAmount)}
                </p>
              )}
            </div>
          </div>

          {/* Other Prepaid Finance Charges */}
          <div className="space-y-1.5">
            <label htmlFor="apr-other-fees" className="control-label block">
              Other Lender / Closing Fees ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="apr-other-fees"
                data-apr-input="otherFees"
                type="number"
                inputMode="decimal"
                min={0}
                step={100}
                value={otherFeesInput}
                onChange={(e) => {
                  setOtherFeesInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Fee Handling Toggle */}
          <div className="space-y-1.5">
            <span className="control-label block">How Fees Are Paid</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-apr-fee-mode="upfront"
                aria-pressed={feeHandling === "upfront"}
                onClick={() => {
                  setFeeHandling("upfront");
                  setActivePreset(null);
                  track("generate_success", {
                    generator: "apr-calculator",
                    action: "fee_mode",
                    mode: "upfront",
                  });
                }}
                className={`rounded-xl px-3 py-2 text-xs font-bold border transition-colors ${
                  feeHandling === "upfront"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Paid Upfront (Reg Z)
              </button>
              <button
                type="button"
                data-apr-fee-mode="financed"
                aria-pressed={feeHandling === "financed"}
                onClick={() => {
                  setFeeHandling("financed");
                  setActivePreset(null);
                  track("generate_success", {
                    generator: "apr-calculator",
                    action: "fee_mode",
                    mode: "financed",
                  });
                }}
                className={`rounded-xl px-3 py-2 text-xs font-bold border transition-colors ${
                  feeHandling === "financed"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Rolled into Loan
              </button>
            </div>
          </div>
        </div>

        {/* Right: True APR Results */}
        <div className="lg:col-span-7 space-y-4">
          {!result.valid ? (
            <div className="glass-card p-6 border border-rose-400/40 text-sm text-rose-200">
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero True APR vs Nominal Card */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="control-label">True Annual Percentage Rate (APR)</p>
                    <div className="flex flex-wrap items-baseline gap-3 mt-1">
                      <p
                        data-apr-true-rate
                        className="text-3xl sm:text-4xl font-black text-[var(--neon-cyan)] tabular-nums"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {formatAprPct(result.trueAprPercent, 3)}
                      </p>
                      <span
                        data-apr-spread
                        className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-xs font-mono font-bold text-amber-300"
                      >
                        +{result.aprSpreadPercent.toFixed(3)}% (+{result.aprSpreadBps} bps) vs{" "}
                        {result.nominalRatePercent.toFixed(2)}% nominal
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Solved via Newton-Raphson IRR · Effective Annual Rate (EAR):{" "}
                      <span className="font-mono text-[var(--text-secondary)]">
                        {formatAprPct(result.effectiveAnnualRatePercent, 3)}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    data-apr-copy
                    onClick={handleCopySummary}
                    className="rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
                  >
                    {copied ? "Copied Summary!" : "Copy Summary"}
                  </button>
                </div>

                {/* Visual Nominal vs True APR Bar Comparison */}
                <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-[var(--text-secondary)]">Nominal Interest Rate</span>
                      <span className="text-[var(--text-primary)]">
                        {formatAprPct(result.nominalRatePercent, 3)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-400"
                        style={{ width: `${nominalPctW}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-[var(--neon-cyan)] font-semibold">
                        True APR (with {formatUsd(result.totalUpfrontFees)} fees)
                      </span>
                      <span className="text-[var(--neon-cyan)] font-bold">
                        {formatAprPct(result.trueAprPercent, 3)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--neon-cyan)]"
                        style={{ width: `${trueAprPctW}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 3 Key Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Monthly Payment
                    </p>
                    <p
                      data-apr-monthly-payment
                      className="text-xl font-bold font-mono text-[var(--text-primary)] tabular-nums mt-1"
                    >
                      {formatUsd(result.monthlyPayment, 2)}/mo
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      {result.termMonths} monthly payments
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-400/25 bg-[rgba(245,158,11,0.08)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-amber-200/80">
                      Total Finance Charge
                    </p>
                    <p
                      data-apr-finance-charge
                      className="text-xl font-bold font-mono text-amber-300 tabular-nums mt-1"
                    >
                      {formatUsd(result.totalFinanceCharge)}
                    </p>
                    <p className="text-[11px] text-amber-200/80 mt-1">
                      Interest + {formatUsd(result.totalUpfrontFees)} fees
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Net Amount Financed
                    </p>
                    <p
                      data-apr-net-financed
                      className="text-xl font-bold font-mono text-emerald-300 tabular-nums mt-1"
                    >
                      {formatUsd(result.netAmountFinanced)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      Fees: {result.feePercentOfLoan.toFixed(2)}% of principal
                    </p>
                  </div>
                </div>
              </div>

              {/* Total Cost Breakdown Card + Fixed-ViewBox SVG */}
              <div className="glass-card p-5 space-y-3">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Total Cost of Financing Breakdown ({formatUsd(result.totalCostOfLoan)})
                </h3>
                <svg
                  viewBox={`0 0 ${barW} ${barH}`}
                  className="w-full h-7 block rounded-lg overflow-hidden"
                  role="img"
                  aria-label="Principal, total interest, and upfront lender fees cost breakdown"
                >
                  <rect x={0} y={0} width={principalW} height={barH} fill="#00e5ff" />
                  <rect x={principalW} y={0} width={interestW} height={barH} fill="#f59e0b" />
                  <rect
                    x={principalW + interestW}
                    y={0}
                    width={feesW}
                    height={barH}
                    fill="#f43f5e"
                  />
                </svg>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
                  <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.45)] p-3">
                    <span className="text-[var(--neon-cyan)]">● Principal</span>
                    <p className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                      {formatUsd(result.loanAmount)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.45)] p-3">
                    <span className="text-amber-300">● Total Interest</span>
                    <p className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                      {formatUsd(result.totalInterest)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[rgba(8,8,15,0.45)] p-3">
                    <span className="text-rose-400">● Upfront Fees</span>
                    <p className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                      {formatUsd(result.totalUpfrontFees)}
                    </p>
                  </div>
                </div>

                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {APR_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

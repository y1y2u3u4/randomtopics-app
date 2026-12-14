"use client";

import { useMemo, useState } from "react";
import {
  CAPITAL_GAINS_DISCLAIMER,
  CAPITAL_GAINS_PRESETS,
  DEFAULT_CAPITAL_GAINS_INPUT,
  FILING_STATUS_LABELS,
  type FilingStatus,
  type HoldingPeriod,
  calculateCapitalGainsTax,
  formatCapitalGainsSummary,
  formatPercent,
  formatUsd,
} from "@/lib/generators/capitalGainsTaxCalculator";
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

const FILING_STATUSES: FilingStatus[] = [
  "single",
  "married-joint",
  "head-of-household",
];

const INCOME_CHIPS = [45000, 85000, 150000, 250000, 500000];

export default function CapitalGainsTaxCalculatorApp() {
  const [buyInput, setBuyInput] = useState<string>(
    String(DEFAULT_CAPITAL_GAINS_INPUT.buyPrice),
  );
  const [sellInput, setSellInput] = useState<string>(
    String(DEFAULT_CAPITAL_GAINS_INPUT.sellPrice),
  );
  const [incomeInput, setIncomeInput] = useState<string>(
    String(DEFAULT_CAPITAL_GAINS_INPUT.taxableAnnualIncome),
  );
  const [holdingPeriod, setHoldingPeriod] = useState<HoldingPeriod>(
    DEFAULT_CAPITAL_GAINS_INPUT.holdingPeriod,
  );
  const [filingStatus, setFilingStatus] = useState<FilingStatus>(
    DEFAULT_CAPITAL_GAINS_INPUT.filingStatus,
  );
  const [includeNiit, setIncludeNiit] = useState<boolean>(
    DEFAULT_CAPITAL_GAINS_INPUT.includeNiit,
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    CAPITAL_GAINS_PRESETS[0].id,
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateCapitalGainsTax({
        buyPrice: parseNonNegative(buyInput),
        sellPrice: parseNonNegative(sellInput),
        taxableAnnualIncome: parseNonNegative(incomeInput),
        holdingPeriod,
        filingStatus,
        includeNiit,
      }),
    [buyInput, sellInput, incomeInput, holdingPeriod, filingStatus, includeNiit],
  );

  const applyPreset = (presetId: string) => {
    const preset = CAPITAL_GAINS_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setBuyInput(String(preset.input.buyPrice));
    setSellInput(String(preset.input.sellPrice));
    setIncomeInput(String(preset.input.taxableAnnualIncome));
    setHoldingPeriod(preset.input.holdingPeriod);
    setFilingStatus(preset.input.filingStatus);
    setIncludeNiit(preset.input.includeNiit);
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "capital-gains-tax-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    applyPreset(CAPITAL_GAINS_PRESETS[0].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatCapitalGainsSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "capital-gains-tax-calculator" });
    track("generate_success", {
      generator: "capital-gains-tax-calculator",
      action: "copy_summary",
    });
  };

  const gainPositive = Math.max(0, result.capitalGain);
  const taxSharePct =
    gainPositive > 0
      ? Math.min(100, (result.selected.totalFederalTax / gainPositive) * 100)
      : 0;
  const keepSharePct = Math.max(0, 100 - taxSharePct);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-capgains-app
    >
      {/* 3 US Tax Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Capital Gains Tax Presets (2026)</span>
          <button
            type="button"
            data-capgains-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {CAPITAL_GAINS_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-capgains-preset={preset.id}
                aria-pressed={isActive}
                onClick={() => applyPreset(preset.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left border transition-all min-w-0 ${
                  isActive
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] shadow-[0_0_14px_rgba(0,229,255,0.16)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] hover:border-[var(--neon-cyan)]/50"
                }`}
              >
                <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {preset.label}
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
          <h2
            className="text-base font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Sale &amp; 2026 Filing Inputs
          </h2>

          {/* Buy & Sell Prices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cg-buy-price" className="control-label block">
                Buy Price / Cost Basis ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="cg-buy-price"
                  data-capgains-input="buyPrice"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={500}
                  value={buyInput}
                  onChange={(e) => {
                    setBuyInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cg-sell-price" className="control-label block">
                Sell Price / Proceeds ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="cg-sell-price"
                  data-capgains-input="sellPrice"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={500}
                  value={sellInput}
                  onChange={(e) => {
                    setSellInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          {/* Holding Period */}
          <div className="space-y-1.5">
            <span className="control-label block">Holding Period</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-capgains-period="long-term"
                aria-pressed={holdingPeriod === "long-term"}
                onClick={() => {
                  setHoldingPeriod("long-term");
                  setActivePreset(null);
                }}
                className={`rounded-xl px-3 py-2.5 text-left border transition-colors ${
                  holdingPeriod === "long-term"
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <div className="text-xs font-bold">Long-Term (≥ 1 yr)</div>
                <div className="text-[11px] opacity-80">0% / 15% / 20% rates</div>
              </button>
              <button
                type="button"
                data-capgains-period="short-term"
                aria-pressed={holdingPeriod === "short-term"}
                onClick={() => {
                  setHoldingPeriod("short-term");
                  setActivePreset(null);
                }}
                className={`rounded-xl px-3 py-2.5 text-left border transition-colors ${
                  holdingPeriod === "short-term"
                    ? "border-amber-400 bg-amber-500/15 text-amber-200"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <div className="text-xs font-bold">Short-Term (&lt; 1 yr)</div>
                <div className="text-[11px] opacity-80">10%–37% ordinary tax</div>
              </button>
            </div>
          </div>

          {/* Filing Status */}
          <div className="space-y-1.5">
            <label htmlFor="cg-filing-status" className="control-label block">
              US Federal Filing Status
            </label>
            <select
              id="cg-filing-status"
              data-capgains-status
              value={filingStatus}
              onChange={(e) => {
                setFilingStatus(e.target.value as FilingStatus);
                setActivePreset(null);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            >
              {FILING_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {FILING_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>

          {/* Taxable Annual Income */}
          <div className="space-y-1.5">
            <label htmlFor="cg-taxable-income" className="control-label block">
              Other Taxable Annual Income ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="cg-taxable-income"
                data-capgains-input="taxableAnnualIncome"
                type="number"
                inputMode="decimal"
                min={0}
                step={5000}
                value={incomeInput}
                onChange={(e) => {
                  setIncomeInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {INCOME_CHIPS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setIncomeInput(String(amt));
                    setActivePreset(null);
                  }}
                  className={`rounded-lg px-2 py-1 text-xs font-mono border transition-colors ${
                    parseNonNegative(incomeInput) === amt
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  ${amt / 1000}k
                </button>
              ))}
            </div>
          </div>

          {/* Optional 3.8% NIIT Surtax */}
          <label className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[rgba(8,8,15,0.5)] p-3 cursor-pointer">
            <input
              type="checkbox"
              data-capgains-niit
              checked={includeNiit}
              onChange={(e) => {
                setIncludeNiit(e.target.checked);
                setActivePreset(null);
              }}
              className="mt-0.5 accent-[var(--neon-cyan)]"
            />
            <span className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Include <strong>3.8% NIIT</strong> surtax above{" "}
              <span className="font-mono text-[var(--text-primary)]">
                {formatUsd(result.niitThreshold, 0)}
              </span>{" "}
              MAGI threshold
            </span>
          </label>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card p-5 sm:p-6 space-y-4 tabular-nums">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="control-label">
                  {result.holdingPeriod === "long-term"
                    ? "2026 Long-Term Federal Tax Estimate"
                    : "2026 Short-Term Federal Tax Estimate"}
                </span>
                <div
                  className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--neon-cyan)] mt-1"
                  data-capgains-tax
                >
                  {formatUsd(result.selected.totalFederalTax, 2)}
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Effective Capital Gains Rate:{" "}
                  <strong className="font-mono text-[var(--text-primary)]">
                    {formatPercent(result.selected.effectiveTaxRatePercent)}
                  </strong>
                  {result.selected.niitTax > 0 && (
                    <span className="text-amber-300">
                      {" "}
                      (incl. {formatUsd(result.selected.niitTax, 2)} NIIT)
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                data-capgains-copy
                onClick={handleCopySummary}
                className="rounded-xl px-4 py-2 text-xs font-semibold border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.22)] transition-colors"
              >
                {copied ? "Copied Summary ✓" : "Copy Summary"}
              </button>
            </div>

            {/* 3 KPI Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {result.isLoss ? "Capital Loss" : "Capital Gain"}
                </div>
                <div
                  className={`text-lg font-bold font-mono mt-1 ${
                    result.isLoss ? "text-rose-300" : "text-[var(--text-primary)]"
                  }`}
                >
                  {formatUsd(result.capitalGain, 2)}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {result.returnPercent >= 0 ? "+" : ""}
                  {result.returnPercent.toFixed(1)}% return
                </div>
              </div>

              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-emerald-300">
                  Net Take-Home Profit
                </div>
                <div
                  className="text-lg font-bold font-mono text-emerald-300 mt-1"
                  data-capgains-net-profit
                >
                  {formatUsd(result.selected.netProfitAfterTax, 2)}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  After federal tax
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Net Sale Proceeds
                </div>
                <div className="text-lg font-bold font-mono text-[var(--text-primary)] mt-1">
                  {formatUsd(result.selected.netProceedsAfterTax, 2)}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Cash kept from sale
                </div>
              </div>
            </div>

            {/* Visual Gain Split Bar */}
            {!result.isLoss && gainPositive > 0 && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>
                    You Keep:{" "}
                    <strong className="text-emerald-300 font-mono">
                      {keepSharePct.toFixed(1)}%
                    </strong>
                  </span>
                  <span>
                    Federal Tax:{" "}
                    <strong className="text-amber-300 font-mono">
                      {taxSharePct.toFixed(1)}%
                    </strong>
                  </span>
                </div>
                <div className="h-3 rounded-full overflow-hidden bg-white/10 flex">
                  <div
                    className="bg-emerald-400 h-full transition-all"
                    style={{ width: `${keepSharePct}%` }}
                  />
                  <div
                    className="bg-amber-400 h-full transition-all"
                    style={{ width: `${taxSharePct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Short-Term vs Long-Term Comparison */}
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Short-Term vs. Long-Term Holding Comparison
                </span>
                {!result.isLoss && result.longTermTaxSavings > 0 && (
                  <span className="rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
                    Holding ≥ 1 yr saves {formatUsd(result.longTermTaxSavings, 0)}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-white/[0.03] p-3">
                  <div className="text-xs text-amber-200 font-semibold">
                    Short-Term (&lt; 1 yr)
                  </div>
                  <div className="text-base font-bold font-mono text-[var(--text-primary)] mt-0.5">
                    {formatUsd(result.shortTerm.totalFederalTax, 2)}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Eff. {formatPercent(result.shortTerm.effectiveTaxRatePercent)} · Net{" "}
                    {formatUsd(result.shortTerm.netProfitAfterTax, 0)}
                  </div>
                </div>
                <div className="rounded-lg bg-white/[0.03] p-3">
                  <div className="text-xs text-emerald-300 font-semibold">
                    Long-Term (≥ 1 yr)
                  </div>
                  <div className="text-base font-bold font-mono text-[var(--text-primary)] mt-0.5">
                    {formatUsd(result.longTerm.totalFederalTax, 2)}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Eff. {formatPercent(result.longTerm.effectiveTaxRatePercent)} · Net{" "}
                    {formatUsd(result.longTerm.netProfitAfterTax, 0)}
                  </div>
                </div>
              </div>
            </div>

            {/* Bracket-by-bracket breakdown */}
            {result.selected.slices.length > 0 ? (
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  2026 Progressive Bracket Breakdown (Stacked on{" "}
                  {formatUsd(result.taxableAnnualIncome, 0)} Income)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-1.5 pr-3">Rate</th>
                        <th className="py-1.5 pr-3">2026 Bracket</th>
                        <th className="py-1.5 pr-3 text-right">Gain in Bracket</th>
                        <th className="py-1.5 text-right">Est. Tax</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      {result.selected.slices.map((s) => (
                        <tr key={`${s.ratePercent}-${s.bracketRangeLabel}`}>
                          <td className="py-1.5 pr-3 font-bold text-[var(--neon-cyan)]">
                            {s.ratePercent}%
                          </td>
                          <td className="py-1.5 pr-3 text-[var(--text-secondary)]">
                            {s.bracketRangeLabel}
                          </td>
                          <td className="py-1.5 pr-3 text-right text-[var(--text-primary)]">
                            {formatUsd(s.taxableAmount, 2)}
                          </td>
                          <td className="py-1.5 text-right text-amber-300">
                            {formatUsd(s.taxAmount, 2)}
                          </td>
                        </tr>
                      ))}
                      {result.selected.niitTax > 0 && (
                        <tr>
                          <td className="py-1.5 pr-3 font-bold text-amber-300">
                            +3.8%
                          </td>
                          <td className="py-1.5 pr-3 text-[var(--text-secondary)]">
                            NIIT (&gt; {formatUsd(result.niitThreshold, 0)})
                          </td>
                          <td className="py-1.5 pr-3 text-right text-[var(--text-primary)]">
                            {formatUsd(result.selected.niitTax / 0.038, 2)}
                          </td>
                          <td className="py-1.5 text-right text-amber-300">
                            {formatUsd(result.selected.niitTax, 2)}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.45)] p-3.5 text-xs text-[var(--text-secondary)]">
                {result.isLoss
                  ? "No federal capital gains tax is owed on a capital loss. Under IRS rules, net capital losses first offset capital gains, and up to $3,000/year ($1,500 MFS) may offset ordinary income with unused losses carried forward."
                  : "Enter a Sell Price higher than Buy Price to see progressive 2026 bracket slices."}
              </div>
            )}

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1 border-t border-white/10">
              {CAPITAL_GAINS_DISCLAIMER}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_PROFIT_MARGIN_INPUT,
  PROFIT_MARGIN_DISCLAIMER,
  PROFIT_MARGIN_PRESETS,
  type ProfitMarginMode,
  calculateProfitMargin,
  formatPercent,
  formatProfitMarginSummary,
  formatUsd,
} from "@/lib/generators/profitMarginCalculator";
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

const TARGET_MARGIN_CHIPS = [25, 40, 50, 60, 70, 80];

export default function ProfitMarginCalculatorApp() {
  const [mode, setMode] = useState<ProfitMarginMode>(
    DEFAULT_PROFIT_MARGIN_INPUT.mode,
  );
  const [costInput, setCostInput] = useState<string>(
    String(DEFAULT_PROFIT_MARGIN_INPUT.cost),
  );
  const [priceInput, setPriceInput] = useState<string>(
    String(DEFAULT_PROFIT_MARGIN_INPUT.sellingPrice),
  );
  const [targetMarginInput, setTargetMarginInput] = useState<string>(
    String(DEFAULT_PROFIT_MARGIN_INPUT.targetMarginPercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    PROFIT_MARGIN_PRESETS[0].id,
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateProfitMargin({
        mode,
        cost: parseNonNegative(costInput),
        sellingPrice: parseNonNegative(priceInput),
        targetMarginPercent: parseNonNegative(targetMarginInput),
      }),
    [mode, costInput, priceInput, targetMarginInput],
  );

  const applyPreset = (presetId: string) => {
    const preset = PROFIT_MARGIN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setMode(preset.input.mode);
    setCostInput(String(preset.input.cost));
    setPriceInput(String(preset.input.sellingPrice));
    setTargetMarginInput(String(preset.input.targetMarginPercent));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "profit-margin-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleModeSwitch = (nextMode: ProfitMarginMode) => {
    if (nextMode === mode) return;
    if (nextMode === "cost-margin" && result.valid && result.grossMarginPercent > 0 && result.grossMarginPercent < 100) {
      setTargetMarginInput(Number(result.grossMarginPercent.toFixed(2)).toString());
    } else if (nextMode === "cost-price" && result.valid && result.sellingPrice > 0) {
      setPriceInput(Number(result.sellingPrice.toFixed(2)).toString());
    }
    setMode(nextMode);
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "profit-margin-calculator",
      action: "switch_mode",
      mode: nextMode,
    });
  };

  const handleApplyLadderTier = (marginPercent: number) => {
    setMode("cost-margin");
    setTargetMarginInput(String(marginPercent));
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "profit-margin-calculator",
      action: "ladder_tier",
      margin: marginPercent,
    });
  };

  const handleReset = () => {
    applyPreset(PROFIT_MARGIN_PRESETS[0].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatProfitMarginSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "profit-margin-calculator" });
    track("generate_success", {
      generator: "profit-margin-calculator",
      action: "copy_summary",
    });
  };

  const parsedTargetMargin = parseNonNegative(targetMarginInput);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-profit-margin-app
    >
      {/* 3 Business Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Business Pricing Presets</span>
          <button
            type="button"
            data-margin-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {PROFIT_MARGIN_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-margin-preset={preset.id}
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
        {/* Left: Dual-Mode Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <div className="space-y-2">
            <span className="control-label block">Calculation Mode</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                data-margin-mode="cost-price"
                aria-pressed={mode === "cost-price"}
                onClick={() => handleModeSwitch("cost-price")}
                className={`rounded-xl px-3 py-2.5 text-left border transition-colors ${
                  mode === "cost-price"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <div className="text-xs font-bold">Cost + Price → Margin</div>
                <div className="text-[11px] opacity-80">
                  Find gross margin &amp; markup
                </div>
              </button>
              <button
                type="button"
                data-margin-mode="cost-margin"
                aria-pressed={mode === "cost-margin"}
                onClick={() => handleModeSwitch("cost-margin")}
                className={`rounded-xl px-3 py-2.5 text-left border transition-colors ${
                  mode === "cost-margin"
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-100"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <div className="text-xs font-bold">Cost + Target % → Price</div>
                <div className="text-[11px] opacity-80">
                  Reverse-calculate price
                </div>
              </button>
            </div>
          </div>

          {/* Unit Cost */}
          <div className="space-y-1.5">
            <label htmlFor="pm-cost" className="control-label block">
              Unit Cost / COGS ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="pm-cost"
                data-margin-input="cost"
                type="number"
                inputMode="decimal"
                min={0}
                step={1}
                value={costInput}
                onChange={(e) => {
                  setCostInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {mode === "cost-price" ? (
            <div className="space-y-1.5">
              <label htmlFor="pm-price" className="control-label block">
                Selling Price / Revenue ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="pm-price"
                  data-margin-input="sellingPrice"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={1}
                  value={priceInput}
                  onChange={(e) => {
                    setPriceInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="pm-target-margin" className="control-label block">
                Target Gross Profit Margin (%)
              </label>
              <div className="relative">
                <input
                  id="pm-target-margin"
                  data-margin-input="targetMargin"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={99.9}
                  step={1}
                  value={targetMarginInput}
                  onChange={(e) => {
                    setTargetMarginInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-9 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-emerald-400"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  %
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {TARGET_MARGIN_CHIPS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setTargetMarginInput(String(pct));
                      setActivePreset(null);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-colors ${
                      Math.abs(parsedTargetMargin - pct) < 0.01
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                        : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Formula Hint Card */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.5)] p-3.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
            <div className="font-semibold text-[var(--text-primary)]">
              Active Formula
            </div>
            {mode === "cost-price" ? (
              <>
                <p className="font-mono text-[11px] text-[var(--neon-cyan)]">
                  Margin % = ((Price − Cost) ÷ Price) × 100
                </p>
                <p className="font-mono text-[11px] text-amber-300">
                  Markup % = ((Price − Cost) ÷ Cost) × 100
                </p>
              </>
            ) : (
              <>
                <p className="font-mono text-[11px] text-emerald-300">
                  Suggested Price = Cost ÷ (1 − Margin % ÷ 100)
                </p>
                <p className="font-mono text-[11px] text-[var(--neon-cyan)]">
                  Gross Profit = Suggested Price − Cost
                </p>
              </>
            )}
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card p-5 sm:p-6 space-y-4 tabular-nums">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="control-label">
                  {mode === "cost-price"
                    ? "Gross Profit Margin"
                    : "Suggested Selling Price"}
                </span>
                <div
                  className={`text-3xl sm:text-4xl font-extrabold font-mono mt-1 ${
                    !result.valid
                      ? "text-amber-300"
                      : result.isLoss
                        ? "text-rose-300"
                        : "text-[var(--neon-cyan)]"
                  }`}
                  data-margin-primary-output
                >
                  {!result.valid
                    ? "—"
                    : mode === "cost-price"
                      ? formatPercent(result.grossMarginPercent)
                      : formatUsd(result.sellingPrice)}
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  {!result.valid ? (
                    <span className="text-amber-300">{result.error}</span>
                  ) : result.isLoss ? (
                    <span className="text-rose-300">
                      Selling below cost by {formatUsd(Math.abs(result.grossProfit))} per unit
                    </span>
                  ) : (
                    <>
                      You keep{" "}
                      <strong className="font-mono text-emerald-300">
                        {formatUsd(result.grossProfit)}
                      </strong>{" "}
                      per unit (
                      <strong className="font-mono text-[var(--text-primary)]">
                        {formatPercent(result.grossMarginPercent)}
                      </strong>{" "}
                      of every $1 in revenue)
                    </>
                  )}
                </p>
              </div>
              <button
                type="button"
                data-margin-copy
                onClick={handleCopySummary}
                disabled={!result.valid}
                className="rounded-xl px-4 py-2 text-xs font-semibold border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.22)] transition-colors disabled:opacity-40"
              >
                {copied ? "Copied Summary ✓" : "Copy Summary"}
              </button>
            </div>

            {/* 3 KPI Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-emerald-300">
                  Gross Profit
                </div>
                <div
                  className={`text-lg font-bold font-mono mt-1 ${
                    result.isLoss ? "text-rose-300" : "text-emerald-300"
                  }`}
                  data-margin-profit
                >
                  {result.valid ? formatUsd(result.grossProfit) : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Revenue minus COGS
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Equivalent Markup
                </div>
                <div
                  className="text-lg font-bold font-mono text-amber-300 mt-1"
                  data-margin-markup
                >
                  {!result.valid
                    ? "—"
                    : result.markupPercent === null
                      ? "∞"
                      : formatPercent(result.markupPercent)}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {result.valid && result.priceMultiplier !== null
                    ? `${result.priceMultiplier.toFixed(2)}× cost multiplier`
                    : "Profit ÷ Cost"}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {mode === "cost-price" ? "Selling Price" : "Gross Margin"}
                </div>
                <div
                  className="text-lg font-bold font-mono text-[var(--text-primary)] mt-1"
                  data-margin-secondary
                >
                  {!result.valid
                    ? "—"
                    : mode === "cost-price"
                      ? formatUsd(result.sellingPrice)
                      : formatPercent(result.grossMarginPercent)}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Cost {formatUsd(result.cost)}
                </div>
              </div>
            </div>

            {/* Visual Cost vs. Profit Split Bar */}
            {result.valid && !result.isLoss && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>
                    Cost Share:{" "}
                    <strong className="text-amber-300 font-mono">
                      {result.costSharePercent.toFixed(1)}%
                    </strong>
                  </span>
                  <span>
                    Gross Profit Margin:{" "}
                    <strong className="text-emerald-300 font-mono">
                      {result.profitSharePercent.toFixed(1)}%
                    </strong>
                  </span>
                </div>
                <div className="h-3 rounded-full overflow-hidden bg-white/10 flex">
                  <div
                    className="bg-amber-400 h-full transition-all"
                    style={{ width: `${result.costSharePercent}%` }}
                  />
                  <div
                    className="bg-emerald-400 h-full transition-all"
                    style={{ width: `${result.profitSharePercent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Dynamic Profit Margin Ladder Table */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Margin Ladder for {formatUsd(result.cost)} Unit Cost
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Click any tier to apply
                </span>
              </div>
              <div className="overflow-x-auto">
                <table
                  className="w-full text-xs border-collapse"
                  data-margin-ladder-table
                >
                  <thead>
                    <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                      <th className="py-1.5 pr-3">Target Margin</th>
                      <th className="py-1.5 pr-3 text-right">Suggested Price</th>
                      <th className="py-1.5 pr-3 text-right">Gross Profit</th>
                      <th className="py-1.5 pr-3 text-right">Markup %</th>
                      <th className="py-1.5 text-right">Multiplier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] font-mono">
                    {result.ladder.map((row) => {
                      const isClosest =
                        result.valid &&
                        Math.abs(result.grossMarginPercent - row.marginPercent) < 0.6;
                      return (
                        <tr
                          key={row.marginPercent}
                          onClick={() => handleApplyLadderTier(row.marginPercent)}
                          className={`cursor-pointer transition-colors ${
                            isClosest
                              ? "bg-[rgba(0,229,255,0.12)]"
                              : "hover:bg-white/[0.04]"
                          }`}
                        >
                          <td className="py-1.5 pr-3 font-bold text-[var(--neon-cyan)]">
                            {row.marginPercent}%
                          </td>
                          <td className="py-1.5 pr-3 text-right text-[var(--text-primary)] font-semibold">
                            {formatUsd(row.sellingPrice)}
                          </td>
                          <td className="py-1.5 pr-3 text-right text-emerald-300">
                            {formatUsd(row.grossProfit)}
                          </td>
                          <td className="py-1.5 pr-3 text-right text-amber-300">
                            {formatPercent(row.markupPercent, 1)}
                          </td>
                          <td className="py-1.5 text-right text-[var(--text-secondary)]">
                            {row.multiplier.toFixed(2)}×
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1 border-t border-white/10">
              {PROFIT_MARGIN_DISCLAIMER}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

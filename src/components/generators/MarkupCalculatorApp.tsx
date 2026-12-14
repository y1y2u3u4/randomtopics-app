"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_MARKUP_INPUT,
  MARKUP_DISCLAIMER,
  MARKUP_PRESETS,
  MARKUP_QUICK_CHIPS,
  calculateMarkup,
  formatMarkupSummary,
  formatPercent,
  formatUsd,
} from "@/lib/generators/markupCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function parsePositiveInt(raw: string): number {
  const cleaned = raw.replace(/[^0-9]/g, "");
  if (!cleaned) return 1;
  const parsed = Number.parseInt(cleaned, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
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

export default function MarkupCalculatorApp() {
  const [costInput, setCostInput] = useState<string>(
    String(DEFAULT_MARKUP_INPUT.cost),
  );
  const [markupInput, setMarkupInput] = useState<string>(
    String(DEFAULT_MARKUP_INPUT.markupPercent),
  );
  const [quantityInput, setQuantityInput] = useState<string>(
    String(DEFAULT_MARKUP_INPUT.quantity),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    MARKUP_PRESETS[0].id,
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateMarkup({
        cost: parseNonNegative(costInput),
        markupPercent: parseNonNegative(markupInput),
        quantity: parsePositiveInt(quantityInput),
      }),
    [costInput, markupInput, quantityInput],
  );

  const applyPreset = (presetId: string) => {
    const preset = MARKUP_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setCostInput(String(preset.input.cost));
    setMarkupInput(String(preset.input.markupPercent));
    setQuantityInput(String(preset.input.quantity));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "markup-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const applyMarkupTier = (markupPct: number) => {
    setMarkupInput(String(markupPct));
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "markup-calculator",
      action: "markup_tier",
      markup: markupPct,
    });
  };

  const handleReset = () => {
    applyPreset(MARKUP_PRESETS[0].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatMarkupSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "markup-calculator" });
    track("generate_success", {
      generator: "markup-calculator",
      action: "copy_summary",
    });
  };

  const parsedMarkup = parseNonNegative(markupInput);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-markup-app
    >
      {/* 3 Markup Pricing Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Retail &amp; Wholesale Markup Presets</span>
          <button
            type="button"
            data-markup-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {MARKUP_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-markup-preset={preset.id}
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
            Cost &amp; Markup Inputs
          </h2>

          {/* Unit Cost */}
          <div className="space-y-1.5">
            <label htmlFor="mk-cost" className="control-label block">
              Unit Cost / Purchase Price ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="mk-cost"
                data-markup-input="cost"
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

          {/* Markup % */}
          <div className="space-y-1.5">
            <label htmlFor="mk-percent" className="control-label block">
              Markup Percentage (%)
            </label>
            <div className="relative">
              <input
                id="mk-percent"
                data-markup-input="markupPercent"
                type="number"
                inputMode="decimal"
                min={0}
                step={5}
                value={markupInput}
                onChange={(e) => {
                  setMarkupInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-9 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                %
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {MARKUP_QUICK_CHIPS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => applyMarkupTier(pct)}
                  className={`rounded-lg px-2 py-1 text-xs font-mono border transition-colors ${
                    Math.abs(parsedMarkup - pct) < 0.01
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Optional Batch Quantity */}
          <div className="space-y-1.5">
            <label htmlFor="mk-quantity" className="control-label block">
              Units / Batch Quantity (optional)
            </label>
            <input
              id="mk-quantity"
              data-markup-input="quantity"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={quantityInput}
              onChange={(e) => {
                setQuantityInput(e.target.value);
                setActivePreset(null);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
          </div>

          {/* Markup vs Margin Callout */}
          <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-3.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
            <div className="font-semibold text-amber-200">
              Markup % ≠ Gross Margin %
            </div>
            <p className="leading-relaxed">
              Markup divides profit by <strong>Cost</strong>, while Gross Margin
              divides profit by <strong>Selling Price</strong>. A{" "}
              <span className="font-mono text-[var(--text-primary)]">100%</span>{" "}
              markup doubles cost (2×) and produces a{" "}
              <span className="font-mono text-emerald-300">50%</span> gross
              margin.
            </p>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card p-5 sm:p-6 space-y-4 tabular-nums">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="control-label">Selling Price per Unit</span>
                <div
                  className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--neon-cyan)] mt-1"
                  data-markup-selling-price
                >
                  {result.valid ? formatUsd(result.sellingPrice) : "—"}
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  {!result.valid ? (
                    <span className="text-amber-300">{result.error}</span>
                  ) : (
                    <>
                      Price Multiplier:{" "}
                      <strong className="font-mono text-[var(--text-primary)]">
                        {result.priceMultiplier.toFixed(2)}×
                      </strong>{" "}
                      cost ({formatUsd(result.cost)} +{" "}
                      {formatPercent(result.markupPercent, 1)} markup)
                    </>
                  )}
                </p>
              </div>
              <button
                type="button"
                data-markup-copy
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
                  Profit per Unit
                </div>
                <div
                  className="text-lg font-bold font-mono text-emerald-300 mt-1"
                  data-markup-profit
                >
                  {result.valid ? formatUsd(result.unitProfit) : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Price minus unit cost
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Gross Margin %
                </div>
                <div
                  className="text-lg font-bold font-mono text-[var(--neon-cyan)] mt-1"
                  data-markup-margin
                >
                  {result.valid ? formatPercent(result.grossMarginPercent) : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Profit ÷ Selling Price
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {result.quantity > 1
                    ? `Batch Profit (${result.quantity}×)`
                    : "Markup Applied"}
                </div>
                <div className="text-lg font-bold font-mono text-amber-300 mt-1">
                  {!result.valid
                    ? "—"
                    : result.quantity > 1
                      ? formatUsd(result.totalProfit)
                      : formatPercent(result.markupPercent)}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {result.quantity > 1
                    ? `Rev ${formatUsd(result.totalRevenue)}`
                    : "Profit ÷ Unit Cost"}
                </div>
              </div>
            </div>

            {/* Visual Cost vs. Markup Split Bar */}
            {result.valid && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>
                    Cost of Goods:{" "}
                    <strong className="text-amber-300 font-mono">
                      {result.costSharePercent.toFixed(1)}%
                    </strong>
                  </span>
                  <span>
                    Gross Margin Share:{" "}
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

            {/* Built-in Margin vs. Markup Quick Lookup Table */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Margin vs. Markup Quick Chart ({formatUsd(result.cost)} Cost)
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Click any row to apply
                </span>
              </div>
              <div className="overflow-x-auto">
                <table
                  className="w-full text-xs border-collapse"
                  data-markup-comparison-table
                >
                  <thead>
                    <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                      <th className="py-1.5 pr-3">Markup %</th>
                      <th className="py-1.5 pr-3 text-right">Gross Margin %</th>
                      <th className="py-1.5 pr-3 text-right">Multiplier</th>
                      <th className="py-1.5 pr-3 text-right">Selling Price</th>
                      <th className="py-1.5 text-right">Unit Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] font-mono">
                    {result.comparisonRows.map((row) => {
                      const isMatch =
                        result.valid &&
                        Math.abs(result.markupPercent - row.markupPercent) < 0.25;
                      return (
                        <tr
                          key={row.markupPercent}
                          onClick={() => applyMarkupTier(row.markupPercent)}
                          className={`cursor-pointer transition-colors ${
                            isMatch
                              ? "bg-[rgba(0,229,255,0.12)]"
                              : "hover:bg-white/[0.04]"
                          }`}
                        >
                          <td className="py-1.5 pr-3 font-bold text-amber-300">
                            {row.markupPercent}%
                          </td>
                          <td className="py-1.5 pr-3 text-right font-semibold text-[var(--neon-cyan)]">
                            {formatPercent(row.grossMarginPercent)}
                          </td>
                          <td className="py-1.5 pr-3 text-right text-[var(--text-secondary)]">
                            {row.multiplier.toFixed(2)}×
                          </td>
                          <td className="py-1.5 pr-3 text-right text-[var(--text-primary)]">
                            {formatUsd(row.sellingPrice)}
                          </td>
                          <td className="py-1.5 text-right text-emerald-300">
                            {formatUsd(row.unitProfit)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1 border-t border-white/10">
              {MARKUP_DISCLAIMER}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

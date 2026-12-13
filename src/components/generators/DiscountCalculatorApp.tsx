"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_DISCOUNT_INPUT,
  DISCOUNT_DISCLAIMER,
  DISCOUNT_PRESETS,
  DiscountType,
  QUICK_EXTRA_PERCENT_CHIPS,
  QUICK_FIXED_CHIPS,
  QUICK_PERCENT_CHIPS,
  QUICK_PRICE_CHIPS,
  QUICK_TAX_CHIPS,
  buildQuickDiscountTable,
  calculateDiscount,
  formatDiscountSummary,
  formatDiscountUsd,
  formatPercent,
} from "@/lib/generators/discountCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parts = cleaned.split(".");
  const normalized =
    parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export default function DiscountCalculatorApp() {
  const [priceInput, setPriceInput] = useState<string>(
    String(DEFAULT_DISCOUNT_INPUT.originalPrice),
  );
  const [discountType, setDiscountType] = useState<DiscountType>(
    DEFAULT_DISCOUNT_INPUT.discountType,
  );
  const [discountInput, setDiscountInput] = useState<string>(
    String(DEFAULT_DISCOUNT_INPUT.discountValue),
  );
  const [enableStackable, setEnableStackable] = useState<boolean>(
    DEFAULT_DISCOUNT_INPUT.enableStackable,
  );
  const [extraDiscountInput, setExtraDiscountInput] = useState<string>(
    String(DEFAULT_DISCOUNT_INPUT.extraDiscountPercent),
  );
  const [salesTaxInput, setSalesTaxInput] = useState<string>(
    String(DEFAULT_DISCOUNT_INPUT.salesTaxPercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>("holiday-25");
  const [copied, setCopied] = useState<boolean>(false);

  const parsedOriginalPrice = parseNonNegative(priceInput);
  const parsedTaxRate = parseNonNegative(salesTaxInput);

  const result = useMemo(
    () =>
      calculateDiscount({
        originalPrice: parsedOriginalPrice,
        discountType,
        discountValue: parseNonNegative(discountInput),
        enableStackable,
        extraDiscountPercent: parseNonNegative(extraDiscountInput),
        salesTaxPercent: parsedTaxRate,
      }),
    [
      parsedOriginalPrice,
      discountType,
      discountInput,
      enableStackable,
      extraDiscountInput,
      parsedTaxRate,
    ],
  );

  const quickTableRows = useMemo(
    () => buildQuickDiscountTable(parsedOriginalPrice, parsedTaxRate),
    [parsedOriginalPrice, parsedTaxRate],
  );

  const handlePreset = (presetId: string) => {
    const preset = DISCOUNT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setPriceInput(String(preset.input.originalPrice));
    setDiscountType(preset.input.discountType);
    setDiscountInput(String(preset.input.discountValue));
    setEnableStackable(preset.input.enableStackable);
    setExtraDiscountInput(String(preset.input.extraDiscountPercent));
    setSalesTaxInput(String(preset.input.salesTaxPercent));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "discount-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setPriceInput(String(DEFAULT_DISCOUNT_INPUT.originalPrice));
    setDiscountType(DEFAULT_DISCOUNT_INPUT.discountType);
    setDiscountInput(String(DEFAULT_DISCOUNT_INPUT.discountValue));
    setEnableStackable(DEFAULT_DISCOUNT_INPUT.enableStackable);
    setExtraDiscountInput(String(DEFAULT_DISCOUNT_INPUT.extraDiscountPercent));
    setSalesTaxInput(String(DEFAULT_DISCOUNT_INPUT.salesTaxPercent));
    setActivePreset("holiday-25");
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const summary = formatDiscountSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "discount-calculator",
      discountType,
      stackable: enableStackable,
    });
    track("generate_success", {
      generator: "discount-calculator",
      action: "copy_summary",
    });
  };

  // Pure SVG You Pay vs Primary Discount vs Stackable Extra Discount bar
  const svgW = 600;
  const svgH = 38;
  const payW = (result.paySharePercent / 100) * svgW;
  const primaryW = (result.primarySavingsSharePercent / 100) * svgW;
  const extraW = Math.max(0, svgW - payW - primaryW);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-discount-calculator-app
    >
      {/* 4 Practical Holiday & Shopping Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick Shopping Examples</span>
          <button
            type="button"
            data-discount-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {DISCOUNT_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-discount-preset={preset.id}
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

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4 min-w-0">
          {/* Original Price */}
          <div className="space-y-1.5">
            <label htmlFor="discount-original-price" className="control-label block">
              Original Price ($)
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="discount-original-price"
                data-discount-original-price
                type="text"
                inputMode="decimal"
                value={priceInput}
                onChange={(e) => {
                  setPriceInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "discount-calculator",
                    action: "price_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {QUICK_PRICE_CHIPS.map((price) => (
                <button
                  key={price}
                  type="button"
                  data-discount-price-chip={price}
                  onClick={() => {
                    setPriceInput(String(price));
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "discount-calculator",
                      action: "price_chip",
                      price,
                    });
                  }}
                  className={`rounded-lg py-1.5 text-xs font-bold tabular-nums border transition-all ${
                    parsedOriginalPrice === price
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  ${price}
                </button>
              ))}
            </div>
          </div>

          {/* Discount Type Switcher (% Off vs $ Fixed Off) */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <span className="control-label block">Discount Type</span>
            <div
              role="group"
              aria-label="Discount type"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
            >
              <button
                type="button"
                data-discount-type="percent"
                aria-pressed={discountType === "percent"}
                onClick={() => {
                  setDiscountType("percent");
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "discount-calculator",
                    action: "type_switch",
                    type: "percent",
                  });
                }}
                className={`rounded-lg py-2 text-xs font-bold transition-all ${
                  discountType === "percent"
                    ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                % Off (Percent)
              </button>
              <button
                type="button"
                data-discount-type="fixed"
                aria-pressed={discountType === "fixed"}
                onClick={() => {
                  setDiscountType("fixed");
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "discount-calculator",
                    action: "type_switch",
                    type: "fixed",
                  });
                }}
                className={`rounded-lg py-2 text-xs font-bold transition-all ${
                  discountType === "fixed"
                    ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                $ Fixed Amount Off
              </button>
            </div>
          </div>

          {/* Primary Discount Value */}
          <div className="space-y-1.5">
            <label htmlFor="discount-primary-value" className="control-label block">
              {discountType === "percent" ? "Primary Discount (%)" : "Fixed Coupon Off ($)"}
            </label>
            <div className="relative">
              {discountType === "fixed" && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
                >
                  $
                </span>
              )}
              <input
                id="discount-primary-value"
                data-discount-primary-value
                type="text"
                inputMode="decimal"
                value={discountInput}
                onChange={(e) => {
                  setDiscountInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "discount-calculator",
                    action: "primary_change",
                  });
                }}
                className={`w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)] ${
                  discountType === "fixed" ? "pl-8 pr-4" : "pl-4 pr-9"
                }`}
              />
              {discountType === "percent" && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
                >
                  %
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(discountType === "percent"
                ? QUICK_PERCENT_CHIPS
                : QUICK_FIXED_CHIPS
              ).map((val) => {
                const selected = parseNonNegative(discountInput) === val;
                return (
                  <button
                    key={val}
                    type="button"
                    data-discount-primary-chip={val}
                    onClick={() => {
                      setDiscountInput(String(val));
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "discount-calculator",
                        action: "primary_chip",
                        value: val,
                      });
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums border transition-all ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {discountType === "percent" ? `${val}%` : `$${val}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stackable Extra % Off Toggle + Input */}
          <div className="space-y-2.5 pt-2 border-t border-white/10">
            <label className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3.5 py-2.5 cursor-pointer select-none">
              <div className="min-w-0">
                <span className="text-xs sm:text-sm font-bold text-emerald-300 block">
                  Stackable Extra % Off
                </span>
                <span className="text-[11px] text-[var(--text-muted)] block">
                  Apply an extra coupon to the already-reduced price
                </span>
              </div>
              <input
                type="checkbox"
                data-discount-stackable-toggle
                checked={enableStackable}
                onChange={(e) => {
                  setEnableStackable(e.target.checked);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "discount-calculator",
                    action: "toggle_stackable",
                    enabled: e.target.checked,
                  });
                }}
                className="h-5 w-5 accent-emerald-400 rounded shrink-0 cursor-pointer"
              />
            </label>

            {enableStackable && (
              <div className="space-y-2 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="discount-extra-percent"
                    className="control-label text-emerald-300"
                  >
                    Extra Coupon (% Off)
                  </label>
                  <span className="text-[11px] tabular-nums text-emerald-200/80">
                    Applied after 1st discount
                  </span>
                </div>
                <div className="relative">
                  <input
                    id="discount-extra-percent"
                    data-discount-extra-percent
                    type="text"
                    inputMode="decimal"
                    value={extraDiscountInput}
                    onChange={(e) => {
                      setExtraDiscountInput(e.target.value);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "discount-calculator",
                        action: "extra_change",
                      });
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-emerald-400/30 pl-4 pr-9 py-2 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-emerald-400"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-emerald-300"
                  >
                    %
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {QUICK_EXTRA_PERCENT_CHIPS.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      data-discount-extra-chip={pct}
                      onClick={() => {
                        setExtraDiscountInput(String(pct));
                        setActivePreset(null);
                        setCopied(false);
                        track("generate_success", {
                          generator: "discount-calculator",
                          action: "extra_chip",
                          percent: pct,
                        });
                      }}
                      className={`rounded-lg py-1 text-xs font-bold tabular-nums border transition-all ${
                        parseNonNegative(extraDiscountInput) === pct
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                          : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      +{pct}%
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Optional Sales Tax (%) */}
          <div className="space-y-1.5 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="discount-sales-tax" className="control-label">
                Optional Sales Tax (%)
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                Applied after discount
              </span>
            </div>
            <div className="relative">
              <input
                id="discount-sales-tax"
                data-discount-sales-tax
                type="text"
                inputMode="decimal"
                value={salesTaxInput}
                onChange={(e) => {
                  setSalesTaxInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "discount-calculator",
                    action: "tax_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-4 pr-9 py-2 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                %
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {QUICK_TAX_CHIPS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  data-discount-tax-chip={rate}
                  onClick={() => {
                    setSalesTaxInput(String(rate));
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "discount-calculator",
                      action: "tax_chip",
                      rate,
                    });
                  }}
                  className={`rounded-lg py-1 text-xs font-bold tabular-nums border transition-all ${
                    parsedTaxRate === rate
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {rate}%
                </button>
              ))}
            </div>
          </div>

          {/* 1-Click Copy Summary */}
          <button
            type="button"
            data-discount-copy
            disabled={!result.valid}
            onClick={handleCopySummary}
            className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {copied ? "✓ Copied Summary!" : "Copy Summary"}
          </button>
        </div>

        {/* Right: Hero Results + Breakdown + SVG Bar + Quick Cheat Sheet */}
        <div
          className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0"
          aria-live="polite"
        >
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.07)] p-4 min-w-0">
              <span className="text-[11px] uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                Final Price
              </span>
              <p
                data-discount-final-price
                className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--text-primary)] truncate"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatDiscountUsd(result.finalPrice)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5 truncate">
                {result.salesTaxPercent > 0
                  ? `Incl. ${formatDiscountUsd(result.salesTaxAmount)} tax`
                  : "Before sales tax"}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.07] p-4 min-w-0">
              <span className="text-[11px] uppercase tracking-widest text-emerald-300 font-bold">
                Total You Save
              </span>
              <p
                data-discount-total-savings
                className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-emerald-300 truncate"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatDiscountUsd(result.totalSavings)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5 truncate">
                Off {formatDiscountUsd(result.originalPrice)} list
              </p>
            </div>

            <div className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] p-4 min-w-0">
              <span className="text-[11px] uppercase tracking-widest text-amber-300 font-bold">
                Effective Off
              </span>
              <p
                data-discount-effective-pct
                className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-amber-300 truncate"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatPercent(result.effectiveDiscountPercent)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5 truncate">
                {result.naiveCombinedPercent !== null
                  ? `Not ${formatPercent(result.naiveCombinedPercent)} additive`
                  : discountType === "fixed"
                    ? "Exact % saved"
                    : "Single discount"}
              </p>
            </div>
          </div>

          {/* Stackable Coupon Explanation Banner (when enabled) */}
          {result.enableStackable && (
            <div
              data-discount-stackable-callout
              className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] px-4 py-3 text-xs text-[var(--text-secondary)] space-y-1"
            >
              <p className="font-bold text-emerald-300">
                Stackable Coupon Math (Sequential, Not Simple Addition)
              </p>
              <p className="tabular-nums">
                Step 1:{" "}
                <strong className="text-[var(--text-primary)]">
                  {formatDiscountUsd(result.originalPrice)}
                </strong>{" "}
                − {formatDiscountUsd(result.primarySavings)} ={" "}
                <strong className="text-[var(--text-primary)]">
                  {formatDiscountUsd(result.priceAfterPrimary)}
                </strong>
                . Step 2: Extra {formatPercent(result.extraDiscountPercent)} off{" "}
                {formatDiscountUsd(result.priceAfterPrimary)} saves another{" "}
                <strong className="text-emerald-300">
                  {formatDiscountUsd(result.extraSavings)}
                </strong>{" "}
                →{" "}
                <strong className="text-amber-300">
                  {formatPercent(result.effectiveDiscountPercent)} effective off
                </strong>
                {result.naiveCombinedPercent !== null && (
                  <>
                    {" "}
                    (not {formatPercent(result.naiveCombinedPercent)}!)
                  </>
                )}
                .
              </p>
            </div>
          )}

          {/* Receipt Breakdown */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-2 text-xs sm:text-sm tabular-nums">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-muted)]">Original List Price</span>
              <span className="font-mono font-bold text-[var(--text-primary)]">
                {formatDiscountUsd(result.originalPrice)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-muted)]">
                Primary Discount (
                {result.discountType === "percent"
                  ? `${formatPercent(result.discountValue)} off`
                  : `$${result.discountValue.toFixed(2)} off`}
                )
              </span>
              <span className="font-mono font-bold text-emerald-300">
                −{formatDiscountUsd(result.primarySavings)}
              </span>
            </div>
            {result.enableStackable && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">
                  Stackable Extra ({formatPercent(result.extraDiscountPercent)} off{" "}
                  {formatDiscountUsd(result.priceAfterPrimary)})
                </span>
                <span className="font-mono font-bold text-emerald-300">
                  −{formatDiscountUsd(result.extraSavings)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
              <span className="text-[var(--text-secondary)] font-semibold">
                Discounted Subtotal
              </span>
              <span
                data-discount-subtotal
                className="font-mono font-bold text-[var(--text-primary)]"
              >
                {formatDiscountUsd(result.discountedSubtotal)}
              </span>
            </div>
            {result.salesTaxPercent > 0 && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">
                    Sales Tax ({formatPercent(result.salesTaxPercent)})
                  </span>
                  <span
                    data-discount-tax-amount
                    className="font-mono font-bold text-amber-300"
                  >
                    +{formatDiscountUsd(result.salesTaxAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>Bonus tax saved because discount is pre-tax</span>
                  <span className="font-mono text-emerald-300">
                    {formatDiscountUsd(result.taxSavedByDiscount)}
                  </span>
                </div>
              </>
            )}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/15 text-sm sm:text-base">
              <span className="font-bold text-[var(--text-primary)]">
                Final Checkout Price
              </span>
              <span className="font-mono font-extrabold text-[var(--neon-cyan)]">
                {formatDiscountUsd(result.finalPrice)}
              </span>
            </div>
          </div>

          {/* Pure SVG Price vs Savings Bar */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                You Pay vs. Total Discount Split
              </span>
              <span className="tabular-nums text-[var(--text-muted)]">
                Pay {formatPercent(result.paySharePercent, 1)} · Save{" "}
                {formatPercent(result.effectiveDiscountPercent, 1)}
              </span>
            </div>
            <div className="w-full overflow-hidden">
              <svg
                data-discount-svg-bar
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Price split: You pay ${formatPercent(result.paySharePercent, 1)} and save ${formatPercent(result.effectiveDiscountPercent, 1)}`}
              >
                <defs>
                  <clipPath id="discount-split-bar-clip">
                    <rect x="0" y="5" width={svgW} height="28" rx="9" ry="9" />
                  </clipPath>
                </defs>
                <g clipPath="url(#discount-split-bar-clip)">
                  <rect x="0" y="5" width={payW} height="28" fill="#00e5ff" fillOpacity="0.9" />
                  <rect x={payW} y="5" width={primaryW} height="28" fill="#10b981" fillOpacity="0.9" />
                  <rect
                    x={payW + primaryW}
                    y="5"
                    width={extraW}
                    height="28"
                    fill="#f59e0b"
                    fillOpacity="0.9"
                  />
                </g>
                {payW >= 95 && (
                  <text
                    x={payW / 2}
                    y="23"
                    textAnchor="middle"
                    fill="#07111c"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    Pay {formatPercent(result.paySharePercent, 0)}
                  </text>
                )}
                {primaryW >= 80 && (
                  <text
                    x={payW + primaryW / 2}
                    y="23"
                    textAnchor="middle"
                    fill="#041911"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    −{formatPercent(result.primarySavingsSharePercent, 0)}
                  </text>
                )}
                {extraW >= 65 && (
                  <text
                    x={payW + primaryW + extraW / 2}
                    y="23"
                    textAnchor="middle"
                    fill="#1a1103"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    Extra
                  </text>
                )}
              </svg>
            </div>
          </div>

          {/* Live Quick Discount Cheat Sheet (10% - 50% on current Original Price) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="text-sm sm:text-base font-bold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Quick Discount Table for {formatDiscountUsd(result.originalPrice)}
              </h2>
              <span className="text-[11px] text-[var(--text-muted)]">
                Click any row to apply
              </span>
            </div>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table
                data-discount-quick-table
                className="w-full text-xs sm:text-sm border-collapse"
              >
                <thead className="bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
                  <tr>
                    <th className="py-2 px-3 font-semibold whitespace-nowrap">
                      % Off
                    </th>
                    <th className="py-2 px-3 font-semibold text-right whitespace-nowrap">
                      You Save
                    </th>
                    <th className="py-2 px-3 font-semibold text-right whitespace-nowrap">
                      Sale Price
                    </th>
                    {result.salesTaxPercent > 0 && (
                      <th className="py-2 px-3 font-semibold text-right whitespace-nowrap">
                        With {formatPercent(result.salesTaxPercent)} Tax
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] tabular-nums">
                  {quickTableRows.map((row) => {
                    const isSelected =
                      discountType === "percent" &&
                      !enableStackable &&
                      result.discountValue === row.percent;
                    return (
                      <tr
                        key={row.percent}
                        data-discount-quick-row={row.percent}
                        onClick={() => {
                          setDiscountType("percent");
                          setDiscountInput(String(row.percent));
                          setEnableStackable(false);
                          setActivePreset(null);
                          setCopied(false);
                          track("generate_success", {
                            generator: "discount-calculator",
                            action: "quick_table_click",
                            percent: row.percent,
                          });
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[rgba(0,229,255,0.1)]"
                            : "hover:bg-white/[0.04]"
                        }`}
                      >
                        <td className="py-2 px-3 font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                          {row.percent}% off
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-emerald-300 whitespace-nowrap">
                          −{formatDiscountUsd(row.savings)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                          {formatDiscountUsd(row.salePrice)}
                        </td>
                        {result.salesTaxPercent > 0 && (
                          <td className="py-2 px-3 text-right font-mono font-bold text-amber-300 whitespace-nowrap">
                            {formatDiscountUsd(row.finalWithTax)}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Disclaimer */}
          <div
            data-discount-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{DISCOUNT_DISCLAIMER}</strong>{" "}
            Store coupon stacking order, minimum spend exclusions, and local tax
            rounding rules may vary at checkout.
          </div>
        </div>
      </div>
    </section>
  );
}

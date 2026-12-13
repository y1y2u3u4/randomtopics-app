"use client";

import { useMemo, useState } from "react";
import {
  BILL_PRESETS,
  DEFAULT_BILL_AMOUNT,
  DEFAULT_PEOPLE,
  DEFAULT_TIP_PERCENT,
  MAX_PEOPLE,
  MIN_PEOPLE,
  TIP_PERCENT_PRESETS,
  calculateTipSplit,
  clampPeople,
  clampTipPercent,
  formatPercent,
  formatSplitSummary,
  formatUsd,
} from "@/lib/generators/tipCalculator";
import { track } from "@/lib/track";

function parseNumericInput(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export default function TipCalculatorApp() {
  const [billInput, setBillInput] = useState<string>(String(DEFAULT_BILL_AMOUNT));
  const [taxInput, setTaxInput] = useState<string>("");
  const [tipPercent, setTipPercent] = useState<number>(DEFAULT_TIP_PERCENT);
  const [customTipInput, setCustomTipInput] = useState<string>(String(DEFAULT_TIP_PERCENT));
  const [people, setPeople] = useState<number>(DEFAULT_PEOPLE);
  const [roundUpPerPerson, setRoundUpPerPerson] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const billAmount = useMemo(() => parseNumericInput(billInput), [billInput]);
  const taxAmount = useMemo(() => parseNumericInput(taxInput), [taxInput]);

  const result = useMemo(
    () =>
      calculateTipSplit({
        billAmount,
        taxAmount,
        tipPercent,
        people,
        roundUpPerPerson,
      }),
    [billAmount, taxAmount, tipPercent, people, roundUpPerPerson],
  );

  const handleBillPreset = (amount: number, presetId: string) => {
    setBillInput(String(amount));
    setCopied(false);
    track("generate_success", {
      generator: "tip-calculator",
      action: "bill_preset",
      preset: presetId,
    });
  };

  const handleBillChange = (next: string) => {
    setBillInput(next);
    setCopied(false);
    track("generate_success", {
      generator: "tip-calculator",
      action: "bill_change",
    });
  };

  const handleTaxChange = (next: string) => {
    setTaxInput(next);
    setCopied(false);
    track("generate_success", {
      generator: "tip-calculator",
      action: "tax_change",
    });
  };

  const handleTipPreset = (pct: number) => {
    setTipPercent(pct);
    setCustomTipInput(String(pct));
    setCopied(false);
    track("generate_success", {
      generator: "tip-calculator",
      action: "tip_preset",
      tip_percent: pct,
    });
  };

  const handleCustomTipChange = (raw: string) => {
    setCustomTipInput(raw);
    const parsed = clampTipPercent(parseNumericInput(raw));
    setTipPercent(parsed);
    setCopied(false);
    track("generate_success", {
      generator: "tip-calculator",
      action: "tip_custom",
    });
  };

  const handleSliderChange = (next: number) => {
    const clamped = clampTipPercent(next);
    setTipPercent(clamped);
    setCustomTipInput(String(clamped));
    setCopied(false);
    track("generate_success", {
      generator: "tip-calculator",
      action: "tip_slider",
    });
  };

  const handlePeopleChange = (next: number) => {
    const clamped = clampPeople(next);
    setPeople(clamped);
    setCopied(false);
    track("generate_success", {
      generator: "tip-calculator",
      action: "split_change",
      people: clamped,
    });
  };

  const handleRoundUpToggle = () => {
    const next = !roundUpPerPerson;
    setRoundUpPerPerson(next);
    setCopied(false);
    track("generate_success", {
      generator: "tip-calculator",
      action: "round_up_toggle",
      enabled: next,
    });
  };

  const handleReset = () => {
    setBillInput(String(DEFAULT_BILL_AMOUNT));
    setTaxInput("");
    setTipPercent(DEFAULT_TIP_PERCENT);
    setCustomTipInput(String(DEFAULT_TIP_PERCENT));
    setPeople(DEFAULT_PEOPLE);
    setRoundUpPerPerson(false);
    setCopied(false);
  };

  const handleCopySplitSummary = async () => {
    const summary = formatSplitSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "tip-calculator",
      action: "copy_split_summary",
    });
    track("generate_success", {
      generator: "tip-calculator",
      action: "copy_split_summary",
    });
  };

  const sliderValue = Math.min(50, Math.max(0, tipPercent));

  return (
    <section
      className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 space-y-6"
      data-tip-calculator-app
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ── Left Column: Controls ── */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Bill Amount + Quick Presets */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="tip-bill-input" className="control-label">
                Bill Amount (Pre-Tax Subtotal)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BILL_PRESETS.map((preset) => {
                  const isActive = Math.abs(billAmount - preset.amount) < 0.001;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-bill-preset={preset.amount}
                      aria-pressed={isActive}
                      onClick={() => handleBillPreset(preset.amount, preset.id)}
                      className={`category-tag text-xs font-semibold ${
                        isActive ? "active" : ""
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-[var(--neon-cyan)]"
              >
                $
              </span>
              <input
                id="tip-bill-input"
                data-bill-input
                type="text"
                inputMode="decimal"
                placeholder="85.00"
                value={billInput}
                onChange={(e) => handleBillChange(e.target.value)}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-9 pr-4 py-3 text-xl font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Tip Percentage Presets + Slider + Custom Input */}
          <div className="space-y-3 pt-3 border-t border-white/[0.06]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="tip-custom-input" className="control-label">
                Tip Percentage
              </label>
              <span className="text-xs text-[var(--text-muted)]">
                Standard US dining: <strong className="text-[var(--neon-cyan)]">18%–20%</strong>
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {TIP_PERCENT_PRESETS.map((pct) => {
                const isActive = Math.abs(tipPercent - pct) < 0.001;
                return (
                  <button
                    key={pct}
                    type="button"
                    data-tip-preset={pct}
                    aria-pressed={isActive}
                    onClick={() => handleTipPreset(pct)}
                    className={`rounded-xl py-2.5 text-sm font-bold tabular-nums border transition-all ${
                      isActive
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)] shadow-[0_0_16px_rgba(0,229,255,0.2)]"
                        : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {pct}%
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <input
                type="range"
                data-tip-slider
                aria-label="Custom tip percentage slider"
                min={0}
                max={50}
                step={0.5}
                value={sliderValue}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                className="flex-1 accent-[var(--neon-cyan)] cursor-pointer min-w-0"
              />
              <div className="relative w-24 shrink-0">
                <input
                  id="tip-custom-input"
                  data-tip-custom-input
                  type="text"
                  inputMode="decimal"
                  aria-label="Custom tip percentage"
                  value={customTipInput}
                  onChange={(e) => handleCustomTipChange(e.target.value)}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3 pr-7 py-2 text-sm font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-muted)]"
                >
                  %
                </span>
              </div>
            </div>
          </div>

          {/* Split Between People (1–20) */}
          <div className="space-y-2.5 pt-3 border-t border-white/[0.06]">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="tip-people-input" className="control-label">
                Split Between People (1–20)
              </label>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {people === 1 ? "Solo bill" : `${people}-way even split`}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                data-people-dec
                aria-label="Decrease number of people"
                disabled={people <= MIN_PEOPLE}
                onClick={() => handlePeopleChange(people - 1)}
                className="h-11 w-11 shrink-0 rounded-xl border border-white/15 bg-white/[0.04] text-lg font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              >
                −
              </button>
              <input
                id="tip-people-input"
                data-people-input
                type="number"
                min={MIN_PEOPLE}
                max={MAX_PEOPLE}
                value={people}
                onChange={(e) => handlePeopleChange(Number(e.target.value))}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <button
                type="button"
                data-people-inc
                aria-label="Increase number of people"
                disabled={people >= MAX_PEOPLE}
                onClick={() => handlePeopleChange(people + 1)}
                className="h-11 w-11 shrink-0 rounded-xl border border-white/15 bg-white/[0.04] text-lg font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Optional Tax Amount (Pre-Tax Tip Rule) + Round Up Per Person */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-white/[0.06]">
            <div className="space-y-1.5 min-w-0">
              <label htmlFor="tip-tax-input" className="control-label block">
                Tax Amount (Optional)
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  $
                </span>
                <input
                  id="tip-tax-input"
                  data-tax-input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00 (tip stays pre-tax)"
                  value={taxInput}
                  onChange={(e) => handleTaxChange(e.target.value)}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-sm font-semibold tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[var(--neon-pink)]"
                />
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Tip is calculated on pre-tax subtotal only.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.025] p-3.5 gap-2 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    Round Up Per Person
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Clean whole dollars for Venmo or cash
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={roundUpPerPerson}
                  aria-label="Round up per person to nearest whole dollar"
                  data-round-up-toggle
                  onClick={handleRoundUpToggle}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                    roundUpPerPerson
                      ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/30"
                      : "border-white/20 bg-white/10"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                      roundUpPerPerson ? "translate-x-5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
              {roundUpPerPerson && (
                <p
                  data-effective-tip-badge
                  className="text-[11px] font-semibold text-[var(--neon-cyan)] tabular-nums"
                >
                  Effective tip: {formatPercent(result.effectiveTipPercent)}
                  {result.roundingExtraTotal > 0.005
                    ? ` (+${formatUsd(result.roundingExtraTotal)} rounded)`
                    : " (already exact $)"}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── Right Column: Live Big Result Cards ── */}
        <div
          className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4 min-w-0"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="control-label">Live Split Breakdown</p>
            <button
              type="button"
              data-tip-reset
              onClick={handleReset}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
            >
              Reset
            </button>
          </div>

          {/* Primary Hero Card: Total Per Person */}
          <div className="rounded-2xl border border-[var(--neon-cyan)]/35 bg-gradient-to-br from-[rgba(0,229,255,0.12)] to-[rgba(255,46,151,0.08)] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--neon-cyan)]">
                Total Per Person
              </span>
              <span className="text-[11px] text-[var(--text-secondary)] tabular-nums">
                {result.people === 1 ? "1 person" : `÷ ${result.people} people`}
              </span>
            </div>
            <p
              data-result-total-per-person
              className="mt-1 text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {formatUsd(result.totalPerPerson)}
            </p>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)] tabular-nums">
              Includes{" "}
              <strong
                data-result-tip-per-person
                className="text-[var(--neon-cyan)]"
              >
                {formatUsd(result.tipPerPerson)}
              </strong>{" "}
              tip per person
            </p>
          </div>

          {/* 3 Secondary Metric Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Tip Amount
              </p>
              <p
                data-result-tip-amount
                className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--neon-cyan)] truncate"
              >
                {formatUsd(result.tipAmount)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                {result.roundUpPerPerson
                  ? `${formatPercent(result.effectiveTipPercent)} effective`
                  : `${formatPercent(result.targetTipPercent)} pre-tax`}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total Bill
              </p>
              <p
                data-result-total-bill
                className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--text-primary)] truncate"
              >
                {formatUsd(result.totalBill)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                {result.taxAmount > 0
                  ? `Incl. ${formatUsd(result.taxAmount)} tax`
                  : "Subtotal + tip"}
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-white/10 bg-white/[0.025] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--text-secondary)]">
                Tip Per Person
              </span>
              <span
                data-result-tip-per-person-card
                className="text-base font-bold tabular-nums text-[var(--neon-pink)]"
              >
                {formatUsd(result.tipPerPerson)}
              </span>
            </div>
          </div>

          {/* Pre-Tax Savings Insight when Tax > 0 */}
          {result.taxAmount > 0 && (
            <div
              data-pretax-savings-note
              className="rounded-xl border border-[var(--neon-cyan)]/25 bg-[rgba(0,229,255,0.06)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]"
            >
              Pre-tax tipping saves{" "}
              <strong className="text-[var(--neon-cyan)] tabular-nums">
                {formatUsd(result.preTaxTipSavings)}
              </strong>{" "}
              compared to tipping on the post-tax receipt ({formatUsd(result.billAmount + result.taxAmount)}).
            </div>
          )}

          {/* 1-Click Copy Split Summary CTA */}
          <button
            type="button"
            data-copy-split-summary
            onClick={handleCopySplitSummary}
            className="btn-neon w-full py-3 px-4 text-sm font-bold flex items-center justify-center gap-2"
          >
            <span>{copied ? "✓ Copied Split Summary!" : "Copy Split Summary (SMS / Venmo)"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

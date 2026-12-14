"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_ROI_INPUT,
  ROI_DISCLAIMER,
  ROI_PRESETS,
  type RoiDurationUnit,
  type RoiInputMode,
  calculateRoi,
  formatRoiSummary,
  formatSignedPercent,
  formatUsd,
} from "@/lib/generators/roiCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function parseSigned(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "-") return 0;
  const parsed = Number.parseFloat(trimmed.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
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

const DURATION_QUICK_CHIPS: ReadonlyArray<{
  label: string;
  duration: number;
  unit: RoiDurationUnit;
}> = [
  { label: "3 mo", duration: 3, unit: "months" },
  { label: "6 mo", duration: 6, unit: "months" },
  { label: "1 yr", duration: 1, unit: "years" },
  { label: "3 yrs", duration: 3, unit: "years" },
  { label: "5 yrs", duration: 5, unit: "years" },
  { label: "10 yrs", duration: 10, unit: "years" },
];

export default function RoiCalculatorApp() {
  const [mode, setMode] = useState<RoiInputMode>(DEFAULT_ROI_INPUT.mode);
  const [initialInput, setInitialInput] = useState<string>(
    String(DEFAULT_ROI_INPUT.initialInvestment),
  );
  const [finalInput, setFinalInput] = useState<string>(
    String(DEFAULT_ROI_INPUT.finalValue),
  );
  const [netGainInput, setNetGainInput] = useState<string>(
    String(DEFAULT_ROI_INPUT.netGain),
  );
  const [durationInput, setDurationInput] = useState<string>(
    String(DEFAULT_ROI_INPUT.duration),
  );
  const [durationUnit, setDurationUnit] = useState<RoiDurationUnit>(
    DEFAULT_ROI_INPUT.durationUnit,
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    ROI_PRESETS[0].id,
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateRoi({
        mode,
        initialInvestment: parseNonNegative(initialInput),
        finalValue: parseNonNegative(finalInput),
        netGain: parseSigned(netGainInput),
        duration: parseNonNegative(durationInput),
        durationUnit,
      }),
    [mode, initialInput, finalInput, netGainInput, durationInput, durationUnit],
  );

  const applyPreset = (presetId: string) => {
    const preset = ROI_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setMode(preset.input.mode);
    setInitialInput(String(preset.input.initialInvestment));
    setFinalInput(String(preset.input.finalValue));
    setNetGainInput(String(preset.input.netGain));
    setDurationInput(String(preset.input.duration));
    setDurationUnit(preset.input.durationUnit);
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "roi-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleModeSwitch = (nextMode: RoiInputMode) => {
    if (nextMode === mode) return;
    if (nextMode === "net-gain" && result.valid) {
      setNetGainInput(Number(result.netGain.toFixed(2)).toString());
    } else if (nextMode === "final-value" && result.valid) {
      setFinalInput(Math.max(0, Number(result.finalValue.toFixed(2))).toString());
    }
    setMode(nextMode);
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "roi-calculator",
      action: "switch_mode",
      mode: nextMode,
    });
  };

  const handleReset = () => {
    applyPreset(ROI_PRESETS[0].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatRoiSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "roi-calculator" });
    track("generate_success", {
      generator: "roi-calculator",
      action: "copy_summary",
    });
  };

  const costBarPct =
    result.valid && result.finalValue > 0
      ? Math.min(100, Math.max(0, (result.initialInvestment / Math.max(result.initialInvestment, result.finalValue)) * 100))
      : 100;
  const gainBarPct = result.valid && !result.isLoss ? Math.max(0, 100 - costBarPct) : 0;

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-roi-app
    >
      {/* 3 Investment Presets: Stocks / Real Estate / Paid Ads */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Investment &amp; Campaign Presets</span>
          <button
            type="button"
            data-roi-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {ROI_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-roi-preset={preset.id}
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
          <div className="space-y-2">
            <span className="control-label block">Return Input Mode</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-roi-mode="final-value"
                aria-pressed={mode === "final-value"}
                onClick={() => handleModeSwitch("final-value")}
                className={`rounded-xl px-3 py-2 text-left border transition-colors ${
                  mode === "final-value"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <div className="text-xs font-bold">Final Value ($)</div>
                <div className="text-[11px] opacity-80">Total exit proceeds</div>
              </button>
              <button
                type="button"
                data-roi-mode="net-gain"
                aria-pressed={mode === "net-gain"}
                onClick={() => handleModeSwitch("net-gain")}
                className={`rounded-xl px-3 py-2 text-left border transition-colors ${
                  mode === "net-gain"
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-100"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <div className="text-xs font-bold">Net Gain ($)</div>
                <div className="text-[11px] opacity-80">Direct profit or loss</div>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="roi-initial" className="control-label block">
              Initial Investment / Cost ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="roi-initial"
                data-roi-input="initialInvestment"
                type="number"
                inputMode="decimal"
                min={0}
                step={500}
                value={initialInput}
                onChange={(e) => {
                  setInitialInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {mode === "final-value" ? (
            <div className="space-y-1.5">
              <label htmlFor="roi-final" className="control-label block">
                Final Value / Returned ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="roi-final"
                  data-roi-input="finalValue"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={500}
                  value={finalInput}
                  onChange={(e) => {
                    setFinalInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="roi-net-gain" className="control-label block">
                Net Profit or Loss ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="roi-net-gain"
                  data-roi-input="netGain"
                  type="number"
                  inputMode="decimal"
                  step={250}
                  value={netGainInput}
                  onChange={(e) => {
                    setNetGainInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>
          )}

          {/* Holding Period with Years / Months toggle */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="roi-duration" className="control-label">
                Holding Period
              </label>
              <div className="inline-flex rounded-lg border border-white/15 overflow-hidden">
                <button
                  type="button"
                  data-roi-unit="years"
                  aria-pressed={durationUnit === "years"}
                  onClick={() => {
                    setDurationUnit("years");
                    setActivePreset(null);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold transition-colors ${
                    durationUnit === "years"
                      ? "bg-[rgba(0,229,255,0.2)] text-[var(--neon-cyan)]"
                      : "bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Years
                </button>
                <button
                  type="button"
                  data-roi-unit="months"
                  aria-pressed={durationUnit === "months"}
                  onClick={() => {
                    setDurationUnit("months");
                    setActivePreset(null);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold transition-colors ${
                    durationUnit === "months"
                      ? "bg-[rgba(0,229,255,0.2)] text-[var(--neon-cyan)]"
                      : "bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Months
                </button>
              </div>
            </div>

            <input
              id="roi-duration"
              data-roi-input="duration"
              type="number"
              inputMode="decimal"
              min={0.1}
              step={durationUnit === "months" ? 1 : 0.5}
              value={durationInput}
              onChange={(e) => {
                setDurationInput(e.target.value);
                setActivePreset(null);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />

            <div className="flex flex-wrap gap-1.5">
              {DURATION_QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    setDurationInput(String(chip.duration));
                    setDurationUnit(chip.unit);
                    setActivePreset(null);
                  }}
                  className="rounded-lg px-2.5 py-1 text-xs font-mono border border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.5)] p-3.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
            <div className="font-semibold text-[var(--text-primary)]">
              Exact Formulas
            </div>
            <p className="font-mono text-[11px] text-[var(--neon-cyan)]">
              Total ROI % = ((Final − Initial) ÷ Initial) × 100
            </p>
            <p className="font-mono text-[11px] text-emerald-300">
              Annualized ROI = ((Final ÷ Initial)^(1 ÷ Years) − 1) × 100
            </p>
          </div>
        </div>

        {/* Right: Results Dashboard */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card p-5 sm:p-6 space-y-5">
            {!result.valid && result.error && (
              <div
                role="alert"
                className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200"
              >
                {result.error}
              </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="control-label block">
                  Total Return on Investment (ROI)
                </span>
                <div
                  className={`text-3xl sm:text-4xl font-extrabold font-mono mt-1 tabular-nums ${
                    result.isLoss ? "text-rose-300" : "text-[var(--neon-cyan)]"
                  }`}
                  data-roi-total
                >
                  {result.valid
                    ? formatSignedPercent(result.totalRoiPercent)
                    : "—"}
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {result.valid
                    ? `${formatUsd(result.initialInvestment)} → ${formatUsd(result.finalValue)} over ${result.holdingYears.toFixed(2)} yrs (${result.investmentMultiple.toFixed(2)}× multiple)`
                    : "Enter investment details to calculate ROI"}
                </p>
              </div>
              <button
                type="button"
                data-roi-copy
                onClick={handleCopySummary}
                disabled={!result.valid}
                className="rounded-xl px-4 py-2 text-xs font-semibold border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.22)] transition-colors disabled:opacity-40"
              >
                {copied ? "Copied Summary ✓" : "Copy Summary"}
              </button>
            </div>

            {/* 3 KPI Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-emerald-300">
                  Annualized ROI
                </div>
                <div
                  className={`text-lg font-bold font-mono mt-1 ${
                    result.isLoss ? "text-rose-300" : "text-emerald-300"
                  }`}
                  data-roi-annualized
                >
                  {result.valid
                    ? formatSignedPercent(result.annualizedRoiPercent)
                    : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Compound annual pace
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Net Profit / Gain
                </div>
                <div
                  className={`text-lg font-bold font-mono mt-1 ${
                    result.isLoss ? "text-rose-300" : "text-[var(--text-primary)]"
                  }`}
                  data-roi-net-gain
                >
                  {result.valid
                    ? `${result.netGain > 0 ? "+" : ""}${formatUsd(result.netGain)}`
                    : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Final minus Initial
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Return Multiple
                </div>
                <div
                  className="text-lg font-bold font-mono text-amber-300 mt-1"
                  data-roi-multiple
                >
                  {result.valid
                    ? `${result.investmentMultiple.toFixed(2)}×`
                    : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {result.valid && result.monthlyEquivalentPercent !== null
                    ? `${formatSignedPercent(result.monthlyEquivalentPercent)} / mo`
                    : "Final ÷ Initial"}
                </div>
              </div>
            </div>

            {/* Capital vs Gain Split Bar */}
            {result.valid && !result.isLoss && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>
                    Initial Principal:{" "}
                    <strong className="font-mono text-amber-300">
                      {formatUsd(result.initialInvestment)}
                    </strong>
                  </span>
                  <span>
                    Net Profit:{" "}
                    <strong className="font-mono text-emerald-300">
                      +{formatUsd(result.netGain)}
                    </strong>
                  </span>
                </div>
                <div className="h-3 rounded-full overflow-hidden bg-white/10 flex">
                  <div
                    className="bg-amber-400 h-full transition-all"
                    style={{ width: `${costBarPct}%` }}
                  />
                  <div
                    className="bg-emerald-400 h-full transition-all"
                    style={{ width: `${gainBarPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Holding-Period Annualized Sensitivity Table */}
            {result.valid && result.horizonTable.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Same {formatSignedPercent(result.totalRoiPercent)} Total ROI Across Holding Periods
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Why time matters
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table
                    className="w-full text-xs border-collapse tabular-nums"
                    data-roi-horizon-table
                  >
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-1.5 pr-3">Holding Period</th>
                        <th className="py-1.5 pr-3 text-right">Total ROI</th>
                        <th className="py-1.5 text-right">Annualized ROI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      {result.horizonTable.map((row) => (
                        <tr
                          key={row.label}
                          className={
                            row.isCurrent ? "bg-[rgba(0,229,255,0.12)]" : ""
                          }
                        >
                          <td className="py-1.5 pr-3 font-semibold text-[var(--text-primary)]">
                            {row.label}
                            {row.isCurrent ? " (Current)" : ""}
                          </td>
                          <td className="py-1.5 pr-3 text-right text-[var(--text-secondary)]">
                            {formatSignedPercent(result.totalRoiPercent)}
                          </td>
                          <td
                            className={`py-1.5 text-right font-bold ${
                              result.isLoss
                                ? "text-rose-300"
                                : "text-emerald-300"
                            }`}
                          >
                            {formatSignedPercent(row.annualizedRoiPercent)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1 border-t border-white/10">
              {ROI_DISCLAIMER}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

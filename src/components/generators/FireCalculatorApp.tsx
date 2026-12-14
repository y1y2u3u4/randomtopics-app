"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_FIRE_INPUT,
  FIRE_DISCLAIMER,
  FIRE_PRESETS,
  type FireTierSummary,
  buildFireCsv,
  calculateFire,
  formatCompactUsd,
  formatFireSummary,
  formatPercent,
  formatUsd,
} from "@/lib/generators/fireCalculator";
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

const RETURN_CHIPS = [5, 6, 7, 8, 9];
const SWR_CHIPS = [3.5, 4, 4.5, 5];

function TierCard({
  tier,
  accentClass,
  borderClass,
  bgClass,
  testId,
}: {
  tier: FireTierSummary;
  accentClass: string;
  borderClass: string;
  bgClass: string;
  testId: string;
}) {
  return (
    <div
      data-fire-tier={testId}
      className={`rounded-2xl border ${borderClass} ${bgClass} p-4 space-y-2 tabular-nums`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs uppercase tracking-wider font-bold ${accentClass}`}>
          {tier.label}
        </span>
        <span className="text-[11px] font-mono text-[var(--text-muted)]">
          {formatUsd(tier.monthlyIncomeTarget, 0)}/mo
        </span>
      </div>
      <div className="text-xl sm:text-2xl font-extrabold font-mono text-[var(--text-primary)]">
        {formatUsd(tier.targetNumber, 0)}
      </div>
      <div className="text-xs text-[var(--text-secondary)]">
        {tier.alreadyReached ? (
          <span className="text-emerald-300 font-semibold">
            Reached now (0 yrs)
          </span>
        ) : tier.reachable && tier.yearsRemaining !== null && tier.targetAge !== null ? (
          <>
            Age{" "}
            <strong className={`font-mono ${accentClass}`}>
              {tier.targetAge.toFixed(1)}
            </strong>{" "}
            ·{" "}
            <strong className="font-mono text-[var(--text-primary)]">
              {tier.yearsRemaining.toFixed(1)} yrs
            </strong>{" "}
            left
          </>
        ) : (
          <span className="text-amber-300">70+ yrs (raise savings)</span>
        )}
      </div>
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-[var(--neon-cyan)] transition-all"
          style={{ width: `${Math.min(100, Math.max(2, tier.progressPercent))}%` }}
        />
      </div>
      <div className="text-[11px] font-mono text-[var(--text-muted)]">
        {tier.progressPercent.toFixed(1)}% funded today
      </div>
    </div>
  );
}

export default function FireCalculatorApp() {
  const [ageInput, setAgeInput] = useState<string>(
    String(DEFAULT_FIRE_INPUT.currentAge),
  );
  const [spendingInput, setSpendingInput] = useState<string>(
    String(DEFAULT_FIRE_INPUT.annualSpending),
  );
  const [savingsInput, setSavingsInput] = useState<string>(
    String(DEFAULT_FIRE_INPUT.annualSavings),
  );
  const [assetsInput, setAssetsInput] = useState<string>(
    String(DEFAULT_FIRE_INPUT.currentInvestedAssets),
  );
  const [returnInput, setReturnInput] = useState<string>(
    String(DEFAULT_FIRE_INPUT.expectedReturnPercent),
  );
  const [swrInput, setSwrInput] = useState<string>(
    String(DEFAULT_FIRE_INPUT.withdrawalRatePercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    FIRE_PRESETS[0].id,
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateFire({
        currentAge: parseNonNegative(ageInput),
        annualSpending: parseNonNegative(spendingInput),
        annualSavings: parseNonNegative(savingsInput),
        currentInvestedAssets: parseNonNegative(assetsInput),
        expectedReturnPercent: parseNonNegative(returnInput),
        withdrawalRatePercent: parseNonNegative(swrInput),
      }),
    [ageInput, spendingInput, savingsInput, assetsInput, returnInput, swrInput],
  );

  const applyPreset = (presetId: string) => {
    const preset = FIRE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setAgeInput(String(preset.input.currentAge));
    setSpendingInput(String(preset.input.annualSpending));
    setSavingsInput(String(preset.input.annualSavings));
    setAssetsInput(String(preset.input.currentInvestedAssets));
    setReturnInput(String(preset.input.expectedReturnPercent));
    setSwrInput(String(preset.input.withdrawalRatePercent));
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "fire-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    applyPreset(FIRE_PRESETS[0].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatFireSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "fire-calculator" });
    track("generate_success", {
      generator: "fire-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildFireCsv(result);
    if (!csv) return;
    triggerCsvDownload(csv, "fire-retirement-projection.csv");
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "fire-calculator",
      action: "export_csv",
    });
  };

  // Pure SVG trajectory chart (fixed viewBox for 0 CLS)
  const chartW = 560;
  const chartH = 225;
  const padL = 62;
  const padR = 18;
  const padT = 16;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const chartPoints = useMemo(() => {
    if (!result.valid || result.schedule.length === 0) return [];
    return [
      { age: result.currentAge, balance: result.currentInvestedAssets },
      ...result.schedule.map((r) => ({ age: r.age, balance: r.endingBalance })),
    ];
  }, [result]);

  const minAge = result.valid ? result.currentAge : 32;
  const maxAge =
    chartPoints.length > 0 ? chartPoints[chartPoints.length - 1].age : 62;
  const ageSpan = Math.max(1, maxAge - minAge);
  const maxVal = Math.max(
    100000,
    result.fat.targetNumber * 1.05,
    ...chartPoints.map((p) => p.balance),
  );

  const xForAge = (age: number) => padL + ((age - minAge) / ageSpan) * plotW;
  const yForVal = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const curvePath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForAge(pt.age).toFixed(1)},${yForVal(pt.balance).toFixed(1)}`,
    )
    .join(" ");

  const areaPath =
    chartPoints.length > 1
      ? `${curvePath} L${xForAge(chartPoints[chartPoints.length - 1].age).toFixed(1)},${(padT + plotH).toFixed(1)} L${xForAge(chartPoints[0].age).toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : "";

  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-fire-app
    >
      {/* 3 US FIRE Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US FIRE Early Retirement Presets</span>
          <button
            type="button"
            data-fire-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {FIRE_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-fire-preset={preset.id}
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
            FIRE Plan Inputs
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="fire-age" className="control-label block">
                Current Age
              </label>
              <input
                id="fire-age"
                data-fire-input="currentAge"
                type="number"
                inputMode="numeric"
                min={16}
                max={90}
                value={ageInput}
                onChange={(e) => {
                  setAgeInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="fire-assets" className="control-label block">
                Invested Assets ($)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="fire-assets"
                  data-fire-input="currentInvestedAssets"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={10000}
                  value={assetsInput}
                  onChange={(e) => {
                    setAssetsInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="fire-spending" className="control-label block">
                Annual Spending ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="fire-spending"
                  data-fire-input="annualSpending"
                  type="number"
                  inputMode="decimal"
                  min={1000}
                  step={2500}
                  value={spendingInput}
                  onChange={(e) => {
                    setSpendingInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="fire-savings" className="control-label block">
                Annual Savings ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="fire-savings"
                  data-fire-input="annualSavings"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={2500}
                  value={savingsInput}
                  onChange={(e) => {
                    setSavingsInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          {/* Expected Return */}
          <div className="space-y-1.5">
            <label htmlFor="fire-return" className="control-label block">
              Expected Annual Return (%)
            </label>
            <input
              id="fire-return"
              data-fire-input="expectedReturnPercent"
              type="number"
              inputMode="decimal"
              min={0}
              max={25}
              step={0.5}
              value={returnInput}
              onChange={(e) => {
                setReturnInput(e.target.value);
                setActivePreset(null);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {RETURN_CHIPS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => {
                    setReturnInput(String(rate));
                    setActivePreset(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-colors ${
                    parseNonNegative(returnInput) === rate
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  {rate}%
                </button>
              ))}
            </div>
          </div>

          {/* Safe Withdrawal Rate */}
          <div className="space-y-1.5">
            <label htmlFor="fire-swr" className="control-label block">
              Safe Withdrawal Rate (Default 4% Rule)
            </label>
            <input
              id="fire-swr"
              data-fire-input="withdrawalRatePercent"
              type="number"
              inputMode="decimal"
              min={1}
              max={10}
              step={0.25}
              value={swrInput}
              onChange={(e) => {
                setSwrInput(e.target.value);
                setActivePreset(null);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {SWR_CHIPS.map((swr) => (
                <button
                  key={swr}
                  type="button"
                  onClick={() => {
                    setSwrInput(String(swr));
                    setActivePreset(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-colors ${
                    parseNonNegative(swrInput) === swr
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  {swr}% ({(100 / swr).toFixed(1)}×)
                </button>
              ))}
            </div>
          </div>

          {/* Implied Savings Rate Summary */}
          {result.valid && (
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.5)] p-3.5 flex items-center justify-between text-xs tabular-nums">
              <span className="text-[var(--text-secondary)]">
                Implied Savings Rate
              </span>
              <span className="font-mono font-bold text-[var(--neon-cyan)]">
                {formatPercent(result.impliedSavingsRatePercent)} ·{" "}
                {result.spendingMultiplier}× Rule
              </span>
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4">
          {!result.valid ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
            >
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero Regular FIRE Banner + Actions */}
              <div className="glass-card p-5 sm:p-6 space-y-4 tabular-nums">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="control-label">
                      Your Regular FIRE Target ({result.withdrawalRatePercent}% Rule)
                    </span>
                    <div
                      className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--neon-cyan)] mt-1"
                      data-fire-regular-target
                    >
                      {formatUsd(result.regular.targetNumber, 0)}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      {result.regular.alreadyReached ? (
                        <span className="text-emerald-300 font-semibold">
                          You have already reached Regular FIRE!
                        </span>
                      ) : result.regular.reachable &&
                        result.regular.yearsRemaining !== null &&
                        result.regular.targetAge !== null ? (
                        <>
                          Projected FIRE Age:{" "}
                          <strong className="font-mono text-emerald-300">
                            {result.regular.targetAge.toFixed(1)}
                          </strong>{" "}
                          ({result.regular.yearsRemaining.toFixed(1)} years remaining)
                        </>
                      ) : (
                        <span className="text-amber-300">
                          Over 70 years — increase annual savings or expected return.
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-fire-copy
                      onClick={handleCopySummary}
                      className="rounded-xl px-4 py-2 text-xs font-semibold border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.22)] transition-colors"
                    >
                      {copied ? "Copied Summary ✓" : "Copy Summary"}
                    </button>
                    <button
                      type="button"
                      data-fire-csv
                      onClick={handleExportCsv}
                      className="rounded-xl px-4 py-2 text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-primary)] hover:border-white/30 transition-colors"
                    >
                      {exported ? "CSV Exported ✓" : "Export CSV"}
                    </button>
                  </div>
                </div>

                {/* 3 FIRE Tier Cards: Lean / Regular / Fat */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <TierCard
                    tier={result.lean}
                    testId="lean"
                    accentClass="text-emerald-300"
                    borderClass="border-emerald-400/35"
                    bgClass="bg-emerald-500/[0.06]"
                  />
                  <TierCard
                    tier={result.regular}
                    testId="regular"
                    accentClass="text-[var(--neon-cyan)]"
                    borderClass="border-[var(--neon-cyan)]/45"
                    bgClass="bg-[rgba(0,229,255,0.08)]"
                  />
                  <TierCard
                    tier={result.fat}
                    testId="fat"
                    accentClass="text-amber-300"
                    borderClass="border-amber-400/35"
                    bgClass="bg-amber-500/[0.06]"
                  />
                </div>
              </div>

              {/* Pure SVG Portfolio Trajectory Chart */}
              <div className="glass-card p-5 sm:p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="control-label">
                    Invested Portfolio vs. Lean / Regular / Fat FIRE Targets
                  </span>
                  <div className="flex flex-wrap items-center gap-3 text-[11px]">
                    <span className="text-emerald-300">— Lean</span>
                    <span className="text-[var(--neon-cyan)]">— Regular</span>
                    <span className="text-amber-300">— Fat</span>
                  </div>
                </div>

                <div className="w-full overflow-hidden">
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    width={chartW}
                    height={chartH}
                    className="w-full h-auto block"
                    role="img"
                    aria-label="FIRE portfolio growth trajectory against Lean, Regular, and Fat FIRE target thresholds"
                  >
                    <defs>
                      <linearGradient id="fireAreaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.26" />
                        <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {yTicks.map((t) => {
                      const val = maxVal * t;
                      const y = yForVal(val);
                      return (
                        <g key={t}>
                          <line
                            x1={padL}
                            x2={chartW - padR}
                            y1={y}
                            y2={y}
                            stroke="rgba(255,255,255,0.07)"
                          />
                          <text
                            x={padL - 8}
                            y={y + 4}
                            textAnchor="end"
                            fill="rgba(255,255,255,0.55)"
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            {formatCompactUsd(val)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Target horizontal dashed lines */}
                    {[
                      { val: result.lean.targetNumber, color: "#34d399" },
                      { val: result.regular.targetNumber, color: "#00e5ff" },
                      { val: result.fat.targetNumber, color: "#fbbf24" },
                    ].map((line) => {
                      if (line.val <= 0 || line.val > maxVal) return null;
                      const y = yForVal(line.val);
                      return (
                        <line
                          key={line.color}
                          x1={padL}
                          x2={chartW - padR}
                          y1={y}
                          y2={y}
                          stroke={line.color}
                          strokeWidth="1.25"
                          strokeDasharray="4 4"
                          opacity="0.7"
                        />
                      );
                    })}

                    {areaPath && <path d={areaPath} fill="url(#fireAreaFill)" />}
                    {curvePath && (
                      <path
                        d={curvePath}
                        fill="none"
                        stroke="#00e5ff"
                        strokeWidth="2.5"
                      />
                    )}

                    <text
                      x={padL}
                      y={chartH - 10}
                      fill="rgba(255,255,255,0.55)"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      Age {minAge}
                    </text>
                    <text
                      x={padL + plotW / 2}
                      y={chartH - 10}
                      textAnchor="middle"
                      fill="rgba(255,255,255,0.55)"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      Age {Math.round((minAge + maxAge) / 2)}
                    </text>
                    <text
                      x={chartW - padR}
                      y={chartH - 10}
                      textAnchor="end"
                      fill="rgba(255,255,255,0.55)"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      Age {maxAge}
                    </text>
                  </svg>
                </div>

                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {FIRE_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

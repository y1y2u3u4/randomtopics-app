"use client";

import { useMemo, useState } from "react";
import {
  BMI_PRESETS,
  BMI_SCALE_ZONES,
  BmiCategoryId,
  BmiUnitSystem,
  DEFAULT_IMPERIAL,
  calculateBmi,
  formatBmiSummary,
  imperialToMetric,
  metricToImperial,
} from "@/lib/generators/bmiCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

const CATEGORY_STYLES: Record<
  BmiCategoryId,
  { badge: string; value: string; dot: string }
> = {
  underweight: {
    badge: "border-sky-400/50 bg-sky-500/15 text-sky-300",
    value: "text-sky-300",
    dot: "bg-sky-400",
  },
  normal: {
    badge: "border-emerald-400/50 bg-emerald-500/15 text-emerald-300",
    value: "text-emerald-300",
    dot: "bg-emerald-400",
  },
  overweight: {
    badge: "border-amber-400/50 bg-amber-500/15 text-amber-300",
    value: "text-amber-300",
    dot: "bg-amber-400",
  },
  obese: {
    badge: "border-rose-400/50 bg-rose-500/15 text-rose-300",
    value: "text-rose-300",
    dot: "bg-rose-400",
  },
};

const ZONE_BAR_CLASSES: Record<BmiCategoryId, string> = {
  underweight: "bg-sky-400/85",
  normal: "bg-emerald-400/90",
  overweight: "bg-amber-400/90",
  obese: "bg-rose-500/90",
};

export default function BmiCalculatorApp() {
  const [unit, setUnit] = useState<BmiUnitSystem>("imperial");
  const [feetInput, setFeetInput] = useState<string>(String(DEFAULT_IMPERIAL.feet));
  const [inchesInput, setInchesInput] = useState<string>(String(DEFAULT_IMPERIAL.inches));
  const [weightLbsInput, setWeightLbsInput] = useState<string>(
    String(DEFAULT_IMPERIAL.weightLbs),
  );

  const initialMetric = imperialToMetric(DEFAULT_IMPERIAL);
  const [heightCmInput, setHeightCmInput] = useState<string>(
    String(initialMetric.heightCm),
  );
  const [weightKgInput, setWeightKgInput] = useState<string>(
    String(initialMetric.weightKg),
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    if (unit === "imperial") {
      return calculateBmi({
        unit: "imperial",
        feet: parseNonNegative(feetInput),
        inches: parseNonNegative(inchesInput),
        weightLbs: parseNonNegative(weightLbsInput),
      });
    }
    return calculateBmi({
      unit: "metric",
      heightCm: parseNonNegative(heightCmInput),
      weightKg: parseNonNegative(weightKgInput),
    });
  }, [unit, feetInput, inchesInput, weightLbsInput, heightCmInput, weightKgInput]);

  const handleUnitSwitch = (nextUnit: BmiUnitSystem) => {
    if (nextUnit === unit) return;
    if (nextUnit === "metric") {
      const converted = imperialToMetric({
        feet: parseNonNegative(feetInput),
        inches: parseNonNegative(inchesInput),
        weightLbs: parseNonNegative(weightLbsInput),
      });
      setHeightCmInput(converted.heightCm > 0 ? String(converted.heightCm) : "");
      setWeightKgInput(converted.weightKg > 0 ? String(converted.weightKg) : "");
    } else {
      const converted = metricToImperial({
        heightCm: parseNonNegative(heightCmInput),
        weightKg: parseNonNegative(weightKgInput),
      });
      setFeetInput(String(converted.feet));
      setInchesInput(String(converted.inches));
      setWeightLbsInput(converted.weightLbs > 0 ? String(converted.weightLbs) : "");
    }
    setUnit(nextUnit);
    setCopied(false);
    track("generate_success", {
      generator: "bmi-calculator",
      action: "unit_switch",
      unit: nextUnit,
    });
  };

  const handlePreset = (feet: number, inches: number, weightLbs: number, presetId: string) => {
    setFeetInput(String(feet));
    setInchesInput(String(inches));
    setWeightLbsInput(String(weightLbs));
    const converted = imperialToMetric({ feet, inches, weightLbs });
    setHeightCmInput(String(converted.heightCm));
    setWeightKgInput(String(converted.weightKg));
    setCopied(false);
    track("generate_success", {
      generator: "bmi-calculator",
      action: "preset",
      preset: presetId,
    });
  };

  const handleReset = () => {
    setUnit("imperial");
    setFeetInput(String(DEFAULT_IMPERIAL.feet));
    setInchesInput(String(DEFAULT_IMPERIAL.inches));
    setWeightLbsInput(String(DEFAULT_IMPERIAL.weightLbs));
    const m = imperialToMetric(DEFAULT_IMPERIAL);
    setHeightCmInput(String(m.heightCm));
    setWeightKgInput(String(m.weightKg));
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const summary = formatBmiSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "bmi-calculator",
      unit,
    });
    track("generate_success", {
      generator: "bmi-calculator",
      action: "copy_summary",
    });
  };

  const activeStyle = CATEGORY_STYLES[result.category.id];

  return (
    <section
      className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-bmi-calculator-app
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ── Left Column: Unit Switch + Inputs ── */}
        <div className="lg:col-span-6 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Unit Switcher */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="control-label">Measurement Units</span>
              <button
                type="button"
                data-bmi-reset
                onClick={handleReset}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
              >
                Reset
              </button>
            </div>
            <div
              role="group"
              aria-label="Measurement unit system"
              className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
            >
              <button
                type="button"
                data-unit-imperial
                aria-pressed={unit === "imperial"}
                onClick={() => handleUnitSwitch("imperial")}
                className={`rounded-lg py-2 px-3 text-xs sm:text-sm font-bold transition-all ${
                  unit === "imperial"
                    ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)] shadow-[0_0_14px_rgba(0,229,255,0.18)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                US Imperial (ft/in, lbs)
              </button>
              <button
                type="button"
                data-unit-metric
                aria-pressed={unit === "metric"}
                onClick={() => handleUnitSwitch("metric")}
                className={`rounded-lg py-2 px-3 text-xs sm:text-sm font-bold transition-all ${
                  unit === "metric"
                    ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)] shadow-[0_0_14px_rgba(0,229,255,0.18)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Metric (cm, kg)
              </button>
            </div>
          </div>

          {/* Height & Weight Inputs */}
          {unit === "imperial" ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="control-label block">Height (ft &amp; in)</span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative min-w-0">
                    <input
                      id="bmi-feet-input"
                      data-height-ft
                      type="text"
                      inputMode="decimal"
                      aria-label="Height in feet"
                      value={feetInput}
                      onChange={(e) => {
                        setFeetInput(e.target.value);
                        setCopied(false);
                        track("generate_success", {
                          generator: "bmi-calculator",
                          action: "height_ft_change",
                        });
                      }}
                      className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-4 pr-10 py-3 text-xl font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-[var(--text-muted)]"
                    >
                      ft
                    </span>
                  </div>
                  <div className="relative min-w-0">
                    <input
                      id="bmi-inches-input"
                      data-height-in
                      type="text"
                      inputMode="decimal"
                      aria-label="Height in inches"
                      value={inchesInput}
                      onChange={(e) => {
                        setInchesInput(e.target.value);
                        setCopied(false);
                        track("generate_success", {
                          generator: "bmi-calculator",
                          action: "height_in_change",
                        });
                      }}
                      className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-4 pr-10 py-3 text-xl font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-[var(--text-muted)]"
                    >
                      in
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="bmi-lbs-input" className="control-label block">
                  Weight (lbs)
                </label>
                <div className="relative">
                  <input
                    id="bmi-lbs-input"
                    data-weight-lbs
                    type="text"
                    inputMode="decimal"
                    value={weightLbsInput}
                    onChange={(e) => {
                      setWeightLbsInput(e.target.value);
                      setCopied(false);
                      track("generate_success", {
                        generator: "bmi-calculator",
                        action: "weight_lbs_change",
                      });
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-4 pr-12 py-3 text-xl font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-[var(--text-muted)]"
                  >
                    lbs
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="bmi-cm-input" className="control-label block">
                  Height (cm)
                </label>
                <div className="relative">
                  <input
                    id="bmi-cm-input"
                    data-height-cm
                    type="text"
                    inputMode="decimal"
                    value={heightCmInput}
                    onChange={(e) => {
                      setHeightCmInput(e.target.value);
                      setCopied(false);
                      track("generate_success", {
                        generator: "bmi-calculator",
                        action: "height_cm_change",
                      });
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-4 pr-12 py-3 text-xl font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-[var(--text-muted)]"
                  >
                    cm
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="bmi-kg-input" className="control-label block">
                  Weight (kg)
                </label>
                <div className="relative">
                  <input
                    id="bmi-kg-input"
                    data-weight-kg
                    type="text"
                    inputMode="decimal"
                    value={weightKgInput}
                    onChange={(e) => {
                      setWeightKgInput(e.target.value);
                      setCopied(false);
                      track("generate_success", {
                        generator: "bmi-calculator",
                        action: "weight_kg_change",
                      });
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-4 pr-12 py-3 text-xl font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-[var(--text-muted)]"
                  >
                    kg
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Live Equivalent Readout */}
          {result.valid && (
            <div className="rounded-xl border border-white/10 bg-white/[0.025] px-3.5 py-2.5 text-xs text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2 tabular-nums">
              <span>
                Equivalent:{" "}
                <strong className="text-[var(--text-secondary)]">
                  {unit === "imperial"
                    ? `${result.heightCm.toFixed(1)} cm · ${result.weightKg.toFixed(1)} kg`
                    : `${result.feet} ft ${result.inches} in · ${result.weightLbs.toFixed(1)} lbs`}
                </strong>
              </span>
              <span>Auto-converts on switch</span>
            </div>
          )}

          {/* Quick Example Presets */}
          <div className="space-y-2 pt-3 border-t border-white/[0.06]">
            <span className="control-label block">Quick Examples</span>
            <div className="flex flex-wrap gap-2">
              {BMI_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  data-bmi-preset={preset.id}
                  onClick={() =>
                    handlePreset(preset.feet, preset.inches, preset.weightLbs, preset.id)
                  }
                  className="category-tag text-xs font-semibold"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right Column: Live BMI Result, Gauge & Metrics ── */}
        <div
          className="lg:col-span-6 glass-card p-5 sm:p-6 space-y-4 min-w-0"
          aria-live="polite"
        >
          {/* Primary BMI Hero Card */}
          <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-gradient-to-br from-[rgba(0,229,255,0.1)] to-[rgba(255,46,151,0.06)] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--neon-cyan)]">
                Your Adult BMI
              </span>
              {result.valid ? (
                <span
                  data-bmi-category-badge
                  data-bmi-category-id={result.category.id}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${activeStyle.badge}`}
                >
                  <span className={`h-2 w-2 rounded-full ${activeStyle.dot}`} aria-hidden="true" />
                  {result.category.label} ({result.category.rangeLabel})
                </span>
              ) : (
                <span className="text-xs text-[var(--text-muted)]">Enter height &amp; weight</span>
              )}
            </div>

            <div className="flex items-baseline gap-3">
              <p
                data-bmi-value
                className={`text-5xl sm:text-6xl font-extrabold tabular-nums tracking-tight ${
                  result.valid ? activeStyle.value : "text-[var(--text-muted)]"
                }`}
                style={{ fontFamily: "var(--font-display)" }}
              >
                {result.valid ? result.bmi.toFixed(1) : "—"}
              </p>
              <span className="text-xs sm:text-sm text-[var(--text-muted)]">
                kg/m²{result.category.subClass ? ` · ${result.category.subClass}` : ""}
              </span>
            </div>

            {/* Colored Visual BMI Scale Gauge */}
            <div className="pt-2 space-y-2" data-bmi-scale-bar>
              <div className="relative pt-3 pb-1">
                {result.valid && (
                  <div
                    data-bmi-scale-pointer
                    style={{ left: `${result.scalePercent}%` }}
                    className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-200 pointer-events-none"
                    aria-hidden="true"
                  >
                    <span className="h-3 w-3 rounded-full bg-white ring-2 ring-[rgba(8,8,15,0.9)] shadow-[0_0_10px_rgba(255,255,255,0.85)]" />
                    <span className="w-0.5 h-3.5 bg-white/95" />
                  </div>
                )}

                <div className="flex h-3.5 w-full overflow-hidden rounded-full border border-white/15 bg-[rgba(8,8,15,0.65)]">
                  {BMI_SCALE_ZONES.map((zone) => (
                    <div
                      key={zone.id}
                      style={{ width: `${zone.widthPercent}%` }}
                      className={`${ZONE_BAR_CLASSES[zone.id]} h-full`}
                      title={`${zone.label}: ${zone.range}`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1 text-[10px] sm:text-[11px] text-[var(--text-muted)] tabular-nums">
                <span className="text-sky-300 font-semibold truncate">&lt;18.5</span>
                <span className="text-emerald-300 font-semibold text-center truncate">18.5–24.9</span>
                <span className="text-amber-300 font-semibold text-center truncate">25–29.9</span>
                <span className="text-rose-300 font-semibold text-right truncate">≥30</span>
              </div>
            </div>
          </div>

          {/* Healthy Weight Range Card */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Healthy Weight Range (BMI 18.5–24.9)
              </span>
            </div>
            <p
              data-bmi-healthy-range
              className="text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text-primary)]"
            >
              {result.valid
                ? unit === "imperial"
                  ? `${result.healthyRangeImperial}`
                  : `${result.healthyRangeMetric}`
                : "—"}
            </p>
            {result.valid && (
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                {unit === "imperial" ? result.healthyRangeMetric : result.healthyRangeImperial} ·{" "}
                {result.weightGuidance}
              </p>
            )}
          </div>

          {/* BMI Prime + Ponderal Index */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                BMI Prime
              </p>
              <p
                data-bmi-prime
                className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--neon-cyan)]"
              >
                {result.valid ? result.bmiPrime.toFixed(2) : "—"}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Normal: 0.74–1.00
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Ponderal Index
              </p>
              <p
                data-bmi-ponderal
                className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
              >
                {result.valid ? `${result.ponderalIndex.toFixed(1)}` : "—"}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                kg/m³ (typical 11–14)
              </p>
            </div>
          </div>

          {/* Copy Summary CTA */}
          <button
            type="button"
            data-bmi-copy
            disabled={!result.valid}
            onClick={handleCopySummary}
            className="btn-neon w-full py-3 px-4 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>{copied ? "✓ Copied BMI Summary!" : "Copy Summary"}</span>
          </button>

          {/* Non-Medical Disclaimer */}
          <div
            data-bmi-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">Informational only — not medical advice.</strong>{" "}
            BMI is a general screening index for adults aged 20+ and does not directly measure body
            fat, muscle mass, or clinical health risk. Consult a qualified healthcare professional
            for medical guidance.
          </div>
        </div>
      </div>
    </section>
  );
}

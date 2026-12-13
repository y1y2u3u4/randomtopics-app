"use client";

import { useMemo, useState } from "react";
import {
  DistanceUnit,
  KM_PER_MILE,
  PaceSolveMode,
  RACE_PRESETS,
  RacePreset,
  RacePresetId,
  calculatePaceResult,
  formatRacePlanSummary,
} from "@/lib/generators/paceCalculator";
import { track } from "@/lib/track";

function clampInt(raw: string, min: number, max: number): number {
  const cleaned = raw.replace(/[^0-9]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(max, Math.max(min, parsed));
}

function sanitizePositiveDecimal(raw: string): string {
  let cleaned = raw.replace(/[^0-9.]/g, "");
  const firstDot = cleaned.indexOf(".");
  if (firstDot !== -1) {
    cleaned =
      cleaned.slice(0, firstDot + 1) +
      cleaned.slice(firstDot + 1).replace(/\./g, "");
  }
  return cleaned;
}

const MODE_TABS: { id: PaceSolveMode; label: string; shortLabel: string; hint: string }[] = [
  {
    id: "pace",
    label: "Calculate Pace",
    shortLabel: "Pace",
    hint: "Known Distance + Time → Pace & Splits",
  },
  {
    id: "time",
    label: "Calculate Finish Time",
    shortLabel: "Finish Time",
    hint: "Known Distance + Pace → Finish Time",
  },
  {
    id: "distance",
    label: "Calculate Distance",
    shortLabel: "Distance",
    hint: "Known Time + Pace → Total Distance",
  },
];

export default function PaceCalculatorApp() {
  // Default: Marathon (26.22 mi) in 3:30:00 (~8:01/mi) — iconic runner scenario
  const [mode, setMode] = useState<PaceSolveMode>("pace");
  const [presetId, setPresetId] = useState<RacePresetId>("marathon");
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>("mi");
  const [distanceInput, setDistanceInput] = useState<string>(
    (42.195 / KM_PER_MILE).toFixed(4),
  );

  // Finish Time inputs (HH:MM:SS)
  const [timeHours, setTimeHours] = useState<string>("3");
  const [timeMinutes, setTimeMinutes] = useState<string>("30");
  const [timeSeconds, setTimeSeconds] = useState<string>("0");

  // Target Pace inputs (MM:SS per unit)
  const [paceMinutes, setPaceMinutes] = useState<string>("8");
  const [paceSeconds, setPaceSeconds] = useState<string>("0");
  const [paceUnit, setPaceUnit] = useState<DistanceUnit>("mi");

  // Split table unit toggle
  const [splitUnit, setSplitUnit] = useState<DistanceUnit>("mi");
  const [copied, setCopied] = useState<boolean>(false);

  const numericDistance = useMemo(() => {
    // Use exact official marathon/half-marathon distance when preset is active
    if (presetId !== "custom") {
      const preset = RACE_PRESETS.find((p) => p.id === presetId);
      if (preset) {
        return distanceUnit === "km" ? preset.distanceKm : preset.distanceMi;
      }
    }
    const parsed = Number(distanceInput);
    return Number.isFinite(parsed) ? parsed : 0;
  }, [presetId, distanceUnit, distanceInput]);

  const result = useMemo(
    () =>
      calculatePaceResult({
        mode,
        distance: numericDistance,
        distanceUnit,
        timeHours: clampInt(timeHours, 0, 99),
        timeMinutes: clampInt(timeMinutes, 0, 59),
        timeSeconds: clampInt(timeSeconds, 0, 59),
        paceMinutes: clampInt(paceMinutes, 0, 99),
        paceSeconds: clampInt(paceSeconds, 0, 59),
        paceUnit,
      }),
    [
      mode,
      numericDistance,
      distanceUnit,
      timeHours,
      timeMinutes,
      timeSeconds,
      paceMinutes,
      paceSeconds,
      paceUnit,
    ],
  );

  const activePreset = RACE_PRESETS.find((p) => p.id === presetId);
  const activeSplits = splitUnit === "mi" ? result.splitsMi : result.splitsKm;

  const handleModeChange = (nextMode: PaceSolveMode) => {
    // Carry over current valid calculated values seamlessly into the newly editable fields
    if (result.valid) {
      const roundedTotal = Math.round(result.totalSeconds);
      const h = Math.floor(roundedTotal / 3600);
      const m = Math.floor((roundedTotal % 3600) / 60);
      const s = roundedTotal % 60;
      setTimeHours(String(h));
      setTimeMinutes(String(m));
      setTimeSeconds(String(s));

      const targetPaceSec = paceUnit === "mi" ? result.paceSecPerMi : result.paceSecPerKm;
      const roundedPace = Math.round(targetPaceSec);
      setPaceMinutes(String(Math.floor(roundedPace / 60)));
      setPaceSeconds(String(roundedPace % 60));

      if (mode === "distance") {
        setPresetId("custom");
        const carryDist = distanceUnit === "mi" ? result.distanceMi : result.distanceKm;
        setDistanceInput(carryDist.toFixed(2));
      }
    }
    setMode(nextMode);
    setCopied(false);
    track("generate_success", {
      generator: "pace-calculator",
      action: "mode_switch",
      mode: nextMode,
    });
  };

  const handlePresetSelect = (preset: RacePreset) => {
    setPresetId(preset.id);
    if (preset.id === "custom") {
      setDistanceInput(distanceUnit === "mi" ? "5" : "8");
    } else {
      const val = distanceUnit === "km" ? preset.distanceKm : preset.distanceMi;
      setDistanceInput(
        Number.isInteger(val) ? String(val) : val.toFixed(2),
      );
      // Set realistic default finish time when switching presets in "pace" mode so numbers immediately make sense
      if (mode === "pace") {
        const defaultTimes: Record<Exclude<RacePresetId, "custom">, [string, string, string]> = {
          "5k": ["0", "25", "0"],
          "10k": ["0", "50", "0"],
          "half-marathon": ["1", "45", "0"],
          marathon: ["3", "30", "0"],
          "1-mile": ["0", "7", "30"],
        };
        const [h, m, s] = defaultTimes[preset.id];
        setTimeHours(h);
        setTimeMinutes(m);
        setTimeSeconds(s);
      }
    }
    setCopied(false);
    track("generate_success", {
      generator: "pace-calculator",
      action: "race_preset",
      preset: preset.id,
    });
  };

  const handleDistanceUnitToggle = (nextUnit: DistanceUnit) => {
    if (nextUnit === distanceUnit) return;
    setDistanceUnit(nextUnit);
    if (presetId !== "custom" && activePreset) {
      const val = nextUnit === "km" ? activePreset.distanceKm : activePreset.distanceMi;
      setDistanceInput(Number.isInteger(val) ? String(val) : val.toFixed(2));
    } else {
      const parsed = Number(distanceInput);
      if (Number.isFinite(parsed) && parsed > 0) {
        const converted = nextUnit === "km" ? parsed * KM_PER_MILE : parsed / KM_PER_MILE;
        setDistanceInput(converted.toFixed(2));
      }
    }
    setSplitUnit(nextUnit);
  };

  const handleDistanceInputChange = (raw: string) => {
    const cleaned = sanitizePositiveDecimal(raw);
    setPresetId("custom");
    setDistanceInput(cleaned);
    setCopied(false);
  };

  const handleCopyRacePlan = async () => {
    if (!result.valid) return;
    const label =
      presetId !== "custom" && activePreset ? activePreset.label : undefined;
    const summary = formatRacePlanSummary(result, splitUnit, label);
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = summary;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    track("generate_success", {
      generator: "pace-calculator",
      action: "copy_race_plan",
      mode,
    });
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section
      className="max-w-3xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      aria-label="Running Pace and Race Split Calculator"
      data-pace-calculator
    >
      {/* 3-Way Solve Mode Selector */}
      <div
        role="tablist"
        aria-label="Solve mode"
        className="grid grid-cols-3 gap-2"
        data-pace-mode-tabs
      >
        {MODE_TABS.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-pace-mode={tab.id}
              onClick={() => handleModeChange(tab.id)}
              className={`rounded-xl border px-2.5 py-2.5 text-center transition-all cursor-pointer ${
                active
                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)] shadow-[0_0_18px_rgba(0,229,255,0.15)]"
                  : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="block text-xs sm:text-sm font-extrabold">
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </span>
              <span className="hidden sm:block text-[10px] text-[var(--text-muted)] mt-0.5">
                {tab.hint}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Input & Readout Card */}
      <div className="glass-card p-5 sm:p-7 space-y-5">
        {/* Race Distance Preset Chips (shown in Pace & Finish Time modes) */}
        {mode !== "distance" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                Race Distance
              </p>
              <div
                role="group"
                aria-label="Distance unit"
                className="inline-flex rounded-lg border border-white/15 bg-[rgba(8,8,15,0.75)] p-0.5"
              >
                {(["mi", "km"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    data-distance-unit={u}
                    aria-pressed={distanceUnit === u}
                    onClick={() => handleDistanceUnitToggle(u)}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      distanceUnit === u
                        ? "bg-[rgba(0,229,255,0.2)] text-[var(--neon-cyan)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {u === "mi" ? "Miles" : "Kilometers"}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2" data-race-presets>
              {RACE_PRESETS.map((preset) => {
                const selected = presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-race-preset={preset.id}
                    aria-pressed={selected}
                    onClick={() => handlePresetSelect(preset)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/15 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/30 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {preset.chipLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 min-w-0">
                <label htmlFor="pace-distance-input" className="sr-only">
                  Distance value
                </label>
                <input
                  id="pace-distance-input"
                  data-pace-distance-input
                  type="text"
                  inputMode="decimal"
                  value={
                    presetId !== "custom" && activePreset
                      ? (distanceUnit === "km"
                          ? activePreset.distanceKm
                          : activePreset.distanceMi
                        )
                          .toFixed(2)
                          .replace(/\.00$/, "")
                      : distanceInput
                  }
                  onChange={(e) => handleDistanceInputChange(e.target.value)}
                  placeholder="Enter distance"
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 pl-3.5 pr-12 py-2.5 text-lg font-extrabold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--neon-cyan)]">
                  {distanceUnit}
                </span>
              </div>
              <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums shrink-0">
                {numericDistance > 0
                  ? distanceUnit === "mi"
                    ? `= ${(numericDistance * KM_PER_MILE).toFixed(2)} km`
                    : `= ${(numericDistance / KM_PER_MILE).toFixed(2)} mi`
                  : ""}
              </span>
            </div>
          </div>
        )}

        {/* Finish Time Inputs (shown in Pace & Distance modes) */}
        {mode !== "time" && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              {mode === "pace" ? "Target / Actual Finish Time" : "Total Running Time"}
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label
                  htmlFor="pace-time-hours"
                  className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1"
                >
                  Hours
                </label>
                <input
                  id="pace-time-hours"
                  data-pace-time-hours
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={99}
                  value={timeHours}
                  onChange={(e) => {
                    setTimeHours(e.target.value.replace(/[^0-9]/g, ""));
                    setCopied(false);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2.5 text-center text-lg font-extrabold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
              <div>
                <label
                  htmlFor="pace-time-minutes"
                  className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1"
                >
                  Minutes
                </label>
                <input
                  id="pace-time-minutes"
                  data-pace-time-minutes
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={59}
                  value={timeMinutes}
                  onChange={(e) => {
                    setTimeMinutes(e.target.value.replace(/[^0-9]/g, ""));
                    setCopied(false);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2.5 text-center text-lg font-extrabold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
              <div>
                <label
                  htmlFor="pace-time-seconds"
                  className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1"
                >
                  Seconds
                </label>
                <input
                  id="pace-time-seconds"
                  data-pace-time-seconds
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={59}
                  value={timeSeconds}
                  onChange={(e) => {
                    setTimeSeconds(e.target.value.replace(/[^0-9]/g, ""));
                    setCopied(false);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2.5 text-center text-lg font-extrabold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Pace Inputs (shown in Finish Time & Distance modes) */}
        {mode !== "pace" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                Running Pace
              </p>
              <div
                role="group"
                aria-label="Pace unit"
                className="inline-flex rounded-lg border border-white/15 bg-[rgba(8,8,15,0.75)] p-0.5"
              >
                {(["mi", "km"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    data-pace-unit={u}
                    aria-pressed={paceUnit === u}
                    onClick={() => {
                      setPaceUnit(u);
                      setSplitUnit(u);
                      setCopied(false);
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      paceUnit === u
                        ? "bg-[rgba(0,229,255,0.2)] text-[var(--neon-cyan)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    min/{u}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="pace-min-input"
                  className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1"
                >
                  Minutes (per {paceUnit})
                </label>
                <input
                  id="pace-min-input"
                  data-pace-min-input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={99}
                  value={paceMinutes}
                  onChange={(e) => {
                    setPaceMinutes(e.target.value.replace(/[^0-9]/g, ""));
                    setCopied(false);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2.5 text-center text-lg font-extrabold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
              <div>
                <label
                  htmlFor="pace-sec-input"
                  className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1"
                >
                  Seconds (0–59)
                </label>
                <input
                  id="pace-sec-input"
                  data-pace-sec-input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={59}
                  value={paceSeconds}
                  onChange={(e) => {
                    setPaceSeconds(e.target.value.replace(/[^0-9]/g, ""));
                    setCopied(false);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2.5 text-center text-lg font-extrabold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Primary Results Dashboard */}
        {!result.valid ? (
          <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
            {result.error ?? "Enter valid running inputs above to calculate."}
          </div>
        ) : (
          <div className="space-y-4" data-pace-results>
            {/* Primary 4 Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] p-3.5 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Pace (min/mi)
                </p>
                <p
                  className="text-xl sm:text-2xl font-extrabold text-[var(--neon-cyan)] tabular-nums mt-0.5"
                  data-pace-per-mile
                >
                  {result.pacePerMiFormatted}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">per mile</p>
              </div>

              <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/[0.08] p-3.5 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Pace (min/km)
                </p>
                <p
                  className="text-xl sm:text-2xl font-extrabold text-emerald-300 tabular-nums mt-0.5"
                  data-pace-per-km
                >
                  {result.pacePerKmFormatted}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">per kilometer</p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/[0.04] p-3.5 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  {mode === "distance" ? "Total Distance" : "Finish Time"}
                </p>
                <p
                  className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tabular-nums mt-0.5"
                  data-pace-primary-solved
                >
                  {mode === "distance"
                    ? `${result.distanceMi.toFixed(2)} mi`
                    : result.finishTimeFormatted}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {mode === "distance"
                    ? `${result.distanceKm.toFixed(2)} km`
                    : `${result.distanceMi.toFixed(2)} mi · ${result.distanceKm.toFixed(2)} km`}
                </p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/[0.04] p-3.5 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Running Speed
                </p>
                <p
                  className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tabular-nums mt-0.5"
                  data-pace-speed
                >
                  {result.speedMph.toFixed(2)} <span className="text-xs font-bold">mph</span>
                </p>
                <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {result.speedKmh.toFixed(2)} km/h
                </p>
              </div>
            </div>

            {/* Copy Race Plan Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[rgba(8,8,15,0.6)] px-4 py-3">
              <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                Even-pace plan:{" "}
                <strong className="text-[var(--text-primary)]">
                  {result.distanceMi.toFixed(2)} mi ({result.distanceKm.toFixed(2)} km)
                </strong>{" "}
                in{" "}
                <strong className="text-[var(--neon-cyan)]">
                  {result.finishTimeFormatted}
                </strong>
              </p>
              <button
                type="button"
                data-pace-copy-plan
                onClick={handleCopyRacePlan}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--neon-cyan)] px-4 py-2 text-xs font-extrabold text-[#06131a] hover:brightness-110 transition-all cursor-pointer"
              >
                {copied ? "✓ Copied Race Plan!" : "📋 Copy Race Plan"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Race Splits Table + Equivalent Race Projections */}
      {result.valid && (
        <>
          <div className="glass-card p-5 sm:p-6 space-y-3" data-race-splits-section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  🏁 Race Splits Table ({activeSplits.length} checkpoints)
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Cumulative elapsed passing time at every{" "}
                  {splitUnit === "mi" ? "mile" : "kilometer"} marker
                </p>
              </div>

              <div
                role="group"
                aria-label="Split table unit"
                className="inline-flex rounded-lg border border-white/15 bg-[rgba(8,8,15,0.75)] p-0.5"
              >
                {(["mi", "km"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    data-split-unit={u}
                    aria-pressed={splitUnit === u}
                    onClick={() => setSplitUnit(u)}
                    className={`rounded-md px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      splitUnit === u
                        ? "bg-[rgba(0,229,255,0.2)] text-[var(--neon-cyan)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {u === "mi" ? "Per Mile" : "Per KM"}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto max-h-96 overflow-y-auto rounded-xl border border-white/10">
              <table
                className="w-full text-sm border-collapse tabular-nums"
                data-race-splits-table
              >
                <thead className="sticky top-0 bg-[#12121f] z-10">
                  <tr className="text-left text-[11px] uppercase tracking-wider text-[var(--text-muted)] border-b border-white/10">
                    <th className="py-2.5 px-3">Split</th>
                    <th className="py-2.5 px-3">Segment</th>
                    <th className="py-2.5 px-3">Cumulative Time</th>
                    <th className="py-2.5 px-3 text-right">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {activeSplits.map((row) => (
                    <tr
                      key={`${splitUnit}-${row.index}`}
                      className={
                        row.isFinish
                          ? "bg-[rgba(0,229,255,0.12)] font-bold"
                          : row.checkpointNote
                            ? "bg-white/[0.03]"
                            : ""
                      }
                    >
                      <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {row.markerLabel}
                      </td>
                      <td className="py-2 px-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        {row.segmentFormatted}
                      </td>
                      <td
                        className={`py-2 px-3 font-mono text-xs font-bold whitespace-nowrap ${
                          row.isFinish
                            ? "text-[var(--neon-cyan)]"
                            : "text-emerald-300"
                        }`}
                      >
                        {row.cumulativeFormatted}
                      </td>
                      <td className="py-2 px-3 text-right text-xs text-[var(--text-muted)] whitespace-nowrap">
                        {row.checkpointNote ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Equivalent Race Finish Time Comparison */}
          <div className="glass-card p-5 sm:p-6 space-y-3" data-equivalent-races-section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="text-base font-bold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                ⏱️ Projected Race Finish Times at {result.pacePerMiFormatted} /mi (
                {result.pacePerKmFormatted} /km)
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {result.equivalentRaces.map((eq) => (
                <div
                  key={eq.id}
                  data-equivalent-race={eq.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 min-w-0"
                >
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    {eq.label}
                  </p>
                  <p className="text-lg font-extrabold text-[var(--neon-cyan)] tabular-nums mt-0.5">
                    {eq.finishFormatted}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {eq.distanceLabel}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

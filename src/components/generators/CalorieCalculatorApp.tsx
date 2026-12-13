"use client";

import { useMemo, useState } from "react";
import {
  ACTIVITY_LEVELS,
  ActivityLevelId,
  BiologicalSex,
  CalorieGoalId,
  CalorieUnitSystem,
  DEFAULT_CALORIE_INPUT,
  MACRO_PRESETS,
  MacroPresetId,
  calculateCalories,
  formatCaloriePlanSummary,
  imperialBodyToMetric,
  metricBodyToImperial,
} from "@/lib/generators/calorieCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function fmtNum(n: number): string {
  return n.toLocaleString("en-US");
}

const GOAL_CARD_ACCENTS: Record<CalorieGoalId, string> = {
  maintain: "border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)]",
  "mild-loss": "border-emerald-400/35 bg-emerald-500/[0.07]",
  "weight-loss": "border-amber-400/35 bg-amber-500/[0.07]",
  "lean-gain": "border-[var(--neon-pink)]/40 bg-[rgba(255,46,151,0.08)]",
};

export default function CalorieCalculatorApp() {
  const [unit, setUnit] = useState<CalorieUnitSystem>(DEFAULT_CALORIE_INPUT.unit);
  const [ageInput, setAgeInput] = useState<string>(String(DEFAULT_CALORIE_INPUT.age));
  const [sex, setSex] = useState<BiologicalSex>(DEFAULT_CALORIE_INPUT.sex);

  const [feetInput, setFeetInput] = useState<string>(String(DEFAULT_CALORIE_INPUT.feet));
  const [inchesInput, setInchesInput] = useState<string>(String(DEFAULT_CALORIE_INPUT.inches));
  const [weightLbsInput, setWeightLbsInput] = useState<string>(
    String(DEFAULT_CALORIE_INPUT.weightLbs),
  );

  const initialMetric = imperialBodyToMetric({
    feet: DEFAULT_CALORIE_INPUT.feet,
    inches: DEFAULT_CALORIE_INPUT.inches,
    weightLbs: DEFAULT_CALORIE_INPUT.weightLbs,
  });
  const [heightCmInput, setHeightCmInput] = useState<string>(String(initialMetric.heightCm));
  const [weightKgInput, setWeightKgInput] = useState<string>(String(initialMetric.weightKg));

  const [activityId, setActivityId] = useState<ActivityLevelId>(DEFAULT_CALORIE_INPUT.activityId);
  const [goalId, setGoalId] = useState<CalorieGoalId>(DEFAULT_CALORIE_INPUT.goalId);
  const [macroId, setMacroId] = useState<MacroPresetId>(DEFAULT_CALORIE_INPUT.macroId);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const age = parseNonNegative(ageInput);
    if (unit === "imperial") {
      return calculateCalories({
        unit: "imperial",
        age,
        sex,
        activityId,
        goalId,
        macroId,
        feet: parseNonNegative(feetInput),
        inches: parseNonNegative(inchesInput),
        weightLbs: parseNonNegative(weightLbsInput),
      });
    }
    return calculateCalories({
      unit: "metric",
      age,
      sex,
      activityId,
      goalId,
      macroId,
      heightCm: parseNonNegative(heightCmInput),
      weightKg: parseNonNegative(weightKgInput),
    });
  }, [
    unit,
    ageInput,
    sex,
    activityId,
    goalId,
    macroId,
    feetInput,
    inchesInput,
    weightLbsInput,
    heightCmInput,
    weightKgInput,
  ]);

  const handleUnitSwitch = (nextUnit: CalorieUnitSystem) => {
    if (nextUnit === unit) return;
    if (nextUnit === "metric") {
      const m = imperialBodyToMetric({
        feet: parseNonNegative(feetInput),
        inches: parseNonNegative(inchesInput),
        weightLbs: parseNonNegative(weightLbsInput),
      });
      setHeightCmInput(m.heightCm > 0 ? String(m.heightCm) : "");
      setWeightKgInput(m.weightKg > 0 ? String(m.weightKg) : "");
    } else {
      const imp = metricBodyToImperial({
        heightCm: parseNonNegative(heightCmInput),
        weightKg: parseNonNegative(weightKgInput),
      });
      setFeetInput(String(imp.feet));
      setInchesInput(String(imp.inches));
      setWeightLbsInput(imp.weightLbs > 0 ? String(imp.weightLbs) : "");
    }
    setUnit(nextUnit);
    setCopied(false);
    track("generate_success", {
      generator: "calorie-calculator",
      action: "unit_switch",
      unit: nextUnit,
    });
  };

  const handleReset = () => {
    setUnit(DEFAULT_CALORIE_INPUT.unit);
    setAgeInput(String(DEFAULT_CALORIE_INPUT.age));
    setSex(DEFAULT_CALORIE_INPUT.sex);
    setFeetInput(String(DEFAULT_CALORIE_INPUT.feet));
    setInchesInput(String(DEFAULT_CALORIE_INPUT.inches));
    setWeightLbsInput(String(DEFAULT_CALORIE_INPUT.weightLbs));
    setHeightCmInput(String(initialMetric.heightCm));
    setWeightKgInput(String(initialMetric.weightKg));
    setActivityId(DEFAULT_CALORIE_INPUT.activityId);
    setGoalId(DEFAULT_CALORIE_INPUT.goalId);
    setMacroId(DEFAULT_CALORIE_INPUT.macroId);
    setCopied(false);
  };

  const handleCopyPlan = async () => {
    const plan = formatCaloriePlanSummary(result);
    try {
      await navigator.clipboard.writeText(plan);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "calorie-calculator",
      unit,
      goal: goalId,
      macro: macroId,
    });
    track("generate_success", {
      generator: "calorie-calculator",
      action: "copy_plan",
    });
  };

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-calorie-calculator-app
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Profile & Activity Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Unit Switcher */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="control-label">Units</span>
              <button
                type="button"
                data-calorie-reset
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
                data-cal-unit-imperial
                aria-pressed={unit === "imperial"}
                onClick={() => handleUnitSwitch("imperial")}
                className={`rounded-lg py-2 px-2.5 text-xs sm:text-sm font-bold transition-all ${
                  unit === "imperial"
                    ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                US Imperial (ft/in, lbs)
              </button>
              <button
                type="button"
                data-cal-unit-metric
                aria-pressed={unit === "metric"}
                onClick={() => handleUnitSwitch("metric")}
                className={`rounded-lg py-2 px-2.5 text-xs sm:text-sm font-bold transition-all ${
                  unit === "metric"
                    ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Metric (cm, kg)
              </button>
            </div>
          </div>

          {/* Age + Sex */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-5 space-y-2 min-w-0">
              <label htmlFor="cal-age-input" className="control-label block">
                Age
              </label>
              <div className="relative">
                <input
                  id="cal-age-input"
                  data-cal-age
                  type="text"
                  inputMode="numeric"
                  value={ageInput}
                  onChange={(e) => {
                    setAgeInput(e.target.value);
                    setCopied(false);
                    track("generate_success", {
                      generator: "calorie-calculator",
                      action: "age_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-10 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold uppercase text-[var(--text-muted)]"
                >
                  yrs
                </span>
              </div>
            </div>

            <div className="col-span-7 space-y-2 min-w-0">
              <span className="control-label block">Sex (Formula)</span>
              <div
                role="group"
                aria-label="Sex for Mifflin-St Jeor equation"
                className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
              >
                <button
                  type="button"
                  data-cal-sex="male"
                  aria-pressed={sex === "male"}
                  onClick={() => {
                    setSex("male");
                    setCopied(false);
                    track("generate_success", {
                      generator: "calorie-calculator",
                      action: "sex_change",
                      sex: "male",
                    });
                  }}
                  className={`rounded-lg py-2 text-xs sm:text-sm font-bold transition-all ${
                    sex === "male"
                      ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  data-cal-sex="female"
                  aria-pressed={sex === "female"}
                  onClick={() => {
                    setSex("female");
                    setCopied(false);
                    track("generate_success", {
                      generator: "calorie-calculator",
                      action: "sex_change",
                      sex: "female",
                    });
                  }}
                  className={`rounded-lg py-2 text-xs sm:text-sm font-bold transition-all ${
                    sex === "female"
                      ? "bg-[rgba(255,46,151,0.18)] border border-[var(--neon-pink)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Female
                </button>
              </div>
            </div>
          </div>

          {/* Height & Weight */}
          {unit === "imperial" ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="control-label block">Height (ft &amp; in)</span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative min-w-0">
                    <input
                      id="cal-feet-input"
                      data-cal-height-ft
                      type="text"
                      inputMode="decimal"
                      aria-label="Height in feet"
                      value={feetInput}
                      onChange={(e) => {
                        setFeetInput(e.target.value);
                        setCopied(false);
                        track("generate_success", {
                          generator: "calorie-calculator",
                          action: "height_ft_change",
                        });
                      }}
                      className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-9 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-[var(--text-muted)]">
                      ft
                    </span>
                  </div>
                  <div className="relative min-w-0">
                    <input
                      id="cal-inches-input"
                      data-cal-height-in
                      type="text"
                      inputMode="decimal"
                      aria-label="Height in inches"
                      value={inchesInput}
                      onChange={(e) => {
                        setInchesInput(e.target.value);
                        setCopied(false);
                        track("generate_success", {
                          generator: "calorie-calculator",
                          action: "height_in_change",
                        });
                      }}
                      className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-9 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-[var(--text-muted)]">
                      in
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="cal-lbs-input" className="control-label block">
                  Weight (lbs)
                </label>
                <div className="relative">
                  <input
                    id="cal-lbs-input"
                    data-cal-weight-lbs
                    type="text"
                    inputMode="decimal"
                    value={weightLbsInput}
                    onChange={(e) => {
                      setWeightLbsInput(e.target.value);
                      setCopied(false);
                      track("generate_success", {
                        generator: "calorie-calculator",
                        action: "weight_lbs_change",
                      });
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-11 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-[var(--text-muted)]">
                    lbs
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2 min-w-0">
                <label htmlFor="cal-cm-input" className="control-label block">
                  Height (cm)
                </label>
                <div className="relative">
                  <input
                    id="cal-cm-input"
                    data-cal-height-cm
                    type="text"
                    inputMode="decimal"
                    value={heightCmInput}
                    onChange={(e) => {
                      setHeightCmInput(e.target.value);
                      setCopied(false);
                      track("generate_success", {
                        generator: "calorie-calculator",
                        action: "height_cm_change",
                      });
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-10 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-[var(--text-muted)]">
                    cm
                  </span>
                </div>
              </div>

              <div className="space-y-2 min-w-0">
                <label htmlFor="cal-kg-input" className="control-label block">
                  Weight (kg)
                </label>
                <div className="relative">
                  <input
                    id="cal-kg-input"
                    data-cal-weight-kg
                    type="text"
                    inputMode="decimal"
                    value={weightKgInput}
                    onChange={(e) => {
                      setWeightKgInput(e.target.value);
                      setCopied(false);
                      track("generate_success", {
                        generator: "calorie-calculator",
                        action: "weight_kg_change",
                      });
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-10 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-[var(--text-muted)]">
                    kg
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 5 Activity Levels */}
          <div className="space-y-2">
            <label htmlFor="cal-activity-select" className="control-label block">
              Activity Level
            </label>
            <select
              id="cal-activity-select"
              data-cal-activity
              value={activityId}
              onChange={(e) => {
                setActivityId(e.target.value as ActivityLevelId);
                setCopied(false);
                track("generate_success", {
                  generator: "calorie-calculator",
                  action: "activity_change",
                  activity: e.target.value,
                });
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-3 text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            >
              {ACTIVITY_LEVELS.map((lvl) => (
                <option key={lvl.id} value={lvl.id} className="bg-[#0c0c18]">
                  {lvl.label} — {lvl.description}
                </option>
              ))}
            </select>
            <p className="text-xs text-[var(--text-muted)]">
              {ACTIVITY_LEVELS.find((a) => a.id === activityId)?.weeklyExample}
            </p>
          </div>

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
              <span>Mifflin-St Jeor</span>
            </div>
          )}
        </div>

        {/* Right Column: BMR/TDEE, 4 Goal Cards, 3 Macro Splits & Disclaimer */}
        <div
          className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0"
          aria-live="polite"
        >
          {result.valid ? (
            <>
              {/* BMR & TDEE Hero Strip */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/12 bg-[rgba(8,8,15,0.6)] p-4 min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    BMR (Basal Metabolic Rate)
                  </p>
                  <p
                    data-cal-bmr
                    className="mt-1 text-3xl sm:text-4xl font-extrabold tabular-nums text-[var(--text-primary)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {fmtNum(result.bmr)}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">kcal/day at rest</p>
                </div>

                <div className="rounded-2xl border border-[var(--neon-cyan)]/35 bg-gradient-to-br from-[rgba(0,229,255,0.12)] to-[rgba(255,46,151,0.06)] p-4 min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--neon-cyan)]">
                    TDEE (Daily Maintenance)
                  </p>
                  <p
                    data-cal-tdee
                    className="mt-1 text-3xl sm:text-4xl font-extrabold tabular-nums text-[var(--neon-cyan)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {fmtNum(result.tdee)}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    kcal/day · {result.activity.label}
                  </p>
                </div>
              </div>

              {/* 4 Goal Calorie Cards (click to drive Macro Split) */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="control-label">Daily Calorie Targets</span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Tap any goal to update macros below
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {result.goals.map((g) => {
                    const isSelected = g.id === result.selectedGoal.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        data-cal-goal={g.id}
                        aria-pressed={isSelected}
                        onClick={() => {
                          setGoalId(g.id);
                          setCopied(false);
                          track("generate_success", {
                            generator: "calorie-calculator",
                            action: "goal_select",
                            goal: g.id,
                          });
                        }}
                        className={`text-left rounded-xl border p-3.5 transition-all min-w-0 ${
                          isSelected
                            ? `${GOAL_CARD_ACCENTS[g.id]} ring-1 ring-[var(--neon-cyan)]/50`
                            : "border-white/10 bg-[rgba(8,8,15,0.55)] hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                            {g.label}
                          </span>
                          <span className="text-[10px] font-mono text-[var(--neon-cyan)] shrink-0">
                            {g.deltaLabel}
                          </span>
                        </div>
                        <p
                          data-cal-goal-value={g.id}
                          className="mt-1.5 text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
                        >
                          {fmtNum(g.calories)}{" "}
                          <span className="text-xs font-semibold text-[var(--text-muted)]">
                            kcal
                          </span>
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                          {g.weeklyPaceLabel}
                        </p>
                        {g.belowGeneralFloor && (
                          <p className="text-[10px] text-amber-300 mt-1">
                            Below {fmtNum(result.generalFloorKcal)} kcal general floor
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Macro Split Presets */}
              <div className="space-y-3 rounded-2xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="control-label">
                    Daily Macros — {result.selectedGoal.label} (
                    {fmtNum(result.selectedGoal.calories)} kcal)
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Macronutrient ratio presets"
                  className="grid grid-cols-3 gap-2"
                >
                  {MACRO_PRESETS.map((preset) => {
                    const active = preset.id === result.activeMacro.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        data-macro-preset={preset.id}
                        aria-pressed={active}
                        onClick={() => {
                          setMacroId(preset.id);
                          setCopied(false);
                          track("generate_success", {
                            generator: "calorie-calculator",
                            action: "macro_select",
                            macro: preset.id,
                          });
                        }}
                        className={`rounded-xl border px-2.5 py-2 text-center transition-all min-w-0 ${
                          active
                            ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                            : "border-white/10 bg-white/[0.02] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span className="block text-xs font-bold truncate">{preset.label}</span>
                        <span className="block text-[10px] font-mono text-[var(--neon-cyan)] mt-0.5 truncate">
                          {preset.ratioLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Visual Macro Proportion Bar */}
                <div
                  className="flex h-3 w-full overflow-hidden rounded-full border border-white/15 bg-[rgba(8,8,15,0.8)]"
                  aria-hidden="true"
                >
                  <div
                    style={{ width: `${result.activeMacro.proteinPct}%` }}
                    className="bg-cyan-400 h-full transition-all duration-200"
                    title={`Protein ${result.activeMacro.proteinPct}%`}
                  />
                  <div
                    style={{ width: `${result.activeMacro.carbsPct}%` }}
                    className="bg-emerald-400 h-full transition-all duration-200"
                    title={`Carbs ${result.activeMacro.carbsPct}%`}
                  />
                  <div
                    style={{ width: `${result.activeMacro.fatPct}%` }}
                    className="bg-amber-400 h-full transition-all duration-200"
                    title={`Fat ${result.activeMacro.fatPct}%`}
                  />
                </div>

                {/* Grams Breakdown */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/[0.06] p-3 text-center min-w-0">
                    <p className="text-[11px] font-semibold text-cyan-300">
                      Protein ({result.activeMacro.proteinPct}%)
                    </p>
                    <p
                      data-macro-protein
                      className="mt-1 text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
                    >
                      {result.activeMacro.proteinGrams}g
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] tabular-nums">
                      {fmtNum(result.activeMacro.proteinKcal)} kcal
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] p-3 text-center min-w-0">
                    <p className="text-[11px] font-semibold text-emerald-300">
                      Carbs ({result.activeMacro.carbsPct}%)
                    </p>
                    <p
                      data-macro-carbs
                      className="mt-1 text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
                    >
                      {result.activeMacro.carbsGrams}g
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] tabular-nums">
                      {fmtNum(result.activeMacro.carbsKcal)} kcal
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-3 text-center min-w-0">
                    <p className="text-[11px] font-semibold text-amber-300">
                      Fat ({result.activeMacro.fatPct}%)
                    </p>
                    <p
                      data-macro-fat
                      className="mt-1 text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
                    >
                      {result.activeMacro.fatGrams}g
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] tabular-nums">
                      {fmtNum(result.activeMacro.fatKcal)} kcal
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[var(--text-muted)]">{result.activeMacro.bestFor}</p>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              {result.error}
            </div>
          )}

          {/* Copy Plan CTA */}
          <button
            type="button"
            data-calorie-copy
            disabled={!result.valid}
            onClick={handleCopyPlan}
            className="btn-neon w-full py-3 px-4 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>{copied ? "✓ Copied Calorie & Macro Plan!" : "Copy Plan"}</span>
          </button>

          {/* Non-Medical / Nutritional Disclaimer */}
          <div
            data-calorie-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">
              Informational estimate only — not medical or nutritional diagnosis.
            </strong>{" "}
            Mifflin-St Jeor BMR/TDEE equations estimate population averages and do not account for
            individual body composition, metabolic conditions, pregnancy, medications, or clinical
            needs. Always consult a qualified physician or registered dietitian before making
            significant changes to your calorie intake or diet.
          </div>
        </div>
      </div>
    </section>
  );
}

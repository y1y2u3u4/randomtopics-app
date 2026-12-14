"use client";

import { useMemo, useState } from "react";
import {
  ConversionDirection,
  DEFAULT_SALARY_TO_HOURLY_INPUT,
  HOURS_PER_WEEK_CHIPS,
  OVERTIME_HOURS_CHIPS,
  SALARY_TO_HOURLY_DISCLAIMER,
  SALARY_TO_HOURLY_PRESETS,
  WORKING_WEEKS_CHIPS,
  calculateSalaryToHourly,
  formatSalaryToHourlySummary,
  formatSalaryUsd,
} from "@/lib/generators/salaryToHourlyCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export default function SalaryToHourlyCalculatorApp() {
  const [direction, setDirection] = useState<ConversionDirection>(
    DEFAULT_SALARY_TO_HOURLY_INPUT.direction,
  );
  const [annualInput, setAnnualInput] = useState<string>(
    String(DEFAULT_SALARY_TO_HOURLY_INPUT.annualSalary),
  );
  const [hourlyInput, setHourlyInput] = useState<string>(
    String(DEFAULT_SALARY_TO_HOURLY_INPUT.hourlyWage),
  );
  const [hoursInput, setHoursInput] = useState<string>(
    String(DEFAULT_SALARY_TO_HOURLY_INPUT.hoursPerWeek),
  );
  const [weeksInput, setWeeksInput] = useState<string>(
    String(DEFAULT_SALARY_TO_HOURLY_INPUT.weeksPerYear),
  );
  const [daysInput, setDaysInput] = useState<string>(
    String(DEFAULT_SALARY_TO_HOURLY_INPUT.daysPerWeek),
  );
  const [includeOvertime, setIncludeOvertime] = useState<boolean>(
    DEFAULT_SALARY_TO_HOURLY_INPUT.includeOvertime,
  );
  const [overtimeHoursInput, setOvertimeHoursInput] = useState<string>(
    String(DEFAULT_SALARY_TO_HOURLY_INPUT.overtimeHoursPerWeek),
  );
  const [activePreset, setActivePreset] = useState<string | null>("us-85k");
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateSalaryToHourly({
        direction,
        annualSalary: parseNonNegative(annualInput),
        hourlyWage: parseNonNegative(hourlyInput),
        hoursPerWeek: parseNonNegative(hoursInput),
        weeksPerYear: parseNonNegative(weeksInput),
        daysPerWeek: parseNonNegative(daysInput) || 5,
        includeOvertime,
        overtimeHoursPerWeek: parseNonNegative(overtimeHoursInput),
      }),
    [
      direction,
      annualInput,
      hourlyInput,
      hoursInput,
      weeksInput,
      daysInput,
      includeOvertime,
      overtimeHoursInput,
    ],
  );

  // Synced display values: active driver shows user's raw input; opposite field shows live reverse-calculated value
  const displayedAnnual =
    direction === "annual-to-hourly"
      ? annualInput
      : result.valid
        ? String(result.base.annual)
        : "";
  const displayedHourly =
    direction === "hourly-to-annual"
      ? hourlyInput
      : result.valid
        ? result.base.hourly.toFixed(2)
        : "";

  const handleAnnualChange = (raw: string) => {
    setDirection("annual-to-hourly");
    setAnnualInput(raw);
    setActivePreset(null);
    setCopied(false);
  };

  const handleHourlyChange = (raw: string) => {
    setDirection("hourly-to-annual");
    setHourlyInput(raw);
    setActivePreset(null);
    setCopied(false);
  };

  const handleSwapDirection = () => {
    if (direction === "annual-to-hourly") {
      setHourlyInput(result.valid ? result.base.hourly.toFixed(2) : hourlyInput);
      setDirection("hourly-to-annual");
    } else {
      setAnnualInput(result.valid ? String(result.base.annual) : annualInput);
      setDirection("annual-to-hourly");
    }
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "salary-to-hourly-calculator",
      action: "swap_direction",
    });
  };

  const handlePreset = (presetId: string) => {
    const preset = SALARY_TO_HOURLY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setDirection("annual-to-hourly");
    setAnnualInput(String(preset.annualSalary));
    setHoursInput("40");
    setWeeksInput("52");
    setDaysInput("5");
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "salary-to-hourly-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setDirection(DEFAULT_SALARY_TO_HOURLY_INPUT.direction);
    setAnnualInput(String(DEFAULT_SALARY_TO_HOURLY_INPUT.annualSalary));
    setHourlyInput(String(DEFAULT_SALARY_TO_HOURLY_INPUT.hourlyWage));
    setHoursInput(String(DEFAULT_SALARY_TO_HOURLY_INPUT.hoursPerWeek));
    setWeeksInput(String(DEFAULT_SALARY_TO_HOURLY_INPUT.weeksPerYear));
    setDaysInput(String(DEFAULT_SALARY_TO_HOURLY_INPUT.daysPerWeek));
    setIncludeOvertime(DEFAULT_SALARY_TO_HOURLY_INPUT.includeOvertime);
    setOvertimeHoursInput(
      String(DEFAULT_SALARY_TO_HOURLY_INPUT.overtimeHoursPerWeek),
    );
    setActivePreset("us-85k");
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const summary = formatSalaryToHourlySummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "salary-to-hourly-calculator",
      direction,
      includeOvertime,
    });
    track("generate_success", {
      generator: "salary-to-hourly-calculator",
      action: "copy_summary",
    });
  };

  const showUnpaidComparison = result.valid && result.unpaidWeeksOff > 0;
  const periodRows = result.valid
    ? [
        {
          id: "hourly",
          label: "Hourly",
          note: "Per worked hour",
          value: result.base.hourly,
          full52: result.fullYear52Weeks.hourly,
          accent: true,
        },
        {
          id: "daily",
          label: "Daily",
          note: `${result.daysPerWeek} workdays/wk`,
          value: result.base.daily,
          full52: result.fullYear52Weeks.daily,
          accent: false,
        },
        {
          id: "weekly",
          label: "Weekly",
          note: `${result.hoursPerWeek} hrs/wk`,
          value: result.base.weekly,
          full52: result.fullYear52Weeks.weekly,
          accent: false,
        },
        {
          id: "biweekly",
          label: "Biweekly",
          note: "26 paychecks/yr",
          value: result.base.biweekly,
          full52: result.fullYear52Weeks.biweekly,
          accent: false,
        },
        {
          id: "semi-monthly",
          label: "Semi-Monthly",
          note: "24 paychecks/yr",
          value: result.base.semiMonthly,
          full52: result.fullYear52Weeks.semiMonthly,
          accent: false,
        },
        {
          id: "monthly",
          label: "Monthly",
          note: "12 months/yr",
          value: result.base.monthly,
          full52: result.fullYear52Weeks.monthly,
          accent: false,
        },
        {
          id: "annual",
          label: "Annual",
          note: `${result.totalWorkingHoursPerYear.toLocaleString("en-US")} hrs/yr`,
          value: result.base.annual,
          full52: result.fullYear52Weeks.annual,
          accent: true,
        },
      ]
    : [];

  // Pure SVG Horizontal Bar for Base vs. 1.5x Overtime Pay (fixed viewBox => 0 CLS)
  const svgW = 600;
  const svgH = 38;
  const baseW = result.valid
    ? Math.max(0, Math.min(svgW, (result.baseSharePercent / 100) * svgW))
    : svgW;
  const otW = Math.max(0, svgW - baseW);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-salary-hourly-calculator-app
    >
      {/* 3 US Salary Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick US Salary Presets</span>
          <button
            type="button"
            data-salary-hourly-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SALARY_TO_HOURLY_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-salary-hourly-preset={preset.id}
                aria-pressed={isActive}
                onClick={() => handlePreset(preset.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left border transition-all min-w-0 ${
                  isActive
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] shadow-[0_0_14px_rgba(0,229,255,0.16)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] hover:border-[var(--neon-cyan)]/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {preset.label}
                  </span>
                  <span className="text-xs font-mono text-[var(--neon-cyan)] shrink-0">
                    {preset.badge}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1 leading-snug">
                  {preset.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bidirectional Annual <-> Hourly Converter Hero Box */}
      <div className="glass-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              className="text-base font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Bidirectional Annual ↔ Hourly Converter
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Type in either box—the other side and all 7 pay periods update instantly.
            </p>
          </div>
          <button
            type="button"
            data-salary-hourly-copy
            onClick={handleCopySummary}
            className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.1)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
          >
            {copied ? "Copied ✓" : "Copy Summary"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          {/* Annual Salary Input */}
          <div className="space-y-1.5">
            <label
              htmlFor="sth-annual"
              className="control-label flex items-center justify-between"
            >
              <span>Annual Salary ($/yr)</span>
              {direction === "annual-to-hourly" && (
                <span className="text-[11px] font-semibold text-[var(--neon-cyan)]">
                  Active input
                </span>
              )}
            </label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-[var(--text-muted)]"
                aria-hidden="true"
              >
                $
              </span>
              <input
                id="sth-annual"
                data-salary-hourly-annual
                type="number"
                inputMode="decimal"
                min="0"
                step="1000"
                value={displayedAnnual}
                onChange={(e) => handleAnnualChange(e.target.value)}
                className={`w-full rounded-xl border bg-[rgba(8,8,15,0.75)] pl-8 pr-14 py-3 text-xl font-bold font-mono text-[var(--text-primary)] focus:outline-none tabular-nums ${
                  direction === "annual-to-hourly"
                    ? "border-[var(--neon-cyan)] shadow-[0_0_12px_rgba(0,229,255,0.14)]"
                    : "border-white/15 focus:border-[var(--neon-cyan)]"
                }`}
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                /yr
              </span>
            </div>
          </div>

          {/* Swap Direction Button */}
          <div className="flex justify-center">
            <button
              type="button"
              data-salary-hourly-swap
              onClick={handleSwapDirection}
              aria-label="Swap Annual and Hourly active input direction"
              className="rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-3 text-sm font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 hover:bg-[rgba(0,229,255,0.12)] transition-colors"
            >
              ⇄ Swap
            </button>
          </div>

          {/* Hourly Wage Input */}
          <div className="space-y-1.5">
            <label
              htmlFor="sth-hourly"
              className="control-label flex items-center justify-between"
            >
              <span>Hourly Wage ($/hr)</span>
              {direction === "hourly-to-annual" && (
                <span className="text-[11px] font-semibold text-emerald-300">
                  Active input
                </span>
              )}
            </label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-[var(--text-muted)]"
                aria-hidden="true"
              >
                $
              </span>
              <input
                id="sth-hourly"
                data-salary-hourly-hourly
                type="number"
                inputMode="decimal"
                min="0"
                step="0.5"
                value={displayedHourly}
                onChange={(e) => handleHourlyChange(e.target.value)}
                className={`w-full rounded-xl border bg-[rgba(8,8,15,0.75)] pl-8 pr-14 py-3 text-xl font-bold font-mono text-[var(--text-primary)] focus:outline-none tabular-nums ${
                  direction === "hourly-to-annual"
                    ? "border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.14)]"
                    : "border-white/15 focus:border-emerald-400"
                }`}
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                /hr
              </span>
            </div>
          </div>
        </div>

        {/* Work Schedule Controls: Hours/Week, Working Weeks/Year, Days/Week */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/10">
          {/* Hours per Week */}
          <div className="space-y-2">
            <label
              htmlFor="sth-hours"
              className="control-label flex items-center justify-between"
            >
              <span>Hours per Week</span>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                Default: 40h
              </span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="sth-hours"
                data-salary-hourly-hours
                type="number"
                inputMode="decimal"
                min="1"
                max="168"
                step="0.5"
                value={hoursInput}
                onChange={(e) => {
                  setHoursInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-24 rounded-xl border border-white/15 bg-[rgba(8,8,15,0.7)] px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:border-[var(--neon-cyan)] focus:outline-none tabular-nums"
              />
              <div className="flex flex-wrap gap-1.5 flex-1">
                {HOURS_PER_WEEK_CHIPS.map((h) => {
                  const selected = parseNonNegative(hoursInput) === h;
                  return (
                    <button
                      key={h}
                      type="button"
                      data-salary-hourly-hours-chip={h}
                      aria-pressed={selected}
                      onClick={() => {
                        setHoursInput(String(h));
                        setActivePreset(null);
                        setCopied(false);
                      }}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-mono border transition-colors ${
                        selected
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)] font-bold"
                          : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-secondary)] hover:border-white/25"
                      }`}
                    >
                      {h}h
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Working Weeks per Year (52 or Deduct Unpaid Vacation) */}
          <div className="space-y-2">
            <label
              htmlFor="sth-weeks"
              className="control-label flex items-center justify-between"
            >
              <span>Working Weeks / Year (1–52)</span>
              <span className="text-[11px] font-mono text-emerald-300 tabular-nums">
                {result.totalWorkingHoursPerYear.toLocaleString("en-US")} hrs/yr
                {result.unpaidWeeksOff > 0
                  ? ` (${result.unpaidWeeksOff} unpaid wks off)`
                  : ""}
              </span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="sth-weeks"
                data-salary-hourly-weeks
                type="number"
                inputMode="decimal"
                min="1"
                max="52"
                step="1"
                value={weeksInput}
                onChange={(e) => {
                  setWeeksInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-24 rounded-xl border border-white/15 bg-[rgba(8,8,15,0.7)] px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:border-[var(--neon-cyan)] focus:outline-none tabular-nums"
              />
              <div className="flex flex-wrap gap-1.5 flex-1">
                {WORKING_WEEKS_CHIPS.map((chip) => {
                  const selected = parseNonNegative(weeksInput) === chip.weeks;
                  return (
                    <button
                      key={chip.weeks}
                      type="button"
                      data-salary-hourly-weeks-chip={chip.weeks}
                      aria-pressed={selected}
                      title={chip.hint}
                      onClick={() => {
                        setWeeksInput(String(chip.weeks));
                        setActivePreset(null);
                        setCopied(false);
                      }}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-mono border transition-colors ${
                        selected
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)] font-bold"
                          : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-secondary)] hover:border-white/25"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Optional 1.5x Overtime Estimator */}
        <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.5)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                data-salary-hourly-ot-toggle
                checked={includeOvertime}
                onChange={(e) => {
                  setIncludeOvertime(e.target.checked);
                  setCopied(false);
                  track("generate_success", {
                    generator: "salary-to-hourly-calculator",
                    action: "overtime_toggle",
                    enabled: e.target.checked,
                  });
                }}
                className="h-4 w-4 accent-[var(--neon-cyan)] rounded"
              />
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Include 1.5× Overtime Estimate
              </span>
            </label>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
              <span className="text-emerald-300" data-salary-hourly-ot-rate>
                1.5× OT: <strong>{formatSalaryUsd(result.overtimeRate15x)}/hr</strong>
              </span>
              <span className="text-[var(--text-muted)]">
                2.0× DT: {formatSalaryUsd(result.doubleTimeRate20x)}/hr
              </span>
            </div>
          </div>

          {includeOvertime && (
            <div className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="sth-ot-hours"
                  className="text-xs text-[var(--text-muted)]"
                >
                  Overtime hrs/week:
                </label>
                <input
                  id="sth-ot-hours"
                  data-salary-hourly-ot-hours
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="80"
                  step="1"
                  value={overtimeHoursInput}
                  onChange={(e) => {
                    setOvertimeHoursInput(e.target.value);
                    setCopied(false);
                  }}
                  className="w-20 rounded-lg border border-white/15 bg-[rgba(8,8,15,0.75)] px-2.5 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:border-emerald-400 focus:outline-none tabular-nums"
                />
                <div className="flex flex-wrap gap-1.5">
                  {OVERTIME_HOURS_CHIPS.map((ot) => {
                    const selected = parseNonNegative(overtimeHoursInput) === ot;
                    return (
                      <button
                        key={ot}
                        type="button"
                        data-salary-hourly-ot-chip={ot}
                        aria-pressed={selected}
                        onClick={() => {
                          setOvertimeHoursInput(String(ot));
                          setCopied(false);
                        }}
                        className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-colors ${
                          selected
                            ? "border-emerald-400 bg-emerald-500/15 text-emerald-300 font-bold"
                            : "border-white/10 bg-[rgba(8,8,15,0.6)] text-[var(--text-secondary)] hover:border-white/25"
                        }`}
                      >
                        +{ot}h OT
                      </button>
                    );
                  })}
                </div>
              </div>

              {result.valid && result.overtimeHoursPerWeek > 0 && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
                    <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 p-3">
                      <p className="text-[var(--text-muted)]">Extra OT / Week</p>
                      <p className="text-base font-bold font-mono text-emerald-300 mt-0.5">
                        +{formatSalaryUsd(result.weeklyOvertimePay)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 p-3">
                      <p className="text-[var(--text-muted)]">Extra OT / Year</p>
                      <p className="text-base font-bold font-mono text-emerald-300 mt-0.5">
                        +{formatSalaryUsd(result.annualOvertimePay)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.08)] p-3">
                      <p className="text-[var(--text-muted)]">
                        Total Annual w/ OT
                      </p>
                      <p
                        data-salary-hourly-total-with-ot
                        className="text-base font-bold font-mono text-[var(--neon-cyan)] mt-0.5"
                      >
                        {formatSalaryUsd(result.totalAnnualWithOvertime)}
                      </p>
                    </div>
                  </div>
                  <svg
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    width={svgW}
                    height={svgH}
                    role="img"
                    aria-label="Regular base pay versus 1.5x overtime pay share"
                    className="w-full h-auto block"
                  >
                    <rect
                      x={0}
                      y={6}
                      width={baseW}
                      height={26}
                      rx={6}
                      fill="#00e5ff"
                      fillOpacity="0.85"
                    />
                    <rect
                      x={baseW}
                      y={6}
                      width={otW}
                      height={26}
                      rx={6}
                      fill="#34d399"
                      fillOpacity="0.9"
                    />
                  </svg>
                  <div className="flex flex-wrap justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                    <span>
                      Base Pay: {result.baseSharePercent.toFixed(1)}%
                    </span>
                    <span>
                      1.5× Overtime: {result.overtimeSharePercent.toFixed(1)}% ·
                      Blended Avg: {formatSalaryUsd(result.effectiveBlendedHourly)}/hr
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Complete 7-Period Pay Table */}
      {!result.valid ? (
        <div
          role="alert"
          className="glass-card p-6 border-amber-400/40 bg-amber-500/10 text-sm text-amber-200"
        >
          {result.error}
        </div>
      ) : (
        <div className="glass-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                className="text-base font-bold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Complete 7-Period Pay Breakdown
              </h2>
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                Based on {result.hoursPerWeek} hrs/week × {result.weeksPerYear}{" "}
                weeks/year ({result.totalWorkingHoursPerYear.toLocaleString("en-US")}{" "}
                hrs/yr) · Gross pre-tax
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="sth-days" className="text-[var(--text-muted)]">
                Days/wk:
              </label>
              <select
                id="sth-days"
                data-salary-hourly-days
                value={daysInput}
                onChange={(e) => {
                  setDaysInput(e.target.value);
                  setCopied(false);
                }}
                className="rounded-lg border border-white/15 bg-[rgba(8,8,15,0.8)] px-2 py-1 text-xs font-mono text-[var(--text-primary)] focus:border-[var(--neon-cyan)] focus:outline-none"
              >
                {[3, 4, 5, 6, 7].map((d) => (
                  <option key={d} value={String(d)}>
                    {d} days
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table
              className="w-full text-sm border-collapse tabular-nums"
              data-salary-hourly-table
            >
              <thead className="bg-[#0d1020]">
                <tr className="text-left text-xs text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2.5 px-3.5">Pay Period</th>
                  <th className="py-2.5 px-3.5">Basis</th>
                  <th className="py-2.5 px-3.5 text-right">
                    {showUnpaidComparison
                      ? `Your Schedule (${result.weeksPerYear} wks)`
                      : "Gross Pay"}
                  </th>
                  {showUnpaidComparison && (
                    <th className="py-2.5 px-3.5 text-right">
                      Full Year (52 wks)
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {periodRows.map((row) => (
                  <tr
                    key={row.id}
                    data-salary-period-row={row.id}
                    className="hover:bg-white/[0.02]"
                  >
                    <td className="py-2.5 px-3.5 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.label}
                    </td>
                    <td className="py-2.5 px-3.5 text-xs text-[var(--text-muted)] whitespace-nowrap">
                      {row.note}
                    </td>
                    <td
                      data-salary-period-value={row.id}
                      className={`py-2.5 px-3.5 font-mono text-right whitespace-nowrap ${
                        row.accent
                          ? "text-base font-extrabold text-[var(--neon-cyan)]"
                          : "text-sm font-semibold text-[var(--text-primary)]"
                      }`}
                    >
                      {formatSalaryUsd(row.value)}
                    </td>
                    {showUnpaidComparison && (
                      <td className="py-2.5 px-3.5 font-mono text-xs text-[var(--text-muted)] text-right whitespace-nowrap">
                        {formatSalaryUsd(row.full52)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {showUnpaidComparison && (
            <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 tabular-nums">
              {direction === "hourly-to-annual" ? (
                <>
                  Taking <strong>{result.unpaidWeeksOff} unpaid weeks off</strong>{" "}
                  reduces annual gross pay by{" "}
                  <strong>
                    {formatSalaryUsd(Math.abs(result.unpaidWeeksAnnualDelta))}
                  </strong>{" "}
                  compared to working all 52 weeks (
                  {formatSalaryUsd(result.fullYear52Weeks.annual)}/yr).
                </>
              ) : (
                <>
                  Earning{" "}
                  <strong>{formatSalaryUsd(result.base.annual, 0)}/yr</strong>{" "}
                  across <strong>{result.weeksPerYear} working weeks</strong>{" "}
                  raises your effective hourly rate to{" "}
                  <strong>{formatSalaryUsd(result.base.hourly)}/hr</strong> (vs.{" "}
                  {formatSalaryUsd(result.fullYear52Weeks.hourly)}/hr over 52
                  weeks).
                </>
              )}
            </div>
          )}

          <p className="text-xs text-[var(--text-muted)]">
            {SALARY_TO_HOURLY_DISCLAIMER}
          </p>
        </div>
      )}
    </section>
  );
}

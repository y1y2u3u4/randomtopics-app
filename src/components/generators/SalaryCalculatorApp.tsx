"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_SALARY_INPUT,
  OVERTIME_HOUR_CHIPS,
  PAY_PERIOD_META,
  PayPeriod,
  SALARY_DISCLAIMER,
  SALARY_PRESETS,
  TimeOffMode,
  calculateSalary,
  formatSalaryBreakdownSummary,
  formatSalaryUsd,
} from "@/lib/generators/salaryCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export default function SalaryCalculatorApp() {
  const [amountInput, setAmountInput] = useState<string>(
    String(DEFAULT_SALARY_INPUT.amount),
  );
  const [period, setPeriod] = useState<PayPeriod>(DEFAULT_SALARY_INPUT.period);
  const [hoursPerWeekInput, setHoursPerWeekInput] = useState<string>(
    String(DEFAULT_SALARY_INPUT.hoursPerWeek),
  );
  const [daysPerWeekInput, setDaysPerWeekInput] = useState<string>(
    String(DEFAULT_SALARY_INPUT.daysPerWeek),
  );
  const [holidaysInput, setHolidaysInput] = useState<string>(
    String(DEFAULT_SALARY_INPUT.holidaysPerYear),
  );
  const [vacationInput, setVacationInput] = useState<string>(
    String(DEFAULT_SALARY_INPUT.vacationDaysPerYear),
  );
  const [timeOffMode, setTimeOffMode] = useState<TimeOffMode>(
    DEFAULT_SALARY_INPUT.timeOffMode ?? "unpaid",
  );
  const [overtimeHoursInput, setOvertimeHoursInput] = useState<string>(
    String(DEFAULT_SALARY_INPUT.overtimeHoursPerWeek ?? 0),
  );
  const [activePreset, setActivePreset] = useState<string | null>("annual-75k");
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateSalary({
        amount: parseNonNegative(amountInput),
        period,
        hoursPerWeek: parseNonNegative(hoursPerWeekInput),
        daysPerWeek: parseNonNegative(daysPerWeekInput),
        holidaysPerYear: parseNonNegative(holidaysInput),
        vacationDaysPerYear: parseNonNegative(vacationInput),
        timeOffMode,
        overtimeHoursPerWeek: parseNonNegative(overtimeHoursInput),
      }),
    [
      amountInput,
      period,
      hoursPerWeekInput,
      daysPerWeekInput,
      holidaysInput,
      vacationInput,
      timeOffMode,
      overtimeHoursInput,
    ],
  );

  const handlePreset = (presetId: string) => {
    const preset = SALARY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setAmountInput(String(preset.amount));
    setPeriod(preset.period);
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "salary-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handlePeriodSelect = (nextPeriod: PayPeriod) => {
    if (nextPeriod === period) return;
    setPeriod(nextPeriod);
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "salary-calculator",
      action: "period_switch",
      period: nextPeriod,
    });
  };

  const handleReset = () => {
    setAmountInput(String(DEFAULT_SALARY_INPUT.amount));
    setPeriod(DEFAULT_SALARY_INPUT.period);
    setHoursPerWeekInput(String(DEFAULT_SALARY_INPUT.hoursPerWeek));
    setDaysPerWeekInput(String(DEFAULT_SALARY_INPUT.daysPerWeek));
    setHolidaysInput(String(DEFAULT_SALARY_INPUT.holidaysPerYear));
    setVacationInput(String(DEFAULT_SALARY_INPUT.vacationDaysPerYear));
    setTimeOffMode("unpaid");
    setOvertimeHoursInput("0");
    setActivePreset("annual-75k");
    setCopied(false);
  };

  const handleCopyBreakdown = async () => {
    const text = formatSalaryBreakdownSummary(result);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "salary-calculator",
      period,
      timeOffMode,
    });
    track("generate_success", {
      generator: "salary-calculator",
      action: "copy_breakdown",
    });
  };

  // Pure SVG working days vs holidays/vacation bar
  const svgW = 600;
  const svgH = 38;
  const workedPct =
    result.standardWorkDaysPerYear > 0
      ? (result.adjustedWorkDaysPerYear / result.standardWorkDaysPerYear) * 100
      : 100;
  const offPct = Math.max(0, 100 - workedPct);
  const workedW = (workedPct / 100) * svgW;
  const offW = Math.max(0, svgW - workedW);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-salary-calculator-app
    >
      {/* Quick 1-Click Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick Pay Presets</span>
          <button
            type="button"
            data-salary-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {SALARY_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-salary-preset={preset.id}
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4 min-w-0">
          {/* Salary Amount */}
          <div className="space-y-1.5">
            <label htmlFor="salary-amount" className="control-label block">
              Pay Amount ($)
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="salary-amount"
                data-salary-amount
                type="text"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "salary-calculator",
                    action: "amount_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-4 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Input Pay Period Selector (all 7 periods) */}
          <div className="space-y-1.5">
            <span className="control-label block">Input Pay Period</span>
            <div
              role="group"
              aria-label="Pay period"
              className="grid grid-cols-2 sm:grid-cols-3 gap-1.5"
            >
              {PAY_PERIOD_META.map((item) => {
                const selected = period === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-salary-period={item.id}
                    aria-pressed={selected}
                    onClick={() => handlePeriodSelect(item.id)}
                    className={`rounded-lg py-2 px-2 text-xs font-bold border transition-all truncate ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Work Schedule */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <div className="space-y-1.5">
              <label htmlFor="salary-hours-week" className="control-label block">
                Hours / Week
              </label>
              <input
                id="salary-hours-week"
                data-salary-hours-week
                type="text"
                inputMode="decimal"
                value={hoursPerWeekInput}
                onChange={(e) => {
                  setHoursPerWeekInput(e.target.value);
                  setCopied(false);
                  track("generate_success", {
                    generator: "salary-calculator",
                    action: "hours_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="salary-days-week" className="control-label block">
                Days / Week
              </label>
              <input
                id="salary-days-week"
                data-salary-days-week
                type="text"
                inputMode="decimal"
                value={daysPerWeekInput}
                onChange={(e) => {
                  setDaysPerWeekInput(e.target.value);
                  setCopied(false);
                  track("generate_success", {
                    generator: "salary-calculator",
                    action: "days_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Holidays & Vacation Days */}
          <div className="space-y-2.5 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between gap-2">
              <span className="control-label">Holidays &amp; Vacation / Yr</span>
              <span
                data-salary-total-days-off
                className="text-[11px] tabular-nums text-[var(--text-muted)]"
              >
                {result.totalTimeOffDays} days off ·{" "}
                {result.adjustedWorkHoursPerYear.toLocaleString("en-US")} hrs
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="salary-holidays"
                  className="text-[11px] text-[var(--text-muted)] block"
                >
                  Holidays / Yr
                </label>
                <input
                  id="salary-holidays"
                  data-salary-holidays
                  type="text"
                  inputMode="numeric"
                  value={holidaysInput}
                  onChange={(e) => {
                    setHolidaysInput(e.target.value);
                    setCopied(false);
                    track("generate_success", {
                      generator: "salary-calculator",
                      action: "holidays_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="salary-vacation"
                  className="text-[11px] text-[var(--text-muted)] block"
                >
                  Vacation Days / Yr
                </label>
                <input
                  id="salary-vacation"
                  data-salary-vacation
                  type="text"
                  inputMode="numeric"
                  value={vacationInput}
                  onChange={(e) => {
                    setVacationInput(e.target.value);
                    setCopied(false);
                    track("generate_success", {
                      generator: "salary-calculator",
                      action: "vacation_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            {/* Unpaid vs Paid PTO Toggle */}
            <div
              role="group"
              aria-label="Holiday and vacation pay treatment"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
            >
              <button
                type="button"
                data-salary-timeoff-mode="unpaid"
                aria-pressed={timeOffMode === "unpaid"}
                onClick={() => {
                  setTimeOffMode("unpaid");
                  setCopied(false);
                  track("generate_success", {
                    generator: "salary-calculator",
                    action: "timeoff_mode",
                    mode: "unpaid",
                  });
                }}
                className={`rounded-lg py-1.5 text-[11px] font-bold transition-all ${
                  timeOffMode === "unpaid"
                    ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Unpaid Time Off
              </button>
              <button
                type="button"
                data-salary-timeoff-mode="paid"
                aria-pressed={timeOffMode === "paid"}
                onClick={() => {
                  setTimeOffMode("paid");
                  setCopied(false);
                  track("generate_success", {
                    generator: "salary-calculator",
                    action: "timeoff_mode",
                    mode: "paid",
                  });
                }}
                className={`rounded-lg py-1.5 text-[11px] font-bold transition-all ${
                  timeOffMode === "paid"
                    ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Paid PTO (Effective)
              </button>
            </div>
          </div>

          {/* Optional Overtime Hours Preview */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="salary-ot-hours" className="control-label text-emerald-300">
                Weekly Overtime (1.5×)
              </label>
              <span className="text-[11px] tabular-nums text-emerald-300/80">
                {formatSalaryUsd(result.overtimeRate15x)}/hr OT
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {OVERTIME_HOUR_CHIPS.map((hrs) => {
                const selected = parseNonNegative(overtimeHoursInput) === hrs;
                return (
                  <button
                    key={hrs}
                    type="button"
                    data-salary-ot-chip={hrs}
                    onClick={() => {
                      setOvertimeHoursInput(String(hrs));
                      setCopied(false);
                      track("generate_success", {
                        generator: "salary-calculator",
                        action: "overtime_chip",
                        hours: hrs,
                      });
                    }}
                    className={`rounded-lg py-1.5 text-xs font-bold tabular-nums border transition-all ${
                      selected
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {hrs === 0 ? "0 hrs" : `+${hrs} hrs`}
                  </button>
                );
              })}
            </div>
            <input
              id="salary-ot-hours"
              data-salary-ot-hours
              type="text"
              inputMode="decimal"
              aria-label="Custom overtime hours per week"
              value={overtimeHoursInput}
              onChange={(e) => {
                setOvertimeHoursInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-emerald-400/25 px-3.5 py-2 text-sm font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-emerald-400"
            />
          </div>

          {/* Copy Breakdown Button */}
          <button
            type="button"
            data-salary-copy
            disabled={!result.valid}
            onClick={handleCopyBreakdown}
            className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {copied ? "✓ Copied Full Breakdown!" : "Copy Full Breakdown"}
          </button>
        </div>

        {/* Right: Hero KPIs + 7-Period Synced Table + Overtime 1.5x Card + SVG */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Top Dual Headline: Annual & Hourly */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.06)] p-4 min-w-0">
              <span className="text-[11px] uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                Annual Salary (Unadjusted)
              </span>
              <p
                data-salary-headline-annual
                className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--text-primary)] truncate"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatSalaryUsd(result.unadjusted.annual)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                Adjusted:{" "}
                <strong
                  data-salary-headline-annual-adj
                  className="text-amber-300"
                >
                  {formatSalaryUsd(result.adjusted.annual)}
                </strong>
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-4 min-w-0">
              <span className="text-[11px] uppercase tracking-widest text-emerald-300 font-bold">
                Hourly Rate ({result.standardWorkHoursPerYear.toLocaleString("en-US")} hrs/yr)
              </span>
              <p
                data-salary-headline-hourly
                className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-emerald-300 truncate"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatSalaryUsd(result.unadjusted.hourly)}
                <span className="text-sm font-semibold text-emerald-200/80">
                  /hr
                </span>
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                Adjusted:{" "}
                <strong
                  data-salary-headline-hourly-adj
                  className="text-[var(--text-primary)]"
                >
                  {formatSalaryUsd(result.adjusted.hourly)}/hr
                </strong>
              </p>
            </div>
          </div>

          {/* All 7 Pay Periods Table: Unadjusted vs Holiday/Vacation Adjusted */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                className="text-sm sm:text-base font-bold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                All 7 Pay Periods — Unadjusted vs. Time-Off Adjusted
              </h2>
              <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                {result.hoursPerDay.toFixed(1)} hrs/day ·{" "}
                {result.adjustedWorkDaysPerYear}/{result.standardWorkDaysPerYear}{" "}
                workdays
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table
                data-salary-periods-table
                className="w-full text-xs sm:text-sm border-collapse"
              >
                <thead className="bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                      Pay Period
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                      Unadjusted (52 wk)
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                      {timeOffMode === "paid"
                        ? "Paid PTO Effective"
                        : "Holiday/Vac. Adjusted"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] tabular-nums">
                  {result.rows.map((row) => {
                    const isInputRow = row.id === period;
                    return (
                      <tr
                        key={row.id}
                        data-salary-row={row.id}
                        className={
                          isInputRow
                            ? "bg-[rgba(0,229,255,0.08)]"
                            : "hover:bg-white/[0.03] transition-colors"
                        }
                      >
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="font-bold text-[var(--text-primary)]">
                            {row.label}
                          </span>
                          <span className="block text-[10px] text-[var(--text-muted)]">
                            {row.cadenceNote}
                          </span>
                        </td>
                        <td
                          data-salary-unadjusted={row.id}
                          className="py-2.5 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap"
                        >
                          {formatSalaryUsd(row.unadjusted)}
                        </td>
                        <td
                          data-salary-adjusted={row.id}
                          className="py-2.5 px-3 text-right font-mono font-bold text-amber-300 whitespace-nowrap"
                        >
                          {formatSalaryUsd(row.adjusted)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Overtime 1.5x Preview Card */}
          <div
            data-salary-overtime-card
            className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] p-4 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                US FLSA Overtime (1.5×) &amp; Double-Time Preview
              </span>
              <span className="text-[11px] text-emerald-200/80">
                Non-exempt hours &gt; 40/wk
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
              <div>
                <p className="text-[11px] text-emerald-200/80">
                  Overtime Rate (1.5×)
                </p>
                <p
                  data-salary-overtime-15x
                  className="text-xl font-extrabold text-emerald-300"
                >
                  {formatSalaryUsd(result.overtimeRate15x)}/hr
                </p>
              </div>
              <div>
                <p className="text-[11px] text-emerald-200/80">
                  Double-Time (2.0×)
                </p>
                <p
                  data-salary-overtime-2x
                  className="text-xl font-extrabold text-[var(--text-primary)]"
                >
                  {formatSalaryUsd(result.doubleTimeRate2x)}/hr
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] text-emerald-200/80">
                  {result.overtimeHoursPerWeek > 0
                    ? `+${result.overtimeHoursPerWeek} OT hrs/wk Extra`
                    : "Example: +5 OT hrs/wk"}
                </p>
                <p
                  data-salary-overtime-annual
                  className="text-lg font-extrabold text-amber-300"
                >
                  +
                  {formatSalaryUsd(
                    result.overtimeHoursPerWeek > 0
                      ? result.annualOvertimePay
                      : result.overtimeRate15x * 5 * 52,
                    0,
                  )}
                  /yr
                </p>
              </div>
            </div>
            {result.overtimeHoursPerWeek > 0 && (
              <p className="text-xs text-emerald-200 tabular-nums pt-1 border-t border-emerald-400/20">
                Gross Annual with +{result.overtimeHoursPerWeek} OT hrs/wk:{" "}
                <strong>{formatSalaryUsd(result.annualTotalWithOvertime)}</strong>{" "}
                (+{formatSalaryUsd(result.weeklyOvertimePay)}/wk)
              </p>
            )}
          </div>

          {/* Pure SVG Workdays vs Time Off Visual */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Annual Work Schedule Split
              </span>
              <span className="tabular-nums text-[var(--text-muted)]">
                {result.adjustedWorkDaysPerYear} worked days ({workedPct.toFixed(1)}
                %) · {result.totalTimeOffDays} days off ({offPct.toFixed(1)}%)
              </span>
            </div>
            <div className="w-full overflow-hidden">
              <svg
                data-salary-svg-bar
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Annual schedule split: ${result.adjustedWorkDaysPerYear} worked days (${workedPct.toFixed(1)}%) and ${result.totalTimeOffDays} holidays and vacation days (${offPct.toFixed(1)}%)`}
              >
                <defs>
                  <clipPath id="salary-days-bar-clip">
                    <rect x="0" y="5" width={svgW} height="28" rx="9" ry="9" />
                  </clipPath>
                </defs>
                <g clipPath="url(#salary-days-bar-clip)">
                  <rect x="0" y="5" width={workedW} height="28" fill="#00e5ff" fillOpacity="0.9" />
                  <rect x={workedW} y="5" width={offW} height="28" fill="#f59e0b" fillOpacity="0.9" />
                </g>
                {workedW >= 110 && (
                  <text
                    x={workedW / 2}
                    y="23"
                    textAnchor="middle"
                    fill="#07111c"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {result.adjustedWorkHoursPerYear.toLocaleString("en-US")} worked hrs
                  </text>
                )}
                {offW >= 54 && (
                  <text
                    x={workedW + offW / 2}
                    y="23"
                    textAnchor="middle"
                    fill="#1a1103"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {result.totalTimeOffDays}d off
                  </text>
                )}
              </svg>
            </div>
          </div>

          {/* Financial & Tax Disclaimer */}
          <div
            data-salary-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{SALARY_DISCLAIMER}</strong>{" "}
            Figures represent gross pre-tax wages and exclude federal/state
            income taxes, FICA (Social Security &amp; Medicare), 401(k), and
            health benefit deductions.
          </div>
        </div>
      </div>
    </section>
  );
}

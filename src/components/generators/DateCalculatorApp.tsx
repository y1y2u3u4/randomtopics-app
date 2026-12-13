"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  DATE_SHIFT_UNITS,
  DEFAULT_START_ISO,
  DateBetweenPreset,
  DateCalcTab,
  DateShiftOperation,
  DateShiftUnit,
  QUICK_SHIFT_AMOUNTS,
  buildBetweenPresets,
  calculateDateBetween,
  calculateDateShift,
  formatDateBetweenSummary,
  formatDateShiftSummary,
  formatIsoDate,
  formatWeeksDaysLabel,
  formatYearsMonthsDaysLabel,
  fromEpochDay,
  getTodayIso,
  parseIsoDate,
  toEpochDay,
} from "@/lib/generators/dateCalculator";
import { track } from "@/lib/track";

const subscribeNoop = () => () => {};

function fmtNum(n: number): string {
  return n.toLocaleString("en-US");
}

function parseNonNegativeInt(raw: string): number {
  const cleaned = raw.replace(/[^0-9]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseInt(cleaned, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 100_000) : 0;
}

export default function DateCalculatorApp() {
  const clientTodayIso = useSyncExternalStore(
    subscribeNoop,
    () => getTodayIso(),
    () => DEFAULT_START_ISO,
  );

  const defaultEndForToday = useMemo(() => {
    const parsed = parseIsoDate(clientTodayIso) ?? parseIsoDate(DEFAULT_START_ISO)!;
    return formatIsoDate(fromEpochDay(toEpochDay(parsed) + 90));
  }, [clientTodayIso]);

  const [activeTab, setActiveTab] = useState<DateCalcTab>("between");

  // Tab 1: Days Between Two Dates
  const [startOverride, setStartOverride] = useState<string | null>(null);
  const [endOverride, setEndOverride] = useState<string | null>(null);
  const [includeEndDate, setIncludeEndDate] = useState<boolean>(false);
  const [activePresetId, setActivePresetId] = useState<string | null>("90-day-sprint");

  // Tab 2: Add / Subtract from Date
  const [baseOverride, setBaseOverride] = useState<string | null>(null);
  const [operation, setOperation] = useState<DateShiftOperation>("add");
  const [amountInput, setAmountInput] = useState<string>("30");
  const [unit, setUnit] = useState<DateShiftUnit>("business-days");

  const [copied, setCopied] = useState<boolean>(false);

  const startIso = startOverride ?? clientTodayIso;
  const endIso = endOverride ?? defaultEndForToday;
  const baseIso = baseOverride ?? clientTodayIso;

  const presets = useMemo(() => buildBetweenPresets(clientTodayIso), [clientTodayIso]);

  const betweenResult = useMemo(
    () => calculateDateBetween({ startIso, endIso, includeEndDate }),
    [startIso, endIso, includeEndDate],
  );

  const shiftResult = useMemo(
    () =>
      calculateDateShift({
        baseIso,
        operation,
        amount: parseNonNegativeInt(amountInput),
        unit,
      }),
    [baseIso, operation, amountInput, unit],
  );

  const handleTabSwitch = (nextTab: DateCalcTab) => {
    setActiveTab(nextTab);
    setCopied(false);
    track("generate_success", {
      generator: "date-calculator",
      action: "tab_switch",
      tab: nextTab,
    });
  };

  const handleBetweenPreset = (preset: DateBetweenPreset) => {
    setStartOverride(preset.startIso);
    setEndOverride(preset.endIso);
    setIncludeEndDate(preset.includeEndDate);
    setActivePresetId(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "date-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleSwapDates = () => {
    const prevStart = startIso;
    const prevEnd = endIso;
    setStartOverride(prevEnd);
    setEndOverride(prevStart);
    setActivePresetId(null);
    setCopied(false);
    track("generate_success", {
      generator: "date-calculator",
      action: "swap_dates",
    });
  };

  const handleCopy = async () => {
    const summary =
      activeTab === "between"
        ? formatDateBetweenSummary(betweenResult)
        : formatDateShiftSummary(shiftResult);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "date-calculator",
      tab: activeTab,
    });
    track("generate_success", {
      generator: "date-calculator",
      action: "copy_summary",
      tab: activeTab,
    });
  };

  const canCopy = activeTab === "between" ? betweenResult.valid : shiftResult.valid;

  return (
    <section
      className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-date-calculator-app
    >
      {/* Mode Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Date calculator mode"
        className="glass-card p-1.5 grid grid-cols-2 gap-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "between"}
          data-date-tab="between"
          onClick={() => handleTabSwitch("between")}
          className={`rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold transition-all ${
            activeTab === "between"
              ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)] shadow-[0_0_16px_rgba(0,229,255,0.18)]"
              : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Days Between Two Dates
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "add-subtract"}
          data-date-tab="add-subtract"
          onClick={() => handleTabSwitch("add-subtract")}
          className={`rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold transition-all ${
            activeTab === "add-subtract"
              ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)] shadow-[0_0_16px_rgba(0,229,255,0.18)]"
              : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Add / Subtract from Date
        </button>
      </div>

      {activeTab === "between" ? (
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          data-panel-between
        >
          {/* Left Column: Inputs & Presets */}
          <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-5 min-w-0">
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="date-start-input" className="control-label">
                    Start Date
                  </label>
                  <button
                    type="button"
                    data-start-today
                    onClick={() => {
                      setStartOverride(null);
                      setActivePresetId(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "date-calculator",
                        action: "start_today",
                      });
                    }}
                    className="text-xs text-[var(--neon-cyan)] hover:underline"
                  >
                    Today
                  </button>
                </div>
                <input
                  id="date-start-input"
                  data-date-start
                  type="date"
                  value={startIso}
                  onChange={(e) => {
                    setStartOverride(e.target.value);
                    setActivePresetId(null);
                    setCopied(false);
                    if (e.target.value) {
                      track("generate_success", {
                        generator: "date-calculator",
                        action: "start_change",
                      });
                    }
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-3 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  data-swap-dates
                  onClick={handleSwapDates}
                  className="rounded-lg border border-white/15 bg-white/[0.04] hover:border-[var(--neon-cyan)]/50 px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  ⇅ Swap Dates
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="date-end-input" className="control-label">
                    End Date
                  </label>
                  <button
                    type="button"
                    data-end-today
                    onClick={() => {
                      setEndOverride(clientTodayIso);
                      setActivePresetId(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "date-calculator",
                        action: "end_today",
                      });
                    }}
                    className="text-xs text-[var(--neon-cyan)] hover:underline"
                  >
                    Today
                  </button>
                </div>
                <input
                  id="date-end-input"
                  data-date-end
                  type="date"
                  value={endIso}
                  onChange={(e) => {
                    setEndOverride(e.target.value);
                    setActivePresetId(null);
                    setCopied(false);
                    if (e.target.value) {
                      track("generate_success", {
                        generator: "date-calculator",
                        action: "end_change",
                      });
                    }
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-3 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              {/* Include End Date Switch */}
              <label className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3.5 py-3 cursor-pointer select-none">
                <div className="min-w-0">
                  <span className="text-sm font-bold text-[var(--text-primary)] block">
                    Include End Date (+1 day)
                  </span>
                  <span className="text-xs text-[var(--text-muted)] block">
                    Count both start &amp; end dates inclusively
                  </span>
                </div>
                <input
                  type="checkbox"
                  data-include-end-date
                  checked={includeEndDate}
                  onChange={(e) => {
                    setIncludeEndDate(e.target.checked);
                    setCopied(false);
                    track("generate_success", {
                      generator: "date-calculator",
                      action: "toggle_include_end",
                      included: e.target.checked,
                    });
                  }}
                  className="h-5 w-5 accent-[var(--neon-cyan)] rounded shrink-0 cursor-pointer"
                />
              </label>
            </div>

            {/* Quick Presets */}
            <div className="space-y-2 pt-3 border-t border-white/[0.06]">
              <span className="control-label block">Quick Presets</span>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    data-between-preset={preset.id}
                    onClick={() => handleBetweenPreset(preset)}
                    className={`category-tag text-xs font-semibold ${
                      activePresetId === preset.id
                        ? "!border-[var(--neon-cyan)] !text-[var(--neon-cyan)] !bg-[rgba(0,229,255,0.12)]"
                        : ""
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Live Results */}
          <div
            className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-4 min-w-0"
            aria-live="polite"
          >
            {betweenResult.valid ? (
              <>
                <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-gradient-to-br from-[rgba(0,229,255,0.1)] to-[rgba(255,46,151,0.06)] p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--neon-cyan)]">
                      Total Calendar Days
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {betweenResult.includeEndDate ? "Inclusive (+1 day)" : "Exclusive of end date"}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <p
                      data-total-days
                      className="text-4xl sm:text-6xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {fmtNum(betweenResult.totalDays)}
                    </p>
                    <span className="text-sm sm:text-base font-semibold text-[var(--text-muted)]">
                      {betweenResult.totalDays === 1 ? "day" : "days"}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {betweenResult.startWeekday}, {betweenResult.startFormatted} →{" "}
                    {betweenResult.endWeekday}, {betweenResult.endFormatted}
                  </p>
                  {betweenResult.isReversed && (
                    <p className="text-xs text-amber-300 font-medium">
                      End Date is earlier than Start Date — showing absolute span.
                    </p>
                  )}
                </div>

                {/* Primary 4 Breakdown Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-emerald-300">
                      Business Days (Mon–Fri)
                    </p>
                    <p
                      data-business-days
                      className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--text-primary)]"
                    >
                      {fmtNum(betweenResult.businessDays)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Weekdays excluding Sat &amp; Sun
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Weekend Days (Sat–Sun)
                    </p>
                    <p
                      data-weekend-days
                      className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--text-primary)]"
                    >
                      {fmtNum(betweenResult.weekendDays)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {fmtNum(betweenResult.businessDays)} + {fmtNum(betweenResult.weekendDays)} ={" "}
                      {fmtNum(betweenResult.totalDays)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Weeks + Days
                    </p>
                    <p
                      data-weeks-days
                      className="mt-1 text-base sm:text-lg font-extrabold tabular-nums text-[var(--neon-cyan)]"
                    >
                      {formatWeeksDaysLabel(betweenResult.weeks, betweenResult.remainingDays)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {fmtNum(betweenResult.totalHours)} total hours
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Years / Months / Days
                    </p>
                    <p
                      data-ymd-breakdown
                      className="mt-1 text-base sm:text-lg font-extrabold tabular-nums text-[var(--text-primary)]"
                    >
                      {formatYearsMonthsDaysLabel(
                        betweenResult.years,
                        betweenResult.months,
                        betweenResult.days,
                      )}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {betweenResult.leapDaysInSpan > 0
                        ? `Includes ${betweenResult.leapDaysInSpan} leap ${betweenResult.leapDaysInSpan === 1 ? "day" : "days"} (Feb 29)`
                        : "Calendar-accurate month lengths"}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                {betweenResult.error}
              </div>
            )}

            <button
              type="button"
              data-date-copy
              disabled={!canCopy}
              onClick={handleCopy}
              className="btn-neon w-full py-3 px-4 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>{copied ? "✓ Copied Date Summary!" : "Copy Summary"}</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          data-panel-add-subtract
        >
          {/* Left Column: Base Date, +/- Operation, Amount, Unit */}
          <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-5 min-w-0">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="date-base-input" className="control-label">
                  Base Date
                </label>
                <button
                  type="button"
                  data-base-today
                  onClick={() => {
                    setBaseOverride(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "date-calculator",
                      action: "base_today",
                    });
                  }}
                  className="text-xs text-[var(--neon-cyan)] hover:underline"
                >
                  Today
                </button>
              </div>
              <input
                id="date-base-input"
                data-date-base
                type="date"
                value={baseIso}
                onChange={(e) => {
                  setBaseOverride(e.target.value);
                  setCopied(false);
                  if (e.target.value) {
                    track("generate_success", {
                      generator: "date-calculator",
                      action: "base_change",
                    });
                  }
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-3 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>

            {/* Add / Subtract Toggle */}
            <div className="space-y-2">
              <span className="control-label block">Operation</span>
              <div
                role="group"
                aria-label="Add or subtract from date"
                className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
              >
                <button
                  type="button"
                  data-op-add
                  aria-pressed={operation === "add"}
                  onClick={() => {
                    setOperation("add");
                    setCopied(false);
                    track("generate_success", {
                      generator: "date-calculator",
                      action: "op_add",
                    });
                  }}
                  className={`rounded-lg py-2 px-3 text-sm font-bold transition-all ${
                    operation === "add"
                      ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  + Add
                </button>
                <button
                  type="button"
                  data-op-subtract
                  aria-pressed={operation === "subtract"}
                  onClick={() => {
                    setOperation("subtract");
                    setCopied(false);
                    track("generate_success", {
                      generator: "date-calculator",
                      action: "op_subtract",
                    });
                  }}
                  className={`rounded-lg py-2 px-3 text-sm font-bold transition-all ${
                    operation === "subtract"
                      ? "bg-[rgba(255,46,151,0.18)] border border-[var(--neon-pink)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  − Subtract
                </button>
              </div>
            </div>

            {/* Amount + Unit */}
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-5 space-y-2 min-w-0">
                <label htmlFor="date-amount-input" className="control-label block">
                  Amount
                </label>
                <input
                  id="date-amount-input"
                  data-shift-amount
                  type="text"
                  inputMode="numeric"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setCopied(false);
                    track("generate_success", {
                      generator: "date-calculator",
                      action: "shift_amount_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-3 text-xl font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="col-span-7 space-y-2 min-w-0">
                <label htmlFor="date-unit-select" className="control-label block">
                  Unit
                </label>
                <select
                  id="date-unit-select"
                  data-shift-unit
                  value={unit}
                  onChange={(e) => {
                    setUnit(e.target.value as DateShiftUnit);
                    setCopied(false);
                    track("generate_success", {
                      generator: "date-calculator",
                      action: "shift_unit_change",
                      unit: e.target.value,
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-3 text-base font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                >
                  {DATE_SHIFT_UNITS.map((u) => (
                    <option key={u.id} value={u.id} className="bg-[#0c0c18]">
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Amount Chips */}
            <div className="space-y-2 pt-3 border-t border-white/[0.06]">
              <span className="control-label block">Quick Amounts</span>
              <div className="flex flex-wrap gap-2">
                {QUICK_SHIFT_AMOUNTS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    data-quick-amount={n}
                    onClick={() => {
                      setAmountInput(String(n));
                      setCopied(false);
                      track("generate_success", {
                        generator: "date-calculator",
                        action: "quick_amount",
                        amount: n,
                      });
                    }}
                    className={`category-tag text-xs font-semibold tabular-nums ${
                      parseNonNegativeInt(amountInput) === n
                        ? "!border-[var(--neon-cyan)] !text-[var(--neon-cyan)] !bg-[rgba(0,229,255,0.12)]"
                        : ""
                    }`}
                  >
                    {operation === "add" ? "+" : "−"}
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Target Date Output */}
          <div
            className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-4 min-w-0"
            aria-live="polite"
          >
            {shiftResult.valid ? (
              <>
                <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-gradient-to-br from-[rgba(0,229,255,0.1)] to-[rgba(255,46,151,0.06)] p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--neon-cyan)]">
                      Resulting Target Date
                    </span>
                    <span
                      data-target-weekday
                      className="inline-flex items-center rounded-full border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.12)] px-3 py-0.5 text-xs font-bold text-[var(--neon-cyan)]"
                    >
                      {shiftResult.targetWeekday}
                    </span>
                  </div>
                  <p
                    data-target-date
                    className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {shiftResult.targetFormatted}
                  </p>
                  <p className="text-xs font-mono text-[var(--text-muted)]" data-target-iso>
                    ISO: {shiftResult.targetIso} ·{" "}
                    {shiftResult.isTargetLeapYear ? "Leap year" : "Standard year"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Calendar Days Spanned
                    </p>
                    <p
                      data-shift-calendar-days
                      className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
                    >
                      {shiftResult.calendarDaysDelta >= 0 ? "+" : "−"}
                      {fmtNum(shiftResult.absCalendarDays)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      From {shiftResult.baseWeekday}, {shiftResult.baseFormatted}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      {shiftResult.unit === "business-days"
                        ? "Weekend Days Skipped"
                        : "Day of Week"}
                    </p>
                    <p
                      data-shift-secondary-metric
                      className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-300"
                    >
                      {shiftResult.unit === "business-days"
                        ? fmtNum(shiftResult.weekendDaysSkipped)
                        : shiftResult.targetWeekday}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {shiftResult.unit === "business-days"
                        ? "Saturdays & Sundays excluded"
                        : `ISO ${shiftResult.targetIso}`}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                {shiftResult.error}
              </div>
            )}

            <button
              type="button"
              data-date-copy
              disabled={!canCopy}
              onClick={handleCopy}
              className="btn-neon w-full py-3 px-4 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>{copied ? "✓ Copied Date Summary!" : "Copy Summary"}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

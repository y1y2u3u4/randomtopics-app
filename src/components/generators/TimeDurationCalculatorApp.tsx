"use client";

import { useMemo, useState } from "react";
import {
  Meridiem,
  QUICK_BREAK_MINUTES,
  QUICK_SHIFT_DURATIONS,
  TIME_DURATION_PRESETS,
  TimeCalcTab,
  TimeDurationPreset,
  TimeFormat,
  TimeOfDay,
  TimeOperation,
  calculateTimeAddSubtract,
  calculateTimeDuration,
  formatTimeAddSubtractSummary,
  formatTimeDisplay,
  formatTimeDurationSummary,
  to12Hour,
  to24Hour,
} from "@/lib/generators/timeDurationCalculator";
import { track } from "@/lib/track";

function clampInt(raw: string, min: number, max: number): number {
  const cleaned = raw.replace(/[^0-9]/g, "");
  if (!cleaned) return min;
  const parsed = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(parsed)) return min;
  return Math.min(max, Math.max(min, parsed));
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

interface TimeInputRowProps {
  idPrefix: string;
  label: string;
  value: TimeOfDay;
  format: TimeFormat;
  showSeconds: boolean;
  onChange: (next: TimeOfDay) => void;
}

function TimeInputRow({
  idPrefix,
  label,
  value,
  format,
  showSeconds,
  onChange,
}: TimeInputRowProps) {
  const { hour12, meridiem } = to12Hour(value.hours24);
  const displayHour = format === "12h" ? hour12 : value.hours24;

  const handleHourChange = (raw: string) => {
    if (format === "12h") {
      const h12 = clampInt(raw, 1, 12);
      onChange({ ...value, hours24: to24Hour(h12, meridiem) });
    } else {
      const h24 = clampInt(raw, 0, 23);
      onChange({ ...value, hours24: h24 });
    }
  };

  const handleMeridiemChange = (nextMeridiem: Meridiem) => {
    onChange({ ...value, hours24: to24Hour(hour12, nextMeridiem) });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={`${idPrefix}-hours`} className="control-label">
          {label}
        </label>
        <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
          {formatTimeDisplay(value, format, showSeconds)}
        </span>
      </div>

      <div className="flex items-center gap-2 min-w-0">
        {/* Hours */}
        <div className="flex-1 min-w-0">
          <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
            {format === "12h" ? "Hr (1–12)" : "Hr (0–23)"}
          </span>
          <input
            id={`${idPrefix}-hours`}
            data-time-input={`${idPrefix}-hours`}
            type="number"
            inputMode="numeric"
            min={format === "12h" ? 1 : 0}
            max={format === "12h" ? 12 : 23}
            value={displayHour}
            onChange={(e) => handleHourChange(e.target.value)}
            className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-2.5 py-2.5 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
          />
        </div>

        <span className="text-lg font-bold text-[var(--text-muted)] pt-4">:</span>

        {/* Minutes */}
        <div className="flex-1 min-w-0">
          <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
            Min
          </span>
          <input
            id={`${idPrefix}-minutes`}
            data-time-input={`${idPrefix}-minutes`}
            type="number"
            inputMode="numeric"
            min={0}
            max={59}
            value={pad2(value.minutes)}
            onChange={(e) =>
              onChange({ ...value, minutes: clampInt(e.target.value, 0, 59) })
            }
            className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-2.5 py-2.5 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
          />
        </div>

        {showSeconds && (
          <>
            <span className="text-lg font-bold text-[var(--text-muted)] pt-4">:</span>
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Sec
              </span>
              <input
                id={`${idPrefix}-seconds`}
                data-time-input={`${idPrefix}-seconds`}
                type="number"
                inputMode="numeric"
                min={0}
                max={59}
                value={pad2(value.seconds)}
                onChange={(e) =>
                  onChange({ ...value, seconds: clampInt(e.target.value, 0, 59) })
                }
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-2.5 py-2.5 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </>
        )}

        {/* AM / PM toggle in 12h mode */}
        {format === "12h" && (
          <div className="shrink-0 pt-4">
            <div
              role="group"
              aria-label={`${label} AM or PM`}
              className="grid grid-cols-2 rounded-xl border border-white/15 bg-[rgba(8,8,15,0.75)] p-0.5"
            >
              {(["AM", "PM"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  data-meridiem={`${idPrefix}-${m.toLowerCase()}`}
                  aria-pressed={meridiem === m}
                  onClick={() => handleMeridiemChange(m)}
                  className={`rounded-lg px-2 py-2 text-xs font-bold transition-colors ${
                    meridiem === m
                      ? "bg-[rgba(0,229,255,0.2)] text-[var(--neon-cyan)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TimeDurationCalculatorApp() {
  const [activeTab, setActiveTab] = useState<TimeCalcTab>("duration");
  const [timeFormat, setTimeFormat] = useState<TimeFormat>("12h");
  const [showSeconds, setShowSeconds] = useState<boolean>(false);

  // Mode 1: Duration Between Two Times (defaults to 9-to-5 Work Shift w/ 30m lunch)
  const [startTime, setStartTime] = useState<TimeOfDay>({ hours24: 9, minutes: 0, seconds: 0 });
  const [endTime, setEndTime] = useState<TimeOfDay>({ hours24: 17, minutes: 0, seconds: 0 });
  const [breakInput, setBreakInput] = useState<string>("30");
  const [forceNextDay, setForceNextDay] = useState<boolean>(false);
  const [activePresetId, setActivePresetId] = useState<string | null>("work-shift-9-to-5");

  // Mode 2: Add / Subtract Time
  const [baseTime, setBaseTime] = useState<TimeOfDay>({ hours24: 22, minutes: 30, seconds: 0 });
  const [operation, setOperation] = useState<TimeOperation>("add");
  const [deltaHoursInput, setDeltaHoursInput] = useState<string>("3");
  const [deltaMinutesInput, setDeltaMinutesInput] = useState<string>("45");
  const [deltaSecondsInput, setDeltaSecondsInput] = useState<string>("0");

  const [copied, setCopied] = useState<boolean>(false);

  const breakMinutes = useMemo(() => {
    const cleaned = breakInput.replace(/[^0-9.]/g, "");
    if (!cleaned) return 0;
    const parsed = Number.parseFloat(cleaned);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(1440, parsed) : 0;
  }, [breakInput]);

  const durationResult = useMemo(
    () =>
      calculateTimeDuration({
        start: startTime,
        end: endTime,
        breakMinutes,
        forceNextDay,
      }),
    [startTime, endTime, breakMinutes, forceNextDay],
  );

  const addSubResult = useMemo(
    () =>
      calculateTimeAddSubtract({
        base: baseTime,
        operation,
        hours: clampInt(deltaHoursInput, 0, 100_000),
        minutes: clampInt(deltaMinutesInput, 0, 1_000_000),
        seconds: clampInt(deltaSecondsInput, 0, 10_000_000),
      }),
    [baseTime, operation, deltaHoursInput, deltaMinutesInput, deltaSecondsInput],
  );

  const handleTabSwitch = (nextTab: TimeCalcTab) => {
    setActiveTab(nextTab);
    setCopied(false);
    track("generate_success", {
      generator: "time-duration-calculator",
      action: "tab_switch",
      tab: nextTab,
    });
  };

  const handleFormatSwitch = (nextFormat: TimeFormat) => {
    setTimeFormat(nextFormat);
    setCopied(false);
    track("generate_success", {
      generator: "time-duration-calculator",
      action: "format_switch",
      format: nextFormat,
    });
  };

  const handlePreset = (preset: TimeDurationPreset) => {
    setStartTime(preset.start);
    setEndTime(preset.end);
    setBreakInput(String(preset.breakMinutes));
    setForceNextDay(Boolean(preset.forceNextDay));
    setActivePresetId(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "time-duration-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleSwapTimes = () => {
    const prevStart = startTime;
    const prevEnd = endTime;
    setStartTime(prevEnd);
    setEndTime(prevStart);
    setActivePresetId(null);
    setCopied(false);
    track("generate_success", {
      generator: "time-duration-calculator",
      action: "swap_times",
    });
  };

  const handleCopy = async () => {
    const summary =
      activeTab === "duration"
        ? formatTimeDurationSummary(durationResult, timeFormat)
        : formatTimeAddSubtractSummary(addSubResult, timeFormat);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "time-duration-calculator",
      tab: activeTab,
    });
    track("generate_success", {
      generator: "time-duration-calculator",
      action: "copy_summary",
      tab: activeTab,
    });
  };

  const canCopy = activeTab === "duration" ? durationResult.valid : addSubResult.valid;

  return (
    <section
      className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-time-duration-calculator-app
    >
      {/* Top Bar: Mode Tabs + 12h/24h Format & Seconds Toggle */}
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Time duration calculator mode"
          className="glass-card p-1.5 grid grid-cols-2 gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "duration"}
            data-time-tab="duration"
            onClick={() => handleTabSwitch("duration")}
            className={`rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold transition-all ${
              activeTab === "duration"
                ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)] shadow-[0_0_16px_rgba(0,229,255,0.18)]"
                : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            Duration Between Two Times
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "add-subtract"}
            data-time-tab="add-subtract"
            onClick={() => handleTabSwitch("add-subtract")}
            className={`rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold transition-all ${
              activeTab === "add-subtract"
                ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)] shadow-[0_0_16px_rgba(0,229,255,0.18)]"
                : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            Add / Subtract Time
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div
            role="group"
            aria-label="Clock format"
            className="inline-flex rounded-xl border border-white/15 bg-[rgba(8,8,15,0.65)] p-1"
          >
            {(["12h", "24h"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                data-clock-format={fmt}
                aria-pressed={timeFormat === fmt}
                onClick={() => handleFormatSwitch(fmt)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                  timeFormat === fmt
                    ? "bg-[rgba(0,229,255,0.18)] text-[var(--neon-cyan)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {fmt === "12h" ? "12-Hour (AM/PM)" : "24-Hour Military"}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer select-none">
            <input
              type="checkbox"
              data-toggle-seconds
              checked={showSeconds}
              onChange={(e) => {
                setShowSeconds(e.target.checked);
                setCopied(false);
              }}
              className="h-4 w-4 accent-[var(--neon-cyan)] rounded cursor-pointer"
            />
            <span>Include seconds</span>
          </label>
        </div>
      </div>

      {activeTab === "duration" ? (
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          data-panel-duration
        >
          {/* Left Column: Inputs & Presets */}
          <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-5 min-w-0">
            <div className="space-y-4">
              <TimeInputRow
                idPrefix="start"
                label="Start Time"
                value={startTime}
                format={timeFormat}
                showSeconds={showSeconds}
                onChange={(next) => {
                  setStartTime(next);
                  setActivePresetId(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "time-duration-calculator",
                    action: "start_change",
                  });
                }}
              />

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  data-swap-times
                  onClick={handleSwapTimes}
                  className="rounded-lg border border-white/15 bg-white/[0.04] hover:border-[var(--neon-cyan)]/50 px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  ⇅ Swap Times
                </button>
              </div>

              <TimeInputRow
                idPrefix="end"
                label="End Time"
                value={endTime}
                format={timeFormat}
                showSeconds={showSeconds}
                onChange={(next) => {
                  setEndTime(next);
                  setActivePresetId(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "time-duration-calculator",
                    action: "end_change",
                  });
                }}
              />

              {/* Next Day / Overnight Switch */}
              <label className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3.5 py-3 cursor-pointer select-none">
                <div className="min-w-0">
                  <span className="text-sm font-bold text-[var(--text-primary)] block">
                    Ends Next Day (Overnight)
                  </span>
                  <span className="text-xs text-[var(--text-muted)] block">
                    {durationResult.autoOvernight
                      ? "Auto-detected (+1 day because End < Start)"
                      : "Check to span into the next day (+24h)"}
                  </span>
                </div>
                <input
                  type="checkbox"
                  data-force-next-day
                  checked={durationResult.autoOvernight || forceNextDay}
                  disabled={durationResult.autoOvernight}
                  onChange={(e) => {
                    setForceNextDay(e.target.checked);
                    setActivePresetId(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "time-duration-calculator",
                      action: "toggle_next_day",
                      enabled: e.target.checked,
                    });
                  }}
                  className="h-5 w-5 accent-[var(--neon-cyan)] rounded shrink-0 cursor-pointer disabled:opacity-75"
                />
              </label>

              {/* Break Deduction */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="break-minutes-input" className="control-label">
                    Break Deduction (minutes)
                  </label>
                  <span className="text-xs text-[var(--text-muted)]">Unpaid lunch / rest</span>
                </div>
                <input
                  id="break-minutes-input"
                  data-break-minutes
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={1440}
                  value={breakInput}
                  onChange={(e) => {
                    setBreakInput(e.target.value);
                    setActivePresetId(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "time-duration-calculator",
                      action: "break_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_BREAK_MINUTES.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      data-break-chip={mins}
                      onClick={() => {
                        setBreakInput(String(mins));
                        setActivePresetId(null);
                        setCopied(false);
                        track("generate_success", {
                          generator: "time-duration-calculator",
                          action: "break_chip",
                          minutes: mins,
                        });
                      }}
                      className={`category-tag text-xs font-semibold tabular-nums ${
                        breakMinutes === mins
                          ? "!border-[var(--neon-cyan)] !text-[var(--neon-cyan)] !bg-[rgba(0,229,255,0.12)]"
                          : ""
                      }`}
                    >
                      {mins === 0 ? "No break" : `−${mins}m`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4 Quick Shift & Duration Presets */}
            <div className="space-y-2 pt-3 border-t border-white/[0.06]">
              <span className="control-label block">Quick Shift Presets</span>
              <div className="grid grid-cols-1 gap-2">
                {TIME_DURATION_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    data-time-preset={preset.id}
                    onClick={() => handlePreset(preset)}
                    className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                      activePresetId === preset.id
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.45)] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="block text-xs font-bold">{preset.label}</span>
                    <span className="block text-[11px] text-[var(--text-muted)]">
                      {preset.shortNote}
                    </span>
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
            {durationResult.valid ? (
              <>
                {/* Hero Result Card: HH:MM:SS + Overnight Badge */}
                <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-gradient-to-br from-[rgba(0,229,255,0.1)] to-[rgba(255,46,151,0.06)] p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--neon-cyan)]">
                      {durationResult.breakMinutes > 0
                        ? "Net Work Duration (HH:MM:SS)"
                        : "Total Duration (HH:MM:SS)"}
                    </span>
                    {durationResult.crossedMidnight && (
                      <span
                        data-overnight-badge
                        className="inline-flex items-center rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300"
                      >
                        Overnight (+1 day)
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-3 flex-wrap">
                    <p
                      data-net-hms
                      className="text-4xl sm:text-6xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {durationResult.netHMS}
                    </p>
                    <span
                      data-net-human
                      className="text-sm sm:text-base font-semibold text-[var(--text-secondary)]"
                    >
                      ({durationResult.netHuman})
                    </span>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)]">
                    {formatTimeDisplay(durationResult.start, timeFormat, showSeconds)} →{" "}
                    {formatTimeDisplay(durationResult.end, timeFormat, showSeconds)}
                    {durationResult.crossedMidnight ? " (Next Day)" : ""}
                    {durationResult.breakMinutes > 0
                      ? ` · Raw ${durationResult.rawHuman} − ${durationResult.breakMinutes}m break`
                      : ""}
                  </p>

                  {durationResult.breakExceedsDuration && (
                    <p
                      data-break-warning
                      className="text-xs text-amber-300 font-medium"
                    >
                      Break deduction ({durationResult.breakMinutes}m) exceeds raw duration (
                      {durationResult.rawHuman}) — net time clamped to 00:00:00.
                    </p>
                  )}
                </div>

                {/* Highlighted Decimal Hours + Minutes + Seconds Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
                      Decimal Hours
                    </p>
                    <p
                      data-decimal-hours
                      className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--text-primary)]"
                    >
                      {durationResult.decimalHoursFormatted} hrs
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Payroll &amp; timesheet ready
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Total Minutes
                    </p>
                    <p
                      data-total-minutes
                      className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--neon-cyan)]"
                    >
                      {durationResult.totalMinutesFormatted}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      minutes net
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Total Seconds
                    </p>
                    <p
                      data-total-seconds
                      className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--text-primary)]"
                    >
                      {durationResult.totalSeconds.toLocaleString("en-US")}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      exact seconds
                    </p>
                  </div>
                </div>

                {/* Shift Breakdown Strip */}
                {durationResult.breakMinutes > 0 && (
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.45)] p-3.5 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[var(--text-muted)] block">Raw Shift (Before Break)</span>
                      <span className="font-bold font-mono text-[var(--text-primary)] tabular-nums">
                        {durationResult.rawHMS} ({durationResult.rawDecimalHours.toFixed(2)} hrs)
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)] block">Unpaid Break Deducted</span>
                      <span className="font-bold font-mono text-amber-300 tabular-nums">
                        −{durationResult.breakMinutes} min (−{(durationResult.breakMinutes / 60).toFixed(2)} hrs)
                      </span>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                {durationResult.error}
              </div>
            )}

            <button
              type="button"
              data-time-copy
              disabled={!canCopy}
              onClick={handleCopy}
              className="btn-neon w-full py-3 px-4 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>{copied ? "✓ Copied Time Summary!" : "Copy Summary"}</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          data-panel-add-subtract
        >
          {/* Left Column: Base Time + Operation + H/M/S */}
          <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-5 min-w-0">
            <TimeInputRow
              idPrefix="base"
              label="Base Time"
              value={baseTime}
              format={timeFormat}
              showSeconds={showSeconds}
              onChange={(next) => {
                setBaseTime(next);
                setCopied(false);
                track("generate_success", {
                  generator: "time-duration-calculator",
                  action: "base_change",
                });
              }}
            />

            {/* Add / Subtract Toggle */}
            <div className="space-y-2">
              <span className="control-label block">Operation</span>
              <div
                role="group"
                aria-label="Add or subtract time"
                className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10"
              >
                <button
                  type="button"
                  data-time-op-add
                  aria-pressed={operation === "add"}
                  onClick={() => {
                    setOperation("add");
                    setCopied(false);
                    track("generate_success", {
                      generator: "time-duration-calculator",
                      action: "op_add",
                    });
                  }}
                  className={`rounded-lg py-2 px-3 text-sm font-bold transition-all ${
                    operation === "add"
                      ? "bg-[rgba(0,229,255,0.18)] border border-[var(--neon-cyan)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  + Add Time
                </button>
                <button
                  type="button"
                  data-time-op-subtract
                  aria-pressed={operation === "subtract"}
                  onClick={() => {
                    setOperation("subtract");
                    setCopied(false);
                    track("generate_success", {
                      generator: "time-duration-calculator",
                      action: "op_subtract",
                    });
                  }}
                  className={`rounded-lg py-2 px-3 text-sm font-bold transition-all ${
                    operation === "subtract"
                      ? "bg-[rgba(255,46,151,0.18)] border border-[var(--neon-pink)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  − Subtract Time
                </button>
              </div>
            </div>

            {/* Hours / Minutes / Seconds Inputs */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="space-y-1.5 min-w-0">
                <label htmlFor="delta-hours" className="control-label block">
                  Hours
                </label>
                <input
                  id="delta-hours"
                  data-delta-hours
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100000}
                  value={deltaHoursInput}
                  onChange={(e) => {
                    setDeltaHoursInput(e.target.value);
                    setCopied(false);
                    track("generate_success", {
                      generator: "time-duration-calculator",
                      action: "delta_hours_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-2.5 py-2.5 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="space-y-1.5 min-w-0">
                <label htmlFor="delta-minutes" className="control-label block">
                  Minutes
                </label>
                <input
                  id="delta-minutes"
                  data-delta-minutes
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={1000000}
                  value={deltaMinutesInput}
                  onChange={(e) => {
                    setDeltaMinutesInput(e.target.value);
                    setCopied(false);
                    track("generate_success", {
                      generator: "time-duration-calculator",
                      action: "delta_minutes_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-2.5 py-2.5 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="space-y-1.5 min-w-0">
                <label htmlFor="delta-seconds" className="control-label block">
                  Seconds
                </label>
                <input
                  id="delta-seconds"
                  data-delta-seconds
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={10000000}
                  value={deltaSecondsInput}
                  onChange={(e) => {
                    setDeltaSecondsInput(e.target.value);
                    setCopied(false);
                    track("generate_success", {
                      generator: "time-duration-calculator",
                      action: "delta_seconds_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-2.5 py-2.5 text-center text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            {/* Quick Shift Chips */}
            <div className="space-y-2 pt-3 border-t border-white/[0.06]">
              <span className="control-label block">Quick Intervals</span>
              <div className="flex flex-wrap gap-2">
                {QUICK_SHIFT_DURATIONS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    data-quick-shift={chip.id}
                    onClick={() => {
                      setDeltaHoursInput(String(chip.hours));
                      setDeltaMinutesInput(String(chip.minutes));
                      setDeltaSecondsInput(String(chip.seconds));
                      setCopied(false);
                      track("generate_success", {
                        generator: "time-duration-calculator",
                        action: "quick_shift",
                        shift: chip.id,
                      });
                    }}
                    className="category-tag text-xs font-semibold tabular-nums"
                  >
                    {operation === "add" ? "+" : "−"}
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Resulting Target Time */}
          <div
            className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-4 min-w-0"
            aria-live="polite"
          >
            {addSubResult.valid ? (
              <>
                <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-gradient-to-br from-[rgba(0,229,255,0.1)] to-[rgba(255,46,151,0.06)] p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--neon-cyan)]">
                      Resulting Time
                    </span>
                    <span
                      data-day-offset-badge
                      className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-bold ${
                        addSubResult.dayOffset === 0
                          ? "border-white/20 bg-white/[0.06] text-[var(--text-secondary)]"
                          : "border-amber-400/40 bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {addSubResult.dayOffsetLabel}
                    </span>
                  </div>

                  <p
                    data-target-time
                    className="text-4xl sm:text-6xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {timeFormat === "12h" ? addSubResult.target12h : addSubResult.target24h}
                  </p>

                  <p className="text-xs text-[var(--text-secondary)]">
                    {timeFormat === "12h" ? addSubResult.base12h : addSubResult.base24h}{" "}
                    {addSubResult.operation === "add" ? "+" : "−"}{" "}
                    {addSubResult.deltaHours}h {addSubResult.deltaMinutes}m
                    {addSubResult.deltaSeconds > 0 ? ` ${addSubResult.deltaSeconds}s` : ""}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      12-Hour Clock
                    </p>
                    <p
                      data-target-12h
                      className="mt-1 text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--neon-cyan)]"
                    >
                      {addSubResult.target12h}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Standard AM / PM
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      24-Hour Clock
                    </p>
                    <p
                      data-target-24h
                      className="mt-1 text-xl sm:text-2xl font-extrabold tabular-nums text-emerald-300"
                    >
                      {addSubResult.target24h}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Military / ISO time
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                {addSubResult.error}
              </div>
            )}

            <button
              type="button"
              data-time-copy
              disabled={!canCopy}
              onClick={handleCopy}
              className="btn-neon w-full py-3 px-4 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>{copied ? "✓ Copied Time Summary!" : "Copy Summary"}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

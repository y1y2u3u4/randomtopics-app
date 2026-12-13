"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  AGE_PRESETS,
  AgePreset,
  DEFAULT_DOB_ISO,
  DEFAULT_TARGET_ISO,
  calculateAgeFromIso,
  formatAgeSummary,
  getLocalTodayIso,
} from "@/lib/generators/ageCalculator";
import { track } from "@/lib/track";

function fmtNum(n: number): string {
  return n.toLocaleString("en-US");
}

const subscribeNoop = () => () => {};

export default function AgeCalculatorApp() {
  const clientTodayIso = useSyncExternalStore(
    subscribeNoop,
    () => getLocalTodayIso(),
    () => DEFAULT_TARGET_ISO,
  );
  const [dobIso, setDobIso] = useState<string>(DEFAULT_DOB_ISO);
  const [targetOverride, setTargetOverride] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>(AGE_PRESETS[0].id);
  const [copied, setCopied] = useState<boolean>(false);

  const targetIso = targetOverride ?? clientTodayIso;

  const result = useMemo(
    () => calculateAgeFromIso(dobIso, targetIso),
    [dobIso, targetIso],
  );

  const handlePresetClick = (preset: AgePreset) => {
    setDobIso(preset.dobIso);
    setActivePresetId(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "age-calculator",
      preset: preset.id,
    });
  };

  const handleDobChange = (next: string) => {
    setDobIso(next);
    setActivePresetId(null);
    setCopied(false);
    if (next) {
      track("generate_success", {
        generator: "age-calculator",
        action: "dob_change",
      });
    }
  };

  const handleTargetChange = (next: string) => {
    setTargetOverride(next);
    setCopied(false);
    if (next) {
      track("generate_success", {
        generator: "age-calculator",
        action: "target_change",
      });
    }
  };

  const handleSetTargetToday = () => {
    setTargetOverride(null);
    setCopied(false);
    track("generate_success", {
      generator: "age-calculator",
      action: "target_today",
    });
  };

  const handleShiftTargetYears = (yearsDelta: number) => {
    const base = targetIso || clientTodayIso;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(base);
    if (!match) return;
    const nextYear = Math.max(1900, Math.min(2200, Number(match[1]) + yearsDelta));
    const m = match[2];
    const d = m === "02" && match[3] === "29" ? "28" : match[3];
    handleTargetChange(`${String(nextYear).padStart(4, "0")}-${m}-${d}`);
  };

  const handleCalculateClick = () => {
    track("generate_success", {
      generator: "age-calculator",
      action: "calculate_click",
    });
  };

  const handleCopySummary = async () => {
    if (!result.valid) return;
    const text = formatAgeSummary(result);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "age-calculator",
      action: "copy_summary",
    });
  };

  const nextMilestone = result.valid
    ? result.milestones.find((m) => m.status === "upcoming" || m.status === "today")
    : undefined;

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 space-y-6">
      {/* ── Input & Quick Example Card ── */}
      <div className="glass-card p-5 sm:p-7 space-y-5">
        {/* 3 1-Click Example Dates */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <p className="control-label">1-Click Example Birthdays</p>
          <div className="flex flex-wrap gap-2">
            {AGE_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-age-preset={preset.id}
                  onClick={() => handlePresetClick(preset)}
                  className={`category-tag text-xs font-semibold flex items-center gap-1.5 ${
                    isActive ? "active" : ""
                  }`}
                >
                  <span aria-hidden="true">{preset.emoji}</span>
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.06]">
          <div className="space-y-1.5">
            <label htmlFor="age-dob-input" className="control-label block">
              Date of Birth
            </label>
            <input
              id="age-dob-input"
              type="date"
              value={dobIso}
              onChange={(e) => handleDobChange(e.target.value)}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.7)] border border-white/15 px-3.5 py-3 text-base font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)] [color-scheme:dark]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="age-target-input" className="control-label">
                Age at Date (Default: Today)
              </label>
              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  data-target-today
                  onClick={handleSetTargetToday}
                  className="text-[var(--neon-cyan)] hover:underline font-semibold"
                >
                  Today
                </button>
                <span className="text-white/20">·</span>
                <button
                  type="button"
                  data-target-plus10
                  onClick={() => handleShiftTargetYears(10)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
                >
                  +10 yrs
                </button>
              </div>
            </div>
            <input
              id="age-target-input"
              type="date"
              value={targetIso}
              onChange={(e) => handleTargetChange(e.target.value)}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.7)] border border-white/15 px-3.5 py-3 text-base font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-pink)] [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Primary Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-calculate-age
              onClick={handleCalculateClick}
              className="btn-generate !py-2.5 !px-6 !text-sm"
            >
              Calculate Exact Age
            </button>
            {result.valid && (
              <button
                type="button"
                data-copy-age-summary
                onClick={handleCopySummary}
                className="mode-chip !py-2.5 !px-4 text-xs sm:text-sm font-semibold text-[var(--text-primary)]"
              >
                {copied ? "✓ Copied Summary!" : "📋 Copy Summary"}
              </button>
            )}
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            Live calendar math · Leap years &amp; month lengths handled accurately
          </span>
        </div>
      </div>

      {/* ── Validation Error or Results Dashboard ── */}
      {!result.valid ? (
        <div
          data-age-error
          className="rounded-2xl border border-[var(--neon-orange)]/45 bg-[rgba(255,107,53,0.1)] p-5 text-sm text-[var(--neon-orange)] font-medium"
        >
          ⚠ {result.error}
        </div>
      ) : (
        <div className="space-y-5" data-age-results>
          {/* Hero Exact Age Card */}
          <div className="topic-card p-6 sm:p-8 text-center space-y-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--neon-cyan)] font-bold">
              Exact Chronological Age · {result.birthFormatted} → {result.targetFormatted}
            </p>

            <div
              data-exact-age-readout
              className="grid grid-cols-3 gap-2.5 sm:gap-4 max-w-xl mx-auto"
            >
              <div className="rounded-2xl border border-[var(--neon-pink)]/30 bg-[rgba(255,45,120,0.08)] py-4 px-2">
                <p
                  className="text-3xl sm:text-5xl font-extrabold text-[var(--text-primary)] font-mono"
                  data-age-years
                >
                  {result.years}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[var(--neon-pink)] mt-1">
                  {result.years === 1 ? "Year" : "Years"}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--neon-purple)]/30 bg-[rgba(177,78,255,0.08)] py-4 px-2">
                <p
                  className="text-3xl sm:text-5xl font-extrabold text-[var(--text-primary)] font-mono"
                  data-age-months
                >
                  {result.months}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[var(--neon-purple)] mt-1">
                  {result.months === 1 ? "Month" : "Months"}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.08)] py-4 px-2">
                <p
                  className="text-3xl sm:text-5xl font-extrabold text-[var(--text-primary)] font-mono"
                  data-age-days
                >
                  {result.days}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[var(--neon-cyan)] mt-1">
                  {result.days === 1 ? "Day" : "Days"}
                </p>
              </div>
            </div>

            {result.isLeapDayBorn && (
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-yellow)]/40 bg-[rgba(255,226,52,0.1)] px-3 py-1 text-xs font-semibold text-[var(--neon-yellow)]">
                ✨ Leap Day Birthday (Feb 29) — observed on Feb 28 in non-leap years
              </p>
            )}
          </div>

          {/* Next Birthday Countdown + Birth Profile */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              data-next-birthday-card
              className="glass-card p-5 space-y-2.5 border border-[var(--neon-green)]/25"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="control-label text-[var(--neon-green)]">
                  🎂 Next Birthday Countdown
                </p>
                <span className="text-xs font-mono text-[var(--neon-green)] font-bold">
                  Turning {result.nextBirthday.turningAge}
                </span>
              </div>

              {result.nextBirthday.isToday ? (
                <p className="text-xl sm:text-2xl font-extrabold text-[var(--neon-green)]">
                  🎉 Happy {result.years}th Birthday!
                </p>
              ) : (
                <p
                  className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display)" }}
                  data-next-birthday-remaining
                >
                  {result.nextBirthday.monthsUntil}{" "}
                  {result.nextBirthday.monthsUntil === 1 ? "month" : "months"},{" "}
                  {result.nextBirthday.daysUntil}{" "}
                  {result.nextBirthday.daysUntil === 1 ? "day" : "days"}
                </p>
              )}

              <p className="text-sm text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">
                  {result.nextBirthday.nextWeekday}
                </strong>
                , {result.nextBirthday.nextDateFormatted} (
                <span className="font-mono text-[var(--neon-cyan)]">
                  {fmtNum(result.nextBirthday.totalDaysUntil)} days
                </span>{" "}
                away)
              </p>
            </div>

            <div className="glass-card p-5 space-y-3">
              <p className="control-label">Birth Profile &amp; Zodiac</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Born On
                  </p>
                  <p
                    className="text-sm font-bold text-[var(--text-primary)] mt-1"
                    data-birth-weekday
                  >
                    {result.birthWeekday}
                  </p>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Western
                  </p>
                  <p
                    className="text-sm font-bold text-[var(--text-primary)] mt-1"
                    data-western-zodiac
                  >
                    {result.westernZodiac.symbol} {result.westernZodiac.name}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    {result.westernZodiac.element}
                  </p>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Chinese
                  </p>
                  <p
                    className="text-sm font-bold text-[var(--text-primary)] mt-1"
                    data-chinese-zodiac
                  >
                    {result.chineseZodiac.emoji} {result.chineseZodiac.animal}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    {result.chineseZodiac.element}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Total Time Lived Breakdown */}
          <div className="glass-card p-5 sm:p-6 space-y-3">
            <p className="control-label">Total Time Lived Breakdown</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Total Months</p>
                <p className="text-lg font-extrabold font-mono text-[var(--text-primary)] mt-1" data-total-months>
                  {fmtNum(result.totalMonths)}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  + {result.remainingDaysAfterMonths} days
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Total Weeks</p>
                <p className="text-lg font-extrabold font-mono text-[var(--text-primary)] mt-1" data-total-weeks>
                  {fmtNum(result.totalWeeks)}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  + {result.remainingDaysAfterWeeks} days
                </p>
              </div>
              <div className="rounded-xl border border-[var(--neon-cyan)]/25 bg-[rgba(0,229,255,0.05)] p-3.5">
                <p className="text-[11px] text-[var(--neon-cyan)]">Total Days</p>
                <p className="text-lg font-extrabold font-mono text-[var(--text-primary)] mt-1" data-total-days>
                  {fmtNum(result.totalDays)}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">exact calendar days</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Total Hours</p>
                <p className="text-lg font-extrabold font-mono text-[var(--text-primary)] mt-1" data-total-hours>
                  {fmtNum(result.totalHours)}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">24h/day</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 col-span-2 sm:col-span-1">
                <p className="text-[11px] text-[var(--text-muted)]">Total Minutes</p>
                <p className="text-lg font-extrabold font-mono text-[var(--text-primary)] mt-1" data-total-minutes>
                  {fmtNum(result.totalMinutes)}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">60m/hour</p>
              </div>
            </div>
          </div>

          {/* Life Milestones (10,000 Days, 1B Seconds, 20,000 Days, etc.) */}
          <div className="glass-card p-5 sm:p-6 space-y-3" data-age-milestones-list>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="control-label">Day &amp; Second Anniversaries</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Including your 10,000-day, 1-billion-second &amp; 20,000-day dates
                </p>
              </div>
              {nextMilestone && (
                <span className="text-xs font-semibold px-3 py-1 rounded-full border border-[var(--neon-pink)]/35 bg-[rgba(255,45,120,0.1)] text-[var(--neon-pink)]">
                  Next: {nextMilestone.label} ({nextMilestone.status === "today" ? "Today!" : `in ${fmtNum(nextMilestone.daysDelta)}d`})
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {result.milestones.map((m) => (
                <div
                  key={m.id}
                  data-milestone-id={m.id}
                  className={`rounded-xl p-3.5 border flex items-center justify-between gap-3 ${
                    m.status === "today"
                      ? "border-[var(--neon-green)] bg-[rgba(0,255,136,0.12)]"
                      : m.highlight && m.status === "upcoming"
                        ? "border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.06)]"
                        : "border-white/[0.07] bg-white/[0.025]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                      {m.highlight ? "⭐ " : ""}
                      {m.label}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {m.weekday}, {m.dateFormatted}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                      m.status === "today"
                        ? "bg-[rgba(0,255,136,0.2)] text-[var(--neon-green)]"
                        : m.status === "upcoming"
                          ? "bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                          : "bg-white/[0.06] text-[var(--text-muted)]"
                    }`}
                  >
                    {m.status === "today"
                      ? "Today!"
                      : m.status === "upcoming"
                        ? `in ${fmtNum(m.daysDelta)}d`
                        : `${fmtNum(m.daysDelta)}d ago`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

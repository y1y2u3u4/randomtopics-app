"use client";

import { useMemo, useRef, useState } from "react";
import {
  COURSE_WEIGHT_OPTIONS,
  CourseWeight,
  GPA_PRESETS,
  GpaPreset,
  LETTER_GRADES,
  LetterGrade,
  calculateGpa,
  formatGpaSummary,
  getGradePoints,
} from "@/lib/generators/gpaCalculator";
import { track } from "@/lib/track";

interface CourseRowState {
  id: string;
  name: string;
  creditsInput: string;
  grade: LetterGrade;
  weight: CourseWeight;
}

function buildRowsFromPreset(preset: GpaPreset, startCounter: number): {
  rows: CourseRowState[];
  nextCounter: number;
} {
  let c = startCounter;
  const rows = preset.courses.map((item) => ({
    id: `course-${c++}`,
    name: item.name,
    creditsInput: String(item.credits),
    grade: item.grade,
    weight: item.weight,
  }));
  return { rows, nextCounter: c };
}

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? parsed : NaN;
}

function parseCredits(raw: string): number {
  const parsed = Number.parseFloat(raw.trim());
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 30) : 0;
}

function honorsBadgeClasses(tier: string): string {
  switch (tier) {
    case "summa":
    case "magna":
      return "border-emerald-400/40 bg-emerald-500/15 text-emerald-300";
    case "deans":
      return "border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]";
    case "good":
      return "border-sky-400/35 bg-sky-500/12 text-sky-300";
    case "satisfactory":
      return "border-amber-400/35 bg-amber-500/12 text-amber-300";
    default:
      return "border-rose-400/40 bg-rose-500/15 text-rose-300";
  }
}

export default function GpaCalculatorApp() {
  const defaultPreset = GPA_PRESETS[0];
  const nextIdRef = useRef<number>(defaultPreset.courses.length + 1);

  const [courses, setCourses] = useState<CourseRowState[]>(() =>
    buildRowsFromPreset(defaultPreset, 1).rows,
  );
  const [weightedMode, setWeightedMode] = useState<boolean>(defaultPreset.weightedMode);
  const [prevGpaInput, setPrevGpaInput] = useState<string>(defaultPreset.previousGpa);
  const [prevCreditsInput, setPrevCreditsInput] = useState<string>(defaultPreset.previousCredits);
  const [activePresetId, setActivePresetId] = useState<string | null>(defaultPreset.id);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateGpa({
        courses: courses.map((row) => ({
          id: row.id,
          name: row.name,
          credits: parseCredits(row.creditsInput),
          grade: row.grade,
          weight: row.weight,
        })),
        weightedMode,
        previousGpa: parseOptionalNumber(prevGpaInput),
        previousCredits: parseOptionalNumber(prevCreditsInput),
      }),
    [courses, weightedMode, prevGpaInput, prevCreditsInput],
  );

  const handleApplyPreset = (preset: GpaPreset) => {
    const built = buildRowsFromPreset(preset, nextIdRef.current);
    nextIdRef.current = built.nextCounter;
    setCourses(built.rows);
    setWeightedMode(preset.weightedMode);
    setPrevGpaInput(preset.previousGpa);
    setPrevCreditsInput(preset.previousCredits);
    setActivePresetId(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "gpa-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleAddCourse = () => {
    const id = `course-${nextIdRef.current++}`;
    setCourses((prev) => [
      ...prev,
      {
        id,
        name: "",
        creditsInput: weightedMode ? "1" : "3",
        grade: "A",
        weight: "regular",
      },
    ]);
    setActivePresetId(null);
    setCopied(false);
    track("generate_success", {
      generator: "gpa-calculator",
      action: "add_course",
    });
  };

  const handleRemoveCourse = (id: string) => {
    setCourses((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== id) : prev));
    setActivePresetId(null);
    setCopied(false);
    track("generate_success", {
      generator: "gpa-calculator",
      action: "remove_course",
    });
  };

  const handleUpdateCourse = <K extends keyof CourseRowState>(
    id: string,
    field: K,
    value: CourseRowState[K],
  ) => {
    setCourses((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    setActivePresetId(null);
    setCopied(false);
    track("generate_success", {
      generator: "gpa-calculator",
      action: `update_${String(field)}`,
    });
  };

  const handleCopy = async () => {
    const summary = formatGpaSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "gpa-calculator",
      weighted: weightedMode,
    });
    track("generate_success", {
      generator: "gpa-calculator",
      action: "copy_summary",
      weighted: weightedMode,
    });
  };

  const handleClearCumulative = () => {
    setPrevGpaInput("");
    setPrevCreditsInput("");
    setActivePresetId(null);
    setCopied(false);
  };

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-gpa-calculator-app
    >
      {/* Top Bar: Presets + Unweighted/Weighted Mode Toggle */}
      <div className="glass-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="control-label block">Scale Mode</span>
            <p className="text-xs text-[var(--text-muted)]">
              {weightedMode
                ? "Weighted High School (Honors +0.5, AP/IB +1.0, F = 0.0)"
                : "Standard US College 4.0 Unweighted Scale"}
            </p>
          </div>
          <div
            role="group"
            aria-label="GPA grading scale"
            className="inline-flex rounded-xl border border-white/15 bg-[rgba(8,8,15,0.7)] p-1"
          >
            <button
              type="button"
              data-gpa-mode="unweighted"
              aria-pressed={!weightedMode}
              onClick={() => {
                setWeightedMode(false);
                setActivePresetId(null);
                setCopied(false);
                track("generate_success", {
                  generator: "gpa-calculator",
                  action: "mode_unweighted",
                });
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                !weightedMode
                  ? "bg-[rgba(0,229,255,0.18)] text-[var(--neon-cyan)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              College 4.0
            </button>
            <button
              type="button"
              data-gpa-mode="weighted"
              aria-pressed={weightedMode}
              onClick={() => {
                setWeightedMode(true);
                setActivePresetId(null);
                setCopied(false);
                track("generate_success", {
                  generator: "gpa-calculator",
                  action: "mode_weighted",
                });
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                weightedMode
                  ? "bg-[rgba(0,229,255,0.18)] text-[var(--neon-cyan)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Weighted High School
            </button>
          </div>
        </div>

        {/* 3 Finals-Week Quick Presets */}
        <div className="pt-3 border-t border-white/[0.06] space-y-2">
          <span className="control-label block">Finals-Week Quick Presets</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {GPA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                data-gpa-preset={preset.id}
                onClick={() => handleApplyPreset(preset)}
                className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                  activePresetId === preset.id
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.45)] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="block text-xs font-bold">{preset.label}</span>
                <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">
                  {preset.shortNote}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 12-Col Grid: Courses & Cumulative Left | Results Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Course Rows + Optional Cumulative GPA */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          <div className="glass-card p-4 sm:p-5 space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="control-label">
                Current Semester Courses ({courses.length})
              </span>
              <button
                type="button"
                data-add-course
                onClick={handleAddCourse}
                className="rounded-lg border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.12)] hover:bg-[rgba(0,229,255,0.2)] px-3 py-1.5 text-xs font-bold text-[var(--neon-cyan)] transition-colors"
              >
                + Add Course
              </button>
            </div>

            <div className="space-y-2.5" data-course-list>
              {courses.map((row, idx) => {
                const pts = getGradePoints(row.grade, row.weight, weightedMode);
                return (
                  <div
                    key={row.id}
                    data-course-row={idx}
                    className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3 space-y-2.5"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="text"
                        aria-label={`Course ${idx + 1} name`}
                        data-course-name={idx}
                        placeholder={`Course ${idx + 1} (optional)`}
                        value={row.name}
                        onChange={(e) => handleUpdateCourse(row.id, "name", e.target.value)}
                        className="flex-1 min-w-0 rounded-lg bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[var(--neon-cyan)]"
                      />
                      <button
                        type="button"
                        aria-label={`Remove course ${idx + 1}`}
                        data-remove-course={idx}
                        disabled={courses.length <= 1}
                        onClick={() => handleRemoveCourse(row.id)}
                        className="shrink-0 rounded-lg border border-white/10 px-2.5 py-2 text-xs font-bold text-[var(--text-muted)] hover:border-rose-400/50 hover:text-rose-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        ✕
                      </button>
                    </div>

                    <div
                      className={`grid gap-2 ${
                        weightedMode ? "grid-cols-12" : "grid-cols-12"
                      }`}
                    >
                      <div className={weightedMode ? "col-span-3 min-w-0" : "col-span-4 min-w-0"}>
                        <label
                          htmlFor={`credits-${row.id}`}
                          className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1"
                        >
                          Credits
                        </label>
                        <input
                          id={`credits-${row.id}`}
                          data-course-credits={idx}
                          type="number"
                          inputMode="decimal"
                          min={0.5}
                          max={30}
                          step={0.5}
                          value={row.creditsInput}
                          onChange={(e) =>
                            handleUpdateCourse(row.id, "creditsInput", e.target.value)
                          }
                          className="w-full rounded-lg bg-[rgba(8,8,15,0.75)] border border-white/15 px-2.5 py-2 text-sm font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                        />
                      </div>

                      <div className={weightedMode ? "col-span-4 min-w-0" : "col-span-5 min-w-0"}>
                        <label
                          htmlFor={`grade-${row.id}`}
                          className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1"
                        >
                          Grade
                        </label>
                        <select
                          id={`grade-${row.id}`}
                          data-course-grade={idx}
                          value={row.grade}
                          onChange={(e) =>
                            handleUpdateCourse(row.id, "grade", e.target.value as LetterGrade)
                          }
                          className="w-full rounded-lg bg-[rgba(8,8,15,0.75)] border border-white/15 px-2 py-2 text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                        >
                          {LETTER_GRADES.map((g) => (
                            <option key={g} value={g} className="bg-[#0c0c18]">
                              {g} ({getGradePoints(g, row.weight, weightedMode).toFixed(1)})
                            </option>
                          ))}
                        </select>
                      </div>

                      {weightedMode ? (
                        <div className="col-span-5 min-w-0">
                          <label
                            htmlFor={`weight-${row.id}`}
                            className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1"
                          >
                            Course Level
                          </label>
                          <select
                            id={`weight-${row.id}`}
                            data-course-weight={idx}
                            value={row.weight}
                            onChange={(e) =>
                              handleUpdateCourse(row.id, "weight", e.target.value as CourseWeight)
                            }
                            className="w-full rounded-lg bg-[rgba(8,8,15,0.75)] border border-white/15 px-2 py-2 text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                          >
                            {COURSE_WEIGHT_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id} className="bg-[#0c0c18]">
                                {opt.shortLabel}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="col-span-3 flex flex-col justify-end min-w-0">
                          <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
                            Pts
                          </span>
                          <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-2 text-center text-xs font-mono font-bold text-[var(--neon-cyan)] tabular-nums">
                            {(parseCredits(row.creditsInput) * pts).toFixed(1)}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Optional Cumulative GPA Card */}
          <div className="glass-card p-4 sm:p-5 space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="control-label block">
                  Cumulative GPA (Optional)
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  Merge prior credits &amp; GPA with this semester
                </span>
              </div>
              {(prevGpaInput || prevCreditsInput) && (
                <button
                  type="button"
                  data-clear-cumulative
                  onClick={handleClearCumulative}
                  className="text-xs text-[var(--neon-cyan)] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5 min-w-0">
                <label htmlFor="prev-gpa-input" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Previous Cumulative GPA
                </label>
                <input
                  id="prev-gpa-input"
                  data-prev-gpa
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={weightedMode ? 5 : 4}
                  step={0.01}
                  placeholder="e.g. 3.45"
                  value={prevGpaInput}
                  onChange={(e) => {
                    setPrevGpaInput(e.target.value);
                    setActivePresetId(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "gpa-calculator",
                      action: "prev_gpa_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/50 focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="space-y-1.5 min-w-0">
                <label htmlFor="prev-credits-input" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Previous Credits Completed
                </label>
                <input
                  id="prev-credits-input"
                  data-prev-credits
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={500}
                  step={1}
                  placeholder="e.g. 45"
                  value={prevCreditsInput}
                  onChange={(e) => {
                    setPrevCreditsInput(e.target.value);
                    setActivePresetId(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "gpa-calculator",
                      action: "prev_credits_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/50 focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live GPA Results */}
        <div
          className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4 min-w-0"
          aria-live="polite"
        >
          {result.valid ? (
            <>
              {/* Hero Semester GPA Card */}
              <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-gradient-to-br from-[rgba(0,229,255,0.1)] to-[rgba(255,46,151,0.06)] p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--neon-cyan)]">
                    {result.weightedMode ? "Weighted Semester GPA" : "Semester GPA"}
                  </span>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    / {result.maxScale.toFixed(1)} scale
                  </span>
                </div>

                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <p
                    data-semester-gpa
                    className="text-5xl sm:text-6xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {result.semesterGpa.toFixed(2)}
                  </p>
                  {result.weightedMode && (
                    <span
                      data-unweighted-gpa
                      className="text-xs font-bold text-[var(--text-secondary)] rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 tabular-nums"
                    >
                      Unweighted: {result.unweightedGpa.toFixed(2)} / 4.0
                    </span>
                  )}
                </div>

                {/* Academic Honors Badge */}
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <span
                    data-honors-badge
                    className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-bold ${honorsBadgeClasses(
                      result.honors.tier,
                    )}`}
                  >
                    {result.honors.label}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {result.honors.benchmark}
                  </span>
                </div>
              </div>

              {/* Credits & Quality Points Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Total Credits
                  </p>
                  <p
                    data-total-credits
                    className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--text-primary)]"
                  >
                    {result.totalCredits}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {result.courseCount} {result.courseCount === 1 ? "course" : "courses"}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Quality Points
                  </p>
                  <p
                    data-quality-points
                    className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--neon-cyan)]"
                  >
                    {result.qualityPoints.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Σ (credits × grade pts)
                  </p>
                </div>
              </div>

              {/* Cumulative GPA Output Card */}
              {result.cumulative.enabled && (
                result.cumulative.valid ? (
                  <div
                    data-cumulative-card
                    className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.07] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                        New Cumulative GPA
                      </span>
                      <span
                        data-cumulative-delta
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${
                          result.cumulative.delta > 0.004
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/35"
                            : result.cumulative.delta < -0.004
                              ? "bg-rose-500/20 text-rose-300 border border-rose-400/35"
                              : "bg-white/10 text-[var(--text-secondary)] border border-white/15"
                        }`}
                      >
                        {result.cumulative.deltaFormatted}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <p
                        data-cumulative-gpa
                        className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[var(--text-primary)]"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {result.cumulative.newCumulativeGpa.toFixed(2)}
                      </p>
                      <span className="text-xs text-[var(--text-muted)] tabular-nums">
                        from {result.cumulative.previousGpa.toFixed(2)}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                      {result.cumulative.totalCumulativeCredits} total credits (
                      {result.cumulative.previousCredits} prior + {result.totalCredits} new) ·{" "}
                      {result.cumulative.totalCumulativeQualityPoints.toFixed(2)} total pts
                    </p>
                  </div>
                ) : (
                  <div
                    data-cumulative-error
                    className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-xs text-amber-200"
                  >
                    {result.cumulative.error}
                  </div>
                )
              )}
            </>
          ) : (
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              {result.error}
            </div>
          )}

          <button
            type="button"
            data-gpa-copy
            disabled={!result.valid}
            onClick={handleCopy}
            className="btn-neon w-full py-3 px-4 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>{copied ? "✓ Copied GPA Summary!" : "Copy Summary"}</span>
          </button>

          <p className="text-[11px] text-[var(--text-muted)] text-center leading-relaxed">
            Honors cutoffs (Dean&apos;s List, Magna/Summa Cum Laude) reflect typical US 4.0 benchmarks; check your registrar for official school thresholds.
          </p>
        </div>
      </div>
    </section>
  );
}

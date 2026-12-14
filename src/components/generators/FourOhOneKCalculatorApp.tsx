"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_401K_INPUT,
  EMPLOYER_MATCH_CHIPS,
  FOUR_OH_ONE_K_DISCLAIMER,
  FOUR_OH_ONE_K_PRESETS,
  IRS_401K_LIMITS,
  RETURN_RATE_CHIPS,
  build401kCsv,
  calculate401k,
  format401kSummary,
  formatCompactUsd,
  formatPercent,
  formatUsd,
} from "@/lib/generators/fourOhOneKCalculator";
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

export default function FourOhOneKCalculatorApp() {
  const [currentAgeInput, setCurrentAgeInput] = useState<string>(
    String(DEFAULT_401K_INPUT.currentAge),
  );
  const [retirementAgeInput, setRetirementAgeInput] = useState<string>(
    String(DEFAULT_401K_INPUT.retirementAge),
  );
  const [salaryInput, setSalaryInput] = useState<string>(
    String(DEFAULT_401K_INPUT.annualSalary),
  );
  const [personalPctInput, setPersonalPctInput] = useState<string>(
    String(DEFAULT_401K_INPUT.personalContributionPercent),
  );
  const [matchPctInput, setMatchPctInput] = useState<string>(
    String(DEFAULT_401K_INPUT.employerMatchPercent),
  );
  const [matchCapInput, setMatchCapInput] = useState<string>(
    String(DEFAULT_401K_INPUT.employerMatchCapPercent),
  );
  const [returnPctInput, setReturnPctInput] = useState<string>(
    String(DEFAULT_401K_INPUT.annualReturnPercent),
  );
  const [currentBalanceInput, setCurrentBalanceInput] = useState<string>(
    String(DEFAULT_401K_INPUT.currentBalance),
  );
  const [salaryGrowthInput, setSalaryGrowthInput] = useState<string>(
    String(DEFAULT_401K_INPUT.annualSalaryGrowthPercent),
  );
  const [enforceIrsLimit, setEnforceIrsLimit] = useState<boolean>(
    DEFAULT_401K_INPUT.enforceIrsLimit,
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);
  const [showFullSchedule, setShowFullSchedule] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculate401k({
        currentAge: parseNonNegative(currentAgeInput),
        retirementAge: parseNonNegative(retirementAgeInput),
        annualSalary: parseNonNegative(salaryInput),
        personalContributionPercent: parseNonNegative(personalPctInput),
        employerMatchPercent: parseNonNegative(matchPctInput),
        employerMatchCapPercent: parseNonNegative(matchCapInput),
        annualReturnPercent: parseNonNegative(returnPctInput),
        currentBalance: parseNonNegative(currentBalanceInput),
        annualSalaryGrowthPercent: parseNonNegative(salaryGrowthInput),
        enforceIrsLimit,
      }),
    [
      currentAgeInput,
      retirementAgeInput,
      salaryInput,
      personalPctInput,
      matchPctInput,
      matchCapInput,
      returnPctInput,
      currentBalanceInput,
      salaryGrowthInput,
      enforceIrsLimit,
    ],
  );

  const applyPreset = (presetId: string) => {
    const preset = FOUR_OH_ONE_K_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setCurrentAgeInput(String(preset.input.currentAge));
    setRetirementAgeInput(String(preset.input.retirementAge));
    setSalaryInput(String(preset.input.annualSalary));
    setPersonalPctInput(String(preset.input.personalContributionPercent));
    setMatchPctInput(String(preset.input.employerMatchPercent));
    setMatchCapInput(String(preset.input.employerMatchCapPercent));
    setReturnPctInput(String(preset.input.annualReturnPercent));
    setCurrentBalanceInput(String(preset.input.currentBalance));
    setSalaryGrowthInput(String(preset.input.annualSalaryGrowthPercent));
    setEnforceIrsLimit(preset.input.enforceIrsLimit);
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "401k-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setCurrentAgeInput(String(DEFAULT_401K_INPUT.currentAge));
    setRetirementAgeInput(String(DEFAULT_401K_INPUT.retirementAge));
    setSalaryInput(String(DEFAULT_401K_INPUT.annualSalary));
    setPersonalPctInput(String(DEFAULT_401K_INPUT.personalContributionPercent));
    setMatchPctInput(String(DEFAULT_401K_INPUT.employerMatchPercent));
    setMatchCapInput(String(DEFAULT_401K_INPUT.employerMatchCapPercent));
    setReturnPctInput(String(DEFAULT_401K_INPUT.annualReturnPercent));
    setCurrentBalanceInput(String(DEFAULT_401K_INPUT.currentBalance));
    setSalaryGrowthInput(String(DEFAULT_401K_INPUT.annualSalaryGrowthPercent));
    setEnforceIrsLimit(DEFAULT_401K_INPUT.enforceIrsLimit);
    setActivePreset(null);
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(format401kSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "401k-calculator" });
    track("generate_success", {
      generator: "401k-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = build401kCsv(result);
    if (!csv) return;
    triggerCsvDownload(
      csv,
      `401k-projection-age-${result.currentAge}-to-${result.retirementAge}.csv`,
    );
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "401k-calculator",
      action: "export_csv",
    });
  };

  // Pure SVG 3-Layer Growth Curve Chart (fixed viewBox => 0 CLS)
  const chartW = 640;
  const chartH = 230;
  const padL = 64;
  const padR = 18;
  const padT = 20;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const chartPoints = useMemo(() => {
    if (!result.valid || result.schedule.length === 0) return [];
    return [
      {
        age: result.currentAge,
        personalTotal: result.startingBalance,
        personalPlusMatch: result.startingBalance,
        totalBalance: result.startingBalance,
      },
      ...result.schedule.map((r) => ({
        age: r.age,
        personalTotal: result.startingBalance + r.cumulativePersonal,
        personalPlusMatch:
          result.startingBalance + r.cumulativePersonal + r.cumulativeEmployerMatch,
        totalBalance: r.endingBalance,
      })),
    ];
  }, [result]);

  const minAge = result.valid ? result.currentAge : 32;
  const maxAge = result.valid ? result.retirementAge : 65;
  const ageSpan = Math.max(1, maxAge - minAge);
  const maxVal = Math.max(10000, ...chartPoints.map((p) => p.totalBalance));

  const xForAge = (age: number) => padL + ((age - minAge) / ageSpan) * plotW;
  const yForVal = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const totalLinePath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForAge(pt.age).toFixed(1)},${yForVal(pt.totalBalance).toFixed(1)}`,
    )
    .join(" ");

  const matchLinePath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForAge(pt.age).toFixed(1)},${yForVal(pt.personalPlusMatch).toFixed(1)}`,
    )
    .join(" ");

  const personalLinePath = chartPoints
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${xForAge(pt.age).toFixed(1)},${yForVal(pt.personalTotal).toFixed(1)}`,
    )
    .join(" ");

  const totalAreaPath =
    chartPoints.length > 1
      ? `${totalLinePath} L${xForAge(chartPoints[chartPoints.length - 1].age).toFixed(1)},${(padT + plotH).toFixed(1)} L${xForAge(chartPoints[0].age).toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : "";

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const visibleRows = showFullSchedule
    ? result.schedule
    : result.schedule.filter(
        (r) =>
          r.year === 1 ||
          r.age % 5 === 0 ||
          r.year === result.schedule.length,
      );

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-401k-app
    >
      {/* 3 US 401(k) Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US 401(k) Saver Presets</span>
          <button
            type="button"
            data-401k-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {FOUR_OH_ONE_K_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-401k-preset={preset.id}
                aria-pressed={isActive}
                onClick={() => applyPreset(preset.id)}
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
                  <span className="text-[11px] font-mono text-[var(--neon-cyan)] shrink-0">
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <h2
            className="text-base font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            401(k) Plan &amp; Match Inputs
          </h2>

          {/* Ages */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="k401-current-age" className="control-label block">
                Current Age
              </label>
              <input
                id="k401-current-age"
                data-401k-input="currentAge"
                type="number"
                inputMode="numeric"
                min={18}
                max={79}
                value={currentAgeInput}
                onChange={(e) => {
                  setCurrentAgeInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="k401-retire-age" className="control-label block">
                Retirement Age
              </label>
              <input
                id="k401-retire-age"
                data-401k-input="retirementAge"
                type="number"
                inputMode="numeric"
                min={19}
                max={85}
                value={retirementAgeInput}
                onChange={(e) => {
                  setRetirementAgeInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Salary & Current Balance */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="k401-salary" className="control-label block">
                Annual Salary ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="k401-salary"
                  data-401k-input="annualSalary"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={1000}
                  value={salaryInput}
                  onChange={(e) => {
                    setSalaryInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="k401-balance" className="control-label block">
                Current 401(k) ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="k401-balance"
                  data-401k-input="currentBalance"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={1000}
                  value={currentBalanceInput}
                  onChange={(e) => {
                    setCurrentBalanceInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          {/* Personal Contribution % */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="k401-personal-pct" className="control-label">
                Personal Contribution (% of Salary)
              </label>
              {result.valid && (
                <span className="text-[11px] font-mono text-[var(--neon-cyan)]">
                  {formatUsd(result.year1EmployeeContribution)}/yr
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="k401-personal-pct"
                data-401k-input="personalContributionPercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step={0.5}
                value={personalPctInput}
                onChange={(e) => {
                  setPersonalPctInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                %
              </span>
            </div>
          </div>

          {/* Employer Match % up to % */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="control-label">Employer Match Formula</span>
              {result.valid && (
                <span className="text-[11px] font-mono text-emerald-300">
                  +{formatUsd(result.year1EmployerMatch)}/yr free
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="k401-match-pct"
                  className="text-[11px] text-[var(--text-muted)] block"
                >
                  Employer Matches (%)
                </label>
                <div className="relative">
                  <input
                    id="k401-match-pct"
                    data-401k-input="employerMatchPercent"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={200}
                    step={5}
                    value={matchPctInput}
                    onChange={(e) => {
                      setMatchPctInput(e.target.value);
                      setActivePreset(null);
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                    %
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="k401-match-cap"
                  className="text-[11px] text-[var(--text-muted)] block"
                >
                  Up to Salary (%)
                </label>
                <div className="relative">
                  <input
                    id="k401-match-cap"
                    data-401k-input="employerMatchCapPercent"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100}
                    step={0.5}
                    value={matchCapInput}
                    onChange={(e) => {
                      setMatchCapInput(e.target.value);
                      setActivePreset(null);
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                    %
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EMPLOYER_MATCH_CHIPS.map((chip) => {
                const active =
                  Number(matchPctInput) === chip.matchPercent &&
                  Number(matchCapInput) === chip.capPercent;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => {
                      setMatchPctInput(String(chip.matchPercent));
                      setMatchCapInput(String(chip.capPercent));
                      setActivePreset(null);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-mono border transition-colors ${
                      active
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Expected Return % & Annual Salary Growth % */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="k401-return" className="control-label block">
                Annual Return (%)
              </label>
              <div className="relative">
                <input
                  id="k401-return"
                  data-401k-input="annualReturnPercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={25}
                  step={0.25}
                  value={returnPctInput}
                  onChange={(e) => {
                    setReturnPctInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="k401-salary-growth" className="control-label block">
                Salary Growth (%)
              </label>
              <div className="relative">
                <input
                  id="k401-salary-growth"
                  data-401k-input="annualSalaryGrowthPercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={15}
                  step={0.5}
                  value={salaryGrowthInput}
                  onChange={(e) => {
                    setSalaryGrowthInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                  %
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {RETURN_RATE_CHIPS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => {
                  setReturnPctInput(String(rate));
                  setActivePreset(null);
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-mono border transition-colors ${
                  Number(returnPctInput) === rate
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                    : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {rate}%
              </button>
            ))}
          </div>

          {/* IRS Annual Limit Enforcement & Reference Box */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="k401-irs-cap"
                className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                <input
                  id="k401-irs-cap"
                  type="checkbox"
                  checked={enforceIrsLimit}
                  onChange={(e) => {
                    setEnforceIrsLimit(e.target.checked);
                    setActivePreset(null);
                  }}
                  className="h-4 w-4 accent-[var(--neon-cyan)] rounded"
                />
                Apply IRS Annual 401(k) Cap
              </label>
              <span className="text-[11px] font-mono text-[var(--neon-cyan)]">
                {formatUsd(result.year1IrsLimit)}/yr
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              IRS Employee Deferral Reference: 2026 limit is{" "}
              <strong className="text-[var(--text-secondary)]">
                {formatUsd(IRS_401K_LIMITS.year2026.under50)}
              </strong>{" "}
              (under 50),{" "}
              <strong className="text-[var(--text-secondary)]">
                {formatUsd(IRS_401K_LIMITS.year2026.age50Plus)}
              </strong>{" "}
              (age 50+), and{" "}
              <strong className="text-[var(--text-secondary)]">
                {formatUsd(IRS_401K_LIMITS.year2026.age60To63)}
              </strong>{" "}
              (ages 60–63 super catch-up; 2025 base was{" "}
              {formatUsd(IRS_401K_LIMITS.year2025.under50)}).
            </p>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4">
          {!result.valid ? (
            <div className="glass-card p-6 border border-rose-500/40 bg-rose-500/10 text-sm text-rose-200">
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero Balance Card */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                      Projected 401(k) Balance at Age {result.retirementAge}
                    </p>
                    <p
                      data-401k-final-balance
                      className="text-3xl sm:text-4xl font-extrabold text-[var(--neon-cyan)] tabular-nums mt-1"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {formatUsd(result.finalBalance)}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
                      Over {result.yearsToRetirement} years · Est. 4% Rule income:{" "}
                      <strong className="text-emerald-300">
                        {formatUsd(result.monthlyIncomeAt4Pct)}/mo
                      </strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-401k-copy
                      onClick={handleCopySummary}
                      className="rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
                    >
                      {copied ? "Copied!" : "Copy Summary"}
                    </button>
                    <button
                      type="button"
                      data-401k-csv
                      onClick={handleExportCsv}
                      className="rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-white/30 transition-colors"
                    >
                      {exported ? "CSV Saved!" : "Export CSV"}
                    </button>
                  </div>
                </div>

                {/* 3-Way Breakdown Cards: Personal Principal vs Employer Match vs Compound Growth */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                  <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Personal Principal
                    </p>
                    <p
                      data-401k-personal-total
                      className="text-lg font-bold text-sky-300 mt-0.5"
                    >
                      {formatUsd(result.totalPersonalWithStart)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {formatPercent(result.personalSharePercent, 1)} of total (incl.{" "}
                      {formatCompactUsd(result.startingBalance)} start)
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.07] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-emerald-300/90">
                      Employer Match
                    </p>
                    <p
                      data-401k-match-total
                      className="text-lg font-bold text-emerald-300 mt-0.5"
                    >
                      {formatUsd(result.totalEmployerMatch)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {formatPercent(result.employerMatchSharePercent, 1)} free match
                      dollars
                    </p>
                  </div>
                  <div className="rounded-xl border border-purple-400/25 bg-purple-500/[0.07] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-purple-300/90">
                      Compound Growth
                    </p>
                    <p
                      data-401k-growth-total
                      className="text-lg font-bold text-purple-300 mt-0.5"
                    >
                      {formatUsd(result.totalInvestmentGrowth)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {formatPercent(result.growthSharePercent, 1)} investment earnings
                    </p>
                  </div>
                </div>

                {/* Proportional Breakdown Bar */}
                <div className="space-y-1.5">
                  <div
                    className="h-3.5 w-full rounded-full overflow-hidden bg-white/10 flex"
                    role="img"
                    aria-label={`401k breakdown: ${formatPercent(result.personalSharePercent, 1)} personal, ${formatPercent(result.employerMatchSharePercent, 1)} employer match, ${formatPercent(result.growthSharePercent, 1)} compound growth`}
                  >
                    <div
                      style={{ width: `${result.personalSharePercent}%` }}
                      className="h-full bg-sky-400"
                    />
                    <div
                      style={{ width: `${result.employerMatchSharePercent}%` }}
                      className="h-full bg-emerald-400"
                    />
                    <div
                      style={{ width: `${result.growthSharePercent}%` }}
                      className="h-full bg-purple-400"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)] tabular-nums">
                    <span>
                      Year 1 IRS Limit Used:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatUsd(result.year1EmployeeContribution)} /{" "}
                        {formatUsd(result.year1IrsLimit)} (
                        {formatPercent(result.year1IrsUtilizationPercent, 0)})
                      </strong>
                    </span>
                    {result.isCappedInYear1 ? (
                      <span className="text-amber-300 font-semibold">
                        Capped at IRS annual limit
                      </span>
                    ) : result.matchLeftOnTableYear1 > 0 ? (
                      <span className="text-amber-300 font-semibold">
                        Missing {formatUsd(result.matchLeftOnTableYear1)}/yr employer match
                      </span>
                    ) : (
                      <span className="text-emerald-300 font-semibold">
                        Full employer match captured
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* SVG Trajectory Curve */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    401(k) Balance Trajectory (Age {result.currentAge} →{" "}
                    {result.retirementAge})
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-2 w-2 rounded-full bg-[var(--neon-cyan)]" />
                      Total Balance
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                      Personal + Match
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-2 w-2 rounded-full bg-sky-400" />
                      Personal Principal
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-hidden">
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="w-full h-auto block"
                    role="img"
                    aria-label="401k balance growth curve comparing total balance, personal plus employer match, and personal principal over time"
                  >
                    <defs>
                      <linearGradient id="k401AreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.28" />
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
                            y1={y}
                            x2={chartW - padR}
                            y2={y}
                            stroke="rgba(255,255,255,0.08)"
                            strokeDasharray="3 3"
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
                    {totalAreaPath && (
                      <path d={totalAreaPath} fill="url(#k401AreaGrad)" />
                    )}
                    <path
                      d={personalLinePath}
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                    <path
                      d={matchLinePath}
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="2.2"
                    />
                    <path
                      d={totalLinePath}
                      fill="none"
                      stroke="#00e5ff"
                      strokeWidth="3"
                    />
                    {[
                      minAge,
                      Math.round(minAge + ageSpan * 0.33),
                      Math.round(minAge + ageSpan * 0.67),
                      maxAge,
                    ].map((age) => (
                      <text
                        key={age}
                        x={xForAge(age)}
                        y={chartH - 10}
                        textAnchor="middle"
                        fill="rgba(255,255,255,0.6)"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        Age {age}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              {/* Milestone Schedule */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Yearly 401(k) Growth Schedule
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowFullSchedule((prev) => !prev)}
                    className="text-xs text-[var(--neon-cyan)] hover:underline"
                  >
                    {showFullSchedule
                      ? "Show Milestones"
                      : `Show All ${result.schedule.length} Years`}
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse tabular-nums">
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Age</th>
                        <th className="py-2 pr-3">Personal</th>
                        <th className="py-2 pr-3">Match</th>
                        <th className="py-2 pr-3">Annual Growth</th>
                        <th className="py-2 text-right">End Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {visibleRows.map((row) => (
                        <tr key={row.year}>
                          <td className="py-2 pr-3 font-mono font-semibold text-[var(--text-primary)]">
                            {row.age}
                            {row.cappedByIrs && (
                              <span className="ml-1 text-[10px] text-amber-300">
                                cap
                              </span>
                            )}
                          </td>
                          <td className="py-2 pr-3 font-mono text-sky-300">
                            {formatUsd(row.personalContribution)}
                          </td>
                          <td className="py-2 pr-3 font-mono text-emerald-300">
                            +{formatUsd(row.employerMatch)}
                          </td>
                          <td className="py-2 pr-3 font-mono text-purple-300">
                            +{formatUsd(row.investmentGrowth)}
                          </td>
                          <td className="py-2 text-right font-mono font-bold text-[var(--neon-cyan)]">
                            {formatUsd(row.endingBalance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {FOUR_OH_ONE_K_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_HOURLY_TO_SALARY_INPUT,
  HOURLY_HOURS_CHIPS,
  HOURLY_OVERTIME_CHIPS,
  HOURLY_TAX_RATE_CHIPS,
  HOURLY_TO_SALARY_DISCLAIMER,
  HOURLY_TO_SALARY_PRESETS,
  HOURLY_WEEKS_CHIPS,
  calculateHourlyToSalary,
  formatHourlyToSalarySummary,
  formatHourlyUsd,
} from "@/lib/generators/hourlyToSalaryCalculator";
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

export default function HourlyToSalaryCalculatorApp() {
  const [hourlyWageInput, setHourlyWageInput] = useState<string>(
    String(DEFAULT_HOURLY_TO_SALARY_INPUT.hourlyWage),
  );
  const [hoursPerWeekInput, setHoursPerWeekInput] = useState<string>(
    String(DEFAULT_HOURLY_TO_SALARY_INPUT.hoursPerWeek),
  );
  const [weeksPerYearInput, setWeeksPerYearInput] = useState<string>(
    String(DEFAULT_HOURLY_TO_SALARY_INPUT.weeksPerYear),
  );
  const [overtimeInput, setOvertimeInput] = useState<string>(
    String(DEFAULT_HOURLY_TO_SALARY_INPUT.overtimeHoursPerWeek),
  );
  const [taxRateInput, setTaxRateInput] = useState<string>(
    String(DEFAULT_HOURLY_TO_SALARY_INPUT.effectiveTaxRatePercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    HOURLY_TO_SALARY_PRESETS[1].id,
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateHourlyToSalary({
        hourlyWage: parseNonNegative(hourlyWageInput),
        hoursPerWeek: parseNonNegative(hoursPerWeekInput),
        weeksPerYear: parseNonNegative(weeksPerYearInput),
        overtimeHoursPerWeek: parseNonNegative(overtimeInput),
        effectiveTaxRatePercent: parseNonNegative(taxRateInput),
      }),
    [hourlyWageInput, hoursPerWeekInput, weeksPerYearInput, overtimeInput, taxRateInput],
  );

  const applyPreset = (presetId: string) => {
    const preset = HOURLY_TO_SALARY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setHourlyWageInput(String(preset.input.hourlyWage));
    setHoursPerWeekInput(String(preset.input.hoursPerWeek));
    setWeeksPerYearInput(String(preset.input.weeksPerYear));
    setOvertimeInput(String(preset.input.overtimeHoursPerWeek));
    setTaxRateInput(String(preset.input.effectiveTaxRatePercent));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "hourly-to-salary-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    applyPreset(HOURLY_TO_SALARY_PRESETS[1].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatHourlyToSalarySummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "hourly-to-salary-calculator" });
    track("generate_success", {
      generator: "hourly-to-salary-calculator",
      action: "copy_summary",
    });
  };

  const parsedHours = parseNonNegative(hoursPerWeekInput);
  const parsedWeeks = parseNonNegative(weeksPerYearInput);
  const parsedOt = parseNonNegative(overtimeInput);
  const parsedTax = parseNonNegative(taxRateInput);

  const periodRows = [
    { label: "Annual Salary", hint: `${result.totalAnnualHours.toLocaleString("en-US")} hrs/yr`, pair: result.annual, accent: true },
    { label: "Monthly", hint: "12 months/yr", pair: result.monthly, accent: false },
    { label: "Biweekly", hint: "26 paychecks/yr", pair: result.biweekly, accent: false },
    { label: "Weekly", hint: `${result.totalHoursPerWeek} hrs/wk`, pair: result.weekly, accent: false },
    { label: "Daily", hint: "5 workdays/wk avg", pair: result.daily, accent: false },
  ];

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-hourly-to-salary-app
    >
      {/* 3 Hourly Presets ($20 / $35 / $65) */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Popular US Hourly Wage Presets</span>
          <button
            type="button"
            data-hts-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {HOURLY_TO_SALARY_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-hts-preset={preset.id}
                aria-pressed={isActive}
                onClick={() => applyPreset(preset.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left border transition-all min-w-0 ${
                  isActive
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] shadow-[0_0_14px_rgba(0,229,255,0.16)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] hover:border-[var(--neon-cyan)]/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    {preset.label}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--neon-cyan)]">
                    {preset.badge}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1 leading-snug">
                  {preset.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <span className="control-label block">
            Hourly Wage, Schedule &amp; Overtime
          </span>

          {/* Hourly Wage */}
          <div className="space-y-1">
            <label
              htmlFor="hts-hourly-wage"
              className="text-xs font-semibold text-[var(--text-primary)] block"
            >
              Hourly Wage ($ / hr)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="hts-hourly-wage"
                data-hts-input="hourlyWage"
                type="number"
                inputMode="decimal"
                min={0}
                step={0.5}
                value={hourlyWageInput}
                onChange={(e) => {
                  setHourlyWageInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* Regular Hours Per Week */}
          <div className="space-y-1.5">
            <label
              htmlFor="hts-hours-week"
              className="text-xs font-semibold text-[var(--text-primary)] block"
            >
              Regular Hours per Week
            </label>
            <input
              id="hts-hours-week"
              data-hts-input="hoursPerWeek"
              type="number"
              inputMode="decimal"
              min={1}
              max={100}
              step={1}
              value={hoursPerWeekInput}
              onChange={(e) => {
                setHoursPerWeekInput(e.target.value);
                setActivePreset(null);
                setCopied(false);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {HOURLY_HOURS_CHIPS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => {
                    setHoursPerWeekInput(String(h));
                    setActivePreset(null);
                    setCopied(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                    Math.abs(parsedHours - h) < 0.01
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                  }`}
                >
                  {h}h
                </button>
              ))}
            </div>
          </div>

          {/* Working Weeks Per Year */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="hts-weeks-year"
                className="text-xs font-semibold text-[var(--text-primary)]"
              >
                Working Weeks per Year
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                {result.valid && result.unpaidWeeksOff > 0
                  ? `${result.unpaidWeeksOff} unpaid wks off`
                  : "Full 52 weeks"}
              </span>
            </div>
            <input
              id="hts-weeks-year"
              data-hts-input="weeksPerYear"
              type="number"
              inputMode="decimal"
              min={1}
              max={52}
              step={1}
              value={weeksPerYearInput}
              onChange={(e) => {
                setWeeksPerYearInput(e.target.value);
                setActivePreset(null);
                setCopied(false);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {HOURLY_WEEKS_CHIPS.map((chip) => (
                <button
                  key={chip.weeks}
                  type="button"
                  title={chip.hint}
                  onClick={() => {
                    setWeeksPerYearInput(String(chip.weeks));
                    setActivePreset(null);
                    setCopied(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                    Math.abs(parsedWeeks - chip.weeks) < 0.01
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Optional 1.5x Overtime Hours per Week */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="hts-overtime"
                className="text-xs font-semibold text-[var(--text-primary)]"
              >
                Weekly Overtime Hours (1.5×)
              </label>
              <span className="text-[11px] font-mono text-emerald-300">
                {result.valid
                  ? `OT Rate: ${formatHourlyUsd(result.overtimeHourlyRate15x)}/hr`
                  : "—"}
              </span>
            </div>
            <input
              id="hts-overtime"
              data-hts-input="overtimeHoursPerWeek"
              type="number"
              inputMode="decimal"
              min={0}
              max={60}
              step={1}
              value={overtimeInput}
              onChange={(e) => {
                setOvertimeInput(e.target.value);
                setActivePreset(null);
                setCopied(false);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {HOURLY_OVERTIME_CHIPS.map((ot) => (
                <button
                  key={ot}
                  type="button"
                  onClick={() => {
                    setOvertimeInput(String(ot));
                    setActivePreset(null);
                    setCopied(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                    Math.abs(parsedOt - ot) < 0.01
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                  }`}
                >
                  {ot === 0 ? "No OT" : `+${ot}h OT`}
                </button>
              ))}
            </div>
          </div>

          {/* Estimated Effective Tax Rate % */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="hts-tax-rate"
                className="text-xs font-semibold text-[var(--text-primary)]"
              >
                Est. Effective Tax Rate (After-Tax Ref.)
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                Fed + FICA + State
              </span>
            </div>
            <div className="relative">
              <input
                id="hts-tax-rate"
                data-hts-input="effectiveTaxRatePercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={60}
                step={1}
                value={taxRateInput}
                onChange={(e) => {
                  setTaxRateInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                %
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {HOURLY_TAX_RATE_CHIPS.map((chip) => (
                <button
                  key={chip.rate}
                  type="button"
                  onClick={() => {
                    setTaxRateInput(String(chip.rate));
                    setActivePreset(null);
                    setCopied(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                    Math.abs(parsedTax - chip.rate) < 0.01
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4">
          {!result.valid ? (
            <div
              className="glass-card p-6 border border-rose-400/40 text-sm text-rose-200"
              role="alert"
            >
              {result.error}
            </div>
          ) : (
            <>
              {/* Hero Annual Salary Card */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="control-label block">
                      Equivalent Annual Gross Salary
                    </span>
                    <div
                      className="text-4xl sm:text-5xl font-black font-mono text-[var(--neon-cyan)] tabular-nums mt-1"
                      data-hts-annual-gross
                    >
                      {formatHourlyUsd(result.annual.gross, 0)}
                      <span className="text-lg font-semibold text-[var(--text-muted)]">
                        /yr
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Estimated After-Tax Take-Home (@ {result.effectiveTaxRatePercent}%):{" "}
                      <strong
                        className="text-emerald-300 font-mono"
                        data-hts-annual-net
                      >
                        {formatHourlyUsd(result.annual.net, 0)}/yr
                      </strong>{" "}
                      ({formatHourlyUsd(result.monthly.net, 0)}/mo)
                    </p>
                  </div>
                  <button
                    type="button"
                    data-hts-copy
                    onClick={handleCopySummary}
                    className="rounded-xl px-4 py-2 text-xs font-bold border border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)] hover:bg-[rgba(0,229,255,0.24)] transition-all shrink-0"
                  >
                    {copied ? "Copied!" : "Copy Summary"}
                  </button>
                </div>

                {/* Summary Stat Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Monthly Gross
                    </div>
                    <div
                      className="text-base font-bold font-mono text-[var(--text-primary)] tabular-nums mt-0.5"
                      data-hts-monthly-gross
                    >
                      {formatHourlyUsd(result.monthly.gross, 0)}
                    </div>
                    <div className="text-[10px] text-emerald-300 mt-0.5">
                      Net: {formatHourlyUsd(result.monthly.net, 0)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Biweekly (26/yr)
                    </div>
                    <div
                      className="text-base font-bold font-mono text-[var(--text-primary)] tabular-nums mt-0.5"
                      data-hts-biweekly-gross
                    >
                      {formatHourlyUsd(result.biweekly.gross, 0)}
                    </div>
                    <div className="text-[10px] text-emerald-300 mt-0.5">
                      Net: {formatHourlyUsd(result.biweekly.net, 0)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Weekly Pay
                    </div>
                    <div
                      className="text-base font-bold font-mono text-amber-300 tabular-nums mt-0.5"
                      data-hts-weekly-gross
                    >
                      {formatHourlyUsd(result.weekly.gross, 0)}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      Daily: {formatHourlyUsd(result.daily.gross, 0)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      1.5× Overtime Boost
                    </div>
                    <div
                      className="text-base font-bold font-mono text-emerald-300 tabular-nums mt-0.5"
                      data-hts-overtime-annual
                    >
                      +{formatHourlyUsd(result.overtimeAnnualGross, 0)}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      Blended: {formatHourlyUsd(result.blendedHourlyGross)}/hr
                    </div>
                  </div>
                </div>
              </div>

              {/* Full 5-Period Gross & After-Tax Breakdown Table */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="control-label">
                    Gross vs. After-Tax Pay Breakdown
                  </span>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    Est. Annual Taxes: {formatHourlyUsd(result.estimatedAnnualTax, 0)}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="text-left text-xs text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Pay Period</th>
                        <th className="py-2 pr-3">Gross Pre-Tax</th>
                        <th className="py-2 pr-3">
                          Est. After-Tax ({result.effectiveTaxRatePercent}%)
                        </th>
                        <th className="py-2">Schedule Basis</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] tabular-nums">
                      {periodRows.map((row) => (
                        <tr key={row.label}>
                          <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                            {row.label}
                          </td>
                          <td
                            className={`py-2 pr-3 font-mono text-xs whitespace-nowrap ${
                              row.accent
                                ? "font-bold text-[var(--neon-cyan)]"
                                : "text-[var(--text-primary)]"
                            }`}
                          >
                            {formatHourlyUsd(row.pair.gross)}
                          </td>
                          <td className="py-2 pr-3 font-mono text-xs font-bold text-emerald-300 whitespace-nowrap">
                            {formatHourlyUsd(row.pair.net)}
                          </td>
                          <td className="py-2 text-xs text-[var(--text-muted)] whitespace-nowrap">
                            {row.hint}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {result.overtimeHoursPerWeek > 0 && (
                  <div className="rounded-xl bg-[rgba(0,229,255,0.08)] border border-[var(--neon-cyan)]/25 p-3 text-xs text-[var(--text-secondary)]">
                    Regular Pay ({result.regularAnnualHours.toLocaleString("en-US")} hrs):{" "}
                    <strong className="font-mono text-[var(--text-primary)]">
                      {formatHourlyUsd(result.regularAnnualGross, 0)}
                    </strong>{" "}
                    ({result.regularSharePercent.toFixed(1)}%) + 1.5× Overtime (
                    {result.overtimeAnnualHours.toLocaleString("en-US")} hrs @{" "}
                    {formatHourlyUsd(result.overtimeHourlyRate15x)}/hr):{" "}
                    <strong className="font-mono text-emerald-300">
                      {formatHourlyUsd(result.overtimeAnnualGross, 0)}
                    </strong>{" "}
                    ({result.overtimeSharePercent.toFixed(1)}%).
                  </div>
                )}
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {HOURLY_TO_SALARY_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

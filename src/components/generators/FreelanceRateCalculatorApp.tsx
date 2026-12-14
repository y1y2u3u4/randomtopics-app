"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_FREELANCE_RATE_INPUT,
  FREELANCE_BILLABLE_CHIPS,
  FREELANCE_PTO_CHIPS,
  FREELANCE_RATE_DISCLAIMER,
  FREELANCE_RATE_PRESETS,
  FREELANCE_TAX_CHIPS,
  calculateFreelanceRate,
  formatFreelanceRateSummary,
  formatFreelanceUsd,
} from "@/lib/generators/freelanceRateCalculator";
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

export default function FreelanceRateCalculatorApp() {
  const [targetNetInput, setTargetNetInput] = useState<string>(
    String(DEFAULT_FREELANCE_RATE_INPUT.targetNetAnnual),
  );
  const [expensesInput, setExpensesInput] = useState<string>(
    String(DEFAULT_FREELANCE_RATE_INPUT.annualExpenses),
  );
  const [taxRateInput, setTaxRateInput] = useState<string>(
    String(DEFAULT_FREELANCE_RATE_INPUT.combinedTaxRatePercent),
  );
  const [ptoWeeksInput, setPtoWeeksInput] = useState<string>(
    String(DEFAULT_FREELANCE_RATE_INPUT.ptoWeeks),
  );
  const [billableHrsInput, setBillableHrsInput] = useState<string>(
    String(DEFAULT_FREELANCE_RATE_INPUT.billableHoursPerWeek),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    FREELANCE_RATE_PRESETS[0].id,
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateFreelanceRate({
        targetNetAnnual: parseNonNegative(targetNetInput),
        annualExpenses: parseNonNegative(expensesInput),
        combinedTaxRatePercent: parseNonNegative(taxRateInput),
        ptoWeeks: parseNonNegative(ptoWeeksInput),
        billableHoursPerWeek: parseNonNegative(billableHrsInput),
      }),
    [targetNetInput, expensesInput, taxRateInput, ptoWeeksInput, billableHrsInput],
  );

  const applyPreset = (presetId: string) => {
    const preset = FREELANCE_RATE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setTargetNetInput(String(preset.input.targetNetAnnual));
    setExpensesInput(String(preset.input.annualExpenses));
    setTaxRateInput(String(preset.input.combinedTaxRatePercent));
    setPtoWeeksInput(String(preset.input.ptoWeeks));
    setBillableHrsInput(String(preset.input.billableHoursPerWeek));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "freelance-rate-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    applyPreset(FREELANCE_RATE_PRESETS[0].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatFreelanceRateSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "freelance-rate-calculator" });
    track("generate_success", {
      generator: "freelance-rate-calculator",
      action: "copy_summary",
    });
  };

  const parsedTax = parseNonNegative(taxRateInput);
  const parsedPto = parseNonNegative(ptoWeeksInput);
  const parsedBillable = parseNonNegative(billableHrsInput);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-freelance-rate-app
    >
      {/* 3 Freelancer Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Freelancer Role Presets</span>
          <button
            type="button"
            data-fr-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {FREELANCE_RATE_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-fr-preset={preset.id}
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
          <span className="control-label block">Income, Overhead &amp; Capacity</span>

          {/* Target Net Annual Income */}
          <div className="space-y-1">
            <label
              htmlFor="fr-target-net"
              className="text-xs font-semibold text-[var(--text-primary)] block"
            >
              Target After-Tax Annual Income ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="fr-target-net"
                data-fr-input="targetNetAnnual"
                type="number"
                inputMode="decimal"
                min={0}
                step={5000}
                value={targetNetInput}
                onChange={(e) => {
                  setTargetNetInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Real take-home cash you want in your personal bank account each year.
            </p>
          </div>

          {/* Annual Business Expenses */}
          <div className="space-y-1">
            <label
              htmlFor="fr-expenses"
              className="text-xs font-semibold text-[var(--text-primary)] block"
            >
              Annual Business Expenses ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="fr-expenses"
                data-fr-input="annualExpenses"
                type="number"
                inputMode="decimal"
                min={0}
                step={1000}
                value={expensesInput}
                onChange={(e) => {
                  setExpensesInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Software, laptop/gear, health insurance, coworking, CPA, marketing.
            </p>
          </div>

          {/* Combined Tax Rate % */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="fr-tax-rate"
                className="text-xs font-semibold text-[var(--text-primary)]"
              >
                Combined Tax Rate (%)
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                Fed + State + 1099 SE
              </span>
            </div>
            <div className="relative">
              <input
                id="fr-tax-rate"
                data-fr-input="combinedTaxRatePercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={89}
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
              {FREELANCE_TAX_CHIPS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => {
                    setTaxRateInput(String(rate));
                    setActivePreset(null);
                    setCopied(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                    Math.abs(parsedTax - rate) < 0.01
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                  }`}
                >
                  {rate}%
                </button>
              ))}
            </div>
          </div>

          {/* Paid Vacation Weeks */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="fr-pto-weeks"
                className="text-xs font-semibold text-[var(--text-primary)]"
              >
                Paid Vacation &amp; Holidays (Weeks / Yr)
              </label>
              <span className="text-[11px] font-mono text-emerald-300">
                {result.valid ? `${result.workingWeeks} working wks` : "—"}
              </span>
            </div>
            <input
              id="fr-pto-weeks"
              data-fr-input="ptoWeeks"
              type="number"
              inputMode="decimal"
              min={0}
              max={51}
              step={1}
              value={ptoWeeksInput}
              onChange={(e) => {
                setPtoWeeksInput(e.target.value);
                setActivePreset(null);
                setCopied(false);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {FREELANCE_PTO_CHIPS.map((wks) => (
                <button
                  key={wks}
                  type="button"
                  onClick={() => {
                    setPtoWeeksInput(String(wks));
                    setActivePreset(null);
                    setCopied(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                    Math.abs(parsedPto - wks) < 0.01
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                  }`}
                >
                  {wks} wks
                </button>
              ))}
            </div>
          </div>

          {/* Weekly Billable Hours */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="fr-billable-hrs"
                className="text-xs font-semibold text-[var(--text-primary)]"
              >
                Weekly Billable Hours
              </label>
              <span className="text-[11px] font-mono text-[var(--neon-cyan)]">
                {result.valid
                  ? `${result.annualBillableHours.toLocaleString("en-US")} hrs/yr`
                  : "—"}
              </span>
            </div>
            <input
              id="fr-billable-hrs"
              data-fr-input="billableHoursPerWeek"
              type="number"
              inputMode="decimal"
              min={1}
              max={80}
              step={1}
              value={billableHrsInput}
              onChange={(e) => {
                setBillableHrsInput(e.target.value);
                setActivePreset(null);
                setCopied(false);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {FREELANCE_BILLABLE_CHIPS.map((hrs) => (
                <button
                  key={hrs}
                  type="button"
                  onClick={() => {
                    setBillableHrsInput(String(hrs));
                    setActivePreset(null);
                    setCopied(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                    Math.abs(parsedBillable - hrs) < 0.01
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:border-white/25"
                  }`}
                >
                  {hrs}h/wk
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Exclude sales, invoicing, admin, and marketing (most solo freelancers bill 22–30 hrs/wk).
            </p>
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
              {/* Hero Rate Card */}
              <div className="glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="control-label block">
                      Minimum Suggested Hourly Rate
                    </span>
                    <div
                      className="text-4xl sm:text-5xl font-black font-mono text-[var(--neon-cyan)] tabular-nums mt-1"
                      data-fr-hourly-rate
                    >
                      {formatFreelanceUsd(result.minimumHourlyRate, 2)}
                      <span className="text-lg font-semibold text-[var(--text-muted)]">
                        /hr
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Based on{" "}
                      <strong className="text-[var(--text-primary)]">
                        {formatFreelanceUsd(result.requiredGrossRevenue)}
                      </strong>{" "}
                      required gross revenue ÷{" "}
                      <strong className="text-[var(--text-primary)]">
                        {result.annualBillableHours.toLocaleString("en-US")}
                      </strong>{" "}
                      billable hrs/yr ({result.utilizationPercent.toFixed(0)}% of a 40h week).
                    </p>
                  </div>
                  <button
                    type="button"
                    data-fr-copy
                    onClick={handleCopySummary}
                    className="rounded-xl px-4 py-2 text-xs font-bold border border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)] hover:bg-[rgba(0,229,255,0.24)] transition-all shrink-0"
                  >
                    {copied ? "Copied!" : "Copy Summary"}
                  </button>
                </div>

                {/* Day / Week / Month / Gross KPI Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Day Rate (8h)
                    </div>
                    <div
                      className="text-lg font-bold font-mono text-emerald-300 tabular-nums mt-0.5"
                      data-fr-day-rate
                    >
                      {formatFreelanceUsd(result.dayRateFullDay)}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      Avg/workday: {formatFreelanceUsd(result.effectiveWorkdayRevenue)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Weekly Target
                    </div>
                    <div
                      className="text-lg font-bold font-mono text-[var(--text-primary)] tabular-nums mt-0.5"
                      data-fr-weekly-rate
                    >
                      {formatFreelanceUsd(result.weeklyRevenue)}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      {result.billableHoursPerWeek} billable hrs/wk
                    </div>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Monthly Gross
                    </div>
                    <div
                      className="text-lg font-bold font-mono text-amber-300 tabular-nums mt-0.5"
                      data-fr-monthly-gross
                    >
                      {formatFreelanceUsd(result.monthlyGrossRevenue)}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      Net: {formatFreelanceUsd(result.monthlyNetTakeHome)}/mo
                    </div>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Annual Gross
                    </div>
                    <div
                      className="text-lg font-bold font-mono text-[var(--neon-cyan)] tabular-nums mt-0.5"
                      data-fr-annual-gross
                    >
                      {formatFreelanceUsd(result.requiredGrossRevenue)}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      Taxes: {formatFreelanceUsd(result.estimatedAnnualTaxes)}
                    </div>
                  </div>
                </div>

                {/* Revenue Allocation Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>Where Every Dollar of Your Freelance Rate Goes</span>
                    <span className="font-mono tabular-nums text-[var(--text-muted)]">
                      100% of Gross
                    </span>
                  </div>
                  <div
                    className="h-3.5 w-full rounded-full overflow-hidden flex bg-white/5 border border-white/10"
                    role="img"
                    aria-label={`Take-home pay ${result.netSharePercent}%, taxes ${result.taxSharePercent}%, business expenses ${result.expenseSharePercent}%`}
                  >
                    <div
                      className="h-full bg-emerald-400"
                      style={{ width: `${result.netSharePercent}%` }}
                    />
                    <div
                      className="h-full bg-amber-400"
                      style={{ width: `${result.taxSharePercent}%` }}
                    />
                    <div
                      className="h-full bg-cyan-400"
                      style={{ width: `${result.expenseSharePercent}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--text-muted)] tabular-nums">
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block w-2.5 h-2.5 rounded-sm bg-emerald-400" />
                      Take-Home {result.netSharePercent.toFixed(1)}% (
                      {formatFreelanceUsd(result.targetNetAnnual)})
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block w-2.5 h-2.5 rounded-sm bg-amber-400" />
                      Est. Taxes {result.taxSharePercent.toFixed(1)}% (
                      {formatFreelanceUsd(result.estimatedAnnualTaxes)})
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block w-2.5 h-2.5 rounded-sm bg-cyan-400" />
                      Expenses {result.expenseSharePercent.toFixed(1)}% (
                      {formatFreelanceUsd(result.annualExpenses)})
                    </span>
                  </div>
                </div>
              </div>

              {/* Project Quote Benchmarks */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="control-label">
                    Fixed-Price Project Quote Benchmarks
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Includes +15% scope-creep buffer column
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="text-left text-xs text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-2 pr-3">Project Scope</th>
                        <th className="py-2 pr-3">Base Quote</th>
                        <th className="py-2 pr-3">Recommended (+15%)</th>
                        <th className="py-2">Typical Deliverable</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] tabular-nums">
                      {result.projectQuotes.map((tier) => (
                        <tr key={tier.hours}>
                          <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                            {tier.label}
                          </td>
                          <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                            {formatFreelanceUsd(tier.baseQuote)}
                          </td>
                          <td className="py-2 pr-3 font-mono text-xs font-bold text-emerald-300 whitespace-nowrap">
                            {formatFreelanceUsd(tier.bufferedQuote)}
                          </td>
                          <td className="py-2 text-xs text-[var(--text-muted)]">
                            {tier.useCase}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Billable Utilization Sensitivity */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="control-label">
                    Billable Hours Sensitivity ({result.workingWeeks} Working Weeks)
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Fewer billable hrs = higher rate needed
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {result.billableSensitivity.map((row) => (
                    <div
                      key={row.billableHoursPerWeek}
                      className={`rounded-xl p-2.5 border text-center tabular-nums ${
                        row.isCurrent
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)]"
                          : "border-white/10 bg-[rgba(8,8,15,0.5)]"
                      }`}
                    >
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {row.billableHoursPerWeek}h/wk
                      </div>
                      <div className="text-sm font-bold font-mono text-[var(--text-primary)] mt-0.5">
                        {formatFreelanceUsd(row.requiredHourlyRate)}/hr
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                        {formatFreelanceUsd(row.dayRate8h)}/day
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {FREELANCE_RATE_DISCLAIMER}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

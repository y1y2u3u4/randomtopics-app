"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_PAYCHECK_INPUT,
  FILING_STATUS_LABELS,
  PAYCHECK_DISCLAIMER,
  PAYCHECK_PRESETS,
  PAY_FREQUENCY_LABELS,
  STATE_TAX_CHIPS,
  US_401K_ELECTIVE_LIMIT,
  US_SOCIAL_SECURITY_WAGE_CAP,
  calculatePaycheck,
  formatPaycheckSummary,
  formatPaycheckUsd,
  type PayFrequency,
  type PayType,
  type PaycheckFilingStatus,
} from "@/lib/generators/paycheckCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

const PAY_FREQUENCIES: { id: PayFrequency; short: string; count: string }[] = [
  { id: "weekly", short: "Weekly", count: "52/yr" },
  { id: "biweekly", short: "Biweekly", count: "26/yr" },
  { id: "semimonthly", short: "Semimonthly", count: "24/yr" },
  { id: "monthly", short: "Monthly", count: "12/yr" },
];

export default function PaycheckCalculatorApp() {
  const [payType, setPayType] = useState<PayType>(
    DEFAULT_PAYCHECK_INPUT.payType,
  );
  const [salaryInput, setSalaryInput] = useState<string>(
    String(DEFAULT_PAYCHECK_INPUT.annualSalary),
  );
  const [hourlyInput, setHourlyInput] = useState<string>(
    String(DEFAULT_PAYCHECK_INPUT.hourlyWage),
  );
  const [hoursInput, setHoursInput] = useState<string>(
    String(DEFAULT_PAYCHECK_INPUT.hoursPerWeek),
  );
  const [payFrequency, setPayFrequency] = useState<PayFrequency>(
    DEFAULT_PAYCHECK_INPUT.payFrequency,
  );
  const [filingStatus, setFilingStatus] = useState<PaycheckFilingStatus>(
    DEFAULT_PAYCHECK_INPUT.filingStatus,
  );
  const [k401Input, setK401Input] = useState<string>(
    String(DEFAULT_PAYCHECK_INPUT.preTax401kPercent),
  );
  const [healthFsaInput, setHealthFsaInput] = useState<string>(
    String(DEFAULT_PAYCHECK_INPUT.preTaxHealthFsaPerPaycheck),
  );
  const [stateTaxInput, setStateTaxInput] = useState<string>(
    String(DEFAULT_PAYCHECK_INPUT.stateTaxRatePercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculatePaycheck({
        payType,
        annualSalary: parseNonNegative(salaryInput),
        hourlyWage: parseNonNegative(hourlyInput),
        hoursPerWeek: parseNonNegative(hoursInput),
        payFrequency,
        filingStatus,
        preTax401kPercent: parseNonNegative(k401Input),
        preTaxHealthFsaPerPaycheck: parseNonNegative(healthFsaInput),
        stateTaxRatePercent: parseNonNegative(stateTaxInput),
      }),
    [
      payType,
      salaryInput,
      hourlyInput,
      hoursInput,
      payFrequency,
      filingStatus,
      k401Input,
      healthFsaInput,
      stateTaxInput,
    ],
  );

  const handlePreset = (presetId: string) => {
    const preset = PAYCHECK_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setPayType(preset.input.payType);
    setSalaryInput(String(preset.input.annualSalary));
    setHourlyInput(String(preset.input.hourlyWage));
    setHoursInput(String(preset.input.hoursPerWeek));
    setPayFrequency(preset.input.payFrequency);
    setFilingStatus(preset.input.filingStatus);
    setK401Input(String(preset.input.preTax401kPercent));
    setHealthFsaInput(String(preset.input.preTaxHealthFsaPerPaycheck));
    setStateTaxInput(String(preset.input.stateTaxRatePercent));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "paycheck-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setPayType(DEFAULT_PAYCHECK_INPUT.payType);
    setSalaryInput(String(DEFAULT_PAYCHECK_INPUT.annualSalary));
    setHourlyInput(String(DEFAULT_PAYCHECK_INPUT.hourlyWage));
    setHoursInput(String(DEFAULT_PAYCHECK_INPUT.hoursPerWeek));
    setPayFrequency(DEFAULT_PAYCHECK_INPUT.payFrequency);
    setFilingStatus(DEFAULT_PAYCHECK_INPUT.filingStatus);
    setK401Input(String(DEFAULT_PAYCHECK_INPUT.preTax401kPercent));
    setHealthFsaInput(String(DEFAULT_PAYCHECK_INPUT.preTaxHealthFsaPerPaycheck));
    setStateTaxInput(String(DEFAULT_PAYCHECK_INPUT.stateTaxRatePercent));
    setActivePreset(null);
    setCopied(false);
  };

  const handleCopySummary = async () => {
    const summary = formatPaycheckSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "paycheck-calculator",
      frequency: result.payFrequency,
    });
    track("generate_success", {
      generator: "paycheck-calculator",
      action: "copy_summary",
    });
  };

  // Pure SVG Horizontal Stacked Allocation Bar
  const svgWidth = 640;
  const svgHeight = 56;
  const barY = 12;
  const barHeight = 32;
  const totalShare = result.segments.reduce(
    (sum, s) => sum + Math.max(0, s.sharePercent),
    0,
  );
  const svgSegments = result.segments.reduce<
    Array<{
      id: string;
      label: string;
      x: number;
      width: number;
      color: string;
      sharePercent: number;
    }>
  >((acc, seg) => {
    const prevEnd =
      acc.length > 0 ? acc[acc.length - 1].x + acc[acc.length - 1].width : 0;
    const width =
      totalShare > 0
        ? (Math.max(0, seg.sharePercent) / totalShare) * svgWidth
        : 0;
    acc.push({
      id: seg.id,
      label: seg.label,
      x: prevEnd,
      width,
      color: seg.color,
      sharePercent: seg.sharePercent,
    });
    return acc;
  }, []);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-paycheck-calculator-app
    >
      {/* 3 Quick US Paycheck Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick US Paycheck Presets</span>
          <button
            type="button"
            data-paycheck-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {PAYCHECK_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-paycheck-preset={preset.id}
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

      {/* Main Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4 min-w-0">
          {/* Pay Type Toggle */}
          <div className="space-y-1.5">
            <span className="control-label block">Pay Type</span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "salary", label: "Annual Salary" },
                  { id: "hourly", label: "Hourly Wage" },
                ] as const
              ).map((opt) => {
                const isSelected = payType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-paycheck-type={opt.id}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setPayType(opt.id);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "paycheck-calculator",
                        action: "pay_type_change",
                        payType: opt.id,
                      });
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-bold transition-all ${
                      isSelected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Salary or Hourly Inputs */}
          {payType === "salary" ? (
            <div className="space-y-1.5">
              <label htmlFor="pay-salary" className="control-label block">
                Gross Annual Salary
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
                >
                  $
                </span>
                <input
                  id="pay-salary"
                  data-paycheck-salary
                  type="text"
                  inputMode="decimal"
                  value={salaryInput}
                  onChange={(e) => {
                    setSalaryInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "paycheck-calculator",
                      action: "salary_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-12 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-muted)]"
                >
                  /yr
                </span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="pay-hourly" className="control-label block">
                  Hourly Wage
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
                  >
                    $
                  </span>
                  <input
                    id="pay-hourly"
                    data-paycheck-hourly
                    type="text"
                    inputMode="decimal"
                    value={hourlyInput}
                    onChange={(e) => {
                      setHourlyInput(e.target.value);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "paycheck-calculator",
                        action: "hourly_change",
                      });
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-10 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-muted)]"
                  >
                    /hr
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pay-hours" className="control-label block">
                  Hours / Week
                </label>
                <div className="relative">
                  <input
                    id="pay-hours"
                    data-paycheck-hours
                    type="text"
                    inputMode="decimal"
                    value={hoursInput}
                    onChange={(e) => {
                      setHoursInput(e.target.value);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "paycheck-calculator",
                        action: "hours_change",
                      });
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-11 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-muted)]"
                  >
                    hrs
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Pay Frequency */}
          <div className="space-y-1.5">
            <span className="control-label block">Pay Frequency</span>
            <div className="grid grid-cols-2 gap-2">
              {PAY_FREQUENCIES.map((freq) => {
                const isSelected = payFrequency === freq.id;
                return (
                  <button
                    key={freq.id}
                    type="button"
                    data-paycheck-frequency={freq.id}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setPayFrequency(freq.id);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "paycheck-calculator",
                        action: "frequency_change",
                        frequency: freq.id,
                      });
                    }}
                    className={`rounded-xl border px-3 py-2 text-left transition-all ${
                      isSelected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="block text-xs sm:text-sm font-bold">
                      {freq.short}
                    </span>
                    <span className="block text-[11px] opacity-80 tabular-nums">
                      {freq.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filing Status */}
          <div className="space-y-1.5">
            <span className="control-label block">Federal Filing Status</span>
            <div className="grid grid-cols-2 gap-2">
              {(["single", "married_joint"] as const).map((status) => {
                const isSelected = filingStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    data-paycheck-filing={status}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setFilingStatus(status);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "paycheck-calculator",
                        action: "filing_change",
                        filingStatus: status,
                      });
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                      isSelected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {FILING_STATUS_LABELS[status]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pre-Tax 401(k) % + Health/FSA $ */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="pay-401k" className="control-label block">
                Pre-Tax 401(k)
              </label>
              <div className="relative">
                <input
                  id="pay-401k"
                  data-paycheck-401k
                  type="text"
                  inputMode="decimal"
                  value={k401Input}
                  onChange={(e) => {
                    setK401Input(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "paycheck-calculator",
                      action: "401k_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  %
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pay-health" className="control-label block">
                Health/FSA (Check)
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                >
                  $
                </span>
                <input
                  id="pay-health"
                  data-paycheck-health
                  type="text"
                  inputMode="decimal"
                  value={healthFsaInput}
                  onChange={(e) => {
                    setHealthFsaInput(e.target.value);
                    setActivePreset(null);
                    setCopied(false);
                    track("generate_success", {
                      generator: "paycheck-calculator",
                      action: "health_change",
                    });
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-3 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          {result.exceedsIrs401kLimit && (
            <p
              data-paycheck-401k-note
              role="status"
              className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
            >
              Estimated annual 401(k) deferral ({formatPaycheckUsd(result.annual401k, 0)}/yr)
              exceeds the standard IRS elective limit ({formatPaycheckUsd(US_401K_ELECTIVE_LIMIT, 0)}
              /yr before age 50+ catch-up).
            </p>
          )}

          {/* State Income Tax Rate % + Quick Chips */}
          <div className="space-y-2">
            <label htmlFor="pay-state-tax" className="control-label block">
              State Income Tax Rate (Est.)
            </label>
            <div className="relative">
              <input
                id="pay-state-tax"
                data-paycheck-state
                type="text"
                inputMode="decimal"
                value={stateTaxInput}
                onChange={(e) => {
                  setStateTaxInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "paycheck-calculator",
                    action: "state_tax_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
              >
                %
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STATE_TAX_CHIPS.map((chip) => {
                const isSelected =
                  Math.abs(
                    Number.parseFloat(stateTaxInput || "0") - chip.ratePercent,
                  ) < 0.001;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    data-paycheck-state-chip={chip.id}
                    onClick={() => {
                      setStateTaxInput(String(chip.ratePercent));
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "paycheck-calculator",
                        action: "state_chip",
                        chip: chip.id,
                      });
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold tabular-nums transition-all ${
                      isSelected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Copy Summary CTA */}
          <div className="pt-1">
            <button
              type="button"
              data-paycheck-copy
              disabled={!result.valid}
              onClick={handleCopySummary}
              className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copied ? "✓ Copied Paycheck Summary!" : "Copy Paycheck Summary"}
            </button>
          </div>
        </div>

        {/* Right: Hero Net Take-Home Pay + SVG Breakdown Bar + Pay Stub Table */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Prominent Net Take-Home Pay Hero */}
          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/[0.08] p-4 sm:p-5 space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-widest text-emerald-300 font-bold">
                Estimated Net Take-Home Pay ({PAY_FREQUENCY_LABELS[result.payFrequency]})
              </span>
              <span className="rounded-full bg-emerald-400/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200 tabular-nums">
                {result.takeHomeSharePercent.toFixed(1)}% of Gross
              </span>
            </div>
            <p
              data-paycheck-net-pay
              className="text-3xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-emerald-300 break-words"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {formatPaycheckUsd(result.netPayPerPaycheck)}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)] tabular-nums">
              <span>
                Annual Net:{" "}
                <strong className="text-[var(--text-primary)]">
                  {formatPaycheckUsd(result.annualNetPay, 0)}/yr
                </strong>
              </span>
              <span>
                Monthly Equiv.:{" "}
                <strong className="text-[var(--text-primary)]">
                  {formatPaycheckUsd(result.monthlyNetEquivalent, 0)}/mo
                </strong>
              </span>
            </div>
          </div>

          {/* 3 Secondary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Gross Per Check
              </p>
              <p
                data-paycheck-gross-pay
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text-primary)] truncate"
              >
                {formatPaycheckUsd(result.grossPerPaycheck)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5 truncate">
                {formatPaycheckUsd(result.annualGross, 0)}/yr gross
              </p>
            </div>

            <div className="rounded-xl border border-[var(--neon-cyan)]/25 bg-[rgba(0,229,255,0.05)] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[var(--neon-cyan)]">
                Effective Tax Rate
              </p>
              <p
                data-paycheck-effective-tax
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--neon-cyan)] truncate"
              >
                {result.effectiveTaxRatePercent.toFixed(1)}%
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5 truncate">
                {result.marginalFederalBracketPercent}% fed marginal bracket
              </p>
            </div>

            <div className="rounded-xl border border-purple-400/25 bg-purple-500/[0.06] p-3.5 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-purple-300">
                Pre-Tax Savings
              </p>
              <p
                data-paycheck-pretax
                className="mt-1 text-lg sm:text-xl font-extrabold tabular-nums text-purple-200 truncate"
              >
                {formatPaycheckUsd(result.totalPreTaxPerPaycheck)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5 truncate">
                {formatPaycheckUsd(result.annualTotalPreTax, 0)}/yr shielded
              </p>
            </div>
          </div>

          {/* Pure SVG Paycheck Allocation Bar */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Where Your Gross Paycheck Goes
              </span>
              <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                100% of {formatPaycheckUsd(result.grossPerPaycheck)}
              </span>
            </div>

            <div className="w-full overflow-hidden">
              <svg
                data-paycheck-svg-chart
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Horizontal stacked bar showing paycheck allocation: ${result.takeHomeSharePercent.toFixed(1)}% net take-home pay and ${result.effectiveTaxRatePercent.toFixed(1)}% estimated taxes`}
              >
                <defs>
                  <clipPath id="paycheck-bar-clip">
                    <rect
                      x="0"
                      y={barY}
                      width={svgWidth}
                      height={barHeight}
                      rx="10"
                    />
                  </clipPath>
                </defs>
                <rect
                  x="0"
                  y={barY}
                  width={svgWidth}
                  height={barHeight}
                  rx="10"
                  fill="rgba(255,255,255,0.06)"
                />
                <g clipPath="url(#paycheck-bar-clip)">
                  {svgSegments.map((seg) =>
                    seg.width > 0 ? (
                      <rect
                        key={seg.id}
                        data-paycheck-segment={seg.id}
                        x={seg.x}
                        y={barY}
                        width={seg.width}
                        height={barHeight}
                        fill={seg.color}
                      />
                    ) : null,
                  )}
                </g>
              </svg>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px] tabular-nums">
              {result.segments.map((seg) => (
                <div
                  key={seg.id}
                  className="rounded-lg bg-white/[0.03] border border-white/[0.06] px-2.5 py-1.5 min-w-0"
                >
                  <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <span
                      className="h-2.5 w-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="truncate">{seg.label}</span>
                  </div>
                  <p className="mt-0.5 font-bold text-[var(--text-primary)] truncate">
                    {seg.sharePercent.toFixed(1)}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Itemized Per-Paycheck & Annual Tax Breakdown Table */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] overflow-hidden">
            <div className="overflow-x-auto">
              <table
                data-paycheck-stub-table
                className="w-full text-xs sm:text-sm border-collapse"
              >
                <thead className="bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
                  <tr>
                    <th className="py-2.5 px-3.5 font-semibold">Line Item</th>
                    <th className="py-2.5 px-3.5 font-semibold text-right whitespace-nowrap">
                      Per Paycheck
                    </th>
                    <th className="py-2.5 px-3.5 font-semibold text-right whitespace-nowrap">
                      Annual Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] tabular-nums">
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-[var(--text-primary)]">
                      Gross Pay
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                      {formatPaycheckUsd(result.grossPerPaycheck)}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-mono text-[var(--text-secondary)] whitespace-nowrap">
                      {formatPaycheckUsd(result.annualGross, 0)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3.5 text-purple-200">
                      Pre-Tax 401(k) ({result.preTax401kPercent}%)
                    </td>
                    <td className="py-2 px-3.5 text-right font-mono text-purple-200 whitespace-nowrap">
                      −{formatPaycheckUsd(result.preTax401kPerPaycheck)}
                    </td>
                    <td className="py-2 px-3.5 text-right font-mono text-[var(--text-muted)] whitespace-nowrap">
                      −{formatPaycheckUsd(result.annual401k, 0)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3.5 text-purple-200">
                      Pre-Tax Health / FSA
                    </td>
                    <td className="py-2 px-3.5 text-right font-mono text-purple-200 whitespace-nowrap">
                      −{formatPaycheckUsd(result.preTaxHealthFsaPerPaycheck)}
                    </td>
                    <td className="py-2 px-3.5 text-right font-mono text-[var(--text-muted)] whitespace-nowrap">
                      −{formatPaycheckUsd(result.annualHealthFsa, 0)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3.5 text-[var(--neon-cyan)]">
                      Federal Income Tax{" "}
                      <span className="text-[11px] text-[var(--text-muted)]">
                        (2025/2026 est. · {formatPaycheckUsd(result.standardDeduction, 0)} std. ded.)
                      </span>
                    </td>
                    <td
                      data-paycheck-federal-tax
                      className="py-2 px-3.5 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap"
                    >
                      −{formatPaycheckUsd(result.federalTaxPerPaycheck)}
                    </td>
                    <td className="py-2 px-3.5 text-right font-mono text-[var(--text-muted)] whitespace-nowrap">
                      −{formatPaycheckUsd(result.annualFederalTax, 0)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3.5 text-amber-200">
                      Social Security (6.2%)
                      {result.socialSecurityCapped && (
                        <span className="ml-1.5 text-[11px] text-amber-300">
                          (capped at {formatPaycheckUsd(US_SOCIAL_SECURITY_WAGE_CAP, 0)})
                        </span>
                      )}
                    </td>
                    <td
                      data-paycheck-ss-tax
                      className="py-2 px-3.5 text-right font-mono text-amber-200 whitespace-nowrap"
                    >
                      −{formatPaycheckUsd(result.socialSecurityPerPaycheck)}
                    </td>
                    <td className="py-2 px-3.5 text-right font-mono text-[var(--text-muted)] whitespace-nowrap">
                      −{formatPaycheckUsd(result.annualSocialSecurity, 0)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3.5 text-amber-200">
                      Medicare (1.45%)
                    </td>
                    <td
                      data-paycheck-medicare-tax
                      className="py-2 px-3.5 text-right font-mono text-amber-200 whitespace-nowrap"
                    >
                      −{formatPaycheckUsd(result.medicarePerPaycheck)}
                    </td>
                    <td className="py-2 px-3.5 text-right font-mono text-[var(--text-muted)] whitespace-nowrap">
                      −{formatPaycheckUsd(result.annualMedicare, 0)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3.5 text-rose-300">
                      State Income Tax ({result.stateTaxRatePercent}% est.)
                    </td>
                    <td
                      data-paycheck-state-tax
                      className="py-2 px-3.5 text-right font-mono text-rose-300 whitespace-nowrap"
                    >
                      −{formatPaycheckUsd(result.stateTaxPerPaycheck)}
                    </td>
                    <td className="py-2 px-3.5 text-right font-mono text-[var(--text-muted)] whitespace-nowrap">
                      −{formatPaycheckUsd(result.annualStateTax, 0)}
                    </td>
                  </tr>
                  <tr className="bg-emerald-500/[0.08]">
                    <td className="py-3 px-3.5 font-bold text-emerald-300">
                      Estimated Net Take-Home Pay
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono font-extrabold text-emerald-300 whitespace-nowrap">
                      {formatPaycheckUsd(result.netPayPerPaycheck)}
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono font-bold text-emerald-200 whitespace-nowrap">
                      {formatPaycheckUsd(result.annualNetPay, 0)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Non-Tax/Legal Advice Disclaimer */}
          <div
            data-paycheck-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{PAYCHECK_DISCLAIMER}</strong>{" "}
            Federal withholding is estimated using standard 2025/2026 progressive
            brackets and standard deductions; actual paychecks vary by W-4
            adjustments, local/city taxes, state progressive brackets, post-tax
            deductions, and the 0.9% Additional Medicare Tax above $200k/$250k.
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_EMERGENCY_FUND_INPUT,
  EMERGENCY_EXPENSE_FIELDS,
  EMERGENCY_FUND_DISCLAIMER,
  EMERGENCY_FUND_PRESETS,
  EMERGENCY_FUND_TIERS,
  type EmergencyExpenses,
  type EmergencyTierMonths,
  calculateEmergencyFund,
  formatEmergencyFundSummary,
  formatMonthsDuration,
  formatUsd,
  getDefaultReferenceMonth,
} from "@/lib/generators/emergencyFundCalculator";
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

const APY_QUICK_CHIPS = [0, 3.5, 4.25, 5.0];

type ExpenseInputMap = Record<keyof EmergencyExpenses, string>;

function toExpenseStrings(exp: EmergencyExpenses): ExpenseInputMap {
  return {
    housing: String(exp.housing),
    groceries: String(exp.groceries),
    utilities: String(exp.utilities),
    healthInsurance: String(exp.healthInsurance),
    transportation: String(exp.transportation),
    debtPayments: String(exp.debtPayments),
  };
}

export default function EmergencyFundCalculatorApp() {
  const [expensesInput, setExpensesInput] = useState<ExpenseInputMap>(() =>
    toExpenseStrings(DEFAULT_EMERGENCY_FUND_INPUT.expenses),
  );
  const [targetMonths, setTargetMonths] = useState<EmergencyTierMonths>(
    DEFAULT_EMERGENCY_FUND_INPUT.targetMonths,
  );
  const [currentSavingsInput, setCurrentSavingsInput] = useState<string>(
    String(DEFAULT_EMERGENCY_FUND_INPUT.currentSavings),
  );
  const [monthlyContributionInput, setMonthlyContributionInput] =
    useState<string>(String(DEFAULT_EMERGENCY_FUND_INPUT.monthlyContribution));
  const [apyInput, setApyInput] = useState<string>(
    String(DEFAULT_EMERGENCY_FUND_INPUT.apyPercent),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    EMERGENCY_FUND_PRESETS[0].id,
  );
  const [copied, setCopied] = useState<boolean>(false);

  const referenceMonth = useMemo(() => getDefaultReferenceMonth(), []);

  const result = useMemo(
    () =>
      calculateEmergencyFund(
        {
          expenses: {
            housing: parseNonNegative(expensesInput.housing),
            groceries: parseNonNegative(expensesInput.groceries),
            utilities: parseNonNegative(expensesInput.utilities),
            healthInsurance: parseNonNegative(expensesInput.healthInsurance),
            transportation: parseNonNegative(expensesInput.transportation),
            debtPayments: parseNonNegative(expensesInput.debtPayments),
          },
          targetMonths,
          currentSavings: parseNonNegative(currentSavingsInput),
          monthlyContribution: parseNonNegative(monthlyContributionInput),
          apyPercent: parseNonNegative(apyInput),
        },
        referenceMonth,
      ),
    [
      expensesInput,
      targetMonths,
      currentSavingsInput,
      monthlyContributionInput,
      apyInput,
      referenceMonth,
    ],
  );

  const applyPreset = (presetId: string) => {
    const preset = EMERGENCY_FUND_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setExpensesInput(toExpenseStrings(preset.input.expenses));
    setTargetMonths(preset.input.targetMonths);
    setCurrentSavingsInput(String(preset.input.currentSavings));
    setMonthlyContributionInput(String(preset.input.monthlyContribution));
    setApyInput(String(preset.input.apyPercent));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "emergency-fund-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleExpenseChange = (key: keyof EmergencyExpenses, value: string) => {
    setExpensesInput((prev) => ({ ...prev, [key]: value }));
    setActivePreset(null);
    setCopied(false);
  };

  const handleTierSelect = (months: EmergencyTierMonths) => {
    setTargetMonths(months);
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "emergency-fund-calculator",
      action: "tier_select",
      months,
    });
  };

  const handleReset = () => {
    applyPreset(EMERGENCY_FUND_PRESETS[0].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatEmergencyFundSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "emergency-fund-calculator" });
    track("generate_success", {
      generator: "emergency-fund-calculator",
      action: "copy_summary",
    });
  };

  const parsedApy = parseNonNegative(apyInput);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-emergency-fund-app
    >
      {/* 3 US Household Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Household Presets</span>
          <button
            type="button"
            data-ef-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {EMERGENCY_FUND_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-ef-preset={preset.id}
                aria-pressed={isActive}
                onClick={() => applyPreset(preset.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left border transition-all min-w-0 ${
                  isActive
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] shadow-[0_0_14px_rgba(0,229,255,0.16)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] hover:border-[var(--neon-cyan)]/50"
                }`}
              >
                <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {preset.label}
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
        {/* Left: Monthly Essential Expenses + Savings Plan */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="control-label">Monthly Essential Expenses</span>
            <span
              className="text-xs font-mono font-bold text-[var(--neon-cyan)] tabular-nums"
              data-ef-monthly-total
            >
              {formatUsd(result.monthlyEssentialExpenses)}/mo
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {EMERGENCY_EXPENSE_FIELDS.map((field) => (
              <div key={field.key} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor={`ef-${field.key}`}
                    className="text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {field.label}
                  </label>
                  <span className="text-[11px] text-[var(--text-muted)] truncate">
                    {field.shortLabel}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                    $
                  </span>
                  <input
                    id={`ef-${field.key}`}
                    data-ef-expense={field.key}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={50}
                    value={expensesInput[field.key]}
                    onChange={(e) =>
                      handleExpenseChange(field.key, e.target.value)
                    }
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4 space-y-3.5">
            <span className="control-label block">
              Current Savings &amp; Monthly Deposit
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="ef-current-savings"
                  className="text-xs font-semibold text-[var(--text-primary)] block"
                >
                  Current Savings ($)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                    $
                  </span>
                  <input
                    id="ef-current-savings"
                    data-ef-input="currentSavings"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={250}
                    value={currentSavingsInput}
                    onChange={(e) => {
                      setCurrentSavingsInput(e.target.value);
                      setActivePreset(null);
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-2.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ef-monthly-contribution"
                  className="text-xs font-semibold text-[var(--text-primary)] block"
                >
                  Monthly Deposit ($)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                    $
                  </span>
                  <input
                    id="ef-monthly-contribution"
                    data-ef-input="monthlyContribution"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={50}
                    value={monthlyContributionInput}
                    onChange={(e) => {
                      setMonthlyContributionInput(e.target.value);
                      setActivePreset(null);
                    }}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-7 pr-2.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="ef-apy"
                  className="text-xs font-semibold text-[var(--text-primary)]"
                >
                  HYSA Interest Rate (Optional APY %)
                </label>
                <div className="flex gap-1">
                  {APY_QUICK_CHIPS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        setApyInput(String(rate));
                        setActivePreset(null);
                      }}
                      className={`rounded-md px-1.5 py-0.5 text-[11px] font-mono border transition-colors ${
                        Math.abs(parsedApy - rate) < 0.01
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                          : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                      }`}
                    >
                      {rate}%
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <input
                  id="ef-apy"
                  data-ef-input="apyPercent"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={25}
                  step={0.25}
                  value={apyInput}
                  onChange={(e) => {
                    setApyInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-9 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-emerald-400"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  %
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Results Dashboard */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card p-5 sm:p-6 space-y-5">
            {!result.valid && result.error && (
              <div
                role="alert"
                className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200"
              >
                {result.error}
              </div>
            )}

            {/* Target Tier Selector (3 / 6 / 9 / 12 Months) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="control-label block">
                  {result.activeTier.months}-Month Emergency Fund Goal
                </span>
                <div
                  className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--neon-cyan)] mt-1 tabular-nums"
                  data-ef-primary-target
                >
                  {result.valid
                    ? formatUsd(result.activeTier.targetAmount)
                    : "—"}
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {result.valid
                    ? `Based on ${formatUsd(result.monthlyEssentialExpenses)}/mo essential living expenses`
                    : "Enter monthly living expenses to calculate targets"}
                </p>
              </div>
              <button
                type="button"
                data-ef-copy
                onClick={handleCopySummary}
                disabled={!result.valid}
                className="rounded-xl px-4 py-2 text-xs font-semibold border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.22)] transition-colors disabled:opacity-40"
              >
                {copied ? "Copied Summary ✓" : "Copy Summary"}
              </button>
            </div>

            {/* Tier Switcher Pills */}
            <div className="grid grid-cols-4 gap-2">
              {EMERGENCY_FUND_TIERS.map((m) => {
                const isSelected = targetMonths === m;
                return (
                  <button
                    key={m}
                    type="button"
                    data-ef-tier={m}
                    aria-pressed={isSelected}
                    onClick={() => handleTierSelect(m)}
                    className={`rounded-xl py-2 px-2 text-center border text-xs font-bold transition-colors ${
                      isSelected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                    }`}
                  >
                    {m} Months
                  </button>
                );
              })}
            </div>

            {/* 3 KPI Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-emerald-300">
                  Time to Reach Goal
                </div>
                <div
                  className="text-lg font-bold font-mono text-emerald-300 mt-1"
                  data-ef-months-to-goal
                >
                  {result.valid
                    ? formatMonthsDuration(result.activeTier.monthsToGoal)
                    : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {result.valid
                    ? `Target Date: ${result.activeTier.targetDateLabel}`
                    : "—"}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Remaining Gap
                </div>
                <div
                  className="text-lg font-bold font-mono text-[var(--text-primary)] mt-1"
                  data-ef-remaining-gap
                >
                  {result.valid
                    ? formatUsd(result.activeTier.remainingGap)
                    : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {result.valid
                    ? `${result.activeTier.percentFunded.toFixed(1)}% funded today`
                    : "—"}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Current Runway
                </div>
                <div
                  className="text-lg font-bold font-mono text-amber-300 mt-1"
                  data-ef-runway
                >
                  {result.valid
                    ? `${result.monthsCoveredNow.toFixed(1)} mo`
                    : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {result.valid && result.activeTier.projectedInterest > 0
                    ? `+${formatUsd(result.activeTier.projectedInterest)} HYSA interest`
                    : `Saved: ${formatUsd(result.currentSavings)}`}
                </div>
              </div>
            </div>

            {/* Funding Progress Bar */}
            {result.valid && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>
                    Saved:{" "}
                    <strong className="font-mono text-emerald-300">
                      {formatUsd(result.currentSavings)}
                    </strong>
                  </span>
                  <span>
                    {result.activeTier.months}-Mo Goal:{" "}
                    <strong className="font-mono text-[var(--neon-cyan)]">
                      {formatUsd(result.activeTier.targetAmount)}
                    </strong>
                  </span>
                </div>
                <div className="h-3 rounded-full overflow-hidden bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-[var(--neon-cyan)] to-emerald-400 transition-all"
                    style={{
                      width: `${Math.min(100, Math.max(0, result.activeTier.percentFunded))}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* 3 / 6 / 9 / 12-Month Milestones Table */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  3 / 6 / 9 / 12-Month Emergency Fund Roadmap
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Click any tier to focus
                </span>
              </div>
              <div className="overflow-x-auto">
                <table
                  className="w-full text-xs border-collapse tabular-nums"
                  data-ef-milestones-table
                >
                  <thead>
                    <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                      <th className="py-1.5 pr-3">Tier</th>
                      <th className="py-1.5 pr-3 text-right">Target Goal</th>
                      <th className="py-1.5 pr-3 text-right">Amount Left</th>
                      <th className="py-1.5 pr-3 text-right">Months Needed</th>
                      <th className="py-1.5 text-right">Target Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] font-mono">
                    {result.tiers.map((tier) => {
                      const isActive = tier.months === result.targetMonths;
                      return (
                        <tr
                          key={tier.months}
                          onClick={() => handleTierSelect(tier.months)}
                          className={`cursor-pointer transition-colors ${
                            isActive
                              ? "bg-[rgba(0,229,255,0.12)]"
                              : "hover:bg-white/[0.04]"
                          }`}
                        >
                          <td className="py-2 pr-3 font-bold text-[var(--neon-cyan)]">
                            {tier.months} Months
                          </td>
                          <td className="py-2 pr-3 text-right text-[var(--text-primary)] font-semibold">
                            {formatUsd(tier.targetAmount)}
                          </td>
                          <td className="py-2 pr-3 text-right text-[var(--text-secondary)]">
                            {tier.isFunded ? "$0" : formatUsd(tier.remainingGap)}
                          </td>
                          <td className="py-2 pr-3 text-right text-emerald-300">
                            {formatMonthsDuration(tier.monthsToGoal)}
                          </td>
                          <td className="py-2 text-right text-amber-200">
                            {tier.targetDateLabel}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Monthly Expense Mix Bar */}
            {result.valid && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] block">
                  Essential Monthly Burn Breakdown
                </span>
                <div className="h-2.5 rounded-full overflow-hidden bg-white/10 flex">
                  {result.expenseBreakdown
                    .filter((item) => item.sharePercent > 0)
                    .map((item) => (
                      <div
                        key={item.key}
                        className={`${item.colorClass} h-full`}
                        style={{ width: `${item.sharePercent}%` }}
                        title={`${item.label}: ${formatUsd(item.amount)} (${item.sharePercent.toFixed(1)}%)`}
                      />
                    ))}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--text-secondary)] tabular-nums">
                  {result.expenseBreakdown
                    .filter((item) => item.amount > 0)
                    .map((item) => (
                      <span key={item.key} className="inline-flex items-center gap-1.5">
                        <span
                          className={`inline-block w-2 h-2 rounded-full ${item.colorClass}`}
                          aria-hidden="true"
                        />
                        {item.label}: {item.sharePercent.toFixed(0)}%
                      </span>
                    ))}
                </div>
              </div>
            )}

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1 border-t border-white/10">
              {EMERGENCY_FUND_DISCLAIMER}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

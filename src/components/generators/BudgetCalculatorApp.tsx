"use client";

import { useMemo, useState } from "react";
import {
  BUDGET_DISCLAIMER,
  BUDGET_FREQUENCY_OPTIONS,
  BUDGET_PRESETS,
  BUDGET_RULE_TEMPLATES,
  BudgetActualExpenses,
  BudgetPayFrequency,
  BudgetRuleId,
  BudgetSplit,
  DEFAULT_BUDGET_INPUT,
  EMPTY_ACTUAL_EXPENSES,
  adjustBudgetSplit,
  calculateBudget,
  formatBudgetSummary,
  formatBudgetUsd,
} from "@/lib/generators/budgetCalculator";
import { track } from "@/lib/track";

function parseNonNegative(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

type ExpenseFieldKey = keyof BudgetActualExpenses;

const EXPENSE_FIELDS: readonly {
  key: ExpenseFieldKey;
  label: string;
  bucket: "Needs" | "Wants" | "Savings & Debt";
  bucketColor: string;
  placeholder: string;
}[] = [
  {
    key: "rentMortgage",
    label: "Rent / Mortgage",
    bucket: "Needs",
    bucketColor: "text-[var(--neon-cyan)]",
    placeholder: "1450",
  },
  {
    key: "groceries",
    label: "Groceries",
    bucket: "Needs",
    bucketColor: "text-[var(--neon-cyan)]",
    placeholder: "380",
  },
  {
    key: "utilities",
    label: "Utilities & Internet",
    bucket: "Needs",
    bucketColor: "text-[var(--neon-cyan)]",
    placeholder: "160",
  },
  {
    key: "transport",
    label: "Transport & Insurance",
    bucket: "Needs",
    bucketColor: "text-[var(--neon-cyan)]",
    placeholder: "240",
  },
  {
    key: "diningFun",
    label: "Dining, Fun & Subscriptions",
    bucket: "Wants",
    bucketColor: "text-purple-300",
    placeholder: "950",
  },
  {
    key: "emergency401k",
    label: "Emergency Fund, 401(k) & Extra Debt",
    bucket: "Savings & Debt",
    bucketColor: "text-emerald-300",
    placeholder: "920",
  },
] as const;

export default function BudgetCalculatorApp() {
  const [incomeInput, setIncomeInput] = useState<string>(
    String(DEFAULT_BUDGET_INPUT.incomeAmount),
  );
  const [frequency, setFrequency] = useState<BudgetPayFrequency>(
    DEFAULT_BUDGET_INPUT.frequency,
  );
  const [ruleId, setRuleId] = useState<BudgetRuleId>(
    DEFAULT_BUDGET_INPUT.ruleId,
  );
  const [customSplit, setCustomSplit] = useState<BudgetSplit>(
    DEFAULT_BUDGET_INPUT.customSplit,
  );
  const [expenseInputs, setExpenseInputs] = useState<
    Record<ExpenseFieldKey, string>
  >({
    rentMortgage: String(DEFAULT_BUDGET_INPUT.actualExpenses.rentMortgage),
    groceries: String(DEFAULT_BUDGET_INPUT.actualExpenses.groceries),
    utilities: String(DEFAULT_BUDGET_INPUT.actualExpenses.utilities),
    transport: String(DEFAULT_BUDGET_INPUT.actualExpenses.transport),
    diningFun: String(DEFAULT_BUDGET_INPUT.actualExpenses.diningFun),
    emergency401k: String(DEFAULT_BUDGET_INPUT.actualExpenses.emergency401k),
  });
  const [showDetailedExpenses, setShowDetailedExpenses] =
    useState<boolean>(true);
  const [activePreset, setActivePreset] = useState<string | null>(
    "single-4500",
  );
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateBudget({
        incomeAmount: parseNonNegative(incomeInput),
        frequency,
        ruleId,
        customSplit,
        actualExpenses: {
          rentMortgage: parseNonNegative(expenseInputs.rentMortgage),
          groceries: parseNonNegative(expenseInputs.groceries),
          utilities: parseNonNegative(expenseInputs.utilities),
          transport: parseNonNegative(expenseInputs.transport),
          diningFun: parseNonNegative(expenseInputs.diningFun),
          emergency401k: parseNonNegative(expenseInputs.emergency401k),
        },
      }),
    [incomeInput, frequency, ruleId, customSplit, expenseInputs],
  );

  const handlePreset = (presetId: string) => {
    const preset = BUDGET_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setIncomeInput(String(preset.incomeAmount));
    setFrequency(preset.frequency);
    setRuleId(preset.ruleId);
    setCustomSplit({ needsPercent: 50, wantsPercent: 30, savingsPercent: 20 });
    setExpenseInputs({
      rentMortgage: String(preset.sampleActuals.rentMortgage),
      groceries: String(preset.sampleActuals.groceries),
      utilities: String(preset.sampleActuals.utilities),
      transport: String(preset.sampleActuals.transport),
      diningFun: String(preset.sampleActuals.diningFun),
      emergency401k: String(preset.sampleActuals.emergency401k),
    });
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "budget-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleRuleSelect = (nextRule: BudgetRuleId) => {
    setRuleId(nextRule);
    const tpl = BUDGET_RULE_TEMPLATES.find((t) => t.id === nextRule);
    if (tpl) {
      setCustomSplit(tpl.split);
    }
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "budget-calculator",
      action: "rule_select",
      rule: nextRule,
    });
  };

  const handleCustomSlider = (key: keyof BudgetSplit, rawValue: number) => {
    const next = adjustBudgetSplit(result.split, key, rawValue);
    setRuleId("custom");
    setCustomSplit(next);
    setActivePreset(null);
    setCopied(false);
    track("generate_success", {
      generator: "budget-calculator",
      action: "custom_slider",
      bucket: key,
    });
  };

  const handleClearActuals = () => {
    setExpenseInputs({
      rentMortgage: String(EMPTY_ACTUAL_EXPENSES.rentMortgage),
      groceries: String(EMPTY_ACTUAL_EXPENSES.groceries),
      utilities: String(EMPTY_ACTUAL_EXPENSES.utilities),
      transport: String(EMPTY_ACTUAL_EXPENSES.transport),
      diningFun: String(EMPTY_ACTUAL_EXPENSES.diningFun),
      emergency401k: String(EMPTY_ACTUAL_EXPENSES.emergency401k),
    });
    setCopied(false);
  };

  const handleReset = () => {
    setIncomeInput(String(DEFAULT_BUDGET_INPUT.incomeAmount));
    setFrequency(DEFAULT_BUDGET_INPUT.frequency);
    setRuleId(DEFAULT_BUDGET_INPUT.ruleId);
    setCustomSplit(DEFAULT_BUDGET_INPUT.customSplit);
    setExpenseInputs({
      rentMortgage: String(DEFAULT_BUDGET_INPUT.actualExpenses.rentMortgage),
      groceries: String(DEFAULT_BUDGET_INPUT.actualExpenses.groceries),
      utilities: String(DEFAULT_BUDGET_INPUT.actualExpenses.utilities),
      transport: String(DEFAULT_BUDGET_INPUT.actualExpenses.transport),
      diningFun: String(DEFAULT_BUDGET_INPUT.actualExpenses.diningFun),
      emergency401k: String(DEFAULT_BUDGET_INPUT.actualExpenses.emergency401k),
    });
    setActivePreset("single-4500");
    setCopied(false);
  };

  const handleCopyPlan = async () => {
    if (!result.valid) return;
    const summary = formatBudgetSummary(result);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "budget-calculator",
      rule: result.ruleId,
      frequency,
    });
    track("generate_success", {
      generator: "budget-calculator",
      action: "copy_plan",
    });
  };

  const [needsCat, wantsCat, savingsCat] = result.categories;

  // SVG Proportion Bar Chart geometry
  const svgWidth = 600;
  const svgHeight = result.hasActualExpenses ? 104 : 48;
  const targetNeedsW = (needsCat.percent / 100) * svgWidth;
  const targetWantsW = (wantsCat.percent / 100) * svgWidth;
  const targetSavingsW = Math.max(0, svgWidth - targetNeedsW - targetWantsW);

  const actualDenominator = Math.max(
    result.monthlyIncome,
    result.totalActualMonthly,
    1,
  );
  const actualNeedsW = (needsCat.actualMonthly / actualDenominator) * svgWidth;
  const actualWantsW = (wantsCat.actualMonthly / actualDenominator) * svgWidth;
  const actualSavingsW =
    (savingsCat.actualMonthly / actualDenominator) * svgWidth;

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-budget-calculator-app
    >
      {/* 3 US Income Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Quick US Income Presets</span>
          <button
            type="button"
            data-budget-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {BUDGET_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-budget-preset={preset.id}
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
        {/* Left: After-Tax Income + Pay Frequency + Rule Selector & Custom Sliders */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4 min-w-0">
          {/* Pay Frequency Toggle */}
          <div className="space-y-1.5">
            <span className="control-label block">Paycheck Frequency</span>
            <div
              role="group"
              aria-label="Income frequency"
              className="grid grid-cols-3 gap-2"
            >
              {BUDGET_FREQUENCY_OPTIONS.map((opt) => {
                const selected = frequency === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-budget-freq={opt.id}
                    aria-pressed={selected}
                    onClick={() => {
                      setFrequency(opt.id);
                      setActivePreset(null);
                      setCopied(false);
                      track("generate_success", {
                        generator: "budget-calculator",
                        action: "frequency_change",
                        frequency: opt.id,
                      });
                    }}
                    className={`rounded-xl py-2 px-2.5 text-xs sm:text-sm font-bold border transition-all ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)] text-[var(--text-primary)] shadow-[0_0_12px_rgba(0,229,255,0.18)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* After-Tax Income Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="budget-income" className="control-label">
                After-Tax{" "}
                {frequency === "monthly"
                  ? "Monthly"
                  : frequency === "biweekly"
                    ? "Biweekly"
                    : "Annual"}{" "}
                Income
              </label>
              <span className="text-[11px] tabular-nums text-[var(--neon-cyan)]">
                = {formatBudgetUsd(result.monthlyIncome, 2)}/mo
              </span>
            </div>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[var(--text-muted)]"
              >
                $
              </span>
              <input
                id="budget-income"
                data-budget-income
                type="text"
                inputMode="decimal"
                value={incomeInput}
                onChange={(e) => {
                  setIncomeInput(e.target.value);
                  setActivePreset(null);
                  setCopied(false);
                  track("generate_success", {
                    generator: "budget-calculator",
                    action: "income_change",
                  });
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-16 py-2.5 text-lg font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--text-muted)]"
              >
                {frequency === "monthly"
                  ? "/mo"
                  : frequency === "biweekly"
                    ? "/2 wks"
                    : "/yr"}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
              {frequency === "biweekly"
                ? "Biweekly × 26 paychecks ÷ 12 months"
                : frequency === "annual"
                  ? "Annual take-home ÷ 12 months"
                  : `Annualized take-home: ${formatBudgetUsd(result.annualIncome, 0)}/yr`}
            </p>
          </div>

          {/* Rule Template Switcher */}
          <div className="space-y-2">
            <span className="control-label block">Budget Rule Template</span>
            <div
              role="group"
              aria-label="Budget rule template"
              className="grid grid-cols-2 gap-2"
            >
              {BUDGET_RULE_TEMPLATES.map((tpl) => {
                const selected = ruleId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    data-budget-rule={tpl.id}
                    aria-pressed={selected}
                    onClick={() => handleRuleSelect(tpl.id)}
                    className={`rounded-xl py-2 px-3 text-left border transition-all ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)] text-[var(--text-primary)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="block text-xs sm:text-sm font-bold">
                      {tpl.label}
                    </span>
                    <span className="block text-[10px] opacity-80 tabular-nums mt-0.5">
                      {tpl.subtitle}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                data-budget-rule="custom"
                aria-pressed={ruleId === "custom"}
                onClick={() => handleRuleSelect("custom")}
                className={`rounded-xl py-2 px-3 text-left border transition-all ${
                  ruleId === "custom"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="block text-xs sm:text-sm font-bold">
                  Custom Sliders
                </span>
                <span className="block text-[10px] opacity-80 tabular-nums mt-0.5">
                  Auto-balances to 100%
                </span>
              </button>
            </div>
          </div>

          {/* Custom Split Sliders (Auto-Sum = 100%) */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Custom Split Sliders
              </span>
              <span
                data-budget-split-sum
                className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full ${
                  result.isSplitValid
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                    : "bg-rose-500/15 text-rose-300 border border-rose-400/40"
                }`}
              >
                Total: {result.splitSum}% {result.isSplitValid ? "✓" : "≠ 100%"}
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="font-semibold text-[var(--neon-cyan)]">
                    Needs
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {result.split.needsPercent}%
                  </span>
                </div>
                <input
                  aria-label="Needs percentage slider"
                  data-budget-slider-needs
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={result.split.needsPercent}
                  onChange={(e) =>
                    handleCustomSlider(
                      "needsPercent",
                      Number.parseInt(e.target.value, 10),
                    )
                  }
                  className="w-full accent-[var(--neon-cyan)] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="font-semibold text-purple-300">Wants</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {result.split.wantsPercent}%
                  </span>
                </div>
                <input
                  aria-label="Wants percentage slider"
                  data-budget-slider-wants
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={result.split.wantsPercent}
                  onChange={(e) =>
                    handleCustomSlider(
                      "wantsPercent",
                      Number.parseInt(e.target.value, 10),
                    )
                  }
                  className="w-full accent-purple-400 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="font-semibold text-emerald-300">
                    Savings &amp; Debt
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {result.split.savingsPercent}%
                  </span>
                </div>
                <input
                  aria-label="Savings and debt percentage slider"
                  data-budget-slider-savings
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={result.split.savingsPercent}
                  onChange={(e) =>
                    handleCustomSlider(
                      "savingsPercent",
                      Number.parseInt(e.target.value, 10),
                    )
                  }
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Copy Budget Plan CTA */}
          <button
            type="button"
            data-budget-copy
            disabled={!result.valid}
            onClick={handleCopyPlan}
            className="btn-neon w-full py-2.5 px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {copied ? "✓ Copied Budget Plan!" : "Copy Budget Plan"}
          </button>
        </div>

        {/* Right: Monthly Take-Home Hero + 3 Bucket Comparison Cards + SVG Chart */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 min-w-0">
          {/* Primary Monthly Income Hero */}
          <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.06)] p-4 sm:p-5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] font-bold">
                Monthly Take-Home Budget ({result.ruleLabel})
              </span>
              {result.hasActualExpenses && (
                <span
                  data-budget-overall-badge
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums border ${
                    result.overallStatus === "deficit"
                      ? "border-rose-400/50 bg-rose-500/15 text-rose-200"
                      : "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  {result.overallStatusLabel}
                </span>
              )}
            </div>
            <p
              data-budget-monthly-income
              className="text-3xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)] break-words"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {formatBudgetUsd(result.monthlyIncome, 2)}
              <span className="text-lg sm:text-2xl font-bold text-[var(--text-muted)]">
                /mo
              </span>
            </p>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              Annual take-home:{" "}
              <strong className="text-[var(--text-primary)]">
                {formatBudgetUsd(result.annualIncome, 0)}/yr
              </strong>{" "}
              · Biweekly paycheck:{" "}
              <strong className="text-[var(--neon-cyan)]">
                {formatBudgetUsd(result.biweeklyIncome, 2)}
              </strong>
            </p>
          </div>

          {/* 3 Recommended vs. Actual Bucket Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {result.categories.map((cat) => {
              const accentBorder =
                cat.key === "needs"
                  ? "border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.05)]"
                  : cat.key === "wants"
                    ? "border-purple-400/30 bg-purple-500/[0.06]"
                    : "border-emerald-400/30 bg-emerald-500/[0.07]";
              const accentText =
                cat.key === "needs"
                  ? "text-[var(--neon-cyan)]"
                  : cat.key === "wants"
                    ? "text-purple-300"
                    : "text-emerald-300";

              return (
                <div
                  key={cat.key}
                  data-budget-card={cat.key}
                  className={`rounded-xl border p-3.5 min-w-0 space-y-1.5 ${accentBorder}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold truncate">
                      {cat.label}
                    </p>
                    <span className={`text-xs font-extrabold tabular-nums ${accentText}`}>
                      {cat.percent}%
                    </span>
                  </div>
                  <p
                    data-budget-recommended={cat.key}
                    className={`text-xl sm:text-2xl font-extrabold tabular-nums truncate ${accentText}`}
                  >
                    {formatBudgetUsd(cat.recommendedMonthly, 0)}
                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                      /mo
                    </span>
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {formatBudgetUsd(cat.recommendedAnnual, 0)}/yr target
                  </p>

                  {result.hasActualExpenses && (
                    <div className="pt-1.5 mt-1.5 border-t border-white/10 space-y-1">
                      <div className="flex items-center justify-between text-[11px] tabular-nums">
                        <span className="text-[var(--text-muted)]">
                          Your Actual
                        </span>
                        <span className="font-bold text-[var(--text-primary)]">
                          {formatBudgetUsd(cat.actualMonthly, 0)} (
                          {cat.actualSharePercent.toFixed(0)}%)
                        </span>
                      </div>
                      <span
                        data-budget-variance={cat.key}
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                          cat.status === "over"
                            ? "bg-rose-500/20 text-rose-200 border border-rose-400/40"
                            : "bg-emerald-500/20 text-emerald-200 border border-emerald-400/35"
                        }`}
                      >
                        {cat.statusLabel}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pure SVG Proportion Bar Chart (Target vs. Actual) */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Budget Allocation Visual ({result.split.needsPercent}/
                {result.split.wantsPercent}/{result.split.savingsPercent})
              </span>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#00e5ff]" />
                  Needs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#c084fc]" />
                  Wants
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#34d399]" />
                  Savings &amp; Debt
                </span>
              </div>
            </div>

            <div className="w-full overflow-hidden">
              <svg
                data-budget-svg-chart
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-auto block"
                role="img"
                aria-label={`Monthly budget proportion bar showing ${needsCat.percent}% needs, ${wantsCat.percent}% wants, and ${savingsCat.percent}% savings and debt`}
              >
                {/* Row 1: Recommended Target Split */}
                <text
                  x={0}
                  y={12}
                  fill="rgba(226,232,240,0.8)"
                  fontSize="11"
                  fontWeight="600"
                >
                  Recommended ({result.split.needsPercent}/{result.split.wantsPercent}/{result.split.savingsPercent})
                </text>
                <rect
                  x={0}
                  y={18}
                  width={svgWidth}
                  height={26}
                  rx={6}
                  fill="rgba(255,255,255,0.08)"
                />
                {targetNeedsW > 0 && (
                  <rect
                    x={0}
                    y={18}
                    width={targetNeedsW}
                    height={26}
                    fill="#00e5ff"
                    fillOpacity={0.9}
                  />
                )}
                {targetWantsW > 0 && (
                  <rect
                    x={targetNeedsW}
                    y={18}
                    width={targetWantsW}
                    height={26}
                    fill="#c084fc"
                    fillOpacity={0.9}
                  />
                )}
                {targetSavingsW > 0 && (
                  <rect
                    x={targetNeedsW + targetWantsW}
                    y={18}
                    width={targetSavingsW}
                    height={26}
                    fill="#34d399"
                    fillOpacity={0.92}
                  />
                )}
                {targetNeedsW > 55 && (
                  <text
                    x={targetNeedsW / 2}
                    y={35}
                    textAnchor="middle"
                    fill="#04131c"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {needsCat.percent}%
                  </text>
                )}
                {targetWantsW > 55 && (
                  <text
                    x={targetNeedsW + targetWantsW / 2}
                    y={35}
                    textAnchor="middle"
                    fill="#1b072e"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {wantsCat.percent}%
                  </text>
                )}
                {targetSavingsW > 55 && (
                  <text
                    x={targetNeedsW + targetWantsW + targetSavingsW / 2}
                    y={35}
                    textAnchor="middle"
                    fill="#042316"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {savingsCat.percent}%
                  </text>
                )}

                {/* Row 2: Your Actual Logged Expenses */}
                {result.hasActualExpenses && (
                  <g>
                    <text
                      x={0}
                      y={66}
                      fill="rgba(226,232,240,0.8)"
                      fontSize="11"
                      fontWeight="600"
                    >
                      Your Actual ({formatBudgetUsd(result.totalActualMonthly, 0)} logged · {result.overallStatusLabel})
                    </text>
                    <rect
                      x={0}
                      y={72}
                      width={svgWidth}
                      height={26}
                      rx={6}
                      fill="rgba(255,255,255,0.08)"
                    />
                    {actualNeedsW > 0 && (
                      <rect
                        x={0}
                        y={72}
                        width={actualNeedsW}
                        height={26}
                        fill="#00e5ff"
                        fillOpacity={0.78}
                      />
                    )}
                    {actualWantsW > 0 && (
                      <rect
                        x={actualNeedsW}
                        y={72}
                        width={actualWantsW}
                        height={26}
                        fill="#c084fc"
                        fillOpacity={0.78}
                      />
                    )}
                    {actualSavingsW > 0 && (
                      <rect
                        x={actualNeedsW + actualWantsW}
                        y={72}
                        width={actualSavingsW}
                        height={26}
                        fill="#34d399"
                        fillOpacity={0.82}
                      />
                    )}
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Non-Financial Advice Disclaimer */}
          <div
            data-budget-disclaimer
            role="note"
            className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-amber-300">{BUDGET_DISCLAIMER}</strong>{" "}
            Budget rules like 50/30/20 are flexible guidelines—adapt percentages
            for high-cost-of-living cities, variable income, or aggressive debt
            payoff goals.
          </div>
        </div>
      </div>

      {/* Expandable Detailed Monthly Expense Tracker (Recommended vs. Actual) */}
      <div className="glass-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Compare Against Your Actual Monthly Expenses
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Enter your real monthly bills below to see instant green surplus or
              red overspending alerts by category.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {result.hasActualExpenses && (
              <button
                type="button"
                data-budget-clear-actuals
                onClick={handleClearActuals}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Clear Actuals
              </button>
            )}
            <button
              type="button"
              data-budget-expenses-toggle
              aria-expanded={showDetailedExpenses}
              onClick={() => setShowDetailedExpenses((prev) => !prev)}
              className="rounded-lg border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.1)] px-3 py-1.5 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.18)] transition-all"
            >
              {showDetailedExpenses ? "Hide Line Items ▲" : "Enter Line Items ▼"}
            </button>
          </div>
        </div>

        {showDetailedExpenses && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {EXPENSE_FIELDS.map((field) => (
                <div
                  key={field.key}
                  className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`budget-exp-${field.key}`}
                      className="text-xs font-bold text-[var(--text-primary)]"
                    >
                      {field.label}
                    </label>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${field.bucketColor}`}
                    >
                      {field.bucket}
                    </span>
                  </div>
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]"
                    >
                      $
                    </span>
                    <input
                      id={`budget-exp-${field.key}`}
                      data-budget-expense={field.key}
                      type="text"
                      inputMode="decimal"
                      placeholder={field.placeholder}
                      value={expenseInputs[field.key]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setExpenseInputs((prev) => ({
                          ...prev,
                          [field.key]: val,
                        }));
                        setActivePreset(null);
                        setCopied(false);
                        track("generate_success", {
                          generator: "budget-calculator",
                          action: "expense_change",
                          field: field.key,
                        });
                      }}
                      className="w-full rounded-lg bg-[rgba(8,8,15,0.8)] border border-white/15 pl-7 pr-12 py-2 text-sm font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[var(--text-muted)]"
                    >
                      /mo
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Recommended vs. Actual Summary Table */}
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table
                data-budget-comparison-table
                className="w-full text-xs sm:text-sm border-collapse"
              >
                <thead className="bg-[#0d1020] text-left text-[var(--text-muted)] border-b border-white/10">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                      Category
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                      Recommended
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                      Your Actual
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] tabular-nums">
                  {result.categories.map((cat) => (
                    <tr key={cat.key}>
                      <td className="py-2.5 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {cat.label} ({cat.percent}%)
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[var(--text-secondary)] whitespace-nowrap">
                        {formatBudgetUsd(cat.recommendedMonthly, 2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--text-primary)] whitespace-nowrap">
                        {formatBudgetUsd(cat.actualMonthly, 2)}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${
                            cat.status === "over"
                              ? "bg-rose-500/20 text-rose-200"
                              : "bg-emerald-500/20 text-emerald-200"
                          }`}
                        >
                          {cat.statusLabel}
                        </span>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-white/[0.03] font-bold">
                    <td className="py-2.5 px-3 text-[var(--text-primary)] whitespace-nowrap">
                      Total Monthly Cash Flow
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--neon-cyan)] whitespace-nowrap">
                      {formatBudgetUsd(result.monthlyIncome, 2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--text-primary)] whitespace-nowrap">
                      {formatBudgetUsd(result.totalActualMonthly, 2)}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${
                          result.overallStatus === "deficit"
                            ? "bg-rose-500/25 text-rose-200"
                            : "bg-emerald-500/25 text-emerald-200"
                        }`}
                      >
                        {result.overallStatusLabel}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

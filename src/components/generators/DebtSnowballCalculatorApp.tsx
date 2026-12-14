"use client";

import { useMemo, useState } from "react";
import {
  DEBT_CATEGORY_LABELS,
  DEBT_SNOWBALL_DISCLAIMER,
  DEBT_SNOWBALL_PRESETS,
  DEFAULT_DEBT_SNOWBALL_INPUT,
  type DebtCategory,
  type DebtItemInput,
  buildDebtPayoffCsv,
  calculateDebtSnowball,
  formatDebtSnowballSummary,
  formatMonthsDuration,
  formatUsd,
} from "@/lib/generators/debtSnowballCalculator";
import { track } from "@/lib/track";

interface DebtRowState {
  id: string;
  name: string;
  category: DebtCategory;
  balance: string;
  aprPercent: string;
  minPayment: string;
}

function toRowStates(debts: DebtItemInput[]): DebtRowState[] {
  return debts.map((d) => ({
    id: d.id,
    name: d.name,
    category: d.category,
    balance: String(d.balance),
    aprPercent: String(d.aprPercent),
    minPayment: String(d.minPayment),
  }));
}

function parseNum(raw: string): number {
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

const EXTRA_BUDGET_CHIPS = [0, 100, 250, 500, 1000];
const CATEGORIES: DebtCategory[] = [
  "credit-card",
  "auto-loan",
  "student-loan",
  "personal-loan",
];

export default function DebtSnowballCalculatorApp() {
  const [rows, setRows] = useState<DebtRowState[]>(() =>
    toRowStates(DEFAULT_DEBT_SNOWBALL_INPUT.debts),
  );
  const [extraInput, setExtraInput] = useState<string>(
    String(DEFAULT_DEBT_SNOWBALL_INPUT.extraMonthlyBudget),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    DEBT_SNOWBALL_PRESETS[0].id,
  );
  const [nextIdCounter, setNextIdCounter] = useState<number>(10);
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateDebtSnowball({
        extraMonthlyBudget: parseNum(extraInput),
        debts: rows.map((r) => ({
          id: r.id,
          name: r.name,
          category: r.category,
          balance: parseNum(r.balance),
          aprPercent: parseNum(r.aprPercent),
          minPayment: parseNum(r.minPayment),
        })),
      }),
    [rows, extraInput],
  );

  const applyPreset = (presetId: string) => {
    const preset = DEBT_SNOWBALL_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setRows(toRowStates(preset.input.debts));
    setExtraInput(String(preset.input.extraMonthlyBudget));
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "debt-snowball-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    applyPreset(DEBT_SNOWBALL_PRESETS[0].id);
  };

  const updateRow = (
    id: string,
    field: keyof DebtRowState,
    value: string,
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    setActivePreset(null);
  };

  const addDebtRow = () => {
    if (rows.length >= 10) return;
    const newId = `custom-${nextIdCounter}`;
    setNextIdCounter((c) => c + 1);
    setRows((prev) => [
      ...prev,
      {
        id: newId,
        name: `Debt #${prev.length + 1}`,
        category: "credit-card",
        balance: "3000",
        aprPercent: "19.99",
        minPayment: "90",
      },
    ]);
    setActivePreset(null);
  };

  const removeDebtRow = (id: string) => {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((r) => r.id !== id));
    setActivePreset(null);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatDebtSnowballSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "debt-snowball-calculator" });
    track("generate_success", {
      generator: "debt-snowball-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildDebtPayoffCsv(result);
    if (!csv) return;
    triggerCsvDownload(csv, "debt-snowball-vs-avalanche.csv");
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "debt-snowball-calculator",
      action: "export_csv",
    });
  };

  // Pure SVG paydown chart (fixed viewBox for 0 CLS)
  const chartW = 560;
  const chartH = 220;
  const padL = 56;
  const padR = 18;
  const padT = 16;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxMonths = Math.max(
    1,
    result.chartPoints.length > 0
      ? result.chartPoints[result.chartPoints.length - 1].month
      : 12,
  );
  const maxBalance = Math.max(1000, result.totalDebt);

  const xForMonth = (m: number) => padL + (m / maxMonths) * plotW;
  const yForBalance = (val: number) => padT + plotH - (val / maxBalance) * plotH;

  const snowballPath = result.chartPoints
    .map(
      (pt, idx) =>
        `${idx === 0 ? "M" : "L"}${xForMonth(pt.month).toFixed(1)},${yForBalance(pt.snowballBalance).toFixed(1)}`,
    )
    .join(" ");

  const avalanchePath = result.chartPoints
    .map(
      (pt, idx) =>
        `${idx === 0 ? "M" : "L"}${xForMonth(pt.month).toFixed(1)},${yForBalance(pt.avalancheBalance).toFixed(1)}`,
    )
    .join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-debt-snowball-app
    >
      {/* 3 US Debt Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US Debt Payoff Presets</span>
          <button
            type="button"
            data-debt-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {DEBT_SNOWBALL_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-debt-preset={preset.id}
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

      {/* Debt List & Extra Budget Card */}
      <div className="glass-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-base font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Your Debts &amp; Monthly Extra Budget
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Enter credit cards, auto loans, or student loans (up to 10 debts).
            </p>
          </div>
          <button
            type="button"
            data-debt-add
            disabled={rows.length >= 10}
            onClick={addDebtRow}
            className="rounded-xl px-3.5 py-2 text-xs font-semibold border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.1)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.18)] disabled:opacity-40 transition-colors"
          >
            + Add Debt ({rows.length}/10)
          </button>
        </div>

        <div className="space-y-3">
          {rows.map((row, idx) => (
            <div
              key={row.id}
              data-debt-row={idx}
              className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
            >
              <div className="sm:col-span-3 space-y-1">
                <label
                  htmlFor={`debt-name-${row.id}`}
                  className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block"
                >
                  Debt Name
                </label>
                <input
                  id={`debt-name-${row.id}`}
                  type="text"
                  value={row.name}
                  onChange={(e) => updateRow(row.id, "name", e.target.value)}
                  placeholder="Visa Card"
                  className="w-full rounded-lg bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label
                  htmlFor={`debt-cat-${row.id}`}
                  className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block"
                >
                  Type
                </label>
                <select
                  id={`debt-cat-${row.id}`}
                  value={row.category}
                  onChange={(e) => updateRow(row.id, "category", e.target.value)}
                  className="w-full rounded-lg bg-[rgba(8,8,15,0.85)] border border-white/15 px-2.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {DEBT_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label
                  htmlFor={`debt-bal-${row.id}`}
                  className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block"
                >
                  Balance ($)
                </label>
                <input
                  id={`debt-bal-${row.id}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={100}
                  value={row.balance}
                  onChange={(e) => updateRow(row.id, "balance", e.target.value)}
                  className="w-full rounded-lg bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label
                  htmlFor={`debt-apr-${row.id}`}
                  className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block"
                >
                  APR (%)
                </label>
                <input
                  id={`debt-apr-${row.id}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step={0.1}
                  value={row.aprPercent}
                  onChange={(e) => updateRow(row.id, "aprPercent", e.target.value)}
                  className="w-full rounded-lg bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label
                  htmlFor={`debt-min-${row.id}`}
                  className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] block"
                >
                  Min / Mo ($)
                </label>
                <input
                  id={`debt-min-${row.id}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={10}
                  value={row.minPayment}
                  onChange={(e) => updateRow(row.id, "minPayment", e.target.value)}
                  className="w-full rounded-lg bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>

              <div className="sm:col-span-1 flex sm:justify-end">
                <button
                  type="button"
                  disabled={rows.length <= 1}
                  onClick={() => removeDebtRow(row.id)}
                  aria-label={`Remove ${row.name || `debt ${idx + 1}`}`}
                  className="rounded-lg px-2.5 py-2 text-xs text-rose-300 border border-rose-400/25 bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-30 transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Extra monthly budget */}
        <div className="pt-2 border-t border-white/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5 space-y-1.5">
            <label htmlFor="debt-extra-budget" className="control-label block">
              Extra Monthly Budget ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="debt-extra-budget"
                data-debt-extra-input
                type="number"
                inputMode="decimal"
                min={0}
                step={50}
                value={extraInput}
                onChange={(e) => {
                  setExtraInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {EXTRA_BUDGET_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setExtraInput(String(chip));
                    setActivePreset(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-colors ${
                    parseNum(extraInput) === chip
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  +${chip}/mo
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-7 grid grid-cols-3 gap-2.5 text-center tabular-nums">
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
              <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total Debt
              </div>
              <div className="text-base sm:text-lg font-bold font-mono text-[var(--text-primary)] mt-1">
                {formatUsd(result.totalDebt, 0)}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
              <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Monthly Pool
              </div>
              <div className="text-base sm:text-lg font-bold font-mono text-[var(--neon-cyan)] mt-1">
                {formatUsd(result.totalMonthlyBudget, 0)}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3">
              <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Avg APR
              </div>
              <div className="text-base sm:text-lg font-bold font-mono text-amber-300 mt-1">
                {result.weightedAvgAprPercent.toFixed(2)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Warning if stalled / invalid */}
      {!result.valid && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
        >
          {result.error}
        </div>
      )}

      {/* Side-by-Side Comparison: Snowball vs Avalanche */}
      {result.valid && (
        <>
          {/* Savings Highlight Banner */}
          <div className="glass-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="control-label">Live Head-to-Head Verdict</span>
                <p
                  className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)] mt-1"
                  data-debt-verdict
                >
                  {result.avalancheInterestSavingsVsSnowball > 0.5 ? (
                    <>
                      Debt Avalanche saves{" "}
                      <span className="text-emerald-300 font-mono">
                        {formatUsd(result.avalancheInterestSavingsVsSnowball, 0)}
                      </span>{" "}
                      more in interest than Snowball
                      {result.avalancheMonthsSavedVsSnowball > 0
                        ? ` (${result.avalancheMonthsSavedVsSnowball} mo faster)`
                        : ""}
                    </>
                  ) : result.avalancheInterestSavingsVsSnowball < -0.5 ? (
                    <>
                      Debt Snowball saves{" "}
                      <span className="text-[var(--neon-cyan)] font-mono">
                        {formatUsd(
                          Math.abs(result.avalancheInterestSavingsVsSnowball),
                          0,
                        )}
                      </span>{" "}
                      more in interest
                    </>
                  ) : (
                    <>
                      Snowball &amp; Avalanche finish in the exact same time (
                      <span className="text-[var(--neon-cyan)] font-mono">
                        {result.avalanche.months} mo
                      </span>
                      )
                    </>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-debt-copy
                  onClick={handleCopySummary}
                  className="rounded-xl px-4 py-2 text-xs font-semibold border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.22)] transition-colors"
                >
                  {copied ? "Copied Summary ✓" : "Copy Summary"}
                </button>
                <button
                  type="button"
                  data-debt-csv
                  onClick={handleExportCsv}
                  className="rounded-xl px-4 py-2 text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-primary)] hover:border-white/30 transition-colors"
                >
                  {exported ? "CSV Exported ✓" : "Export CSV"}
                </button>
              </div>
            </div>

            {/* Two Equal Side-by-Side Strategy Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 tabular-nums">
              {/* Snowball Card */}
              <div
                data-debt-snowball-card
                className="rounded-2xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.06)] p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[var(--neon-cyan)] font-semibold">
                      Debt Snowball
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Smallest balance first (fastest quick wins)
                    </div>
                  </div>
                  <span className="rounded-full px-2.5 py-0.5 text-[11px] font-mono border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)]">
                    Momentum
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Payoff Time
                    </div>
                    <div className="text-2xl font-extrabold font-mono text-[var(--text-primary)]">
                      {result.snowball.months} mo
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {formatMonthsDuration(result.snowball.months)} ·{" "}
                      {result.snowball.payoffDateLabel}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Total Interest
                    </div>
                    <div className="text-2xl font-extrabold font-mono text-amber-300">
                      {formatUsd(result.snowball.totalInterest, 0)}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      Total Paid: {formatUsd(result.snowball.totalPaid, 0)}
                    </div>
                  </div>
                </div>

                {result.minimumOnly.valid && result.snowballInterestSavingsVsMin > 0 && (
                  <div className="rounded-lg bg-[rgba(8,8,15,0.55)] px-3 py-2 text-xs text-emerald-300">
                    Saves{" "}
                    <strong className="font-mono">
                      {formatUsd(result.snowballInterestSavingsVsMin, 0)}
                    </strong>{" "}
                    &amp;{" "}
                    <strong className="font-mono">
                      {result.snowballMonthsSavedVsMin} mo
                    </strong>{" "}
                    vs. minimum payments only
                  </div>
                )}

                <div className="pt-1 space-y-1.5">
                  <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Payoff Order
                  </div>
                  {result.snowball.milestones.map((m, i) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 text-xs border-b border-white/[0.06] pb-1 last:border-b-0"
                    >
                      <span className="text-[var(--text-primary)] truncate">
                        {i + 1}. {m.name}{" "}
                        <span className="text-[var(--text-muted)]">
                          ({formatUsd(m.startingBalance, 0)})
                        </span>
                      </span>
                      <span className="font-mono text-[var(--neon-cyan)] shrink-0">
                        Mo {m.payoffMonth}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Avalanche Card */}
              <div
                data-debt-avalanche-card
                className="rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.06] p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">
                      Debt Avalanche
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Highest APR % first (lowest total interest)
                    </div>
                  </div>
                  <span className="rounded-full px-2.5 py-0.5 text-[11px] font-mono border border-emerald-400/40 text-emerald-300">
                    Lowest Cost
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Payoff Time
                    </div>
                    <div className="text-2xl font-extrabold font-mono text-[var(--text-primary)]">
                      {result.avalanche.months} mo
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {formatMonthsDuration(result.avalanche.months)} ·{" "}
                      {result.avalanche.payoffDateLabel}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Total Interest
                    </div>
                    <div className="text-2xl font-extrabold font-mono text-emerald-300">
                      {formatUsd(result.avalanche.totalInterest, 0)}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      Total Paid: {formatUsd(result.avalanche.totalPaid, 0)}
                    </div>
                  </div>
                </div>

                {result.minimumOnly.valid && result.avalancheInterestSavingsVsMin > 0 && (
                  <div className="rounded-lg bg-[rgba(8,8,15,0.55)] px-3 py-2 text-xs text-emerald-300">
                    Saves{" "}
                    <strong className="font-mono">
                      {formatUsd(result.avalancheInterestSavingsVsMin, 0)}
                    </strong>{" "}
                    &amp;{" "}
                    <strong className="font-mono">
                      {result.avalancheMonthsSavedVsMin} mo
                    </strong>{" "}
                    vs. minimum payments only
                  </div>
                )}

                <div className="pt-1 space-y-1.5">
                  <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Payoff Order
                  </div>
                  {result.avalanche.milestones.map((m, i) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 text-xs border-b border-white/[0.06] pb-1 last:border-b-0"
                    >
                      <span className="text-[var(--text-primary)] truncate">
                        {i + 1}. {m.name}{" "}
                        <span className="text-[var(--text-muted)]">
                          ({m.aprPercent.toFixed(2)}% APR)
                        </span>
                      </span>
                      <span className="font-mono text-emerald-300 shrink-0">
                        Mo {m.payoffMonth}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Pure SVG Dual-Curve Paydown Chart */}
          <div className="glass-card p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="control-label">
                Remaining Debt Balance Curve (Snowball vs. Avalanche)
              </span>
              <div className="flex items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[var(--neon-cyan)]">
                  <span className="w-3 h-0.5 bg-[var(--neon-cyan)] inline-block" />
                  Snowball
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <span className="w-3 h-0.5 bg-emerald-400 inline-block" />
                  Avalanche
                </span>
              </div>
            </div>

            <div className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                width={chartW}
                height={chartH}
                className="w-full h-auto block"
                role="img"
                aria-label="Debt Snowball versus Debt Avalanche remaining balance payoff curve"
              >
                {yTicks.map((t) => {
                  const val = maxBalance * t;
                  const y = yForBalance(val);
                  return (
                    <g key={t}>
                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={y}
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
                        ${Math.round(val / 1000)}k
                      </text>
                    </g>
                  );
                })}

                <path
                  d={snowballPath}
                  fill="none"
                  stroke="#00e5ff"
                  strokeWidth="2.5"
                  strokeDasharray="6 3"
                />
                <path
                  d={avalanchePath}
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2.5"
                />

                <text
                  x={padL}
                  y={chartH - 10}
                  fill="rgba(255,255,255,0.55)"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  Mo 0
                </text>
                <text
                  x={padL + plotW / 2}
                  y={chartH - 10}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.55)"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  Mo {Math.round(maxMonths / 2)}
                </text>
                <text
                  x={chartW - padR}
                  y={chartH - 10}
                  textAnchor="end"
                  fill="rgba(255,255,255,0.55)"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  Mo {maxMonths}
                </text>
              </svg>
            </div>

            <p className="text-xs text-[var(--text-muted)]">
              {DEBT_SNOWBALL_DISCLAIMER}
            </p>
          </div>
        </>
      )}
    </section>
  );
}

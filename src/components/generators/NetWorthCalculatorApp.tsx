"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_NET_WORTH_INPUT,
  NET_WORTH_DISCLAIMER,
  NET_WORTH_PRESETS,
  type NetWorthInput,
  buildNetWorthCsv,
  calculateNetWorth,
  formatNetWorthSummary,
  formatPercent,
  formatUsd,
} from "@/lib/generators/netWorthCalculator";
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

const ASSET_FIELDS: {
  key: keyof NetWorthInput;
  label: string;
  hint: string;
}[] = [
  { key: "cash", label: "Cash & Savings", hint: "Checking, HYSA, CDs, money market" },
  { key: "investments", label: "Investments & Brokerage", hint: "Stocks, ETFs, mutual funds, crypto" },
  { key: "retirement", label: "Retirement Accounts", hint: "401(k), Roth/Traditional IRA, HSA" },
  { key: "realEstate", label: "Real Estate & Home", hint: "Primary residence, rental equity" },
  { key: "vehicles", label: "Vehicles & Valuables", hint: "Cars, jewelry, business equity" },
];

const LIABILITY_FIELDS: {
  key: keyof NetWorthInput;
  label: string;
  hint: string;
}[] = [
  { key: "mortgage", label: "Mortgage Balance", hint: "Primary home loan, HELOC, rental debt" },
  { key: "autoLoans", label: "Auto Loans", hint: "Car & vehicle financing balances" },
  { key: "studentLoans", label: "Student Loans", hint: "Federal & private education loans" },
  { key: "creditCards", label: "Credit Cards & Other Debt", hint: "Revolving balances, personal loans" },
];

function toStringMap(input: NetWorthInput): Record<keyof NetWorthInput, string> {
  return {
    cash: String(input.cash),
    investments: String(input.investments),
    retirement: String(input.retirement),
    realEstate: String(input.realEstate),
    vehicles: String(input.vehicles),
    mortgage: String(input.mortgage),
    autoLoans: String(input.autoLoans),
    studentLoans: String(input.studentLoans),
    creditCards: String(input.creditCards),
  };
}

export default function NetWorthCalculatorApp() {
  const [fields, setFields] = useState<Record<keyof NetWorthInput, string>>(() =>
    toStringMap(DEFAULT_NET_WORTH_INPUT),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    "middle-class-family",
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateNetWorth({
        cash: parseNonNegative(fields.cash),
        investments: parseNonNegative(fields.investments),
        retirement: parseNonNegative(fields.retirement),
        realEstate: parseNonNegative(fields.realEstate),
        vehicles: parseNonNegative(fields.vehicles),
        mortgage: parseNonNegative(fields.mortgage),
        autoLoans: parseNonNegative(fields.autoLoans),
        studentLoans: parseNonNegative(fields.studentLoans),
        creditCards: parseNonNegative(fields.creditCards),
      }),
    [fields],
  );

  const updateField = (key: keyof NetWorthInput, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setActivePreset(null);
  };

  const applyPreset = (presetId: string) => {
    const preset = NET_WORTH_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setFields(toStringMap(preset.input));
    setActivePreset(preset.id);
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "net-worth-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleClearAll = () => {
    setFields({
      cash: "0",
      investments: "0",
      retirement: "0",
      realEstate: "0",
      vehicles: "0",
      mortgage: "0",
      autoLoans: "0",
      studentLoans: "0",
      creditCards: "0",
    });
    setActivePreset(null);
    setCopied(false);
    setExported(false);
  };

  const handleReset = () => {
    setFields(toStringMap(DEFAULT_NET_WORTH_INPUT));
    setActivePreset("middle-class-family");
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatNetWorthSummary(result));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "net-worth-calculator" });
    track("generate_success", {
      generator: "net-worth-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildNetWorthCsv(result);
    if (!csv) return;
    triggerCsvDownload(csv, "personal-net-worth-snapshot.csv");
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "net-worth-calculator",
      action: "export_csv",
    });
  };

  const totalVolume = result.totalAssets + result.totalLiabilities;
  const assetBarPct =
    totalVolume > 0 ? (result.totalAssets / totalVolume) * 100 : 50;
  const debtBarPct =
    totalVolume > 0 ? (result.totalLiabilities / totalVolume) * 100 : 50;

  const toneBadgeClass =
    result.healthTone === "emerald"
      ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
      : result.healthTone === "cyan"
        ? "border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
        : result.healthTone === "amber"
          ? "border-amber-400/40 bg-amber-500/15 text-amber-300"
          : "border-rose-400/40 bg-rose-500/15 text-rose-300";

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-networth-app
    >
      {/* 3 Typical US Household Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">Typical US Household Presets</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-networth-clear
              onClick={handleClearAll}
              className="text-xs text-[var(--text-muted)] hover:text-rose-300 hover:underline"
            >
              Zero All
            </button>
            <button
              type="button"
              data-networth-reset
              onClick={handleReset}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
            >
              Reset Defaults
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {NET_WORTH_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-networth-preset={preset.id}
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

      {/* Live Net Worth Hero Summary */}
      <div className="glass-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                Total Personal Net Worth
              </p>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${toneBadgeClass}`}
              >
                {result.healthLabel}
              </span>
            </div>
            <p
              data-networth-total
              className={`text-3xl sm:text-4xl font-extrabold tabular-nums mt-1 ${
                result.netWorth < 0 ? "text-rose-400" : "text-emerald-300"
              }`}
              style={{ fontFamily: "var(--font-display)" }}
            >
              {formatUsd(result.netWorth)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-networth-copy
              onClick={handleCopySummary}
              className="rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors"
            >
              {copied ? "Copied!" : "Copy Summary"}
            </button>
            <button
              type="button"
              data-networth-csv
              onClick={handleExportCsv}
              className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
            >
              {exported ? "CSV Exported!" : "Export CSV"}
            </button>
          </div>
        </div>

        {/* 4 Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-emerald-300/90">
              Total Assets
            </p>
            <p
              data-networth-assets
              className="text-lg sm:text-xl font-bold text-emerald-300 mt-0.5"
            >
              {formatUsd(result.totalAssets)}
            </p>
          </div>
          <div className="rounded-xl border border-rose-400/20 bg-rose-500/[0.06] p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-rose-300/90">
              Total Liabilities
            </p>
            <p
              data-networth-liabilities
              className="text-lg sm:text-xl font-bold text-rose-300 mt-0.5"
            >
              {formatUsd(result.totalLiabilities)}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Debt-to-Asset Ratio
            </p>
            <p
              data-networth-debt-ratio
              className="text-lg sm:text-xl font-bold text-[var(--neon-cyan)] mt-0.5"
            >
              {formatPercent(result.debtToAssetRatioPercent, 1)}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Liquid Net Worth
            </p>
            <p className="text-lg sm:text-xl font-bold text-[var(--text-primary)] mt-0.5">
              {formatUsd(result.liquidNetWorth)}
            </p>
          </div>
        </div>

        {/* Assets vs Liabilities Visual Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] tabular-nums">
            <span className="text-emerald-300 font-semibold">
              Assets ({formatPercent(assetBarPct, 1)})
            </span>
            <span className="text-rose-300 font-semibold">
              Liabilities ({formatPercent(debtBarPct, 1)})
            </span>
          </div>
          <div
            className="h-3.5 w-full rounded-full overflow-hidden bg-white/10 flex"
            role="img"
            aria-label={`Balance sheet ratio: ${formatUsd(result.totalAssets)} total assets vs ${formatUsd(result.totalLiabilities)} total liabilities`}
          >
            <div
              style={{ width: `${assetBarPct}%` }}
              className="h-full bg-emerald-400"
            />
            <div
              style={{ width: `${debtBarPct}%` }}
              className="h-full bg-rose-400"
            />
          </div>
        </div>
      </div>

      {/* Assets & Liabilities Categorized Input Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Assets Card */}
        <div className="glass-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2
              className="text-base font-bold text-emerald-300"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Assets (What You Own)
            </h2>
            <span className="text-sm font-mono font-bold text-emerald-300 tabular-nums">
              {formatUsd(result.totalAssets)}
            </span>
          </div>
          <div className="space-y-3">
            {ASSET_FIELDS.map((field) => (
              <div key={field.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`nw-${field.key}`}
                    className="control-label"
                  >
                    {field.label}
                  </label>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {field.hint}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                    $
                  </span>
                  <input
                    id={`nw-${field.key}`}
                    data-networth-input={field.key}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={1000}
                    value={fields[field.key]}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Liabilities Card */}
        <div className="glass-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2
              className="text-base font-bold text-rose-300"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Liabilities (What You Owe)
            </h2>
            <span className="text-sm font-mono font-bold text-rose-300 tabular-nums">
              {formatUsd(result.totalLiabilities)}
            </span>
          </div>
          <div className="space-y-3">
            {LIABILITY_FIELDS.map((field) => (
              <div key={field.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`nw-${field.key}`}
                    className="control-label"
                  >
                    {field.label}
                  </label>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {field.hint}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                    $
                  </span>
                  <input
                    id={`nw-${field.key}`}
                    data-networth-input={field.key}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={500}
                    value={fields[field.key]}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 text-[11px] text-[var(--text-muted)] leading-relaxed">
            <strong className="text-[var(--text-secondary)]">
              Liquid Assets vs. Non-Mortgage Debt:
            </strong>{" "}
            {formatUsd(result.liquidAssets)} cash &amp; brokerage vs.{" "}
            {formatUsd(result.nonMortgageDebt)} consumer/student loans.
          </div>
        </div>
      </div>

      {/* Visual Category Proportion Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Asset Allocation */}
        <div className="glass-card p-5 space-y-3 tabular-nums">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Asset Allocation Breakdown
          </h3>
          <div
            className="h-4 w-full rounded-full overflow-hidden bg-white/10 flex"
            role="img"
            aria-label="Stacked proportion bar showing percentage share of cash, investments, retirement, real estate, and vehicles"
          >
            {result.assetItems.map((item) => (
              <div
                key={item.key}
                style={{
                  width: `${item.sharePercent}%`,
                  backgroundColor: item.barColor,
                }}
                className="h-full"
              />
            ))}
          </div>
          <ul className="space-y-1.5 text-xs">
            {result.assetItems.map((item) => (
              <li
                key={item.key}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2 text-[var(--text-secondary)] min-w-0">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.barColor }}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className={`font-mono font-semibold shrink-0 ${item.textColorClass}`}>
                  {formatUsd(item.amount)} ({formatPercent(item.sharePercent, 1)})
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Liability Breakdown */}
        <div className="glass-card p-5 space-y-3 tabular-nums">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Liability Breakdown
          </h3>
          <div
            className="h-4 w-full rounded-full overflow-hidden bg-white/10 flex"
            role="img"
            aria-label="Stacked proportion bar showing percentage share of mortgage, auto loans, student loans, and credit card debt"
          >
            {result.liabilityItems.map((item) => (
              <div
                key={item.key}
                style={{
                  width: `${item.sharePercent}%`,
                  backgroundColor: item.barColor,
                }}
                className="h-full"
              />
            ))}
          </div>
          <ul className="space-y-1.5 text-xs">
            {result.liabilityItems.map((item) => (
              <li
                key={item.key}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2 text-[var(--text-secondary)] min-w-0">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.barColor }}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className={`font-mono font-semibold shrink-0 ${item.textColorClass}`}>
                  {formatUsd(item.amount)} ({formatPercent(item.sharePercent, 1)})
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-[var(--text-muted)] pt-1">
            {NET_WORTH_DISCLAIMER}
          </p>
        </div>
      </div>
    </section>
  );
}

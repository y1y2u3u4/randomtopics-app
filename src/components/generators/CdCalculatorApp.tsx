"use client";

import { useMemo, useState } from "react";
import {
  CD_COMPOUNDING_OPTIONS,
  CD_DISCLAIMER,
  CD_PRESETS,
  CD_TERM_CHIPS,
  CdCompounding,
  DEFAULT_CD_INPUT,
  buildCdCsv,
  calculateCd,
  formatCdSummary,
  formatCdTerm,
  formatCdUsd,
} from "@/lib/generators/cdCalculator";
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

export default function CdCalculatorApp() {
  const [principalInput, setPrincipalInput] = useState<string>(
    String(DEFAULT_CD_INPUT.principal),
  );
  const [apyInput, setApyInput] = useState<string>(
    String(DEFAULT_CD_INPUT.apyPercent),
  );
  const [termMonthsInput, setTermMonthsInput] = useState<string>(
    String(DEFAULT_CD_INPUT.termMonths),
  );
  const [compounding, setCompounding] = useState<CdCompounding>(
    DEFAULT_CD_INPUT.compounding,
  );
  const [activePreset, setActivePreset] = useState<string | null>("1-yr-4-75");
  const [showLadder, setShowLadder] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [exported, setExported] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateCd({
        principal: parseNonNegative(principalInput),
        apyPercent: parseNonNegative(apyInput),
        termMonths: parseNonNegative(termMonthsInput),
        compounding,
      }),
    [principalInput, apyInput, termMonthsInput, compounding],
  );

  const applyPreset = (presetId: string) => {
    const preset = CD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setPrincipalInput(String(preset.input.principal));
    setApyInput(String(preset.input.apyPercent));
    setTermMonthsInput(String(preset.input.termMonths));
    setCompounding(preset.input.compounding);
    setActivePreset(preset.id);
    setShowLadder(Boolean(preset.isLadder));
    setCopied(false);
    setExported(false);
    track("generate_success", {
      generator: "cd-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    setPrincipalInput(String(DEFAULT_CD_INPUT.principal));
    setApyInput(String(DEFAULT_CD_INPUT.apyPercent));
    setTermMonthsInput(String(DEFAULT_CD_INPUT.termMonths));
    setCompounding(DEFAULT_CD_INPUT.compounding);
    setActivePreset("1-yr-4-75");
    setShowLadder(false);
    setCopied(false);
    setExported(false);
  };

  const handleCopySummary = async () => {
    const summary = formatCdSummary(result);
    const ok = await copyText(summary);
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", {
      generator: "cd-calculator",
      compounding,
    });
    track("generate_success", {
      generator: "cd-calculator",
      action: "copy_summary",
    });
  };

  const handleExportCsv = () => {
    const csv = buildCdCsv(result);
    if (!csv) return;
    triggerCsvDownload(csv, `cd-earnings-${result.input.termMonths}mo.csv`);
    setExported(true);
    window.setTimeout(() => setExported(false), 2600);
    track("generate_success", {
      generator: "cd-calculator",
      action: "export_csv",
    });
  };

  // Pure SVG Stacked Growth Chart (fixed viewBox => 0 CLS)
  const chartW = 640;
  const chartH = 210;
  const padL = 60;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxBalance = Math.max(1, result.maturityValue);
  const bars = result.schedule;
  const barGap = 6;
  const barWidth =
    bars.length > 0
      ? Math.max(10, Math.min(44, (plotW - barGap * (bars.length - 1)) / bars.length))
      : 20;
  const totalBarsW = bars.length * barWidth + Math.max(0, bars.length - 1) * barGap;
  const startX = padL + Math.max(0, (plotW - totalBarsW) / 2);

  const clampedMonths = Math.max(
    3,
    Math.min(120, Math.round(parseNonNegative(termMonthsInput) || 12)),
  );

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-cd-calculator-app
    >
      {/* 3 US CD Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">US CD Rate Presets</span>
          <button
            type="button"
            data-cd-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {CD_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-cd-preset={preset.id}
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

      {/* Main Input + Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <h2
            className="text-base font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            CD Deposit Details
          </h2>

          {/* Principal */}
          <div className="space-y-1.5">
            <label htmlFor="cd-principal" className="control-label block">
              Initial Deposit Principal ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="cd-principal"
                data-cd-input="principal"
                type="number"
                inputMode="decimal"
                min={100}
                step={500}
                value={principalInput}
                onChange={(e) => {
                  setPrincipalInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>

          {/* APY % */}
          <div className="space-y-1.5">
            <label htmlFor="cd-apy" className="control-label block">
              Interest Rate / APY (%)
            </label>
            <div className="relative">
              <input
                id="cd-apy"
                data-cd-input="apyPercent"
                type="number"
                inputMode="decimal"
                min={0}
                max={25}
                step={0.05}
                value={apyInput}
                onChange={(e) => {
                  setApyInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-3.5 pr-8 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
                %
              </span>
            </div>
          </div>

          {/* Term (3 months - 10 years) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="cd-term-months" className="control-label">
                CD Term (3 mo – 10 yrs)
              </label>
              <span className="text-xs font-mono text-[var(--neon-cyan)]">
                {formatCdTerm(clampedMonths)}
              </span>
            </div>
            <input
              id="cd-term-months"
              data-cd-input="termMonths"
              type="number"
              inputMode="numeric"
              min={3}
              max={120}
              step={1}
              value={termMonthsInput}
              onChange={(e) => {
                setTermMonthsInput(e.target.value);
                setActivePreset(null);
              }}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {CD_TERM_CHIPS.map((chip) => {
                const selected = Math.round(parseNonNegative(termMonthsInput)) === chip.months;
                return (
                  <button
                    key={chip.months}
                    type="button"
                    data-cd-term-chip={chip.months}
                    onClick={() => {
                      setTermMonthsInput(String(chip.months));
                      setActivePreset(null);
                    }}
                    className={`rounded-lg px-2 py-1 text-xs font-mono border transition-colors ${
                      selected
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.5)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compounding Frequency */}
          <div className="space-y-1.5">
            <span className="control-label block">Compounding Frequency</span>
            <div className="grid grid-cols-2 gap-2">
              {CD_COMPOUNDING_OPTIONS.map((opt) => {
                const active = compounding === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-cd-compounding={opt.id}
                    aria-pressed={active}
                    onClick={() => {
                      setCompounding(opt.id);
                      setActivePreset(null);
                    }}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-all ${
                      active
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/10 bg-[rgba(8,8,15,0.55)] text-[var(--text-secondary)] hover:border-white/25"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          {!result.valid ? (
            <div className="glass-card p-6 border border-amber-400/40 text-amber-200 text-sm">
              {result.error}
            </div>
          ) : (
            <>
              <div className="glass-card p-5 sm:p-6 space-y-4" data-cd-result>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                      Maturity Value ({formatCdTerm(result.input.termMonths)})
                    </p>
                    <p
                      className="text-3xl sm:text-4xl font-extrabold gradient-text mt-1 tabular-nums"
                      style={{ fontFamily: "var(--font-display)" }}
                      data-cd-maturity
                    >
                      {formatCdUsd(result.maturityValue)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2 text-right">
                    <p className="text-[11px] uppercase tracking-wider text-emerald-200/80">
                      Total Interest Earned
                    </p>
                    <p
                      className="text-lg font-extrabold font-mono text-emerald-300 tabular-nums"
                      data-cd-interest
                    >
                      +{formatCdUsd(result.totalInterest)}
                    </p>
                  </div>
                </div>

                {/* 4 Metric Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Principal</p>
                    <p className="text-sm sm:text-base font-bold font-mono text-[var(--text-primary)] mt-0.5 tabular-nums">
                      {formatCdUsd(result.input.principal, 0)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Effective APY
                    </p>
                    <p
                      className="text-sm sm:text-base font-bold font-mono text-[var(--neon-cyan)] mt-0.5 tabular-nums"
                      data-cd-effective-apy
                    >
                      {result.effectiveApyPercent.toFixed(2)}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Total Return
                    </p>
                    <p className="text-sm sm:text-base font-bold font-mono text-emerald-300 mt-0.5 tabular-nums">
                      +{result.totalGainPercent.toFixed(2)}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-[rgba(8,8,15,0.6)] border border-white/10 p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Avg. / Month
                    </p>
                    <p className="text-sm sm:text-base font-bold font-mono text-amber-200 mt-0.5 tabular-nums">
                      {formatCdUsd(result.averageMonthlyInterest)}
                    </p>
                  </div>
                </div>

                {/* Principal vs Interest Share Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-[var(--text-muted)]">
                    <span>Principal ({result.principalSharePercent.toFixed(1)}%)</span>
                    <span>Interest ({result.interestSharePercent.toFixed(1)}%)</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full overflow-hidden bg-white/10 flex">
                    <div
                      className="bg-[var(--neon-cyan)] h-full"
                      style={{ width: `${result.principalSharePercent}%` }}
                    />
                    <div
                      className="bg-emerald-400 h-full"
                      style={{ width: `${result.interestSharePercent}%` }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    data-cd-copy
                    onClick={handleCopySummary}
                    className="btn-primary text-xs sm:text-sm px-4 py-2"
                  >
                    {copied ? "Copied Summary!" : "Copy Summary"}
                  </button>
                  <button
                    type="button"
                    data-cd-csv
                    onClick={handleExportCsv}
                    className="rounded-xl border border-white/15 bg-[rgba(8,8,15,0.6)] hover:border-[var(--neon-cyan)]/50 px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] transition-colors"
                  >
                    {exported ? "CSV Downloaded" : "Export Breakdown CSV"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLadder((v) => !v)}
                    className="rounded-xl border border-white/15 bg-[rgba(8,8,15,0.6)] hover:border-[var(--neon-cyan)]/50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--neon-cyan)] transition-colors"
                  >
                    {showLadder ? "Hide 5-Yr Ladder" : "View 5-Yr CD Ladder"}
                  </button>
                </div>
              </div>

              {/* Pure SVG Stacked Bar Growth Chart */}
              <div className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    CD Balance Growth ({result.input.termMonths <= 12 ? "Monthly" : "Yearly"})
                  </h3>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[var(--neon-cyan)]">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[var(--neon-cyan)]" />
                      Principal
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-300">
                      <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
                      Cumulative Interest
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Stacked bar chart of CD principal and cumulative interest growth over the term"
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                    const y = padT + plotH * (1 - t);
                    const val = maxBalance * t;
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
                          {val >= 1000 ? `$${(val / 1000).toFixed(1)}k` : `$${Math.round(val)}`}
                        </text>
                      </g>
                    );
                  })}
                  {bars.map((row, idx) => {
                    const x = startX + idx * (barWidth + barGap);
                    const totalH = (row.endingBalance / maxBalance) * plotH;
                    const prinH = (result.input.principal / maxBalance) * plotH;
                    const intH = Math.max(0, totalH - prinH);
                    const baseY = padT + plotH;
                    return (
                      <g key={row.label}>
                        <rect
                          x={x}
                          y={baseY - prinH}
                          width={barWidth}
                          height={prinH}
                          rx="2"
                          fill="#00e5ff"
                          fillOpacity="0.82"
                        />
                        <rect
                          x={x}
                          y={baseY - totalH}
                          width={barWidth}
                          height={intH}
                          rx="2"
                          fill="#34d399"
                        />
                        <text
                          x={x + barWidth / 2}
                          y={chartH - 12}
                          textAnchor="middle"
                          fill="rgba(255,255,255,0.6)"
                          fontSize="9"
                          fontFamily="monospace"
                        >
                          {result.input.termMonths <= 12
                            ? `M${row.periodIndex}`
                            : `Y${row.periodIndex}`}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Optional 5-Rung CD Ladder Breakdown */}
      {result.valid && showLadder && (
        <div className="glass-card p-5 space-y-3" data-cd-ladder-panel>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              5-Year Equal CD Ladder Split ({formatCdUsd(result.input.principal, 0)} ÷ 5 Rungs)
            </h3>
            <span className="text-xs font-mono text-[var(--neon-cyan)]">
              {formatCdUsd(result.input.principal / 5, 0)} per rung @{" "}
              {result.input.apyPercent.toFixed(2)}%
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse tabular-nums">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Ladder Rung</th>
                  <th className="py-2 pr-3">Deposit</th>
                  <th className="py-2 pr-3">Interest Earned</th>
                  <th className="py-2">Maturity Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {result.ladderPreview.map((rung) => (
                  <tr key={rung.rungYears}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {rung.rungYears}-Year CD
                    </td>
                    <td className="py-2 pr-3 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                      {formatCdUsd(rung.allocation)}
                    </td>
                    <td className="py-2 pr-3 font-mono text-emerald-300 whitespace-nowrap">
                      +{formatCdUsd(rung.interestEarned)}
                    </td>
                    <td className="py-2 font-mono font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {formatCdUsd(rung.maturityValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Period-by-Period Earnings Breakdown Table */}
      {result.valid && result.schedule.length > 0 && (
        <div className="glass-card p-5 space-y-3" data-cd-schedule-table>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {result.input.termMonths <= 12
                ? "Month-by-Month CD Earnings Breakdown"
                : "Year-by-Year CD Earnings Breakdown"}
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
              Compounded {result.input.compounding} ({result.compoundsPerYear}×/yr)
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse tabular-nums">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Period</th>
                  <th className="py-2 pr-3">Starting Balance</th>
                  <th className="py-2 pr-3">Period Interest</th>
                  <th className="py-2 pr-3">Cumulative Interest</th>
                  <th className="py-2">Ending Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {result.schedule.map((row) => (
                  <tr key={row.label}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.label}
                    </td>
                    <td className="py-2 pr-3 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                      {formatCdUsd(row.startingBalance)}
                    </td>
                    <td className="py-2 pr-3 font-mono text-emerald-300 whitespace-nowrap">
                      +{formatCdUsd(row.interestEarned)}
                    </td>
                    <td className="py-2 pr-3 font-mono text-emerald-200 whitespace-nowrap">
                      +{formatCdUsd(row.cumulativeInterest)}
                    </td>
                    <td className="py-2 font-mono font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {formatCdUsd(row.endingBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">{CD_DISCLAIMER}</p>
        </div>
      )}
    </section>
  );
}

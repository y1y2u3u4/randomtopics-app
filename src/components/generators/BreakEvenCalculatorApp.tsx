"use client";

import { useMemo, useState } from "react";
import {
  BREAK_EVEN_DISCLAIMER,
  BREAK_EVEN_PRESETS,
  DEFAULT_BREAK_EVEN_INPUT,
  calculateBreakEven,
  formatBreakEvenSummary,
  formatPercent,
  formatUsd,
  formatWholeUsd,
} from "@/lib/generators/breakEvenCalculator";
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

function compactAxisDollar(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return `$${Math.round(value)}`;
}

export default function BreakEvenCalculatorApp() {
  const [fixedInput, setFixedInput] = useState<string>(
    String(DEFAULT_BREAK_EVEN_INPUT.fixedCosts),
  );
  const [priceInput, setPriceInput] = useState<string>(
    String(DEFAULT_BREAK_EVEN_INPUT.sellingPrice),
  );
  const [variableInput, setVariableInput] = useState<string>(
    String(DEFAULT_BREAK_EVEN_INPUT.variableCost),
  );
  const [targetProfitInput, setTargetProfitInput] = useState<string>(
    String(DEFAULT_BREAK_EVEN_INPUT.targetProfit),
  );
  const [activePreset, setActivePreset] = useState<string | null>(
    BREAK_EVEN_PRESETS[0].id,
  );
  const [copied, setCopied] = useState<boolean>(false);

  const unitLabel =
    BREAK_EVEN_PRESETS.find((p) => p.id === activePreset)?.unitLabel ?? "units";

  const result = useMemo(
    () =>
      calculateBreakEven({
        fixedCosts: parseNonNegative(fixedInput),
        sellingPrice: parseNonNegative(priceInput),
        variableCost: parseNonNegative(variableInput),
        targetProfit: parseNonNegative(targetProfitInput),
      }),
    [fixedInput, priceInput, variableInput, targetProfitInput],
  );

  const applyPreset = (presetId: string) => {
    const preset = BREAK_EVEN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setFixedInput(String(preset.input.fixedCosts));
    setPriceInput(String(preset.input.sellingPrice));
    setVariableInput(String(preset.input.variableCost));
    setTargetProfitInput(String(preset.input.targetProfit));
    setActivePreset(preset.id);
    setCopied(false);
    track("generate_success", {
      generator: "break-even-calculator",
      action: "preset",
      preset: preset.id,
    });
  };

  const handleReset = () => {
    applyPreset(BREAK_EVEN_PRESETS[0].id);
  };

  const handleCopySummary = async () => {
    const ok = await copyText(formatBreakEvenSummary(result, unitLabel));
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2600);
    track("copy_result", { generator: "break-even-calculator" });
    track("generate_success", {
      generator: "break-even-calculator",
      action: "copy_summary",
    });
  };

  // Pure SVG chart coordinates (fixed 640x250 viewBox for CLS=0)
  const W = 640;
  const H = 250;
  const padL = 62;
  const padR = 24;
  const padT = 20;
  const padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const mapX = (units: number) =>
    padL +
    Math.min(1, Math.max(0, units / Math.max(1, result.chartMaxUnits))) * plotW;
  const mapY = (dollars: number) =>
    padT +
    (1 -
      Math.min(1, Math.max(0, dollars / Math.max(1, result.chartMaxDollars)))) *
      plotH;

  const x0 = mapX(0);
  const xMax = mapX(result.chartMaxUnits);
  const y0 = mapY(0);
  const yFixed = mapY(result.fixedCosts);
  const yEndRev = mapY(result.chartMaxUnits * result.sellingPrice);
  const yEndCost = mapY(
    result.fixedCosts + result.chartMaxUnits * result.variableCost,
  );
  const xBep = mapX(result.breakEvenUnitsExact);
  const yBep = mapY(result.breakEvenRevenue);
  const xTarget = mapX(result.targetProfitUnitsExact);
  const yTargetRev = mapY(result.targetProfitRevenue);

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-breakeven-app
    >
      {/* 3 Business Presets */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="control-label">
            Business Model Presets (Coffee Shop / E-Commerce / SaaS)
          </span>
          <button
            type="button"
            data-breakeven-reset
            onClick={handleReset}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline"
          >
            Reset Defaults
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {BREAK_EVEN_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-breakeven-preset={preset.id}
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
        {/* Left: Inputs */}
        <div className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-4">
          <h2
            className="text-base font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Monthly Cost &amp; Unit Pricing Inputs
          </h2>

          {/* Monthly Fixed Costs */}
          <div className="space-y-1.5">
            <label htmlFor="be-fixed" className="control-label block">
              Monthly Fixed Costs ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="be-fixed"
                data-breakeven-input="fixedCosts"
                type="number"
                inputMode="decimal"
                min={0}
                step={500}
                value={fixedInput}
                onChange={(e) => {
                  setFixedInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Rent, base salaries, software, insurance &amp; overhead
            </p>
          </div>

          {/* Price & Variable Cost */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="be-price" className="control-label block">
                Price per Unit ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="be-price"
                  data-breakeven-input="sellingPrice"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={0.5}
                  value={priceInput}
                  onChange={(e) => {
                    setPriceInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="be-variable" className="control-label block">
                Variable Cost / Unit ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                  $
                </span>
                <input
                  id="be-variable"
                  data-breakeven-input="variableCost"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={0.5}
                  value={variableInput}
                  onChange={(e) => {
                    setVariableInput(e.target.value);
                    setActivePreset(null);
                  }}
                  className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                />
              </div>
            </div>
          </div>

          {/* Target Monthly Profit */}
          <div className="space-y-1.5">
            <label htmlFor="be-target-profit" className="control-label block">
              Target Monthly Profit Goal ($)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
                $
              </span>
              <input
                id="be-target-profit"
                data-breakeven-input="targetProfit"
                type="number"
                inputMode="decimal"
                min={0}
                step={500}
                value={targetProfitInput}
                onChange={(e) => {
                  setTargetProfitInput(e.target.value);
                  setActivePreset(null);
                }}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.75)] border border-white/15 pl-8 pr-3 py-2.5 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-emerald-400"
              />
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Set to $0 to inspect pure break-even, or add a monthly profit goal
            </p>
          </div>

          {/* Contribution Margin Summary Pill */}
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.5)] p-3.5 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">
                Contribution Margin / Unit
              </span>
              <span
                className={`font-mono font-bold ${
                  result.contributionMargin > 0
                    ? "text-emerald-300"
                    : "text-rose-300"
                }`}
                data-breakeven-cm
              >
                {formatUsd(result.contributionMargin)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">
                Contribution Margin Ratio
              </span>
              <span
                className="font-mono font-semibold text-[var(--neon-cyan)]"
                data-breakeven-cm-ratio
              >
                {formatPercent(result.contributionMarginRatioPercent)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card p-5 sm:p-6 space-y-4 tabular-nums">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="control-label">
                  Break-Even Point (Monthly Sales Needed)
                </span>
                <div
                  className={`text-3xl sm:text-4xl font-extrabold font-mono mt-1 ${
                    result.valid ? "text-[var(--neon-cyan)]" : "text-amber-300"
                  }`}
                  data-breakeven-units
                >
                  {result.valid
                    ? `${result.breakEvenUnits.toLocaleString("en-US")} ${unitLabel}`
                    : "—"}
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  {!result.valid ? (
                    <span className="text-amber-300">{result.error}</span>
                  ) : (
                    <>
                      Break-Even Revenue:{" "}
                      <strong
                        className="font-mono text-[var(--text-primary)]"
                        data-breakeven-revenue
                      >
                        {formatUsd(result.breakEvenRevenue)}
                      </strong>
                      /mo ({result.breakEvenUnitsExact.toFixed(1)} exact{" "}
                      {unitLabel})
                    </>
                  )}
                </p>
              </div>
              <button
                type="button"
                data-breakeven-copy
                onClick={handleCopySummary}
                disabled={!result.valid}
                className="rounded-xl px-4 py-2 text-xs font-semibold border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.22)] transition-colors disabled:opacity-40"
              >
                {copied ? "Copied Summary ✓" : "Copy Summary"}
              </button>
            </div>

            {/* 3 KPI Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Contribution Margin
                </div>
                <div className="text-lg font-bold font-mono text-[var(--text-primary)] mt-1">
                  {result.valid ? formatUsd(result.contributionMargin) : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {result.valid
                    ? `${formatPercent(result.contributionMarginRatioPercent)} of price`
                    : "Price − Variable Cost"}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Break-Even Revenue
                </div>
                <div className="text-lg font-bold font-mono text-[var(--neon-cyan)] mt-1">
                  {result.valid ? formatWholeUsd(result.breakEvenRevenue) : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Covers {formatWholeUsd(result.fixedCosts)} fixed
                </div>
              </div>

              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-emerald-300">
                  Target Profit Volume
                </div>
                <div
                  className="text-lg font-bold font-mono text-emerald-300 mt-1"
                  data-breakeven-target-units
                >
                  {result.valid
                    ? `${result.targetProfitUnits.toLocaleString("en-US")} ${unitLabel}`
                    : "—"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {result.valid
                    ? `${formatWholeUsd(result.targetProfitRevenue)} rev (+${formatWholeUsd(result.targetProfit)} profit)`
                    : "Fixed + Target Profit"}
                </div>
              </div>
            </div>

            {/* Pure SVG Break-Even Cost vs. Revenue Chart */}
            {result.valid && (
              <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">
                    Revenue vs. Total Cost Chart
                  </span>
                  <div className="flex flex-wrap items-center gap-3 text-[11px]">
                    <span className="flex items-center gap-1.5 text-[var(--neon-cyan)]">
                      <span className="inline-block w-2.5 h-0.5 bg-[var(--neon-cyan)]" />
                      Revenue
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-300">
                      <span className="inline-block w-2.5 h-0.5 bg-amber-400" />
                      Total Cost
                    </span>
                    <span className="flex items-center gap-1.5 text-white/60">
                      <span className="inline-block w-2.5 h-0.5 border-t border-dashed border-white/50" />
                      Fixed Cost
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Break-even revenue versus total cost chart"
                  data-breakeven-svg
                >
                  {/* Grid lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const y = padT + frac * plotH;
                    const val = result.chartMaxDollars * (1 - frac);
                    return (
                      <g key={frac}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={W - padR}
                          y2={y}
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth={1}
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          fill="rgba(255,255,255,0.55)"
                          fontSize={10}
                          fontFamily="monospace"
                        >
                          {compactAxisDollar(val)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Profit zone shading beyond Break-Even */}
                  <polygon
                    points={`${xBep},${yBep} ${xMax},${yEndRev} ${xMax},${yEndCost}`}
                    fill="rgba(52, 211, 153, 0.14)"
                  />

                  {/* Fixed cost dashed line */}
                  <line
                    x1={x0}
                    y1={yFixed}
                    x2={xMax}
                    y2={yFixed}
                    stroke="rgba(255,255,255,0.35)"
                    strokeDasharray="5 4"
                    strokeWidth={1.5}
                  />

                  {/* Total cost line */}
                  <line
                    x1={x0}
                    y1={yFixed}
                    x2={xMax}
                    y2={yEndCost}
                    stroke="#fbbf24"
                    strokeWidth={2.5}
                  />

                  {/* Revenue line */}
                  <line
                    x1={x0}
                    y1={y0}
                    x2={xMax}
                    y2={yEndRev}
                    stroke="#00e5ff"
                    strokeWidth={2.5}
                  />

                  {/* Break-even marker */}
                  <line
                    x1={xBep}
                    y1={yBep}
                    x2={xBep}
                    y2={y0}
                    stroke="rgba(0,229,255,0.45)"
                    strokeDasharray="3 3"
                    strokeWidth={1}
                  />
                  <circle
                    cx={xBep}
                    cy={yBep}
                    r={5.5}
                    fill="#08080f"
                    stroke="#00e5ff"
                    strokeWidth={2.5}
                  />
                  <text
                    x={Math.min(xBep + 8, W - padR - 110)}
                    y={Math.max(padT + 14, yBep - 10)}
                    fill="#00e5ff"
                    fontSize={11}
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    BEP: {result.breakEvenUnits.toLocaleString("en-US")}
                  </text>

                  {/* Target profit marker */}
                  {result.targetProfit > 0 && (
                    <>
                      <circle
                        cx={xTarget}
                        cy={yTargetRev}
                        r={5}
                        fill="#34d399"
                        stroke="#08080f"
                        strokeWidth={1.5}
                      />
                      <text
                        x={Math.min(xTarget - 4, W - padR - 4)}
                        y={Math.max(padT + 14, yTargetRev - 10)}
                        textAnchor="end"
                        fill="#6ee7b7"
                        fontSize={10.5}
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        Goal: {result.targetProfitUnits.toLocaleString("en-US")}
                      </text>
                    </>
                  )}

                  {/* X-axis labels */}
                  <text
                    x={x0}
                    y={H - 12}
                    textAnchor="start"
                    fill="rgba(255,255,255,0.55)"
                    fontSize={10}
                    fontFamily="monospace"
                  >
                    0 {unitLabel}
                  </text>
                  <text
                    x={xBep}
                    y={H - 12}
                    textAnchor="middle"
                    fill="#00e5ff"
                    fontSize={10}
                    fontFamily="monospace"
                  >
                    {result.breakEvenUnits.toLocaleString("en-US")}
                  </text>
                  <text
                    x={xMax}
                    y={H - 12}
                    textAnchor="end"
                    fill="rgba(255,255,255,0.55)"
                    fontSize={10}
                    fontFamily="monospace"
                  >
                    {result.chartMaxUnits.toLocaleString("en-US")} {unitLabel}
                  </text>
                </svg>
              </div>
            )}

            {/* Volume Sensitivity Table */}
            {result.valid && result.sensitivityRows.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Monthly Volume &amp; Profit Sensitivity
                </div>
                <div className="overflow-x-auto">
                  <table
                    className="w-full text-xs border-collapse"
                    data-breakeven-sensitivity-table
                  >
                    <thead>
                      <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                        <th className="py-1.5 pr-3">Volume Level</th>
                        <th className="py-1.5 pr-3 text-right">Units</th>
                        <th className="py-1.5 pr-3 text-right">Revenue</th>
                        <th className="py-1.5 pr-3 text-right">Total Cost</th>
                        <th className="py-1.5 text-right">Net Profit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono">
                      {result.sensitivityRows.map((row) => (
                        <tr
                          key={row.id}
                          className={
                            row.isBreakEven
                              ? "bg-[rgba(0,229,255,0.1)]"
                              : row.isTargetProfit
                                ? "bg-emerald-500/[0.1]"
                                : ""
                          }
                        >
                          <td className="py-1.5 pr-3 font-sans font-semibold text-[var(--text-primary)] whitespace-nowrap">
                            {row.label}
                          </td>
                          <td className="py-1.5 pr-3 text-right text-[var(--text-secondary)]">
                            {row.units.toLocaleString("en-US")}
                          </td>
                          <td className="py-1.5 pr-3 text-right text-[var(--text-primary)]">
                            {formatWholeUsd(row.revenue)}
                          </td>
                          <td className="py-1.5 pr-3 text-right text-amber-200">
                            {formatWholeUsd(row.totalCosts)}
                          </td>
                          <td
                            className={`py-1.5 text-right font-bold ${
                              row.netProfit < -0.5
                                ? "text-rose-300"
                                : row.netProfit > 0.5
                                  ? "text-emerald-300"
                                  : "text-[var(--neon-cyan)]"
                            }`}
                          >
                            {row.netProfit > 0 ? "+" : ""}
                            {formatWholeUsd(row.netProfit)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1 border-t border-white/10">
              {BREAK_EVEN_DISCLAIMER}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

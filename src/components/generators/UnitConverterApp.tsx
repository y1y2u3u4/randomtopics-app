"use client";

import { useMemo, useState } from "react";
import {
  QUICK_CONVERSION_CHIPS,
  QuickConversionChip,
  TEMPERATURE_LANDMARKS,
  UNIT_CATEGORIES,
  UNIT_CATEGORY_MAP,
  UnitCategoryId,
  convertToAllUnits,
  convertUnitValue,
  formatUnitInputString,
  formatUnitNumber,
  formatUnitSummary,
  getConversionFormula,
  getUnitDef,
  parseNumericInput,
} from "@/lib/generators/unitConverter";
import { track } from "@/lib/track";

function sanitizeDecimalInput(raw: string, allowNegative: boolean): string {
  // Keep digits, decimal point, and optional leading minus sign
  let cleaned = raw.replace(allowNegative ? /[^0-9.-]/g : /[^0-9.]/g, "");
  if (allowNegative) {
    const isNeg = cleaned.startsWith("-");
    cleaned = cleaned.replace(/-/g, "");
    if (isNeg) cleaned = `-${cleaned}`;
  }
  const firstDot = cleaned.indexOf(".");
  if (firstDot !== -1) {
    cleaned =
      cleaned.slice(0, firstDot + 1) +
      cleaned.slice(firstDot + 1).replace(/\./g, "");
  }
  return cleaned;
}

export default function UnitConverterApp() {
  const [categoryId, setCategoryId] = useState<UnitCategoryId>("length");
  const [fromUnitId, setFromUnitId] = useState<string>("cm");
  const [toUnitId, setToUnitId] = useState<string>("in");

  // Bidirectional inputs: track which side was last edited so user typing never gets overwritten mid-keystroke
  const [activeSide, setActiveSide] = useState<"from" | "to">("from");
  const [fromInput, setFromInput] = useState<string>("100");
  const [toInput, setToInput] = useState<string>(() =>
    formatUnitInputString(convertUnitValue("length", "cm", "in", 100)),
  );
  const [activeChipId, setActiveChipId] = useState<string | null>("cm-to-in");
  const [copied, setCopied] = useState<boolean>(false);

  const category = UNIT_CATEGORY_MAP[categoryId];
  const fromUnit = getUnitDef(categoryId, fromUnitId);
  const toUnit = getUnitDef(categoryId, toUnitId);
  const allowNegative = categoryId === "temperature";

  const fromValue = useMemo(() => parseNumericInput(fromInput), [fromInput]);
  const toValue = useMemo(() => parseNumericInput(toInput), [toInput]);

  const effectiveSourceValue = useMemo(() => {
    if (activeSide === "from") {
      return fromValue;
    }
    if (toValue === null) return null;
    return convertUnitValue(categoryId, toUnitId, fromUnitId, toValue);
  }, [activeSide, fromValue, toValue, categoryId, fromUnitId, toUnitId]);

  const effectiveTargetValue = useMemo(() => {
    if (activeSide === "to") {
      return toValue;
    }
    if (fromValue === null) return null;
    return convertUnitValue(categoryId, fromUnitId, toUnitId, fromValue);
  }, [activeSide, fromValue, toValue, categoryId, fromUnitId, toUnitId]);

  const formula = useMemo(
    () =>
      getConversionFormula(
        categoryId,
        fromUnitId,
        toUnitId,
        effectiveSourceValue,
      ),
    [categoryId, fromUnitId, toUnitId, effectiveSourceValue],
  );

  const allUnits = useMemo(
    () =>
      convertToAllUnits(categoryId, fromUnitId, toUnitId, effectiveSourceValue),
    [categoryId, fromUnitId, toUnitId, effectiveSourceValue],
  );

  const handleCategoryChange = (nextCatId: UnitCategoryId) => {
    const nextCat = UNIT_CATEGORY_MAP[nextCatId];
    setCategoryId(nextCatId);
    setFromUnitId(nextCat.defaultFrom);
    setToUnitId(nextCat.defaultTo);
    setActiveSide("from");
    setFromInput(nextCat.defaultValue);
    const num = parseNumericInput(nextCat.defaultValue);
    setToInput(
      num !== null
        ? formatUnitInputString(
            convertUnitValue(nextCatId, nextCat.defaultFrom, nextCat.defaultTo, num),
          )
        : "",
    );
    setActiveChipId(null);
    setCopied(false);
    track("generate_success", {
      generator: "unit-converter",
      action: "category",
      category: nextCatId,
    });
  };

  const handleFromInputChange = (raw: string) => {
    const cleaned = sanitizeDecimalInput(raw, allowNegative);
    setActiveSide("from");
    setFromInput(cleaned);
    setActiveChipId(null);
    setCopied(false);
    const parsed = parseNumericInput(cleaned);
    if (parsed === null) {
      setToInput("");
    } else {
      const converted = convertUnitValue(categoryId, fromUnitId, toUnitId, parsed);
      setToInput(formatUnitInputString(converted));
    }
  };

  const handleToInputChange = (raw: string) => {
    const cleaned = sanitizeDecimalInput(raw, allowNegative);
    setActiveSide("to");
    setToInput(cleaned);
    setActiveChipId(null);
    setCopied(false);
    const parsed = parseNumericInput(cleaned);
    if (parsed === null) {
      setFromInput("");
    } else {
      const converted = convertUnitValue(categoryId, toUnitId, fromUnitId, parsed);
      setFromInput(formatUnitInputString(converted));
    }
  };

  const handleFromUnitChange = (nextFromId: string) => {
    setFromUnitId(nextFromId);
    setActiveChipId(null);
    setCopied(false);
    const parsed = parseNumericInput(fromInput);
    if (parsed !== null) {
      setActiveSide("from");
      const converted = convertUnitValue(categoryId, nextFromId, toUnitId, parsed);
      setToInput(formatUnitInputString(converted));
    }
    track("generate_success", {
      generator: "unit-converter",
      action: "unit_change",
      category: categoryId,
    });
  };

  const handleToUnitChange = (nextToId: string) => {
    setToUnitId(nextToId);
    setActiveChipId(null);
    setCopied(false);
    const parsed = parseNumericInput(fromInput);
    if (parsed !== null) {
      setActiveSide("from");
      const converted = convertUnitValue(categoryId, fromUnitId, nextToId, parsed);
      setToInput(formatUnitInputString(converted));
    }
    track("generate_success", {
      generator: "unit-converter",
      action: "unit_change",
      category: categoryId,
    });
  };

  const handleSwapUnits = () => {
    const nextFrom = toUnitId;
    const nextTo = fromUnitId;
    setFromUnitId(nextFrom);
    setToUnitId(nextTo);
    setActiveSide("from");
    setActiveChipId(null);
    setCopied(false);
    const parsed = parseNumericInput(fromInput);
    if (parsed !== null) {
      const converted = convertUnitValue(categoryId, nextFrom, nextTo, parsed);
      setToInput(formatUnitInputString(converted));
    }
    track("generate_success", {
      generator: "unit-converter",
      action: "swap",
      category: categoryId,
    });
  };

  const handleQuickChip = (chip: QuickConversionChip) => {
    setCategoryId(chip.categoryId);
    setFromUnitId(chip.fromUnitId);
    setToUnitId(chip.toUnitId);
    setActiveSide("from");
    setFromInput(chip.sampleValue);
    const num = parseNumericInput(chip.sampleValue);
    setToInput(
      num !== null
        ? formatUnitInputString(
            convertUnitValue(chip.categoryId, chip.fromUnitId, chip.toUnitId, num),
          )
        : "",
    );
    setActiveChipId(chip.id);
    setCopied(false);
    track("generate_success", {
      generator: "unit-converter",
      action: "quick_chip",
      chip: chip.id,
    });
  };

  const handleTempLandmark = (valueF: string) => {
    setCategoryId("temperature");
    setFromUnitId("f");
    setToUnitId("c");
    setActiveSide("from");
    setFromInput(valueF);
    const num = parseNumericInput(valueF);
    setToInput(
      num !== null
        ? formatUnitInputString(convertUnitValue("temperature", "f", "c", num))
        : "",
    );
    setActiveChipId(null);
    setCopied(false);
    track("generate_success", {
      generator: "unit-converter",
      action: "temp_landmark",
      value: valueF,
    });
  };

  const handleCopyResult = async () => {
    if (effectiveSourceValue === null || effectiveTargetValue === null) return;
    const text = formatUnitSummary(
      categoryId,
      fromUnitId,
      toUnitId,
      effectiveSourceValue,
      effectiveTargetValue,
    );
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    track("generate_success", {
      generator: "unit-converter",
      action: "copy_result",
      category: categoryId,
    });
    window.setTimeout(() => setCopied(false), 2200);
  };

  const hasValidResult =
    effectiveSourceValue !== null &&
    effectiveTargetValue !== null &&
    Number.isFinite(effectiveTargetValue);

  return (
    <section
      className="max-w-3xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      aria-label="All-in-One Unit Converter"
      data-unit-converter
    >
      {/* 6 High-Frequency US Imperial <-> Metric Quick Chips */}
      <div className="glass-card p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
            Popular US ↔ Metric shortcuts
          </p>
          <span className="text-[11px] text-[var(--text-muted)]">1-tap load</span>
        </div>
        <div className="flex flex-wrap gap-2" data-unit-quick-chips>
          {QUICK_CONVERSION_CHIPS.map((chip) => {
            const active = activeChipId === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                data-quick-chip={chip.id}
                aria-pressed={active}
                onClick={() => handleQuickChip(chip)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                    : "border-white/15 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/30 hover:text-[var(--text-primary)]"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Category Tabs */}
      <div
        role="tablist"
        aria-label="Unit categories"
        className="grid grid-cols-3 sm:grid-cols-6 gap-2"
        data-unit-category-tabs
      >
        {UNIT_CATEGORIES.map((cat) => {
          const selected = cat.id === categoryId;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-unit-tab={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`rounded-xl border px-2.5 py-2.5 text-center transition-all cursor-pointer ${
                selected
                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.15)] text-[var(--text-primary)] shadow-[0_0_20px_rgba(0,229,255,0.14)]"
                  : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="block text-lg leading-none mb-1" aria-hidden="true">
                {cat.emoji}
              </span>
              <span className="block text-xs font-bold truncate">{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Bidirectional Converter Card */}
      <div className="glass-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              className="text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {category.emoji} {category.label} Converter
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {category.description}
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
            Bidirectional · Live
          </span>
        </div>

        {/* Temperature Quick Landmarks when Temperature tab is active */}
        {categoryId === "temperature" && (
          <div className="flex flex-wrap items-center gap-1.5" data-temp-landmarks>
            <span className="text-[11px] text-[var(--text-muted)] mr-1">
              Landmarks:
            </span>
            {TEMPERATURE_LANDMARKS.map((lm) => (
              <button
                key={lm.valueF}
                type="button"
                data-temp-landmark={lm.valueF}
                onClick={() => handleTempLandmark(lm.valueF)}
                className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                {lm.label}
              </button>
            ))}
          </div>
        )}

        {/* From <-> Swap <-> To Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          {/* FROM BOX */}
          <div className="space-y-2 min-w-0">
            <label
              htmlFor="unit-from-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              From ({fromUnit.name})
            </label>
            <select
              aria-label="From unit"
              data-unit-from-select
              value={fromUnitId}
              onChange={(e) => handleFromUnitChange(e.target.value)}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.8)] border border-white/15 px-3 py-2.5 text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            >
              {category.units.map((u) => (
                <option key={u.id} value={u.id} className="bg-[#0e0e18] text-white">
                  {u.name} ({u.symbol})
                </option>
              ))}
            </select>
            <div className="relative">
              <input
                id="unit-from-input"
                data-unit-from-input
                type="text"
                inputMode={allowNegative ? "text" : "decimal"}
                value={fromInput}
                onChange={(e) => handleFromInputChange(e.target.value)}
                placeholder={allowNegative ? "e.g. -40 or 72" : "Enter value"}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/20 pl-3.5 pr-16 py-3 text-xl font-extrabold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--neon-cyan)]">
                {fromUnit.symbol}
              </span>
            </div>
          </div>

          {/* SWAP BUTTON */}
          <div className="flex justify-center sm:pb-1.5">
            <button
              type="button"
              data-unit-swap
              onClick={handleSwapUnits}
              aria-label="Swap From and To units"
              title="Swap Units"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.12)] px-3.5 py-2.5 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.22)] transition-all cursor-pointer"
            >
              <span aria-hidden="true" className="text-base leading-none">
                ⇄
              </span>
              <span>Swap</span>
            </button>
          </div>

          {/* TO BOX */}
          <div className="space-y-2 min-w-0">
            <label
              htmlFor="unit-to-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              To ({toUnit.name})
            </label>
            <select
              aria-label="To unit"
              data-unit-to-select
              value={toUnitId}
              onChange={(e) => handleToUnitChange(e.target.value)}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.8)] border border-white/15 px-3 py-2.5 text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            >
              {category.units.map((u) => (
                <option key={u.id} value={u.id} className="bg-[#0e0e18] text-white">
                  {u.name} ({u.symbol})
                </option>
              ))}
            </select>
            <div className="relative">
              <input
                id="unit-to-input"
                data-unit-to-input
                type="text"
                inputMode={allowNegative ? "text" : "decimal"}
                value={toInput}
                onChange={(e) => handleToInputChange(e.target.value)}
                placeholder="Result"
                className="w-full rounded-xl bg-[rgba(0,229,255,0.06)] border border-[var(--neon-cyan)]/40 pl-3.5 pr-16 py-3 text-xl font-extrabold tabular-nums text-[var(--neon-cyan)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--text-secondary)]">
                {toUnit.symbol}
              </span>
            </div>
          </div>
        </div>

        {/* Result Headline + Exact Conversion Formula + Copy Button */}
        <div
          className="rounded-2xl border border-white/10 bg-[rgba(8,8,15,0.65)] p-4 sm:p-5 space-y-3"
          data-unit-result-banner
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                Converted Result
              </p>
              <p
                className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tabular-nums break-words mt-0.5"
                data-unit-headline
              >
                {hasValidResult ? (
                  <>
                    <span>
                      {formatUnitNumber(effectiveSourceValue!, 6)} {fromUnit.symbol}
                    </span>{" "}
                    <span className="text-[var(--text-muted)]">=</span>{" "}
                    <span className="text-[var(--neon-cyan)]">
                      {formatUnitNumber(effectiveTargetValue!, 6)} {toUnit.symbol}
                    </span>
                  </>
                ) : (
                  <span className="text-[var(--text-muted)]">
                    Enter a number to convert
                  </span>
                )}
              </p>
            </div>

            <button
              type="button"
              data-unit-copy
              disabled={!hasValidResult}
              onClick={handleCopyResult}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--neon-cyan)] px-4 py-2.5 text-xs font-extrabold text-[#06131a] hover:brightness-110 disabled:opacity-40 transition-all cursor-pointer"
            >
              {copied ? "✓ Copied Result!" : "📋 Copy Result"}
            </button>
          </div>

          <div
            className="pt-2.5 border-t border-white/10 space-y-1 text-xs"
            data-unit-formula
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[var(--text-muted)] uppercase tracking-wider text-[10px] font-bold">
                Formula
              </span>
              <code className="font-mono text-emerald-300 font-semibold">
                {formula.baseFormula}
              </code>
              {formula.inverseFormula && (
                <code className="font-mono text-[var(--text-muted)]">
                  · {formula.inverseFormula}
                </code>
              )}
            </div>
            {formula.workedFormula && (
              <p className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                Step: {formula.workedFormula}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* All-Units Quick-Glance Comparison Cards */}
      <div className="glass-card p-5 sm:p-6 space-y-3" data-unit-all-cards>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            All {category.label} equivalents{" "}
            {effectiveSourceValue !== null && (
              <span className="text-[var(--neon-cyan)] tabular-nums">
                ({formatUnitNumber(effectiveSourceValue, 4)} {fromUnit.symbol})
              </span>
            )}
          </h3>
          <span className="text-[11px] text-[var(--text-muted)]">
            Tap any card to set as target unit
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {allUnits.map((item) => (
            <button
              key={item.unit.id}
              type="button"
              data-all-unit-card={item.unit.id}
              onClick={() => handleToUnitChange(item.unit.id)}
              className={`text-left rounded-xl border p-3 transition-all min-w-0 cursor-pointer ${
                item.isTarget
                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)]"
                  : item.isSource
                    ? "border-[var(--neon-pink)]/50 bg-[rgba(255,46,151,0.08)]"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[11px] font-semibold text-[var(--text-muted)] truncate">
                  {item.unit.name}
                </span>
                <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] shrink-0">
                  {item.unit.symbol}
                </span>
              </div>
              <p className="text-base sm:text-lg font-extrabold tabular-nums text-[var(--text-primary)] truncate mt-1">
                {item.formatted}
              </p>
              <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                {item.isTarget
                  ? "Selected target"
                  : item.isSource
                    ? "Input unit"
                    : item.unit.system === "imperial"
                      ? "US / Imperial"
                      : item.unit.system === "si"
                        ? "SI unit"
                        : "Metric"}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

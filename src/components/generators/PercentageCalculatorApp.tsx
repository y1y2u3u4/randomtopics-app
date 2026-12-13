"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  DEFAULT_INPUTS,
  MAX_HISTORY_ITEMS,
  MODE_LABELS,
  calculateAddSubtract,
  calculatePercentChange,
  calculatePercentOf,
  calculateReversePercent,
  calculateWhatPercent,
  pushHistoryEntry,
  removeHistoryEntry,
  type AddSubtractOp,
  type CalculatorMode,
  type DecimalPrecision,
  type FormulaStep,
  type HistoryEntry,
  type ReverseMode,
} from "@/lib/generators/percentageCalculator";

const HISTORY_STORAGE_KEY = "rt_percentage_calculator_history_v1";
const HISTORY_EVENT = "rt:percentage-history-change";
const EMPTY_HISTORY: HistoryEntry[] = [];

let historyCacheRaw: string | null = null;
let historyCacheList: HistoryEntry[] = EMPTY_HISTORY;
let historyStorageUnavailable = false;

function readHistorySnapshot(): HistoryEntry[] {
  if (typeof window === "undefined" || historyStorageUnavailable) {
    return historyCacheList;
  }
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === historyCacheRaw) return historyCacheList;
    historyCacheRaw = raw;
    if (!raw) {
      historyCacheList = EMPTY_HISTORY;
      return historyCacheList;
    }
    const parsed = JSON.parse(raw);
    historyCacheList = Array.isArray(parsed)
      ? parsed
          .filter(
            (item): item is HistoryEntry =>
              item &&
              typeof item === "object" &&
              typeof item.id === "string" &&
              typeof item.mode === "string" &&
              typeof item.expression === "string" &&
              typeof item.result === "string",
          )
          .slice(0, MAX_HISTORY_ITEMS)
      : EMPTY_HISTORY;
    return historyCacheList;
  } catch {
    historyStorageUnavailable = true;
    return historyCacheList;
  }
}

function getServerHistorySnapshot(): HistoryEntry[] {
  return EMPTY_HISTORY;
}

function writeHistorySnapshot(next: HistoryEntry[]): void {
  historyCacheList = next;
  if (typeof window !== "undefined") {
    if (!historyStorageUnavailable) {
      try {
        const raw = JSON.stringify(next);
        window.localStorage.setItem(HISTORY_STORAGE_KEY, raw);
        historyCacheRaw = raw;
      } catch {
        historyStorageUnavailable = true;
      }
    }
    window.dispatchEvent(new Event(HISTORY_EVENT));
  }
}

function subscribeHistory(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener(HISTORY_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(HISTORY_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

const QUICK_JUMP_ITEMS: { id: string; num: string; label: string }[] = [
  { id: "calc-percent-of", num: "1", label: "X% of Y" },
  { id: "calc-what-percent", num: "2", label: "X is % of Y" },
  { id: "calc-percent-change", num: "3", label: "% Change" },
  { id: "calc-add-subtract", num: "4", label: "Discount / Tax" },
  { id: "calc-reverse-percent", num: "5", label: "Reverse %" },
];

function FormulaBreakdown({
  testAttr,
  summary,
  steps,
  isError,
}: {
  testAttr: string;
  summary: string;
  steps: FormulaStep[];
  isError?: boolean;
}) {
  return (
    <div
      data-formula-breakdown={testAttr}
      className={`mt-4 rounded-xl border px-3.5 py-3 text-xs ${
        isError
          ? "border-rose-400/30 bg-rose-500/[0.06]"
          : "border-white/10 bg-white/[0.025]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Step-by-Step Formula
        </span>
        <code className="font-mono text-[11px] sm:text-xs text-[var(--neon-cyan)] break-all">
          {summary}
        </code>
      </div>
      <ol className="space-y-1 text-[var(--text-secondary)]">
        {steps.map((step) => (
          <li
            key={step.label}
            className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-3"
          >
            <span className="text-[var(--text-muted)] shrink-0">{step.label}:</span>
            <span className="font-mono tabular-nums text-[var(--text-primary)] break-words sm:text-right">
              {step.expression}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const inputBaseClass =
  "w-full min-w-0 min-h-11 rounded-xl border border-white/15 bg-[#0b0d1a]/80 px-3 py-2 text-base font-mono tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--neon-cyan)] focus:outline-none focus:ring-2 focus:ring-[var(--neon-cyan)]/25 transition-all";

export default function PercentageCalculatorApp() {
  const [precision, setPrecision] = useState<DecimalPrecision>(2);

  // Mode 1: What is X% of Y?
  const [pOfX, setPOfX] = useState<string>(DEFAULT_INPUTS.percentOf.x);
  const [pOfY, setPOfY] = useState<string>(DEFAULT_INPUTS.percentOf.y);

  // Mode 2: X is what % of Y?
  const [whatX, setWhatX] = useState<string>(DEFAULT_INPUTS.whatPercent.x);
  const [whatY, setWhatY] = useState<string>(DEFAULT_INPUTS.whatPercent.y);

  // Mode 3: Percentage Change (From -> To)
  const [changeFrom, setChangeFrom] = useState<string>(DEFAULT_INPUTS.percentChange.from);
  const [changeTo, setChangeTo] = useState<string>(DEFAULT_INPUTS.percentChange.to);

  // Mode 4: Add / Subtract Percentage
  const [adjAmount, setAdjAmount] = useState<string>(DEFAULT_INPUTS.addSubtract.amount);
  const [adjOp, setAdjOp] = useState<AddSubtractOp>(DEFAULT_INPUTS.addSubtract.op);
  const [adjPercent, setAdjPercent] = useState<string>(DEFAULT_INPUTS.addSubtract.percent);

  // Mode 5: Reverse Percentage
  const [revFinal, setRevFinal] = useState<string>(DEFAULT_INPUTS.reversePercent.finalValue);
  const [revMode, setRevMode] = useState<ReverseMode>(DEFAULT_INPUTS.reversePercent.mode);
  const [revPercent, setRevPercent] = useState<string>(DEFAULT_INPUTS.reversePercent.percent);

  // History & copy states (useSyncExternalStore avoids SSR mismatch and effect setState)
  const history = useSyncExternalStore(
    subscribeHistory,
    readHistorySnapshot,
    getServerHistorySnapshot,
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoLogTimersRef = useRef<Partial<Record<CalculatorMode, ReturnType<typeof setTimeout>>>>({});
  const entryCounterRef = useRef<number>(0);

  // Clean up timers on unmount
  useEffect(() => {
    const timers = autoLogTimersRef.current;
    return () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      for (const t of Object.values(timers)) {
        if (t) clearTimeout(t);
      }
    };
  }, []);

  // Live results (recomputed immediately on every keystroke or precision change)
  const percentOfRes = useMemo(
    () => calculatePercentOf(pOfX, pOfY, precision),
    [pOfX, pOfY, precision],
  );
  const whatPercentRes = useMemo(
    () => calculateWhatPercent(whatX, whatY, precision),
    [whatX, whatY, precision],
  );
  const percentChangeRes = useMemo(
    () => calculatePercentChange(changeFrom, changeTo, precision),
    [changeFrom, changeTo, precision],
  );
  const addSubtractRes = useMemo(
    () => calculateAddSubtract(adjAmount, adjOp, adjPercent, precision),
    [adjAmount, adjOp, adjPercent, precision],
  );
  const reversePercentRes = useMemo(
    () => calculateReversePercent(revFinal, revMode, revPercent, precision),
    [revFinal, revMode, revPercent, precision],
  );

  const recordHistoryNow = useCallback(
    (mode: CalculatorMode, expression: string, result: string, detail?: string) => {
      const pending = autoLogTimersRef.current[mode];
      if (pending) {
        clearTimeout(pending);
        delete autoLogTimersRef.current[mode];
      }
      entryCounterRef.current += 1;
      const entry: HistoryEntry = {
        id: `hist-${Date.now()}-${entryCounterRef.current}`,
        mode,
        modeLabel: MODE_LABELS[mode],
        expression,
        result,
        detail,
        createdAt: Date.now(),
      };
      writeHistorySnapshot(pushHistoryEntry(readHistorySnapshot(), entry, MAX_HISTORY_ITEMS));
    },
    [],
  );

  const scheduleHistoryLog = useCallback(
    (mode: CalculatorMode, expression: string, result: string, detail?: string) => {
      const existing = autoLogTimersRef.current[mode];
      if (existing) clearTimeout(existing);
      autoLogTimersRef.current[mode] = setTimeout(() => {
        delete autoLogTimersRef.current[mode];
        recordHistoryNow(mode, expression, result, detail);
      }, 450);
    },
    [recordHistoryNow],
  );

  const signalUsage = useCallback((mode: CalculatorMode) => {
    track("generate_success", {
      tool_type: "percentage_calculator",
      generator: mode,
    });
  }, []);

  const triggerCopy = useCallback(
    async (
      key: string,
      text: string,
      historyPayload?: { mode: CalculatorMode; expression: string; result: string; detail?: string },
    ) => {
      const ok = await copyText(text);
      if (ok) {
        setCopiedKey(key);
        if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = setTimeout(() => setCopiedKey(null), 1600);
      }
      if (historyPayload) {
        recordHistoryNow(
          historyPayload.mode,
          historyPayload.expression,
          historyPayload.result,
          historyPayload.detail,
        );
        signalUsage(historyPayload.mode);
      }
      track("copy_result", {
        tool_type: "percentage_calculator",
        generator: historyPayload?.mode ?? "history",
      });
    },
    [recordHistoryNow, signalUsage],
  );

  // Input handlers that update state, emit usage signal, and schedule history logging
  const handlePercentOfChange = (nextX: string, nextY: string) => {
    setPOfX(nextX);
    setPOfY(nextY);
    const res = calculatePercentOf(nextX, nextY, precision);
    if (res.ok) {
      signalUsage("percentOf");
      scheduleHistoryLog("percentOf", res.equation, res.formattedValue);
    }
  };

  const handleWhatPercentChange = (nextX: string, nextY: string) => {
    setWhatX(nextX);
    setWhatY(nextY);
    const res = calculateWhatPercent(nextX, nextY, precision);
    if (res.ok) {
      signalUsage("whatPercent");
      scheduleHistoryLog("whatPercent", res.equation, res.formattedPercent);
    }
  };

  const handlePercentChangeInput = (nextFrom: string, nextTo: string) => {
    setChangeFrom(nextFrom);
    setChangeTo(nextTo);
    const res = calculatePercentChange(nextFrom, nextTo, precision);
    if (res.ok) {
      signalUsage("percentChange");
      scheduleHistoryLog(
        "percentChange",
        res.equation,
        res.formattedPercentChange,
        `Diff ${res.formattedDiff}`,
      );
    }
  };

  const handleAddSubtractInput = (
    nextAmount: string,
    nextOp: AddSubtractOp,
    nextPercent: string,
  ) => {
    setAdjAmount(nextAmount);
    setAdjOp(nextOp);
    setAdjPercent(nextPercent);
    const res = calculateAddSubtract(nextAmount, nextOp, nextPercent, precision);
    if (res.ok) {
      signalUsage("addSubtract");
      scheduleHistoryLog(
        "addSubtract",
        res.equation,
        res.formattedFinalValue,
        `Adj ${res.formattedAdjustment}`,
      );
    }
  };

  const handleReverseInput = (
    nextFinal: string,
    nextMode: ReverseMode,
    nextPercent: string,
  ) => {
    setRevFinal(nextFinal);
    setRevMode(nextMode);
    setRevPercent(nextPercent);
    const res = calculateReversePercent(nextFinal, nextMode, nextPercent, precision);
    if (res.ok) {
      signalUsage("reversePercent");
      scheduleHistoryLog(
        "reversePercent",
        res.equation,
        res.formattedOriginalValue,
        `Diff ${res.formattedDifference}`,
      );
    }
  };

  const handleResetDefaults = () => {
    setPOfX(DEFAULT_INPUTS.percentOf.x);
    setPOfY(DEFAULT_INPUTS.percentOf.y);
    setWhatX(DEFAULT_INPUTS.whatPercent.x);
    setWhatY(DEFAULT_INPUTS.whatPercent.y);
    setChangeFrom(DEFAULT_INPUTS.percentChange.from);
    setChangeTo(DEFAULT_INPUTS.percentChange.to);
    setAdjAmount(DEFAULT_INPUTS.addSubtract.amount);
    setAdjOp(DEFAULT_INPUTS.addSubtract.op);
    setAdjPercent(DEFAULT_INPUTS.addSubtract.percent);
    setRevFinal(DEFAULT_INPUTS.reversePercent.finalValue);
    setRevMode(DEFAULT_INPUTS.reversePercent.mode);
    setRevPercent(DEFAULT_INPUTS.reversePercent.percent);
  };

  return (
    <section
      className="max-w-3xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-percentage-calculator-app
    >
      {/* Global Controls Toolbar: Quick Jump + Decimal Precision + Reset */}
      <div className="glass-card p-4 border-[var(--neon-cyan)]/25">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              Decimals:
            </span>
            <div
              className="inline-flex rounded-full border border-white/10 bg-white/[0.03] p-0.5"
              role="group"
              aria-label="Decimal precision"
            >
              <button
                type="button"
                data-precision-toggle="2"
                aria-pressed={precision === 2}
                onClick={() => setPrecision(2)}
                className={`min-h-9 px-3 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
                  precision === 2
                    ? "bg-[rgba(0,229,255,0.18)] text-[var(--neon-cyan)] shadow-[0_0_12px_rgba(0,229,255,0.18)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                2 (.00)
              </button>
              <button
                type="button"
                data-precision-toggle="4"
                aria-pressed={precision === 4}
                onClick={() => setPrecision(4)}
                className={`min-h-9 px-3 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
                  precision === 4
                    ? "bg-[rgba(0,229,255,0.18)] text-[var(--neon-cyan)] shadow-[0_0_12px_rgba(0,229,255,0.18)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                4 (.0000)
              </button>
            </div>
          </div>

          <button
            type="button"
            data-reset-defaults
            onClick={handleResetDefaults}
            className="min-h-9 px-3 rounded-full text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--neon-cyan)] transition-all cursor-pointer"
          >
            ↺ Reset Examples
          </button>
        </div>

        {/* Quick-Jump Pills */}
        <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-white/[0.08]">
          {QUICK_JUMP_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] transition-colors"
            >
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[rgba(0,229,255,0.15)] text-[10px] font-bold text-[var(--neon-cyan)]">
                {item.num}
              </span>
              {item.label}
            </a>
          ))}
        </div>
      </div>

      {/* ====================================================================
          CARD 1: What is X% of Y?
         ==================================================================== */}
      <article
        id="calc-percent-of"
        data-calc-card="percentOf"
        className="glass-card p-5 sm:p-6 border-[var(--neon-cyan)]/20 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[rgba(0,229,255,0.15)] border border-[var(--neon-cyan)]/35 text-xs font-mono font-bold text-[var(--neon-cyan)]">
              01
            </span>
            <h2
              className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              What is X% of Y?
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["10", "15", "20", "25"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handlePercentOfChange(preset, pOfY)}
                className="px-2.5 py-1 rounded-full text-[11px] font-mono border border-white/10 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] cursor-pointer transition-colors"
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
          <div>
            <label
              htmlFor="pof-x"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
            >
              Percentage (X%)
            </label>
            <div className="relative">
              <input
                id="pof-x"
                data-input="percentOf-x"
                type="text"
                inputMode="decimal"
                value={pOfX}
                onChange={(e) => handlePercentOfChange(e.target.value, pOfY)}
                placeholder="15"
                className={`${inputBaseClass} pr-8`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--text-muted)]"
              >
                %
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="pof-y"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
            >
              Base Value (Y)
            </label>
            <input
              id="pof-y"
              data-input="percentOf-y"
              type="text"
              inputMode="decimal"
              value={pOfY}
              onChange={(e) => handlePercentOfChange(pOfX, e.target.value)}
              placeholder="240"
              className={inputBaseClass}
            />
          </div>

          <div className="sm:min-w-[150px] rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-4 py-2.5 text-center sm:text-right">
            <span className="block text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Result
            </span>
            <output
              data-result="percentOf"
              htmlFor="pof-x pof-y"
              className={`block font-mono tabular-nums text-2xl font-extrabold leading-tight break-all ${
                percentOfRes.ok ? "text-[var(--neon-cyan)]" : "text-rose-300 text-sm pt-1"
              }`}
            >
              {percentOfRes.ok ? percentOfRes.formattedValue : "—"}
            </output>
          </div>
        </div>

        {!percentOfRes.ok && (
          <p data-error="percentOf" role="alert" className="mt-2.5 text-xs text-rose-300">
            {percentOfRes.error}
          </p>
        )}

        <FormulaBreakdown
          testAttr="percentOf"
          summary={percentOfRes.formulaSummary}
          steps={percentOfRes.steps}
          isError={!percentOfRes.ok}
        />

        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            data-save="percentOf"
            disabled={!percentOfRes.ok}
            onClick={() => {
              if (!percentOfRes.ok) return;
              recordHistoryNow("percentOf", percentOfRes.equation, percentOfRes.formattedValue);
              signalUsage("percentOf");
            }}
            className="min-h-9 px-3 rounded-lg text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--neon-cyan)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            + Save to History
          </button>
          <button
            type="button"
            data-copy="percentOf"
            disabled={!percentOfRes.ok}
            onClick={() => {
              if (!percentOfRes.ok) return;
              void triggerCopy("percentOf", percentOfRes.copyText, {
                mode: "percentOf",
                expression: percentOfRes.equation,
                result: percentOfRes.formattedValue,
              });
            }}
            className="min-h-9 px-3.5 rounded-lg text-xs font-semibold bg-[rgba(0,229,255,0.16)] border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.24)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            {copiedKey === "percentOf" ? "✓ Copied" : "Copy Result"}
          </button>
        </div>
      </article>

      {/* ====================================================================
          CARD 2: X is what % of Y?
         ==================================================================== */}
      <article
        id="calc-what-percent"
        data-calc-card="whatPercent"
        className="glass-card p-5 sm:p-6 border-[var(--neon-cyan)]/20 scroll-mt-20"
      >
        <div className="flex items-center gap-2.5 mb-4">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[rgba(0,229,255,0.15)] border border-[var(--neon-cyan)]/35 text-xs font-mono font-bold text-[var(--neon-cyan)]">
            02
          </span>
          <h2
            className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            X is what % of Y?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
          <div>
            <label
              htmlFor="what-x"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
            >
              Part Value (X)
            </label>
            <input
              id="what-x"
              data-input="whatPercent-x"
              type="text"
              inputMode="decimal"
              value={whatX}
              onChange={(e) => handleWhatPercentChange(e.target.value, whatY)}
              placeholder="45"
              className={inputBaseClass}
            />
          </div>

          <div>
            <label
              htmlFor="what-y"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
            >
              Whole / Total (Y)
            </label>
            <input
              id="what-y"
              data-input="whatPercent-y"
              type="text"
              inputMode="decimal"
              value={whatY}
              onChange={(e) => handleWhatPercentChange(whatX, e.target.value)}
              placeholder="180"
              className={inputBaseClass}
            />
          </div>

          <div className="sm:min-w-[150px] rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-4 py-2.5 text-center sm:text-right">
            <span className="block text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Percentage
            </span>
            <output
              data-result="whatPercent"
              htmlFor="what-x what-y"
              className={`block font-mono tabular-nums text-2xl font-extrabold leading-tight break-all ${
                whatPercentRes.ok ? "text-[var(--neon-cyan)]" : "text-rose-300 text-sm pt-1"
              }`}
            >
              {whatPercentRes.ok ? whatPercentRes.formattedPercent : "—"}
            </output>
          </div>
        </div>

        {!whatPercentRes.ok && (
          <p data-error="whatPercent" role="alert" className="mt-2.5 text-xs text-rose-300">
            {whatPercentRes.error}
          </p>
        )}

        <FormulaBreakdown
          testAttr="whatPercent"
          summary={whatPercentRes.formulaSummary}
          steps={whatPercentRes.steps}
          isError={!whatPercentRes.ok}
        />

        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            data-save="whatPercent"
            disabled={!whatPercentRes.ok}
            onClick={() => {
              if (!whatPercentRes.ok) return;
              recordHistoryNow("whatPercent", whatPercentRes.equation, whatPercentRes.formattedPercent);
              signalUsage("whatPercent");
            }}
            className="min-h-9 px-3 rounded-lg text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--neon-cyan)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            + Save to History
          </button>
          <button
            type="button"
            data-copy="whatPercent"
            disabled={!whatPercentRes.ok}
            onClick={() => {
              if (!whatPercentRes.ok) return;
              void triggerCopy("whatPercent", whatPercentRes.copyText, {
                mode: "whatPercent",
                expression: whatPercentRes.equation,
                result: whatPercentRes.formattedPercent,
              });
            }}
            className="min-h-9 px-3.5 rounded-lg text-xs font-semibold bg-[rgba(0,229,255,0.16)] border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.24)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            {copiedKey === "whatPercent" ? "✓ Copied" : "Copy Result"}
          </button>
        </div>
      </article>

      {/* ====================================================================
          CARD 3: Percentage Change (Increase / Decrease)
         ==================================================================== */}
      <article
        id="calc-percent-change"
        data-calc-card="percentChange"
        className="glass-card p-5 sm:p-6 border-[var(--neon-cyan)]/20 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[rgba(0,229,255,0.15)] border border-[var(--neon-cyan)]/35 text-xs font-mono font-bold text-[var(--neon-cyan)]">
              03
            </span>
            <h2
              className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Percentage Change (Increase / Decrease)
            </h2>
          </div>

          <button
            type="button"
            data-swap-change
            onClick={() => handlePercentChangeInput(changeTo, changeFrom)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--neon-cyan)] cursor-pointer transition-colors"
          >
            ⇄ Swap
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
          <div>
            <label
              htmlFor="chg-from"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
            >
              Initial Value (From X)
            </label>
            <input
              id="chg-from"
              data-input="percentChange-from"
              type="text"
              inputMode="decimal"
              value={changeFrom}
              onChange={(e) => handlePercentChangeInput(e.target.value, changeTo)}
              placeholder="120"
              className={inputBaseClass}
            />
          </div>

          <div>
            <label
              htmlFor="chg-to"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
            >
              New Value (To Y)
            </label>
            <input
              id="chg-to"
              data-input="percentChange-to"
              type="text"
              inputMode="decimal"
              value={changeTo}
              onChange={(e) => handlePercentChangeInput(changeFrom, e.target.value)}
              placeholder="150"
              className={inputBaseClass}
            />
          </div>

          <div
            className={`sm:min-w-[175px] rounded-xl border px-4 py-2.5 text-center sm:text-right ${
              percentChangeRes.ok && percentChangeRes.direction === "increase"
                ? "border-emerald-400/40 bg-emerald-500/10"
                : percentChangeRes.ok && percentChangeRes.direction === "decrease"
                  ? "border-rose-400/40 bg-rose-500/10"
                  : "border-white/15 bg-white/[0.04]"
            }`}
          >
            <div className="flex items-center justify-center sm:justify-end gap-1.5 mb-0.5">
              {percentChangeRes.ok ? (
                <span
                  data-change-badge={percentChangeRes.direction}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    percentChangeRes.direction === "increase"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : percentChangeRes.direction === "decrease"
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-white/10 text-[var(--text-muted)]"
                  }`}
                >
                  {percentChangeRes.direction === "increase"
                    ? "▲ Increase"
                    : percentChangeRes.direction === "decrease"
                      ? "▼ Decrease"
                      : "• No Change"}
                </span>
              ) : (
                <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  % Change
                </span>
              )}
            </div>
            <output
              data-result="percentChange"
              htmlFor="chg-from chg-to"
              className={`block font-mono tabular-nums text-2xl font-extrabold leading-tight break-all ${
                percentChangeRes.ok && percentChangeRes.direction === "increase"
                  ? "text-emerald-300"
                  : percentChangeRes.ok && percentChangeRes.direction === "decrease"
                    ? "text-rose-300"
                    : "text-[var(--text-primary)]"
              }`}
            >
              {percentChangeRes.ok ? percentChangeRes.formattedPercentChange : "—"}
            </output>
            {percentChangeRes.ok && (
              <span
                data-result-diff="percentChange"
                className="block text-[11px] font-mono tabular-nums text-[var(--text-secondary)] mt-0.5"
              >
                Diff: {percentChangeRes.formattedDiff}
              </span>
            )}
          </div>
        </div>

        {!percentChangeRes.ok && (
          <p data-error="percentChange" role="alert" className="mt-2.5 text-xs text-rose-300">
            {percentChangeRes.error}
          </p>
        )}

        <FormulaBreakdown
          testAttr="percentChange"
          summary={percentChangeRes.formulaSummary}
          steps={percentChangeRes.steps}
          isError={!percentChangeRes.ok}
        />

        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            data-save="percentChange"
            disabled={!percentChangeRes.ok}
            onClick={() => {
              if (!percentChangeRes.ok) return;
              recordHistoryNow(
                "percentChange",
                percentChangeRes.equation,
                percentChangeRes.formattedPercentChange,
                `Diff ${percentChangeRes.formattedDiff}`,
              );
              signalUsage("percentChange");
            }}
            className="min-h-9 px-3 rounded-lg text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--neon-cyan)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            + Save to History
          </button>
          <button
            type="button"
            data-copy="percentChange"
            disabled={!percentChangeRes.ok}
            onClick={() => {
              if (!percentChangeRes.ok) return;
              void triggerCopy("percentChange", percentChangeRes.copyText, {
                mode: "percentChange",
                expression: percentChangeRes.equation,
                result: percentChangeRes.formattedPercentChange,
                detail: `Diff ${percentChangeRes.formattedDiff}`,
              });
            }}
            className="min-h-9 px-3.5 rounded-lg text-xs font-semibold bg-[rgba(0,229,255,0.16)] border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.24)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            {copiedKey === "percentChange" ? "✓ Copied" : "Copy Result"}
          </button>
        </div>
      </article>

      {/* ====================================================================
          CARD 4: Add / Subtract Percentage (Discount, Tax & Tip)
         ==================================================================== */}
      <article
        id="calc-add-subtract"
        data-calc-card="addSubtract"
        className="glass-card p-5 sm:p-6 border-[var(--neon-cyan)]/20 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[rgba(0,229,255,0.15)] border border-[var(--neon-cyan)]/35 text-xs font-mono font-bold text-[var(--neon-cyan)]">
              04
            </span>
            <h2
              className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Add / Subtract Percentage (Discount, Tax &amp; Tip)
            </h2>
          </div>
        </div>

        {/* Operation Segmented Toggle + Quick Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div
            className="inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-0.5"
            role="group"
            aria-label="Add or subtract percentage"
          >
            <button
              type="button"
              data-addsub-op="subtract"
              aria-pressed={adjOp === "subtract"}
              onClick={() => handleAddSubtractInput(adjAmount, "subtract", adjPercent)}
              className={`min-h-9 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                adjOp === "subtract"
                  ? "bg-rose-500/20 text-rose-200 border border-rose-400/35"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              − Subtract % (Discount)
            </button>
            <button
              type="button"
              data-addsub-op="add"
              aria-pressed={adjOp === "add"}
              onClick={() => handleAddSubtractInput(adjAmount, "add", adjPercent)}
              className={`min-h-9 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                adjOp === "add"
                  ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/35"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              + Add % (Tax / Tip)
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { label: "−20% Off", op: "subtract" as const, pct: "20" },
                { label: "−30% Off", op: "subtract" as const, pct: "30" },
                { label: "+8.25% Tax", op: "add" as const, pct: "8.25" },
                { label: "+18% Tip", op: "add" as const, pct: "18" },
                { label: "+20% Tip", op: "add" as const, pct: "20" },
              ] as const
            ).map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleAddSubtractInput(adjAmount, preset.op, preset.pct)}
                className="px-2.5 py-1 rounded-full text-[11px] font-mono border border-white/10 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] cursor-pointer transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
          <div>
            <label
              htmlFor="adj-amount"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
            >
              Base Price / Amount
            </label>
            <input
              id="adj-amount"
              data-input="addSubtract-amount"
              type="text"
              inputMode="decimal"
              value={adjAmount}
              onChange={(e) => handleAddSubtractInput(e.target.value, adjOp, adjPercent)}
              placeholder="80"
              className={inputBaseClass}
            />
          </div>

          <div>
            <label
              htmlFor="adj-percent"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
            >
              {adjOp === "subtract" ? "Discount %" : "Tax / Tip / Markup %"}
            </label>
            <div className="relative">
              <input
                id="adj-percent"
                data-input="addSubtract-percent"
                type="text"
                inputMode="decimal"
                value={adjPercent}
                onChange={(e) => handleAddSubtractInput(adjAmount, adjOp, e.target.value)}
                placeholder="20"
                className={`${inputBaseClass} pr-8`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--text-muted)]"
              >
                %
              </span>
            </div>
          </div>

          <div className="sm:min-w-[175px] rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-4 py-2.5 text-center sm:text-right">
            <span className="block text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Final Value
            </span>
            <output
              data-result="addSubtract"
              htmlFor="adj-amount adj-percent"
              className={`block font-mono tabular-nums text-2xl font-extrabold leading-tight break-all ${
                addSubtractRes.ok ? "text-[var(--neon-cyan)]" : "text-rose-300 text-sm pt-1"
              }`}
            >
              {addSubtractRes.ok ? addSubtractRes.formattedFinalValue : "—"}
            </output>
            {addSubtractRes.ok && (
              <span
                data-result-adj="addSubtract"
                className={`block text-[11px] font-mono tabular-nums mt-0.5 ${
                  adjOp === "subtract" ? "text-rose-300" : "text-emerald-300"
                }`}
              >
                {adjOp === "subtract" ? "Saved" : "Added"}: {addSubtractRes.formattedAdjustment}
              </span>
            )}
          </div>
        </div>

        {!addSubtractRes.ok && (
          <p data-error="addSubtract" role="alert" className="mt-2.5 text-xs text-rose-300">
            {addSubtractRes.error}
          </p>
        )}

        <FormulaBreakdown
          testAttr="addSubtract"
          summary={addSubtractRes.formulaSummary}
          steps={addSubtractRes.steps}
          isError={!addSubtractRes.ok}
        />

        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            data-save="addSubtract"
            disabled={!addSubtractRes.ok}
            onClick={() => {
              if (!addSubtractRes.ok) return;
              recordHistoryNow(
                "addSubtract",
                addSubtractRes.equation,
                addSubtractRes.formattedFinalValue,
                `Adj ${addSubtractRes.formattedAdjustment}`,
              );
              signalUsage("addSubtract");
            }}
            className="min-h-9 px-3 rounded-lg text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--neon-cyan)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            + Save to History
          </button>
          <button
            type="button"
            data-copy="addSubtract"
            disabled={!addSubtractRes.ok}
            onClick={() => {
              if (!addSubtractRes.ok) return;
              void triggerCopy("addSubtract", addSubtractRes.copyText, {
                mode: "addSubtract",
                expression: addSubtractRes.equation,
                result: addSubtractRes.formattedFinalValue,
                detail: `Adj ${addSubtractRes.formattedAdjustment}`,
              });
            }}
            className="min-h-9 px-3.5 rounded-lg text-xs font-semibold bg-[rgba(0,229,255,0.16)] border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.24)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            {copiedKey === "addSubtract" ? "✓ Copied" : "Copy Result"}
          </button>
        </div>
      </article>

      {/* ====================================================================
          CARD 5: Reverse Percentage (Find Original Price Before Tax/Discount)
         ==================================================================== */}
      <article
        id="calc-reverse-percent"
        data-calc-card="reversePercent"
        className="glass-card p-5 sm:p-6 border-[var(--neon-pink)]/25 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[rgba(255,46,147,0.15)] border border-[var(--neon-pink)]/35 text-xs font-mono font-bold text-[var(--neon-pink)]">
              05
            </span>
            <h2
              className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Reverse Percentage (Find Original Value)
            </h2>
          </div>
        </div>

        {/* Mode Segmented Toggle + Quick Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div
            className="inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-0.5"
            role="group"
            aria-label="Reverse percentage direction"
          >
            <button
              type="button"
              data-reverse-mode="afterAdd"
              aria-pressed={revMode === "afterAdd"}
              onClick={() => handleReverseInput(revFinal, "afterAdd", revPercent)}
              className={`min-h-9 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                revMode === "afterAdd"
                  ? "bg-[rgba(255,46,147,0.18)] text-[var(--neon-pink)] border border-[var(--neon-pink)]/35"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              After +X% (Tax / Increase)
            </button>
            <button
              type="button"
              data-reverse-mode="afterSubtract"
              aria-pressed={revMode === "afterSubtract"}
              onClick={() => handleReverseInput(revFinal, "afterSubtract", revPercent)}
              className={`min-h-9 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                revMode === "afterSubtract"
                  ? "bg-[rgba(255,46,147,0.18)] text-[var(--neon-pink)] border border-[var(--neon-pink)]/35"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              After −X% (Discount)
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { label: "Incl. 10% Tax", mode: "afterAdd" as const, pct: "10" },
                { label: "Incl. 20% VAT", mode: "afterAdd" as const, pct: "20" },
                { label: "After 20% Off", mode: "afterSubtract" as const, pct: "20" },
              ] as const
            ).map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleReverseInput(revFinal, preset.mode, preset.pct)}
                className="px-2.5 py-1 rounded-full text-[11px] font-mono border border-white/10 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/45 hover:text-[var(--neon-pink)] cursor-pointer transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
          <div>
            <label
              htmlFor="rev-final"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
            >
              Final Value (After %)
            </label>
            <input
              id="rev-final"
              data-input="reversePercent-final"
              type="text"
              inputMode="decimal"
              value={revFinal}
              onChange={(e) => handleReverseInput(e.target.value, revMode, revPercent)}
              placeholder="110"
              className={inputBaseClass}
            />
          </div>

          <div>
            <label
              htmlFor="rev-percent"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
            >
              {revMode === "afterAdd" ? "Included Tax / Markup %" : "Applied Discount %"}
            </label>
            <div className="relative">
              <input
                id="rev-percent"
                data-input="reversePercent-percent"
                type="text"
                inputMode="decimal"
                value={revPercent}
                onChange={(e) => handleReverseInput(revFinal, revMode, e.target.value)}
                placeholder="10"
                className={`${inputBaseClass} pr-8`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--text-muted)]"
              >
                %
              </span>
            </div>
          </div>

          <div className="sm:min-w-[175px] rounded-xl border border-[var(--neon-pink)]/35 bg-[rgba(255,46,147,0.08)] px-4 py-2.5 text-center sm:text-right">
            <span className="block text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Original Value
            </span>
            <output
              data-result="reversePercent"
              htmlFor="rev-final rev-percent"
              className={`block font-mono tabular-nums text-2xl font-extrabold leading-tight break-all ${
                reversePercentRes.ok ? "text-[var(--neon-pink)]" : "text-rose-300 text-sm pt-1"
              }`}
            >
              {reversePercentRes.ok ? reversePercentRes.formattedOriginalValue : "—"}
            </output>
            {reversePercentRes.ok && (
              <span
                data-result-diff="reversePercent"
                className="block text-[11px] font-mono tabular-nums text-[var(--text-secondary)] mt-0.5"
              >
                {revMode === "afterAdd" ? "Tax / Added" : "Discount"}:{" "}
                {reversePercentRes.formattedDifference}
              </span>
            )}
          </div>
        </div>

        {!reversePercentRes.ok && (
          <p data-error="reversePercent" role="alert" className="mt-2.5 text-xs text-rose-300">
            {reversePercentRes.error}
          </p>
        )}

        <FormulaBreakdown
          testAttr="reversePercent"
          summary={reversePercentRes.formulaSummary}
          steps={reversePercentRes.steps}
          isError={!reversePercentRes.ok}
        />

        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            data-save="reversePercent"
            disabled={!reversePercentRes.ok}
            onClick={() => {
              if (!reversePercentRes.ok) return;
              recordHistoryNow(
                "reversePercent",
                reversePercentRes.equation,
                reversePercentRes.formattedOriginalValue,
                `Diff ${reversePercentRes.formattedDifference}`,
              );
              signalUsage("reversePercent");
            }}
            className="min-h-9 px-3 rounded-lg text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/45 hover:text-[var(--neon-pink)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            + Save to History
          </button>
          <button
            type="button"
            data-copy="reversePercent"
            disabled={!reversePercentRes.ok}
            onClick={() => {
              if (!reversePercentRes.ok) return;
              void triggerCopy("reversePercent", reversePercentRes.copyText, {
                mode: "reversePercent",
                expression: reversePercentRes.equation,
                result: reversePercentRes.formattedOriginalValue,
                detail: `Diff ${reversePercentRes.formattedDifference}`,
              });
            }}
            className="min-h-9 px-3.5 rounded-lg text-xs font-semibold bg-[rgba(255,46,147,0.16)] border border-[var(--neon-pink)]/40 text-[var(--neon-pink)] hover:bg-[rgba(255,46,147,0.24)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            {copiedKey === "reversePercent" ? "✓ Copied" : "Copy Result"}
          </button>
        </div>
      </article>

      {/* ====================================================================
          RECENT CALCULATIONS HISTORY (Max 15 Items)
         ==================================================================== */}
      <div
        data-percentage-history
        className="glass-card p-5 sm:p-6 border-white/15"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2
              className="text-base font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Recent Calculations History
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Automatically logs your latest calculations (up to {MAX_HISTORY_ITEMS} entries) for quick comparison.
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              data-clear-history
              onClick={() => writeHistorySnapshot(EMPTY_HISTORY)}
              className="min-h-9 px-3 rounded-lg text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-muted)] hover:border-rose-400/40 hover:text-rose-300 cursor-pointer transition-colors"
            >
              Clear History ({history.length})
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p
            data-history-empty
            className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-5 text-center text-xs text-[var(--text-muted)]"
          >
            Edit any calculator above or click <strong>+ Save to History</strong> /{" "}
            <strong>Copy Result</strong> to log calculations here.
          </p>
        ) : (
          <ul data-history-list className="space-y-2">
            {history.map((item) => (
              <li
                key={item.id}
                data-history-item
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="shrink-0 rounded-md bg-[rgba(0,229,255,0.12)] border border-[var(--neon-cyan)]/25 px-2 py-0.5 text-[10px] font-semibold text-[var(--neon-cyan)]">
                    {item.modeLabel}
                  </span>
                  <span className="font-mono text-[var(--text-secondary)] break-all">
                    {item.expression}
                  </span>
                  <span className="text-[var(--text-muted)]">=</span>
                  <strong className="font-mono tabular-nums text-sm text-[var(--text-primary)] break-all">
                    {item.result}
                  </strong>
                  {item.detail && (
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      ({item.detail})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                  <button
                    type="button"
                    aria-label={`Copy ${item.expression} = ${item.result}`}
                    onClick={() =>
                      void triggerCopy(item.id, `${item.expression} = ${item.result}`)
                    }
                    className="min-h-8 px-2.5 rounded-lg text-[11px] font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] cursor-pointer transition-colors"
                  >
                    {copiedKey === item.id ? "✓" : "Copy"}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.expression} from history`}
                    onClick={() =>
                      writeHistorySnapshot(removeHistoryEntry(readHistorySnapshot(), item.id))
                    }
                    className="min-h-8 px-2 rounded-lg text-[11px] font-semibold border border-white/10 bg-white/[0.02] text-[var(--text-muted)] hover:border-rose-400/40 hover:text-rose-300 cursor-pointer transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

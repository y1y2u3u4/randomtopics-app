"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { createRng, newSeed } from "@/lib/randomGenerators";
import {
  drawNumbers,
  formatExcludedIntervals,
  formatNumberDrawCsv,
  MAX_NUMBERS,
  parseExcludedNumbers,
  summarizeNumberPool,
} from "@/lib/generators/picker";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderNumberDrawCardBlob } from "@/lib/toy/shareCard";
import { typingTarget, usePreset } from "./QuickSet";

interface Preset { id: string; label: string; min: number; max: number; n?: number; unique?: boolean; sorted?: boolean }
const PRESETS: Preset[] = [
  { id: "1-2", label: "1 or 2", min: 1, max: 2 },
  { id: "1-3", label: "1–3", min: 1, max: 3 },
  { id: "1-10", label: "1–10", min: 1, max: 10 },
  { id: "1-100", label: "1–100", min: 1, max: 100 },
  { id: "1-1000", label: "1–1000", min: 1, max: 1000 },
  { id: "dice", label: "Dice 🎲", min: 1, max: 6 },
  { id: "lottery", label: "Lottery 6/49", min: 1, max: 49, n: 6, unique: true, sorted: true },
];
const GENERATOR_PRESETS: Preset[] = [
  { id: "1-10", label: "1–10", min: 1, max: 10 },
  { id: "1-100", label: "1–100", min: 1, max: 100 },
  { id: "0-9", label: "0–9", min: 0, max: 9 },
  { id: "1-1000", label: "1–1000", min: 1, max: 1000 },
  { id: "1-1000000", label: "1–1,000,000", min: 1, max: 1000000 },
  { id: "1-2", label: "Coin 1–2", min: 1, max: 2 },
  { id: "1-3", label: "1–3", min: 1, max: 3 },
  { id: "dice", label: "d6", min: 1, max: 6 },
  { id: "d20", label: "d20", min: 1, max: 20 },
  { id: "lottery", label: "Lottery 6/49", min: 1, max: 49, n: 6, unique: true, sorted: true },
];
/** Only reachable from in-page QuickSet buttons (not shown in the chip row), e.g. "Random 0–1000" (GSC 2026-11-20). */
const SECTION_PRESETS: Preset[] = [
  { id: "0-1000", label: "0–1000", min: 0, max: 1000 },
];
const ALL_PRESETS = [...PRESETS, ...GENERATOR_PRESETS.filter((g) => !PRESETS.some((p) => p.id === g.id)), ...SECTION_PRESETS];
const fmt = (n: number) => n.toLocaleString("en-US");
const parseStrictInt = (v: string) => (/^-?\d+$/.test(v) ? Number(v) : NaN);
const REEL_MS = 380;

function downloadCsv(csv: string, filename: string) {
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** `variant="generator"` powers /random-number-generator: same engine, more presets, its own analytics name. */
export default function NumberRandomizer({ variant = "randomizer" }: { variant?: "randomizer" | "generator" }) {
  const presets = variant === "generator" ? GENERATOR_PRESETS : PRESETS;
  const pageId = variant === "generator" ? "random_number_generator" : "number_randomizer";
  const playNextRoute = variant === "generator" ? "/random-number-generator" : "/number-randomizer";
  const ev = useMemo(() => ({ tool_type: pageId, locale: "en" }), [pageId]);
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("100");
  const [count, setCount] = useState("1");
  const [excludeInput, setExcludeInput] = useState("");
  const [unique, setUnique] = useState(true);
  const [sorted, setSorted] = useState(false);
  const [across, setAcross] = useState(false);
  const [result, setResult] = useState<number[]>([]);
  const [rollingPreview, setRollingPreview] = useState<number[] | null>(null);
  const [drawCount, setDrawCount] = useState(0);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<number[][]>([]);
  const [flash, setFlash] = useState("");
  const [note, setNote] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  // Numbers already shown for the current range when "Don't repeat across clicks" is on.
  const seen = useRef<{ key: string; set: Set<number> }>({ key: "", set: new Set() });
  const rafRef = useRef<number>(0);

  const cancelReel = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelReel, [cancelReel]);

  const parsedExclusions = useMemo(() => parseExcludedNumbers(excludeInput), [excludeInput]);
  const poolSummary = useMemo(
    () => summarizeNumberPool(parseStrictInt(min), parseStrictInt(max), parsedExclusions.intervals),
    [min, max, parsedExclusions.intervals],
  );

  // Restore a shared setup or result (?min=1&max=100&n=5&u=0&ex=4,10-25&r=7,12) after hydration.
  useEffect(() => {
    const restore = () => {
      const q = new URLSearchParams(window.location.search);
      const num = (k: string) => (q.get(k) && /^-?\d{1,10}$/.test(q.get(k) as string) ? (q.get(k) as string) : null);
      if (num("min")) setMin(num("min") as string);
      if (num("max")) setMax(num("max") as string);
      if (num("n")) setCount(num("n") as string);
      if (q.get("u") === "0") setUnique(false);
      const ex = q.get("ex");
      if (ex) setExcludeInput(ex.slice(0, 500));
      const r = (q.get("r") ?? "").split(",").filter((x) => /^-?\d{1,10}$/.test(x)).slice(0, 50).map(Number);
      if (r.length) {
        setResult(r);
        setHistory([r]);
        setDrawCount(1);
      }
    };
    void Promise.resolve().then(restore);
  }, []);

  const animateDrum = useCallback(
    (loNum: number, hiNum: number, targetLen: number) => {
      cancelReel();
      if (prefersReducedMotion() || typeof window === "undefined") {
        setRollingPreview(null);
        playToyFlip();
        return;
      }
      const lo = Math.min(loNum, hiNum);
      const hi = Math.max(loNum, hiNum);
      const span = Math.max(1, hi - lo + 1);
      const previewLen = Math.min(targetLen, 12);
      const start = performance.now();
      let lastTick = 0;

      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / REEL_MS);
        if (raw < 1) {
          // Mechanical decelerating cadence (38ms -> 86ms)
          const interval = 38 + raw * 48;
          if (now - lastTick >= interval) {
            lastTick = now;
            const fake: number[] = [];
            for (let i = 0; i < previewLen; i++) {
              fake.push(lo + Math.floor(Math.random() * span));
            }
            setRollingPreview(fake);
            playToyTick(raw);
          }
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          setRollingPreview(null);
          playToyWin();
          launchToyConfetti({
            originX: 0.5,
            originY: 0.36,
            count: targetLen === 1 ? 46 : 36,
            colors: variant === "generator"
              ? ["#ffe234", "#00e5ff", "#ff2d78", "#00ff88"]
              : ["#00e5ff", "#ff2d78", "#ffe234", "#b14eff"],
          });
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelReel, variant],
  );

  type Run = { min: string; max: string; n: string; unique: boolean; sorted: boolean; exclude?: string };
  const generate = (o: Partial<Run> = {}, source = "button") => {
    playToyClick();
    const lo = o.min ?? min, hi = o.max ?? max, n = o.n ?? count, uq = o.unique ?? unique, so = o.sorted ?? sorted;
    const a = parseStrictInt(lo), b = parseStrictInt(hi), want = parseStrictInt(n);
    const activeExcl = o.exclude !== undefined ? parseExcludedNumbers(o.exclude) : parsedExclusions;
    const summary = summarizeNumberPool(a, b, activeExcl.intervals);
    let draw: { numbers: number[]; error?: string };
    setNote("");
    setCardMsg("");
    if (across && summary.valid && summary.remainingCount <= 20000 && Number.isInteger(want) && want >= 1 && want <= MAX_NUMBERS) {
      if (summary.remainingCount === 0) {
        draw = { numbers: [], error: "No valid numbers left in this range. Clear or adjust your excluded numbers." };
      } else if (want > summary.remainingCount) {
        draw = drawNumbers(a, b, want, true, createRng(newSeed()), activeExcl.intervals);
      } else {
        // Draw from valid numbers not yet shown for this range; start over once they run out.
        const exclSig = formatExcludedIntervals(activeExcl.intervals);
        const key = `${summary.min}:${summary.max}:${exclSig}`;
        if (seen.current.key !== key) seen.current = { key, set: new Set() };
        const validPool: number[] = [];
        for (const [s, e] of summary.validIntervals) {
          for (let x = s; x <= e; x++) validPool.push(x);
        }
        let pool = validPool.filter((x) => !seen.current.set.has(x));
        if (pool.length < want) {
          seen.current.set.clear();
          pool = validPool;
          setNote(
            summary.excludedInRange > 0
              ? "Every remaining valid number has been shown, so the pool was refilled."
              : "Every number in this range has been shown, so the pool was refilled.",
          );
        }
        const idx = drawNumbers(0, pool.length - 1, want, true, createRng(newSeed()));
        draw = idx.error ? idx : { numbers: idx.numbers.map((i) => pool[i]) };
        draw.numbers.forEach((x) => seen.current.set.add(x));
      }
    } else {
      draw = drawNumbers(a, b, want, uq, createRng(newSeed()), activeExcl.intervals);
    }
    if (draw.error) {
      cancelReel();
      setRollingPreview(null);
      setError(draw.error);
      setResult([]);
      return;
    }
    setError("");
    const numbers = so ? [...draw.numbers].sort((x, y) => x - y) : draw.numbers;
    setResult(numbers);
    setDrawCount((c) => c + 1);
    setHistory((h) => [numbers, ...h].slice(0, 12));
    animateDrum(a, b, numbers.length);
    const params = new URLSearchParams({ min: lo, max: hi, n });
    if (!uq) params.set("u", "0");
    if (activeExcl.intervals.length > 0) {
      const compact = formatExcludedIntervals(activeExcl.intervals);
      if (compact.length <= 200) params.set("ex", compact);
    }
    if (numbers.length <= 50) params.set("r", numbers.join(","));
    window.history.replaceState(null, "", `${window.location.pathname}?${params}`);
    track("generate_success", {
      ...ev,
      result_count: numbers.length,
      unique: uq,
      range: Math.abs(b - a) + 1,
      excluded_count: summary.valid ? summary.excludedInRange : 0,
    });
    track(`${pageId}_use`, { ...ev, result_count: numbers.length, content_source: source });
    track("toy_play_complete", { ...ev, action: source });
  };

  const applyPreset = (p: Preset, source = "preset") => {
    const o: Run = { min: String(p.min), max: String(p.max), n: String(p.n ?? 1), unique: p.unique ?? true, sorted: p.sorted ?? false };
    setMin(o.min); setMax(o.max); setCount(o.n); setUnique(o.unique); setSorted(o.sorted);
    generate(o, `${source}_${p.id}`);
  };
  usePreset("numbers", (id) => { const p = ALL_PRESETS.find((x) => x.id === id); if (p) applyPreset(p, "section"); });

  // Space or Enter draws again when focus is not in a field.
  const keyRef = useRef<() => void>(() => {});
  useEffect(() => { keyRef.current = () => generate({}, "keyboard"); });
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.key === " " || e.key === "Enter") && !typingTarget(e.target) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); keyRef.current(); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const flashFor = (what: string) => { setFlash(what); window.setTimeout(() => setFlash(""), 1600); };

  const excludeNumbersFromDraw = (numsToExclude: readonly number[]) => {
    if (!numsToExclude.length) return;
    playToyClick();
    const combined = [excludeInput.trim(), numsToExclude.slice(0, 200).join(", ")].filter(Boolean).join(", ");
    const merged = parseExcludedNumbers(combined);
    const formatted = formatExcludedIntervals(merged.intervals);
    setExcludeInput(formatted);
    seen.current = { key: "", set: new Set() };
    flashFor("excluded");
    setNote(`Excluded ${numsToExclude.length === 1 ? fmt(numsToExclude[0]) : `${numsToExclude.length} drawn numbers`} from future draws.`);
  };

  const copyHistoryList = async () => {
    if (!history.length) return;
    playToyClick();
    const lines = history.map((batch, idx) => `#${history.length - idx}: ${batch.map(fmt).join(", ")}`).join("\n");
    if (await copyText(lines)) {
      flashFor("history");
      track("copy_result", { ...ev, content_source: "history" });
    }
  };

  const sharePngCard = async () => {
    if (!result.length || cardBusy) return;
    playToyClick();
    setCardBusy(true);
    try {
      const a = parseStrictInt(min);
      const b = parseStrictInt(max);
      const blob = await renderNumberDrawCardBlob({
        numbers: result,
        min: Number.isInteger(a) ? a : 1,
        max: Number.isInteger(b) ? b : 100,
        unique: unique || across,
        sorted,
        excludedCount: poolSummary.valid ? poolSummary.excludedInRange : 0,
        drawNumber: Math.max(1, drawCount),
        variant,
      });
      const slug = variant === "generator" ? "random-number" : "number-randomizer";
      const file = `${slug}-${result[0]}-1080x1350.png`;
      const res = await exportToyCardBlob(blob, file, `Random number draw: ${result.slice(0, 10).map(fmt).join(", ")}`);
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg("PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { ...ev, share_method: res.status });
        track(`${pageId}_share`, { ...ev, share_method: res.status });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const shownNums = rollingPreview ?? result;
  const isRolling = rollingPreview !== null;
  const accentBorder = variant === "generator" ? "border-[var(--neon-yellow)]/50" : "border-[var(--neon-cyan)]/50";
  const accentText = variant === "generator" ? "text-[var(--neon-yellow)]" : "text-[var(--neon-cyan)]";
  const field = "w-full bg-[var(--bg-secondary)] border border-white/15 rounded-xl px-3 py-2 text-lg text-[var(--text-primary)] tabular-nums focus:outline-none focus:border-[var(--neon-cyan)]";
  const label = "block text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)] mb-1";
  const ghost = "toy-press min-h-10 px-3.5 py-2 rounded-xl text-sm font-medium border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <section id="tool" className="max-w-3xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-4 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-bold tracking-wide text-[var(--text-primary)]">
            <span aria-hidden="true">{variant === "generator" ? "🎲" : "🎯"}</span>
            <span>{variant === "generator" ? "Instant Range & Dice RNG" : "Raffle & Custom Range Draw"}</span>
          </span>
          <ToySoundToggle toolType={pageId} locale="en" />
        </div>

        <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Presets">
          {presets.map((p) => (
            <button key={p.id} type="button" className={ghost} onClick={() => applyPreset(p)}>{p.label}</button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <label><span className={label}>From</span><input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/[^\d-]/g, ""))} className={field} /></label>
          <label><span className={label}>To</span><input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/[^\d-]/g, ""))} className={field} /></label>
          <label><span className={label}>How many</span><input inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value.replace(/\D/g, "").slice(0, 4))} className={field} /></label>
        </div>

        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1 min-h-5">
            <label htmlFor="exclude-numbers-input" className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
              Exclude unsold / void numbers
            </label>
            <div className="flex items-center gap-2 text-xs tabular-nums">
              <span
                data-remaining-tickets
                className={
                  poolSummary.valid && poolSummary.remainingCount === 0
                    ? "text-[var(--neon-pink)] font-semibold"
                    : "text-[var(--neon-cyan)] font-medium"
                }
              >
                {poolSummary.valid
                  ? poolSummary.excludedInRange > 0
                    ? `${fmt(poolSummary.remainingCount)} of ${fmt(poolSummary.totalCount)} valid (${fmt(poolSummary.excludedInRange)} excluded)`
                    : `${fmt(poolSummary.remainingCount)} valid in range`
                  : "Enter whole numbers"}
              </span>
              <button
                type="button"
                onClick={() => {
                  playToyClick();
                  setExcludeInput("");
                  seen.current = { key: "", set: new Set() };
                  setError("");
                  setNote("");
                }}
                disabled={!excludeInput}
                data-clear-exclusions
                className="px-2.5 py-0.5 rounded-md border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Clear
              </button>
            </div>
          </div>
          <textarea
            id="exclude-numbers-input"
            rows={2}
            value={excludeInput}
            onChange={(e) => {
              setExcludeInput(e.target.value);
              seen.current = { key: "", set: new Set() };
            }}
            placeholder="Optional: e.g. 4, 10-25, 42 (commas, spaces, or new lines)"
            className={`${field} text-sm resize-none leading-snug`}
          />
          <p className="text-xs min-h-4 mt-1 text-[var(--text-secondary)]" data-exclusion-hint>
            {parsedExclusions.invalidTokens.length > 0 ? (
              <span className="text-[var(--neon-pink)]">
                Ignored invalid {parsedExclusions.invalidTokens.length === 1 ? "entry" : "entries"}:{" "}
                {parsedExclusions.invalidTokens.slice(0, 5).join(", ")}
                {parsedExclusions.invalidTokens.length > 5 ? "…" : ""}
              </span>
            ) : (
              "Excluded single numbers and ranges like 10-25 are skipped on every draw."
            )}
          </p>
        </div>

        {/* Fixed-height mechanical flip-card display stage (strict 0 CLS) */}
        <div
          className={`relative rounded-2xl border ${
            shownNums.length > 0 && !isRolling ? `${accentBorder} toy-winner-glow` : "border-white/15"
          } bg-black/40 p-5 mt-4 text-center min-h-[168px] sm:min-h-[184px] flex flex-col items-center justify-center overflow-hidden`}
          style={{ contain: "layout paint" }}
          aria-live="polite"
        >
          {error ? (
            <p className="text-[var(--neon-pink)] text-sm font-medium" data-number-error>{error}</p>
          ) : shownNums.length === 1 ? (
            <div
              key={isRolling ? "rolling" : `land-${drawCount}-${shownNums[0]}`}
              className={`relative inline-flex min-w-[176px] sm:min-w-[220px] max-w-full flex-col items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-b from-[#171c36] via-[#101428] to-[#151a32] px-6 py-4 shadow-inner ${
                !isRolling ? "toy-card-flip" : ""
              }`}
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-1/2 h-[2px] -translate-y-1/2 bg-black/70" />
              <p
                className={`relative text-6xl sm:text-8xl font-extrabold tabular-nums break-all leading-none ${
                  isRolling ? "opacity-75 text-[var(--text-primary)]" : accentText
                }`}
                style={{ fontFamily: "var(--font-display)" }}
                data-number-result
              >
                {fmt(shownNums[0])}
              </p>
            </div>
          ) : shownNums.length > 1 ? (
            <ul
              key={isRolling ? "rolling-batch" : `batch-${drawCount}`}
              className={`flex flex-wrap justify-center gap-2 max-h-[260px] overflow-y-auto w-full px-1 ${
                !isRolling ? "toy-ticket-land" : "opacity-75"
              }`}
              data-number-result
            >
              {shownNums.map((n, i) => (
                <li
                  key={`${i}-${n}`}
                  className="px-3.5 py-1.5 rounded-xl border border-white/15 bg-white/[0.06] text-2xl font-bold tabular-nums text-[var(--text-primary)]"
                >
                  {fmt(n)}
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-1.5">
              <p className="text-base font-semibold text-[var(--text-primary)]">
                Pick a preset or press Generate 🎲
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Mechanical flip draw · optional sound · one-click exclude &amp; 1080×1350 PNG card
              </p>
            </div>
          )}
        </div>

        {/* Always-present action toolbar (fixed height, 0 CLS on first draw) */}
        <div className="flex flex-wrap justify-center gap-2.5 mt-4 min-h-[48px]">
          <button type="button" onClick={() => generate()} className="btn-generate toy-press">
            🎲 {result.length ? "Generate again" : "Generate"}
          </button>
          <button
            type="button"
            disabled={!result.length || cardBusy}
            data-toy-share-card={pageId}
            onClick={sharePngCard}
            className={`toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              variant === "generator"
                ? "border-[var(--neon-yellow)]/55 bg-[var(--neon-yellow)]/12 text-[var(--neon-yellow)] hover:bg-[var(--neon-yellow)]/22"
                : "border-[var(--neon-cyan)]/55 bg-[var(--neon-cyan)]/12 text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/22"
            }`}
          >
            <span aria-hidden="true">📸</span>
            <span>{cardBusy ? "Rendering…" : cardMsg || "Save PNG"}</span>
          </button>
          <button
            type="button"
            disabled={!result.length}
            className={ghost}
            onClick={async () => {
              playToyClick();
              if (await copyText(result.join(", "))) {
                flashFor("copy");
                track("copy_result", ev);
              }
            }}
          >
            {flash === "copy" ? "Copied ✓" : "📋 Copy"}
          </button>
          <button
            type="button"
            disabled={!result.length}
            data-exclude-drawn
            className={ghost}
            onClick={() => excludeNumbersFromDraw(result)}
          >
            {flash === "excluded" ? "Excluded ✓" : "🚫 Exclude drawn"}
          </button>
          <button
            type="button"
            disabled={!result.length}
            className={ghost}
            data-export-csv
            onClick={() => {
              playToyClick();
              downloadCsv(formatNumberDrawCsv(result), `random-numbers-${result.length}.csv`);
              flashFor("export");
              track("export_result", { ...ev, format: "csv", result_count: result.length });
            }}
          >
            {flash === "export" ? "Exported ✓" : "Export CSV"}
          </button>
          <button
            type="button"
            disabled={!result.length}
            className={ghost}
            onClick={async () => {
              playToyClick();
              if (await copyText(window.location.href)) {
                flashFor("link");
                track(`${pageId}_share`, { ...ev, share_method: "link" });
              }
            }}
          >
            {flash === "link" ? "Link copied ✓" : "🔗 Copy link"}
          </button>
        </div>

        <p className="text-xs text-center text-[var(--neon-cyan)] mt-2 min-h-[18px]" role="status">
          {note || "\u00A0"}
        </p>

        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 mt-1 text-sm text-[var(--text-secondary)]">
          <label className="flex items-center gap-2 min-h-8 cursor-pointer">
            <input type="checkbox" checked={unique || across} disabled={across} onChange={(e) => setUnique(e.target.checked)} />
            No repeats in a batch
          </label>
          <label className="flex items-center gap-2 min-h-8 cursor-pointer">
            <input
              type="checkbox"
              checked={across}
              onChange={(e) => {
                setAcross(e.target.checked);
                seen.current = { key: "", set: new Set() };
              }}
            />
            Never repeat across clicks
          </label>
          <label className="flex items-center gap-2 min-h-8 cursor-pointer">
            <input type="checkbox" checked={sorted} onChange={(e) => setSorted(e.target.checked)} />
            Sort results
          </label>
        </div>
        <p className="text-xs text-center text-[var(--text-secondary)] mt-2">
          Press Space or Enter to draw again · up to {MAX_NUMBERS.toLocaleString("en-US")} numbers · ranges up to ±1 billion.
        </p>

        {/* Fixed-height drawn history tray (0 CLS) */}
        <div
          className="mt-4 min-h-[82px] rounded-xl border border-white/10 bg-white/[0.025] p-3"
          data-number-history
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Draw history{history.length > 0 ? ` · ${history.length} ${history.length === 1 ? "draw" : "draws"} (tap any chip to exclude)` : ""}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!history.length}
                data-copy-history
                onClick={copyHistoryList}
                className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {flash === "history" ? "History copied ✓" : "Copy list"}
              </button>
              <button
                type="button"
                disabled={!history.length}
                onClick={() => {
                  playToyClick();
                  setHistory([]);
                }}
                className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30 hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
          {history.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {history.slice(0, 10).map((batch, idx) => {
                const text = batch.length <= 4 ? batch.map(fmt).join(", ") : `${batch.slice(0, 3).map(fmt).join(", ")} +${batch.length - 3}`;
                return (
                  <button
                    key={`${idx}-${batch.slice(0, 3).join("-")}`}
                    type="button"
                    title="Click to exclude these numbers from future draws"
                    onClick={() => excludeNumbersFromDraw(batch)}
                    className={`toy-press rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                      idx === 0
                        ? `${accentBorder} bg-white/[0.07] ${accentText}`
                        : "border-white/15 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    #{history.length - idx}: {text}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-secondary)]">
              Every draw appears here with 1-click exclude and full-list copy for raffles and classroom picks.
            </p>
          )}
        </div>
      </div>

      <ToyPlayNextBar
        from={playNextRoute}
        toolType={pageId}
        items={TOY_PLAY_NEXT[playNextRoute]}
        heading={variant === "generator" ? "Play Next · More Instant Randomizers" : "Play Next · More Fair Pickers"}
        locale="en"
      />
    </section>
  );
}

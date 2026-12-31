"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { createRng, newSeed } from "@/lib/randomGenerators";
import { PALETTE_MODES, formatColor, generatePalette, hexToRgb, readableText, type PaletteMode } from "@/lib/generators/colors";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderColorPaletteCardBlob } from "@/lib/toy/shareCard";

type Format = "hex" | "rgb" | "hsl";
const COUNTS = [1, 2, 3, 4, 5, 6, 8, 10];
const initial = generatePalette("random", [], new Set(), 5, createRng(7));

export default function ColorGenerator() {
  const [mode, setMode] = useState<PaletteMode>("random");
  const [count, setCount] = useState(5);
  const [colors, setColors] = useState<string[]>(initial);
  const [locked, setLocked] = useState<Set<number>>(new Set());
  const [format, setFormat] = useState<Format>("hex");
  const [flash, setFlash] = useState<string>("");
  const [tick, setTick] = useState(0);
  const [cardState, setCardState] = useState<"idle" | "saving" | "done" | "error">("idle");

  const writeUrl = useCallback((next: string[], nextMode: PaletteMode, nextLocked: Set<number>) => {
    const params = new URLSearchParams();
    params.set("c", next.map((c) => c.slice(1)).join("-"));
    if (nextMode !== "random") params.set("m", nextMode);
    if (nextLocked.size) params.set("l", [...nextLocked].join("."));
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }, []);

  // Restore a shared palette (?c=FF0000-00FF00&m=triadic&l=0.2) after hydration.
  useEffect(() => {
    const restore = () => {
      const params = new URLSearchParams(window.location.search);
      const shared = (params.get("c") ?? "").split("-").map((c) => `#${c.toUpperCase()}`).filter((c) => hexToRgb(c)).slice(0, 10);
      const m = params.get("m");
      if (m && PALETTE_MODES.some((x) => x.id === m)) setMode(m as PaletteMode);
      if (shared.length) {
        setColors(shared);
        setCount(shared.length);
        setLocked(new Set((params.get("l") ?? "").split(".").map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < shared.length)));
      }
    };
    void Promise.resolve().then(restore);
  }, []);

  const modeLabel = useMemo(
    () => PALETTE_MODES.find((m) => m.id === mode)?.label ?? "Random",
    [mode],
  );

  const generate = useCallback((nextCount = count, nextMode = mode) => {
    const next = generatePalette(nextMode, colors, locked, nextCount, createRng(newSeed()));
    setColors(next);
    setTick((t) => t + 1);
    setCardState("idle");
    playToyFlip();
    writeUrl(next, nextMode, locked);
    track("generate_success", { tool_type: "random_color_generator", generator_mode: nextMode, result_count: next.length, locked: locked.size, locale: "en" });
  }, [colors, count, locked, mode, writeUrl]);

  // Space bar generates, like most palette tools (ignored while typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.code !== "Space" || target?.closest("input, textarea, select, button, a")) return;
      e.preventDefault();
      generate();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [generate]);

  const toggleLock = (i: number) => {
    const next = new Set(locked);
    if (next.has(i)) {
      next.delete(i);
      playToyClick();
    } else {
      next.add(i);
      playToyWin();
    }
    setLocked(next);
    writeUrl(colors, mode, next);
  };

  const copy = async (text: string, key: string) => {
    if (await copyText(text)) {
      playToyClick();
      setFlash(key);
      setTimeout(() => setFlash(""), 1200);
      track("copy_result", { tool_type: "random_color_generator", locale: "en" });
    }
  };

  const handleSaveCard = async () => {
    if (!colors.length || cardState === "saving") return;
    playToyClick();
    setCardState("saving");
    const blob = await renderColorPaletteCardBlob({
      modeLabel,
      colors: colors.map((hex) => ({
        hex,
        rgb: formatColor(hex).rgb,
        ink: readableText(hex),
      })),
    });
    const res = await exportToyCardBlob(
      blob,
      `color-palette-${colors.length}-1080x1350.png`,
      `${modeLabel} color palette: ${colors.join(", ")}`,
    );
    if (res.status === "failed") {
      setCardState("error");
    } else {
      setCardState("done");
      track("toy_share_card", { tool_type: "random_color_generator", status: res.status, locale: "en" });
      window.setTimeout(() => setCardState("idle"), 2400);
    }
  };

  const chip = (active: boolean) => `toy-press text-sm px-3 py-1.5 rounded-lg border transition-all ${active ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"}`;
  const ghost = "toy-press px-4 py-2 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors";

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6">
      <div className="glass-card p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Palette rule</p>
          <ToySoundToggle toolType="random_color_generator" />
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {PALETTE_MODES.map((m) => (
            <button key={m.id} type="button" title={m.hint} aria-pressed={mode === m.id} className={chip(mode === m.id)}
              onClick={() => { setMode(m.id); generate(count, m.id); }}>{m.label}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-[var(--text-secondary)]">
          <label className="flex items-center gap-2">How many
            <select value={count} onChange={(e) => { const n = Number(e.target.value); setCount(n); setLocked(new Set([...locked].filter((i) => i < n))); generate(n); }}
              className="bg-[var(--bg-secondary)] border border-white/10 rounded-lg px-2 py-1.5 text-[var(--text-primary)]">
              {COUNTS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <span className="flex items-center gap-2">Show
            {(["hex", "rgb", "hsl"] as const).map((f) => <button key={f} type="button" aria-pressed={format === f} className={chip(format === f)} onClick={() => setFormat(f)}>{f.toUpperCase()}</button>)}
          </span>
        </div>

        <ul key={tick} className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))] gap-3" aria-live="polite" data-color-results>
          {colors.map((hex, i) => {
            const f = formatColor(hex);
            const ink = readableText(hex);
            const value = f[format];
            const isLocked = locked.has(i);
            return (
              <li
                key={i}
                style={{ animationDelay: `${Math.min(i * 35, 220)}ms` }}
                className={`${isLocked ? "" : "toy-card-flip"} rounded-2xl overflow-hidden border border-white/10 flex flex-col`}
              >
                <button type="button" onClick={() => copy(value, `c${i}`)} className="toy-press h-32 sm:h-44 flex items-end justify-center pb-3 text-sm font-semibold"
                  style={{ background: hex, color: ink }} aria-label={`Copy ${value}`}>
                  {flash === `c${i}` ? "Copied ✓" : value}
                </button>
                <div className="flex items-center justify-between px-3 py-2 bg-white/[0.03] text-xs text-[var(--text-muted)]">
                  <span className="truncate">{format === "hex" ? f.rgb : f.hex}</span>
                  <button type="button" onClick={() => toggleLock(i)} aria-pressed={isLocked} aria-label={isLocked ? `Unlock ${hex}` : `Lock ${hex}`}
                    className={`toy-press ${isLocked ? "text-[var(--neon-yellow)]" : "hover:text-[var(--text-primary)]"}`}>
                    {isLocked ? "🔒" : "🔓"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
          <button type="button" onClick={() => generate()} className="toy-press btn-generate"><span aria-hidden="true">🎨</span> Generate colors</button>
          <button
            type="button"
            onClick={handleSaveCard}
            disabled={cardState === "saving"}
            data-color-save-card
            className="toy-press px-4 py-2 rounded-xl text-sm font-bold border border-sky-300/45 bg-sky-400/10 text-[#dbeafe] hover:border-sky-300 disabled:opacity-60 transition-colors"
          >
            {cardState === "saving"
              ? "Rendering…"
              : cardState === "done"
                ? "✓ PNG Saved"
                : cardState === "error"
                  ? "Try Again"
                  : "📸 Save PNG"}
          </button>
          <button type="button" className={ghost} onClick={() => copy(colors.map((c) => formatColor(c)[format]).join("\n"), "all")}>{flash === "all" ? "Copied ✓" : `Copy all ${format.toUpperCase()}`}</button>
          <button type="button" className={ghost} onClick={() => copy(colors.map((c, i) => `--color-${i + 1}: ${c};`).join("\n"), "css")}>{flash === "css" ? "Copied ✓" : "Copy as CSS"}</button>
          <button type="button" className={ghost} onClick={() => copy(window.location.href, "share")}>{flash === "share" ? "Link copied ✓" : "Copy share link"}</button>
        </div>
        <p className="text-xs text-[var(--text-muted)] text-center mt-3">Tip: press the space bar to generate · lock a color to keep it while the others change · click a swatch to copy it.</p>
      </div>

      <ToyPlayNextBar
        from="/random-color-generator"
        toolType="random_color_generator"
        items={TOY_PLAY_NEXT["/random-color-generator"]}
      />
    </section>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  AMBIGRAM_PRESETS,
  AMBIGRAM_STYLES,
  AMBIGRAM_THEMES,
  MAX_WORD_LENGTH,
  SHADOW_STYLES,
  STROKE_WEIGHTS,
  type AmbigramPreset,
  type AmbigramStyleId,
  type ShadowStyleId,
  type StrokeWeightId,
  getThemeById,
  playAmbigramFlipSfx,
  renderAmbigramSvg,
  sanitizeAmbigramWord,
} from "@/lib/generators/ambigram";
import {
  buildAmbigramFilename,
  buildCleanSvgBlob,
  renderAmbigramShareCardBlob,
  renderTransparentPngBlob,
  triggerDownload,
} from "@/lib/generators/ambigramExport";
import { playToyClick, playToyWin } from "@/lib/toy/sfx";
import { track } from "@/lib/track";

export default function AmbigramGeneratorTool() {
  const [mode, setMode] = useState<"single" | "dual">("single");
  const [topInput, setTopInput] = useState("SWIMS");
  const [bottomInput, setBottomInput] = useState("MOM");
  const [style, setStyle] = useState<AmbigramStyleId>("geometric");
  const [themeId, setThemeId] = useState<string>("obsidian-cyan");
  const [strokeWeight, setStrokeWeight] = useState<StrokeWeightId>("medium");
  const [shadowStyle, setShadowStyle] = useState<ShadowStyleId>("neon");
  const [ornaments, setOrnaments] = useState(true);
  const [splitCompare, setSplitCompare] = useState(false);

  // Spring physics 180° rotational state
  const [isFlipped, setIsFlipped] = useState(false);
  const [angleDeg, setAngleDeg] = useState(0);
  const targetAngleRef = useRef(0);
  const currentAngleRef = useRef(0);
  const velocityRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [status, setStatus] = useState(
    "Click Flip 180° or tap the artwork to test rotational symmetry.",
  );
  const [busyFormat, setBusyFormat] = useState<"png" | "card" | null>(null);
  const [copiedSvg, setCopiedSvg] = useState(false);

  const theme = useMemo(() => getThemeById(themeId), [themeId]);
  const effectiveBottom = mode === "dual" ? bottomInput : topInput;

  const rendered = useMemo(
    () =>
      renderAmbigramSvg({
        top: topInput,
        bottom: effectiveBottom,
        style,
        inkColor: theme.ink,
        backgroundColor: "transparent",
        strokeWeight,
        shadowStyle,
        ornaments,
      }),
    [topInput, effectiveBottom, style, theme.ink, strokeWeight, shadowStyle, ornaments],
  );

  // Cleanup rAF on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const animateSpringTo = useCallback((nextTargetDeg: number) => {
    targetAngleRef.current = nextTargetDeg;

    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      currentAngleRef.current = nextTargetDeg;
      velocityRef.current = 0;
      setAngleDeg(nextTargetDeg);
      return;
    }

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    let lastTime = performance.now();
    const stiffness = 175;
    const damping = 13.5;

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const displacement = currentAngleRef.current - targetAngleRef.current;
      const springForce = -stiffness * displacement;
      const dampingForce = -damping * velocityRef.current;
      const accel = springForce + dampingForce;

      velocityRef.current += accel * dt;
      currentAngleRef.current += velocityRef.current * dt;

      const settled =
        Math.abs(targetAngleRef.current - currentAngleRef.current) < 0.15 &&
        Math.abs(velocityRef.current) < 0.6;

      if (settled) {
        currentAngleRef.current = targetAngleRef.current;
        velocityRef.current = 0;
        setAngleDeg(targetAngleRef.current);
        rafRef.current = null;
        return;
      }

      setAngleDeg(currentAngleRef.current);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, []);

  const handleFlip = useCallback(() => {
    const nextFlipped = !isFlipped;
    const nextTarget = targetAngleRef.current + 180;
    setIsFlipped(nextFlipped);
    animateSpringTo(nextTarget);
    playAmbigramFlipSfx(nextFlipped);
    const reading = nextFlipped ? rendered.layout.bottom : rendered.layout.top;
    setStatus(
      nextFlipped
        ? `Flipped 180° — upside-down reading: ${reading}.`
        : `Rotated back to 0° upright — reading: ${reading}.`,
    );
    track("ambigram_generator_flip", {
      mode,
      style,
      inverted: nextFlipped,
      score: rendered.layout.symmetryScore,
    });
  }, [animateSpringTo, isFlipped, mode, rendered.layout.bottom, rendered.layout.symmetryScore, rendered.layout.top, style]);

  const applyPreset = (preset: AmbigramPreset) => {
    playToyClick();
    setMode(preset.mode);
    setTopInput(preset.top);
    setBottomInput(preset.bottom);
    setStyle(preset.style);
    setThemeId(preset.themeId);
    setShadowStyle(preset.themeId === "ivory-ink" ? "soft" : "neon");
    setStatus(preset.note);
    // Give a celebratory half-turn so the user immediately sees the ambigram flip!
    const nextFlipped = !isFlipped;
    setIsFlipped(nextFlipped);
    animateSpringTo(targetAngleRef.current + 180);
    playAmbigramFlipSfx(nextFlipped);
    track("ambigram_generator_use", { action: "preset", preset: preset.id, style: preset.style });
  };

  const handleSwapWords = () => {
    playToyClick();
    const prevTop = topInput;
    setTopInput(bottomInput || "MOM");
    setBottomInput(prevTop || "WOW");
    setStatus("Swapped top and upside-down words.");
    track("ambigram_generator_use", { action: "swap_words" });
  };

  const handleDownloadSvg = () => {
    const blob = buildCleanSvgBlob(rendered.svg);
    const filename = buildAmbigramFilename(
      rendered.layout.top,
      rendered.layout.bottom,
      style,
      "transparent",
      "svg",
    );
    triggerDownload(blob, filename);
    playToyWin();
    setStatus(`Saved ${filename} (scalable vector SVG · zero watermark).`);
    track("ambigram_generator_download", { format: "svg", style, mode });
  };

  const handleCopySvg = async () => {
    try {
      await navigator.clipboard.writeText(rendered.svg);
      playToyClick();
      setCopiedSvg(true);
      setStatus("Copied clean transparent SVG markup to clipboard.");
      window.setTimeout(() => setCopiedSvg(false), 1800);
      track("ambigram_generator_download", { format: "copy_svg", style, mode });
    } catch {
      setStatus("Clipboard blocked in this browser — use Clean SVG download instead.");
    }
  };

  const handleDownloadPng = async () => {
    if (busyFormat) return;
    setBusyFormat("png");
    setStatus("Rendering 1600px transparent PNG locally…");
    try {
      const blob = await renderTransparentPngBlob(rendered.svg, rendered.width, rendered.height, 1600);
      if (!blob) throw new Error("Canvas PNG unavailable");
      const filename = buildAmbigramFilename(
        rendered.layout.top,
        rendered.layout.bottom,
        style,
        "transparent",
        "png",
      );
      triggerDownload(blob, filename);
      playToyWin();
      setStatus(`Saved ${filename} (transparent background · zero watermark).`);
      track("ambigram_generator_download", { format: "png", style, mode });
    } catch {
      setStatus("Could not render PNG in this browser — try Clean SVG export.");
    } finally {
      setBusyFormat(null);
    }
  };

  const handleDownloadShareCard = async () => {
    if (busyFormat) return;
    setBusyFormat("card");
    setStatus("Rendering 1080×1350 upright + flipped share card…");
    try {
      const blob = await renderAmbigramShareCardBlob({
        top: rendered.layout.top,
        bottom: rendered.layout.bottom,
        style,
        theme,
        strokeWeight,
        shadowStyle,
        ornaments,
      });
      if (!blob) throw new Error("Share card unavailable");
      const filename = buildAmbigramFilename(
        rendered.layout.top,
        rendered.layout.bottom,
        style,
        "1080x1350-card",
        "png",
      );
      triggerDownload(blob, filename);
      playToyWin();
      setStatus(`Saved ${filename} (1080×1350 social share card · both 0° & 180° views).`);
      track("ambigram_generator_download", { format: "share_card", style, mode });
    } catch {
      setStatus("Could not render 1080×1350 share card in this browser.");
    } finally {
      setBusyFormat(null);
    }
  };

  const isLightStage = theme.id === "ivory-ink";
  const currentReading = isFlipped ? rendered.layout.bottom : rendered.layout.top;
  const displayDeg = ((Math.round(angleDeg) % 360) + 360) % 360;

  return (
    <section
      data-ambigram-studio
      aria-label="Interactive Ambigram Generator Studio"
      className="space-y-5"
    >
      {/* 1. Interactive Symmetry Stage (doodles.toys-grade tactile centerpiece) */}
      <div
        className="rounded-2xl border p-4 sm:p-5 transition-colors"
        style={{
          backgroundColor: theme.stageBg,
          borderColor: theme.border,
          boxShadow: isLightStage
            ? "0 18px 40px rgba(0,0,0,0.28)"
            : "0 18px 44px rgba(0,0,0,0.45)",
        }}
      >
        {/* Stage Header Bar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-nowrap items-center gap-2">
            <span
              data-ambigram-orientation
              className="inline-flex min-h-8 max-w-[248px] sm:max-w-none items-center gap-1.5 truncate whitespace-nowrap rounded-full border px-3 py-1 text-xs font-extrabold tracking-wide"
              style={{
                backgroundColor: isLightStage ? "#ece6db" : "rgba(255,255,255,0.06)",
                borderColor: theme.border,
                color: theme.labelInk,
              }}
            >
              <span aria-hidden="true">{isFlipped ? "🙃" : "✨"}</span>
              <span className="truncate">
                {isFlipped ? "180° Flipped" : "0° Upright"} · &ldquo;{currentReading}&rdquo;
              </span>
            </span>
            <span
              className="inline-flex min-h-8 w-14 shrink-0 items-center justify-center rounded-full border px-2 py-1 font-mono text-xs font-bold tabular-nums"
              style={{
                backgroundColor: isLightStage ? "#ece6db" : "rgba(255,255,255,0.05)",
                borderColor: theme.border,
                color: theme.labelInk,
              }}
            >
              {displayDeg}°
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playToyClick();
                setSplitCompare((v) => !v);
                track("ambigram_generator_use", { action: "split_compare", enabled: !splitCompare });
              }}
              aria-pressed={splitCompare}
              className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors"
              style={{
                backgroundColor: splitCompare
                  ? isLightStage
                    ? "#141218"
                    : "#0d2c38"
                  : isLightStage
                    ? "#ece6db"
                    : "rgba(255,255,255,0.06)",
                borderColor: theme.border,
                color: splitCompare ? (isLightStage ? "#fbf8f2" : "#e0fbff") : theme.labelInk,
              }}
            >
              <span aria-hidden="true">⇄</span>
              <span>{splitCompare ? "Single View" : "Split 0° / 180°"}</span>
            </button>
            <ToySoundToggle
              toolType="ambigram_generator"
              className={
                isLightStage
                  ? "!border-[#141218]/30 !bg-[#141218] !text-[#fbf8f2] hover:!bg-[#24202b]"
                  : ""
              }
            />
          </div>
        </div>

        {/* Canvas Preview Stage — fixed height in single view guarantees strict CLS = 0 */}
        <div
          data-ambigram-stage
          className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border px-3 py-4 ${
            splitCompare ? "min-h-[240px] sm:min-h-[260px]" : "h-[230px] sm:h-[260px]"
          }`}
          style={{
            backgroundColor: theme.bg,
            borderColor: theme.border,
            backgroundImage: isLightStage
              ? "radial-gradient(rgba(20,18,24,0.08) 1px, transparent 1px)"
              : "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        >
          {splitCompare ? (
            <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col items-center justify-center rounded-xl border p-3" style={{ borderColor: theme.border }}>
                <span className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: theme.labelInk }}>
                  0° Upright · {rendered.layout.top}
                </span>
                <div
                  className="flex w-full items-center justify-center [&>svg]:h-auto [&>svg]:max-h-[150px] [&>svg]:w-full [&>svg]:max-w-[360px]"
                  dangerouslySetInnerHTML={{ __html: rendered.svg }}
                />
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border p-3" style={{ borderColor: theme.border }}>
                <span className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: theme.labelInk }}>
                  180° Flipped · {rendered.layout.bottom}
                </span>
                <div
                  className="flex w-full items-center justify-center [&>svg]:h-auto [&>svg]:max-h-[150px] [&>svg]:w-full [&>svg]:max-w-[360px]"
                  style={{ transform: "rotate(180deg)" }}
                  dangerouslySetInnerHTML={{ __html: rendered.svg }}
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleFlip}
              aria-label="Flip ambigram 180 degrees to verify rotational symmetry"
              className="group flex w-full cursor-pointer items-center justify-center bg-transparent p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--neon-cyan)]"
            >
              <div
                data-ambigram-artwork
                className="flex w-full items-center justify-center will-change-transform [&>svg]:h-auto [&>svg]:max-h-[185px] [&>svg]:w-full [&>svg]:max-w-[560px]"
                style={{ transform: `rotate(${angleDeg.toFixed(2)}deg)` }}
                dangerouslySetInnerHTML={{ __html: rendered.svg }}
              />
            </button>
          )}
        </div>

        {/* Primary Flip Action + Zero-Watermark Export Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            data-ambigram-flip-btn
            onClick={handleFlip}
            className="toy-press inline-flex min-h-11 flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-[#00e5ff] px-5 py-2.5 text-sm font-extrabold text-[#08080f] shadow-[0_0_24px_rgba(0,229,255,0.28)] transition-transform hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span aria-hidden="true" className="text-base leading-none">
              ↻
            </span>
            <span>Flip 180° Preview</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-ambigram-export-png
              disabled={busyFormat !== null}
              onClick={handleDownloadPng}
              className="toy-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/18 bg-[#161a2e] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#f1f5ff] hover:border-[#00e5ff]/60 disabled:opacity-60"
            >
              <span aria-hidden="true">⬇</span>
              <span>{busyFormat === "png" ? "Saving PNG…" : "Transparent PNG"}</span>
            </button>

            <button
              type="button"
              data-ambigram-export-svg
              onClick={handleDownloadSvg}
              className="toy-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/18 bg-[#161a2e] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#f1f5ff] hover:border-[#00e5ff]/60"
            >
              <span aria-hidden="true">◇</span>
              <span>Clean SVG</span>
            </button>

            <button
              type="button"
              data-ambigram-export-card
              disabled={busyFormat !== null}
              onClick={handleDownloadShareCard}
              className="toy-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/18 bg-[#161a2e] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#f1f5ff] hover:border-[#00e5ff]/60 disabled:opacity-60"
            >
              <span aria-hidden="true">🖼</span>
              <span>{busyFormat === "card" ? "Building Card…" : "1080×1350 Card"}</span>
            </button>

            <button
              type="button"
              onClick={handleCopySvg}
              className="toy-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/18 bg-[#161a2e] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#f1f5ff] hover:border-[#00e5ff]/60"
            >
              <span>{copiedSvg ? "✓ Copied SVG" : "Copy SVG"}</span>
            </button>
          </div>
        </div>

        <p
          role="status"
          aria-live="polite"
          className="mt-2.5 min-h-[2.25rem] sm:min-h-[1.25rem] text-xs font-medium leading-snug"
          style={{ color: theme.labelInk }}
        >
          {status}
        </p>
      </div>

      {/* 2. Four 1-Click Instant Examples */}
      <div className="rounded-2xl border border-white/12 bg-[#0e101c] p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#7df9ff]">
            Try 4 Instant Examples
          </p>
          <span className="text-xs text-[#b8c3de]">
            1-click demos with crisp 180° rotational symmetry
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {AMBIGRAM_PRESETS.map((preset) => {
            const active =
              mode === preset.mode &&
              rendered.layout.top === preset.top &&
              rendered.layout.bottom === preset.bottom;
            return (
              <button
                key={preset.id}
                type="button"
                data-ambigram-preset={preset.id}
                onClick={() => applyPreset(preset)}
                className={`toy-press flex min-h-14 flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-colors ${
                  active
                    ? "border-[#00e5ff]/75 bg-[#0d2c38] text-[#e0fbff]"
                    : "border-white/12 bg-[#14182b] text-[#eef2ff] hover:border-white/30"
                }`}
              >
                <span className="text-sm font-extrabold tracking-wide">{preset.label}</span>
                <span className="text-[11px] font-medium text-[#b8c3de]">{preset.badge}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Word Input + Style & Customizer Panel */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Word Input & Mode */}
        <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0e101c] p-4 sm:p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold uppercase tracking-[0.14em] text-[#eef2ff]">
              1. Enter Word or Pair
            </h2>
            <div
              role="group"
              aria-label="Ambigram word mode"
              className="inline-flex rounded-xl border border-white/12 bg-[#14182b] p-1"
            >
              <button
                type="button"
                onClick={() => {
                  playToyClick();
                  setMode("single");
                  setStatus("Single-word mode: flips 180° to read the same word.");
                }}
                aria-pressed={mode === "single"}
                className={`min-h-8 rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                  mode === "single"
                    ? "bg-[#00e5ff] text-[#08080f]"
                    : "text-[#c4cee6] hover:text-white"
                }`}
              >
                Single Word
              </button>
              <button
                type="button"
                onClick={() => {
                  playToyClick();
                  setMode("dual");
                  if (!bottomInput || bottomInput === topInput) {
                    setTopInput("WOW");
                    setBottomInput("MOM");
                  }
                  setStatus("Two-word mode: Word 1 flips 180° to read Word 2.");
                }}
                aria-pressed={mode === "dual"}
                className={`min-h-8 rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                  mode === "dual"
                    ? "bg-[#00e5ff] text-[#08080f]"
                    : "text-[#c4cee6] hover:text-white"
                }`}
              >
                Two Words
              </button>
            </div>
          </div>

          <div className={mode === "dual" ? "grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr]" : "space-y-2"}>
            <div>
              <label htmlFor="ambigram-word-1" className="mb-1.5 block text-xs font-bold text-[#c4cee6]">
                {mode === "dual" ? "Word 1 (0° Upright)" : "Your Word (A–Z, up to 12 letters)"}
              </label>
              <input
                id="ambigram-word-1"
                type="text"
                maxLength={MAX_WORD_LENGTH}
                value={topInput}
                onChange={(e) => {
                  const clean = sanitizeAmbigramWord(e.target.value);
                  setTopInput(clean);
                  track("ambigram_generator_use", { action: "type_word", mode });
                }}
                placeholder="SWIMS"
                autoComplete="off"
                spellCheck={false}
                className="min-h-11 w-full rounded-xl border border-white/18 bg-[#121629] px-3.5 py-2.5 text-base font-extrabold uppercase tracking-[0.16em] text-[#f1f5ff] placeholder:text-[#8692b2] focus:border-[#00e5ff] focus:outline-none"
              />
            </div>

            {mode === "dual" && (
              <>
                <div className="flex items-end justify-center pb-0.5">
                  <button
                    type="button"
                    onClick={handleSwapWords}
                    aria-label="Swap top and upside-down words"
                    className="toy-press inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-white/18 bg-[#161a2e] text-sm font-bold text-[#f1f5ff] hover:border-[#00e5ff]/60"
                  >
                    ⇄
                  </button>
                </div>
                <div>
                  <label htmlFor="ambigram-word-2" className="mb-1.5 block text-xs font-bold text-[#c4cee6]">
                    Word 2 (180° Flipped)
                  </label>
                  <input
                    id="ambigram-word-2"
                    type="text"
                    maxLength={MAX_WORD_LENGTH}
                    value={bottomInput}
                    onChange={(e) => {
                      const clean = sanitizeAmbigramWord(e.target.value);
                      setBottomInput(clean);
                    }}
                    placeholder="MOM"
                    autoComplete="off"
                    spellCheck={false}
                    className="min-h-11 w-full rounded-xl border border-white/18 bg-[#121629] px-3.5 py-2.5 text-base font-extrabold uppercase tracking-[0.16em] text-[#f1f5ff] placeholder:text-[#8692b2] focus:border-[#00e5ff] focus:outline-none"
                  />
                </div>
              </>
            )}
          </div>

          {/* 3 Visual Style Presets */}
          <div>
            <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#eef2ff]">
              2. Choose Visual Style
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {AMBIGRAM_STYLES.map((preset) => {
                const active = style === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-ambigram-style={preset.id}
                    aria-pressed={active}
                    onClick={() => {
                      playToyClick();
                      setStyle(preset.id);
                      setStatus(`Switched glyph style to ${preset.name}.`);
                      track("ambigram_generator_use", { action: "style", style: preset.id });
                    }}
                    className={`toy-press flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? "border-[#00e5ff]/75 bg-[#0d2c38] text-[#e0fbff]"
                        : "border-white/12 bg-[#14182b] text-[#eef2ff] hover:border-white/30"
                    }`}
                  >
                    <span className="text-xs font-extrabold">{preset.name}</span>
                    <span className="mt-1 text-[11px] leading-snug text-[#b8c3de]">
                      {preset.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Theme, Stroke, Shadow & Symmetry Honesty Panel */}
        <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0e101c] p-4 sm:p-5 lg:col-span-6">
          <h2 className="text-sm font-extrabold uppercase tracking-[0.14em] text-[#eef2ff]">
            3. Theme, Stroke &amp; Shadow
          </h2>

          {/* Color Themes */}
          <div>
            <p className="mb-2 text-xs font-bold text-[#c4cee6]">Color Theme</p>
            <div className="flex flex-wrap gap-2">
              {AMBIGRAM_THEMES.map((t) => {
                const active = t.id === themeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-ambigram-theme={t.id}
                    aria-pressed={active}
                    onClick={() => {
                      playToyClick();
                      setThemeId(t.id);
                      if (t.id === "ivory-ink" && shadowStyle === "neon") setShadowStyle("soft");
                      track("ambigram_generator_use", { action: "theme", theme: t.id });
                    }}
                    className={`toy-press inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "border-[#00e5ff]/80 bg-[#0d2c38] text-[#e0fbff]"
                        : "border-white/14 bg-[#14182b] text-[#eef2ff] hover:border-white/30"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-white/40"
                      style={{ backgroundColor: t.ink }}
                    />
                    <span>{t.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stroke Weight + Shadow Style + Ornaments */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-bold text-[#c4cee6]">Stroke Thickness</p>
              <div className="grid grid-cols-4 gap-1.5">
                {STROKE_WEIGHTS.map((w) => {
                  const active = strokeWeight === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        playToyClick();
                        setStrokeWeight(w.id);
                      }}
                      className={`min-h-9 rounded-lg border px-2 py-1 text-xs font-bold transition-colors ${
                        active
                          ? "border-[#00e5ff]/75 bg-[#0d2c38] text-[#e0fbff]"
                          : "border-white/12 bg-[#14182b] text-[#d5ddf0] hover:border-white/30"
                      }`}
                    >
                      {w.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold text-[#c4cee6]">Shadow Style</p>
              <div className="grid grid-cols-2 gap-1.5">
                {SHADOW_STYLES.map((s) => {
                  const active = shadowStyle === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        playToyClick();
                        setShadowStyle(s.id);
                      }}
                      className={`min-h-9 rounded-lg border px-2 py-1 text-xs font-bold transition-colors ${
                        active
                          ? "border-[#00e5ff]/75 bg-[#0d2c38] text-[#e0fbff]"
                          : "border-white/12 bg-[#14182b] text-[#d5ddf0] hover:border-white/30"
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Symmetric Frame Rules Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#14182b] px-3.5 py-2.5">
            <div>
              <p className="text-xs font-bold text-[#eef2ff]">Symmetric Diamond Frame</p>
              <p className="text-[11px] text-[#b8c3de]">
                Balanced 180° hairline rules above &amp; below your lettering
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={ornaments}
              onClick={() => {
                playToyClick();
                setOrnaments((v) => !v);
              }}
              className={`min-h-9 rounded-full border px-3.5 py-1 text-xs font-extrabold transition-colors ${
                ornaments
                  ? "border-[#00e5ff]/75 bg-[#0d2c38] text-[#e0fbff]"
                  : "border-white/18 bg-[#0e101c] text-[#c4cee6]"
              }`}
            >
              {ornaments ? "On" : "Off"}
            </button>
          </div>
        </div>
      </div>

      {/* 4. Honest Rotational Symmetry Breakdown */}
      <div
        data-ambigram-symmetry-panel
        className="rounded-2xl border border-white/12 bg-[#0e101c] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#7df9ff]">
              Honest Symmetry Check
            </p>
            <p className="mt-0.5 text-sm text-[#dce3f5]">{rendered.layout.honestNote}</p>
          </div>
          <div className="rounded-xl border border-white/14 bg-[#14182b] px-3.5 py-2 text-right">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#b8c3de]">
              Symmetry Score
            </span>
            <span
              data-ambigram-score
              className="text-xl font-extrabold text-[#7df9ff]"
            >
              {rendered.layout.symmetryScore}%
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {rendered.layout.cells.map((cell, idx) => (
            <div
              key={`${cell.id}-${idx}`}
              className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#14182b] px-2.5 py-1.5 text-xs"
            >
              <span className="font-mono font-extrabold text-[#eef2ff]">
                {cell.front} ↔ {cell.back}
              </span>
              <span
                className={
                  cell.tier === "natural"
                    ? "font-bold text-[#7df9ff]"
                    : cell.tier === "crafted"
                      ? "font-bold text-[#f7ca4f]"
                      : "font-semibold text-[#c4cee6]"
                }
              >
                {cell.tierLabel}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Footer 3-Card Play Next Bar */}
      <ToyPlayNextBar
        from="/ambigram-generator"
        toolType="ambigram_generator"
        items={TOY_PLAY_NEXT["/ambigram-generator"]}
      />
    </section>
  );
}

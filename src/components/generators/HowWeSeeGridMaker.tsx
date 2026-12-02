"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { coverCrop } from "@/lib/generators/nineGrid";
import {
  DEFAULT_TITLE,
  LIMITS,
  PROMPT_COUNT,
  clearPersonSlots,
  createInitialState,
  displayName,
  filledCount,
  isPersonGridVisible,
  lockAndPass,
  panelHeading,
  placePersonImage,
  promptLabel,
  removePersonSlot,
  resetPrompts,
  revealSideBySide,
  setPersonName,
  setPrompt,
  setTitle,
  sideBySideLayout,
  startPartnerTurn,
  swapPersonSlots,
  type HowWeSeeState,
  type PersonId,
} from "@/lib/generators/howWeSeeGrid";

const TOOL_TYPE = "my_9_grid_how_we_see";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function renderSideBySidePng(state: HowWeSeeState, light: boolean): Promise<Blob | null> {
  const L = sideBySideLayout();
  const canvas = document.createElement("canvas");
  canvas.width = L.width;
  canvas.height = L.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = light ? "#f6f3ec" : "#0f121b";
  const panelBg = light ? "#ffffff" : "#171c2b";
  const panelBorder = light ? "rgba(29,33,48,0.12)" : "rgba(255,255,255,0.10)";
  const tileBg = light ? "#eae5da" : "#22293e";
  const ink = light ? "#1b2030" : "#f5f7fc";
  const muted = light ? "#596075" : "#9aa3bc";
  const accentA = light ? "#0284c7" : "#38e8ff";
  const accentB = light ? "#db2777" : "#ff66c4";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, L.width, L.height);

  const font = (weight: number, size: number) =>
    `${weight} ${size}px "Helvetica Neue", Arial, "Hiragino Sans", "Noto Sans JP", sans-serif`;

  const nameA = displayName(state, "a");
  const nameB = displayName(state, "b");

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = ink;
  ctx.font = font(800, 56);
  ctx.fillText(fitText(ctx, state.title.trim() || DEFAULT_TITLE, L.width - L.padX * 2), L.width / 2, L.titleY);

  ctx.fillStyle = muted;
  ctx.font = font(600, 28);
  ctx.fillText(fitText(ctx, `${nameA}  ↔  ${nameB}`, L.width - L.padX * 2), L.width / 2, L.subtitleY);

  // Subtle center divider between the two panels.
  ctx.strokeStyle = panelBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(L.dividerX, L.dividerTop);
  ctx.lineTo(L.dividerX, L.dividerBottom);
  ctx.stroke();

  const [imagesA, imagesB] = await Promise.all([
    Promise.all(state.slots.a.map((s) => (s ? loadImage(s.image) : Promise.resolve(null)))),
    Promise.all(state.slots.b.map((s) => (s ? loadImage(s.image) : Promise.resolve(null)))),
  ]);

  const panels: { person: PersonId; images: (HTMLImageElement | null)[]; accent: string }[] = [
    { person: "a", images: imagesA, accent: accentA },
    { person: "b", images: imagesB, accent: accentB },
  ];

  for (const { person, images, accent } of panels) {
    const panel = L.panels[person];
    roundRectPath(ctx, panel.x, panel.y, panel.width, panel.height, 24);
    ctx.fillStyle = panelBg;
    ctx.fill();
    ctx.strokeStyle = panelBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = accent;
    ctx.font = font(700, 30);
    ctx.fillText(
      fitText(ctx, panelHeading(state, person), panel.width - 48),
      panel.x + panel.width / 2,
      panel.headerY,
    );

    for (let i = 0; i < PROMPT_COUNT; i++) {
      const tile = panel.tiles[i];
      const label = promptLabel(state.prompts, i);

      ctx.save();
      roundRectPath(ctx, tile.x, tile.y, L.tileSize, L.tileSize, 12);
      ctx.clip();
      ctx.fillStyle = tileBg;
      ctx.fillRect(tile.x, tile.y, L.tileSize, L.tileSize);

      const img = images[i];
      if (img) {
        const c = coverCrop(img.naturalWidth, img.naturalHeight, L.tileSize, L.tileSize);
        ctx.drawImage(img, c.sx, c.sy, c.sw, c.sh, tile.x, tile.y, L.tileSize, L.tileSize);
      } else {
        ctx.fillStyle = muted;
        ctx.font = font(600, 26);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("—", tile.x + L.tileSize / 2, tile.y + L.tileSize / 2);
      }
      ctx.restore();

      // Prompt caption directly below tile (always prompt text, never filename).
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = ink;
      ctx.font = font(700, 22);
      ctx.fillText(fitText(ctx, label, L.tileSize - 8), tile.x + L.tileSize / 2, tile.captionY);
    }
  }

  return new Promise((resolve) => {
    try {
      canvas.toBlob((b) => resolve(b), "image/png");
    } catch {
      resolve(null);
    }
  });
}

export default function HowWeSeeGridMaker() {
  const [state, setState] = useState<HowWeSeeState>(createInitialState);
  const [selected, setSelected] = useState<number | null>(null);
  const [showPrompts, setShowPrompts] = useState(false);
  const [light, setLight] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const slotFileRef = useRef<HTMLInputElement>(null);
  const slotUploadTarget = useRef<number | null>(null);
  const dragFrom = useRef<number | null>(null);
  const objectUrls = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      for (const url of objectUrls.current) URL.revokeObjectURL(url);
      objectUrls.current = [];
    };
  }, []);

  const flash = (text: string) => {
    setNote(text);
    window.setTimeout(() => setNote((n) => (n === text ? "" : n)), 2400);
  };

  const activePerson: PersonId | null =
    state.phase === "personA" ? "a" : state.phase === "personB" ? "b" : null;

  const uploadForPerson = (person: PersonId, files: FileList | null, explicitTarget: number | null = null) => {
    if (!files?.length) return;
    let nextState = state;
    let target = explicitTarget !== null ? explicitTarget : selected;
    let added = 0;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const url = URL.createObjectURL(file);
      const placed = placePersonImage(nextState, person, url, target);
      if (!placed) {
        URL.revokeObjectURL(url);
        flash(`${displayName(nextState, person)}'s grid is full — remove one (×) or tap a square to replace.`);
        break;
      }
      objectUrls.current.push(url);
      nextState = placed.state;
      target = null;
      added += 1;
    }
    if (added > 0) {
      setState(nextState);
      setSelected(null);
    }
    if (fileRef.current) fileRef.current.value = "";
    if (slotFileRef.current) slotFileRef.current.value = "";
  };

  const tapSlot = (person: PersonId, index: number) => {
    if (selected === null) {
      setSelected(index);
      return;
    }
    if (selected === index) {
      setSelected(null);
      return;
    }
    setState((prev) => swapPersonSlots(prev, person, selected, index));
    setSelected(null);
  };

  const openSlotPicker = (index: number) => {
    slotUploadTarget.current = index;
    slotFileRef.current?.click();
  };

  const handleLockAndPass = () => {
    const countA = filledCount(state.slots.a);
    if (countA === 0) {
      flash(`Add at least 1 picture for ${displayName(state, "a")} before locking.`);
      return;
    }
    setSelected(null);
    setState((prev) => lockAndPass(prev));
    track("how_we_see_lock_pass", { tool_type: TOOL_TYPE, locale: "en", slot: countA });
  };

  const handleStartPartner = () => {
    setSelected(null);
    setState((prev) => startPartnerTurn(prev));
    track("how_we_see_partner_start", { tool_type: TOOL_TYPE, locale: "en" });
  };

  const handleReveal = () => {
    const countB = filledCount(state.slots.b);
    if (countB === 0) {
      flash(`Add at least 1 picture for ${displayName(state, "b")} before revealing.`);
      return;
    }
    setSelected(null);
    setState((prev) => revealSideBySide(prev));
    track("how_we_see_reveal", { tool_type: TOOL_TYPE, locale: "en", slot: countB });
  };

  const handleExport = async (mode: "download" | "share") => {
    const total = filledCount(state.slots.a) + filledCount(state.slots.b);
    if (total === 0) {
      flash("Add pictures first before downloading.");
      return;
    }
    setBusy(true);
    const blob = await renderSideBySidePng(state, light);
    setBusy(false);
    if (!blob) {
      flash("Could not create the comparison image — try re-uploading a picture.");
      return;
    }
    const slugA = displayName(state, "a").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "person-a";
    const slugB = displayName(state, "b").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "person-b";
    const filename = `how-we-see-each-other-${slugA}-${slugB}.png`;
    const file = new File([blob], filename, { type: "image/png" });

    track("how_we_see_export", { tool_type: TOOL_TYPE, share_method: mode, locale: "en" });
    track("generate_success", {
      tool_type: TOOL_TYPE,
      generator_mode: `side_by_side_${mode}`,
      result_count: total,
      locale: "en",
    });

    if (mode === "share" && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: state.title.trim() || DEFAULT_TITLE });
        return;
      } catch {
        // User cancelled share; fall through to download.
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const handleResetAll = () => {
    for (const url of objectUrls.current) URL.revokeObjectURL(url);
    objectUrls.current = [];
    setSelected(null);
    setState(createInitialState());
    flash("Started a fresh 2-person round.");
  };

  const nameA = displayName(state, "a");
  const nameB = displayName(state, "b");
  const filledA = filledCount(state.slots.a);
  const filledB = filledCount(state.slots.b);

  const ghost =
    "px-4 py-2 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors disabled:opacity-50";
  const field =
    "w-full bg-[var(--bg-secondary)] border border-white/10 rounded-xl px-3 py-2 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] text-sm";

  const stepIndex =
    state.phase === "personA" ? 0 : state.phase === "handoff" ? 1 : state.phase === "personB" ? 2 : 3;

  const renderEditableGrid = (person: PersonId) => {
    const personSlots = state.slots[person];
    const count = filledCount(personSlots);
    const personLabel = displayName(state, person);
    const heading = panelHeading(state, person);
    const isA = person === "a";

    return (
      <div className="flex flex-col gap-5" data-how-we-see-editor={person}>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)]">
              {isA ? "Turn 1 of 2" : "Turn 2 of 2"}
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">{heading}</h2>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[var(--text-secondary)]">
            {count}/9 filled
          </span>
        </div>

        <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)] gap-6 items-start">
          <div>
            <ul
              className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-[23rem] sm:max-w-none mx-auto"
              aria-label={heading}
              data-how-we-see-grid={person}
            >
              {personSlots.map((slot, i) => {
                const label = promptLabel(state.prompts, i);
                return (
                  <li key={i} className="flex flex-col gap-1">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => tapSlot(person, i)}
                        aria-pressed={selected === i}
                        aria-label={
                          slot
                            ? `${label} (filled). Tap, then tap another square to swap.`
                            : `${label} (empty). Tap to select this square.`
                        }
                        draggable={Boolean(slot)}
                        onDragStart={() => {
                          dragFrom.current = i;
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragFrom.current !== null && dragFrom.current !== i) {
                            setState((prev) => swapPersonSlots(prev, person, dragFrom.current!, i));
                          }
                          dragFrom.current = null;
                        }}
                        className={`aspect-square w-full rounded-lg overflow-hidden border-2 flex flex-col items-center justify-center text-[var(--text-muted)] bg-white/[0.04] transition-colors ${
                          selected === i
                            ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
                            : "border-white/10 hover:border-white/25"
                        }`}
                      >
                        {slot ? (
                          // eslint-disable-next-line @next/next/no-img-element -- local object URL drawn to Canvas
                          <img
                            src={slot.image}
                            alt={label}
                            className="w-full h-full object-cover"
                            draggable={false}
                          />
                        ) : (
                          <span className="text-xs px-2 text-center leading-snug">
                            <span className="block text-lg text-[var(--text-secondary)] mb-0.5">+</span>
                            {label}
                          </span>
                        )}
                      </button>

                      {slot ? (
                        <button
                          type="button"
                          onClick={() => {
                            setState((prev) => removePersonSlot(prev, person, i));
                            setSelected(null);
                          }}
                          aria-label={`Remove photo from ${label}`}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/75 text-white text-sm leading-6 hover:bg-black"
                        >
                          ×
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openSlotPicker(i)}
                          aria-label={`Upload photo for ${label}`}
                          title={`Upload photo for ${label}`}
                          className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-[10px] text-white/90 hover:bg-black"
                        >
                          Pick
                        </button>
                      )}
                    </div>
                    <span className="text-[11px] sm:text-xs font-medium text-center text-[var(--text-secondary)] truncate px-0.5">
                      {label}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-[var(--text-muted)] mt-3">
              Tap a square then another to swap (or drag). Tap <strong>Pick</strong> on any prompt to upload directly to that square. Captions always use the prompt label, never your file name.
            </p>
          </div>

          <div className="flex flex-col gap-4 w-full">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm font-medium text-[var(--text-primary)] mb-1">
                Upload photos for {personLabel}
              </p>
              <p className="text-xs text-[var(--text-muted)] mb-3">
                {selected !== null
                  ? `Selected square: “${promptLabel(state.prompts, selected)}”. Next photo goes there.`
                  : "Pick up to 9 pictures from your device — they stay in your browser."}
              </p>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => uploadForPerson(person, e.target.files)}
                className="w-full text-sm text-[var(--text-secondary)] file:mr-3 file:px-4 file:py-2 file:rounded-xl file:border-0 file:bg-white/10 file:text-[var(--text-primary)] file:cursor-pointer"
              />
              <input
                ref={slotFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const target = slotUploadTarget.current;
                  slotUploadTarget.current = null;
                  uploadForPerson(person, e.target.files, target);
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isA ? (
                <button
                  type="button"
                  className="btn-generate"
                  onClick={handleLockAndPass}
                >
                  <span aria-hidden="true">🔒</span> Lock &amp; Pass to {nameB}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn-generate"
                    onClick={handleReveal}
                  >
                    <span aria-hidden="true">✨</span> Reveal Side-by-Side
                  </button>
                  <button
                    type="button"
                    className={ghost}
                    onClick={() => {
                      setSelected(null);
                      setState((prev) => lockAndPass(prev));
                    }}
                  >
                    Back to handoff
                  </button>
                </>
              )}
              <button
                type="button"
                className={ghost}
                onClick={() => {
                  setState((prev) => clearPersonSlots(prev, person));
                  setSelected(null);
                }}
              >
                Clear {personLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6" data-how-we-see-root>
      <div className="glass-card p-4 sm:p-8 flex flex-col gap-5">
        {/* Step indicator */}
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs" aria-label="2-person grid steps">
          {[
            `1. ${nameA} fills`,
            "2. Lock & Pass",
            `3. ${nameB} fills`,
            "4. Reveal",
          ].map((label, idx) => (
            <li
              key={idx}
              className={`px-3 py-1.5 rounded-lg border text-center truncate ${
                idx === stepIndex
                  ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)] font-semibold"
                  : idx < stepIndex
                    ? "border-white/15 text-[var(--text-primary)] bg-white/[0.04]"
                    : "border-white/10 text-[var(--text-muted)]"
              }`}
            >
              {label}
            </li>
          ))}
        </ol>

        {/* Names + Title + Prompt Customizer */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
            Person A Name
            <input
              value={state.names.a}
              maxLength={LIMITS.name}
              placeholder="Person A"
              onChange={(e) => setState((prev) => setPersonName(prev, "a", e.target.value))}
              className={`${field} mt-1 normal-case tracking-normal`}
            />
          </label>
          <label className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
            Person B Name
            <input
              value={state.names.b}
              maxLength={LIMITS.name}
              placeholder="Person B"
              onChange={(e) => setState((prev) => setPersonName(prev, "b", e.target.value))}
              className={`${field} mt-1 normal-case tracking-normal`}
            />
          </label>
          <label className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
            Comparison Title
            <input
              value={state.title}
              maxLength={LIMITS.title}
              placeholder={DEFAULT_TITLE}
              onChange={(e) => setState((prev) => setTitle(prev, e.target.value))}
              className={`${field} mt-1 normal-case tracking-normal`}
            />
          </label>
        </div>

        {/* Collapsible 9-prompt editor */}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowPrompts((v) => !v)}
              aria-expanded={showPrompts}
              className="text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] transition-colors"
            >
              {showPrompts ? "▾ Hide 9 prompt labels" : "▸ Customize 9 prompt labels (Animal, Place, Color, Food…)"}
            </button>
            {showPrompts && (
              <button
                type="button"
                onClick={() => setState((prev) => resetPrompts(prev))}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--neon-cyan)] underline"
              >
                Reset defaults
              </button>
            )}
          </div>
          {showPrompts && (
            <div className="grid grid-cols-3 gap-2 mt-3" data-prompt-editor>
              {state.prompts.map((p, i) => (
                <label key={i} className="text-[11px] text-[var(--text-muted)]">
                  #{i + 1}
                  <input
                    value={p}
                    maxLength={LIMITS.prompt}
                    placeholder={promptLabel([], i)}
                    onChange={(e) => setState((prev) => setPrompt(prev, i, e.target.value))}
                    className="w-full mt-0.5 bg-[var(--bg-secondary)] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-[var(--text-primary)]"
                  />
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Phase-driven main area (strict spoiler isolation) */}
        {activePerson && isPersonGridVisible(state.phase, activePerson) && renderEditableGrid(activePerson)}

        {state.phase === "handoff" && (
          <div
            className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.05)] p-6 sm:p-10 text-center flex flex-col items-center gap-4"
            data-how-we-see-handoff
          >
            <div className="text-4xl" aria-hidden="true">🔒</div>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
              {nameA}&apos;s grid is locked ({filledA}/9)
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md">
              {nameA}&apos;s pictures are hidden so there are no spoilers. Hand the phone or laptop to <strong>{nameB}</strong> to fill their 9 prompts!
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-1">
              <button type="button" className="btn-generate" onClick={handleStartPartner}>
                Start {nameB}&apos;s Grid →
              </button>
              <button
                type="button"
                className={ghost}
                onClick={() => setState((prev) => ({ ...prev, phase: "personA" }))}
              >
                Edit {nameA}&apos;s grid
              </button>
            </div>
          </div>
        )}

        {state.phase === "revealed" && (
          <div className="flex flex-col gap-5" data-how-we-see-revealed>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)]">Side-by-Side Reveal</p>
                <h2 className="text-xl font-bold text-[var(--text-primary)]">
                  {state.title.trim() || DEFAULT_TITLE}
                </h2>
              </div>
              <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <input type="checkbox" checked={light} onChange={(e) => setLight(e.target.checked)} />
                Light background PNG
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(["a", "b"] as const).map((person) => (
                <div
                  key={person}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 sm:p-4"
                  data-revealed-panel={person}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)] truncate">
                      {panelHeading(state, person)}
                    </h3>
                    <span className="text-xs text-[var(--text-muted)] shrink-0">
                      {person === "a" ? `${filledA}/9` : `${filledB}/9`}
                    </span>
                  </div>
                  <ul className="grid grid-cols-3 gap-2">
                    {state.slots[person].map((slot, i) => {
                      const label = promptLabel(state.prompts, i);
                      return (
                        <li key={i} className="flex flex-col gap-1">
                          <div className="aspect-square w-full rounded-lg overflow-hidden bg-white/[0.05] border border-white/10 flex items-center justify-center text-xs text-[var(--text-muted)]">
                            {slot ? (
                              // eslint-disable-next-line @next/next/no-img-element -- local object URL
                              <img src={slot.image} alt={label} className="w-full h-full object-cover" />
                            ) : (
                              <span>—</span>
                            )}
                          </div>
                          <span className="text-[11px] font-medium text-center text-[var(--text-secondary)] truncate">
                            {label}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn-generate" disabled={busy} onClick={() => handleExport("download")}>
                <span aria-hidden="true">⬇️</span> {busy ? "Making PNG…" : "Download Side-by-Side PNG"}
              </button>
              <button type="button" className={ghost} disabled={busy} onClick={() => handleExport("share")}>
                Share image
              </button>
              <button
                type="button"
                className={ghost}
                onClick={() => {
                  setSelected(null);
                  setState((prev) => ({ ...prev, phase: "personA" }));
                }}
              >
                Edit {nameA}
              </button>
              <button
                type="button"
                className={ghost}
                onClick={() => {
                  setSelected(null);
                  setState((prev) => ({ ...prev, phase: "personB" }));
                }}
              >
                Edit {nameB}
              </button>
              <button type="button" className={ghost} onClick={handleResetAll}>
                Start Over
              </button>
            </div>
          </div>
        )}

        <p className="text-sm text-[var(--neon-cyan)] min-h-5" aria-live="polite">
          {note}
        </p>
      </div>
    </section>
  );
}

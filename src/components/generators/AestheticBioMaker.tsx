"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderBioPreviewCardBlob } from "@/lib/toy/shareCard";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  BIO_FONTS,
  BIO_PLATFORMS,
  BIO_PRESETS,
  BIO_SYMBOLS,
  BIO_VIBES,
  buildAestheticBio,
  type BioPlatform,
  type BioVibe,
} from "@/lib/generators/aestheticBio";

const TOOL = "aesthetic_bio_maker";
const PATH = "/aesthetic-bio-maker";
const SHUFFLE_DURATION_MS = 440;

const VIBE_STYLES: Record<BioVibe, { gradient: string; accent: string; confetti: readonly string[] }> = {
  soft: {
    gradient: "linear-gradient(135deg, rgba(249,168,212,0.18), rgba(196,181,253,0.12) 60%, rgba(255,255,255,0.03))",
    accent: "#f9a8d4",
    confetti: ["#f9a8d4", "#c4b5fd", "#fde68a", "#ffffff"],
  },
  dark: {
    gradient: "linear-gradient(135deg, rgba(168,85,247,0.18), rgba(30,27,75,0.32) 60%, rgba(255,255,255,0.02))",
    accent: "#c084fc",
    confetti: ["#c084fc", "#818cf8", "#e2e8f0", "#ff2d78"],
  },
  y2k: {
    gradient: "linear-gradient(135deg, rgba(0,229,255,0.2), rgba(255,45,120,0.16) 60%, rgba(255,255,255,0.03))",
    accent: "#00e5ff",
    confetti: ["#00e5ff", "#ff2d78", "#ffe234", "#ffffff"],
  },
  minimal: {
    gradient: "linear-gradient(135deg, rgba(226,232,240,0.14), rgba(148,163,184,0.08) 60%, rgba(255,255,255,0.02))",
    accent: "#e2e8f0",
    confetti: ["#e2e8f0", "#94a3b8", "#00e5ff", "#ffffff"],
  },
  kawaii: {
    gradient: "linear-gradient(135deg, rgba(255,122,198,0.22), rgba(253,186,116,0.14) 60%, rgba(255,255,255,0.03))",
    accent: "#ff7ac6",
    confetti: ["#ff7ac6", "#fda4af", "#fde68a", "#ffffff"],
  },
  celestial: {
    gradient: "linear-gradient(135deg, rgba(253,230,138,0.18), rgba(99,102,241,0.18) 60%, rgba(255,255,255,0.03))",
    accent: "#fde68a",
    confetti: ["#fde68a", "#818cf8", "#00e5ff", "#ffffff"],
  },
};

export default function AestheticBioMaker() {
  const [platform, setPlatform] = useState<BioPlatform>("instagram");
  const [vibe, setVibe] = useState<BioVibe>("soft");
  const [fontId, setFontId] = useState<string>("small-caps");
  const [name, setName] = useState("luna · she/her");
  const [mood, setMood] = useState("iced matcha, books & golden hour");
  const [link, setLink] = useState("dms open · link below");
  const [customBio, setCustomBio] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState("");
  const [morphTick, setMorphTick] = useState(0);
  const [shuffling, setShuffling] = useState(false);
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const rafRef = useRef<number>(0);

  const cancelShuffle = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelShuffle, [cancelShuffle]);

  const activePlatform = BIO_PLATFORMS.find((p) => p.id === platform) ?? BIO_PLATFORMS[0];
  const activeVibe = BIO_VIBES.find((v) => v.id === vibe) ?? BIO_VIBES[0];
  const activeFont = BIO_FONTS.find((f) => f.id === fontId) ?? BIO_FONTS[0];
  const vibeStyle = VIBE_STYLES[vibe];

  const generatedBio = useMemo(
    () => buildAestheticBio({ name, mood, link, vibe, fontId }),
    [name, mood, link, vibe, fontId],
  );

  const displayBio = customBio ?? generatedBio;
  const charCount = Array.from(displayBio).length;
  const overLimit = charCount > activePlatform.limit;

  const filteredPresets = useMemo(
    () => BIO_PRESETS.filter((p) => p.vibe === vibe),
    [vibe],
  );

  const copyValue = async (id: string, value: string) => {
    if (!value.trim()) return;
    if (await copyText(value)) {
      playToyWin();
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? "" : c)), 1500);
      if (id === "main") {
        launchToyConfetti({
          originX: 0.5,
          originY: 0.42,
          count: 34,
          colors: vibeStyle.confetti,
        });
      }
      track("copy_result", { tool_type: TOOL, locale: "en", result_type: id });
      track("toy_play_complete", { tool_type: TOOL, action: "bio_copy", locale: "en" });
    }
  };

  const insertSymbol = (sym: string) => {
    playToyClick();
    setCustomBio((prev) => `${prev ?? generatedBio} ${sym}`);
    setMorphTick((n) => n + 1);
  };

  const resetToBuilder = () => {
    playToyClick();
    setCustomBio(null);
    setMorphTick((n) => n + 1);
  };

  const shuffleVibeAndFont = useCallback(() => {
    cancelShuffle();
    playToyClick();
    const otherVibes = BIO_VIBES.filter((v) => v.id !== vibe);
    const otherFonts = BIO_FONTS.filter((f) => f.id !== fontId);
    const targetVibe = otherVibes[Math.floor(Math.random() * otherVibes.length)]?.id ?? BIO_VIBES[0].id;
    const targetFont = otherFonts[Math.floor(Math.random() * otherFonts.length)]?.id ?? BIO_FONTS[0].id;

    const finish = () => {
      setVibe(targetVibe);
      setFontId(targetFont);
      setCustomBio(null);
      setShuffling(false);
      setMorphTick((n) => n + 1);
      setCardMsg("");
      playToyWin();
      launchToyConfetti({
        originX: 0.5,
        originY: 0.36,
        count: 36,
        colors: VIBE_STYLES[targetVibe].confetti,
      });
      track("toy_play_complete", { tool_type: TOOL, action: "bio_vibe_shuffle", locale: "en" });
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const steps = 7;
    const sequence = Array.from({ length: steps }, (_, idx) => {
      if (idx === steps - 1) return { v: targetVibe, f: targetFont };
      return {
        v: BIO_VIBES[(idx * 2 + Math.floor(Math.random() * BIO_VIBES.length)) % BIO_VIBES.length].id,
        f: BIO_FONTS[(idx * 3 + Math.floor(Math.random() * BIO_FONTS.length)) % BIO_FONTS.length].id,
      };
    });

    setShuffling(true);
    setCustomBio(null);
    const start = performance.now();
    let lastIdx = -1;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / SHUFFLE_DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 2.6);
      const idx = Math.min(sequence.length - 1, Math.floor(eased * sequence.length));
      if (idx !== lastIdx) {
        lastIdx = idx;
        setVibe(sequence[idx].v);
        setFontId(sequence[idx].f);
        if (idx < sequence.length - 1) playToyTick(t);
      }
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
        finish();
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [cancelShuffle, vibe, fontId]);

  const saveBioCard = async () => {
    if (cardBusy || shuffling || !displayBio.trim()) return;
    playToyClick();
    setCardBusy(true);
    try {
      const handleBase = name.split("·")[0]?.trim().toLowerCase().replace(/[^a-z0-9._]+/g, ".") || "aesthetic.bio";
      const blob = await renderBioPreviewCardBlob({
        bioText: displayBio,
        vibeId: vibe,
        vibeLabel: activeVibe.label,
        vibeEmoji: activeVibe.emoji,
        fontLabel: activeFont.label,
        platformLabel: activePlatform.label,
        charCount,
        charLimit: activePlatform.limit,
        handle: handleBase,
      });
      const res = await exportToyCardBlob(
        blob,
        `aesthetic-bio-${vibe}-${Date.now()}.png`,
        `✨ Made my ${activeVibe.label} bio card — https://randomtopics.app${PATH}`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        playToyWin();
        setCardMsg(res.status === "copied_and_downloaded" ? "Bio card copied & saved ✓" : "1080×1350 card saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: TOOL, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const chip = (active: boolean) =>
    `toy-press px-3 py-1.5 rounded-full text-xs border transition-colors ${
      active
        ? "border-[var(--neon-pink)] text-[var(--text-primary)] bg-[var(--neon-pink)]/15"
        : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60"
    }`;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6">
      <div className="glass-card p-4 sm:p-8 space-y-6">
        {/* Top tactile bar: Shuffle Vibe & Font + Sound toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={shuffleVibeAndFont}
            data-bio-shuffle
            className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--neon-pink)]/50 bg-[rgba(255,45,120,0.12)] px-4 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[rgba(255,45,120,0.22)] transition-colors"
          >
            <span aria-hidden="true">✨</span>
            <span>{shuffling ? "Morphing style…" : "Shuffle Vibe & Font"}</span>
          </button>
          <ToySoundToggle toolType={TOOL} locale="en" />
        </div>

        {/* Platform selector */}
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">1. Platform limit</p>
          <div className="flex flex-wrap gap-2">
            {BIO_PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  playToyClick();
                  setPlatform(p.id);
                }}
                className={chip(platform === p.id)}
                aria-pressed={platform === p.id}
              >
                {p.label} ({p.limit})
              </button>
            ))}
          </div>
        </div>

        {/* Vibe selector */}
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">2. Aesthetic vibe</p>
          <div className="flex flex-wrap gap-2">
            {BIO_VIBES.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  playToyFlip();
                  setVibe(v.id);
                  setCustomBio(null);
                  setMorphTick((n) => n + 1);
                }}
                className={chip(vibe === v.id)}
                aria-pressed={vibe === v.id}
              >
                {v.emoji} {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font style */}
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">3. Font style</p>
          <div className="flex flex-wrap gap-2">
            {BIO_FONTS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  playToyFlip();
                  setFontId(f.id);
                  setCustomBio(null);
                  setMorphTick((n) => n + 1);
                }}
                className={chip(fontId === f.id)}
                aria-pressed={fontId === f.id}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Builder inputs */}
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="bio-name" className="block text-xs text-[var(--text-muted)] mb-1">
              Line 1 (Name / pronouns)
            </label>
            <input
              id="bio-name"
              type="text"
              value={name}
              maxLength={60}
              onChange={(e) => {
                setName(e.target.value);
                setCustomBio(null);
              }}
              placeholder="luna · she/her"
              className="w-full bg-[var(--bg-secondary)] border border-white/10 rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-pink)]"
            />
          </div>
          <div>
            <label htmlFor="bio-mood" className="block text-xs text-[var(--text-muted)] mb-1">
              Line 2 (Interests / vibe)
            </label>
            <input
              id="bio-mood"
              type="text"
              value={mood}
              maxLength={80}
              onChange={(e) => {
                setMood(e.target.value);
                setCustomBio(null);
              }}
              placeholder="coffee, art & late nights"
              className="w-full bg-[var(--bg-secondary)] border border-white/10 rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-pink)]"
            />
          </div>
          <div>
            <label htmlFor="bio-link" className="block text-xs text-[var(--text-muted)] mb-1">
              Line 3 (Status / link)
            </label>
            <input
              id="bio-link"
              type="text"
              value={link}
              maxLength={60}
              onChange={(e) => {
                setLink(e.target.value);
                setCustomBio(null);
              }}
              placeholder="link below ↓"
              className="w-full bg-[var(--bg-secondary)] border border-white/10 rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-pink)]"
            />
          </div>
        </div>

        {/* Live aesthetic profile preview & editor */}
        <div
          className="rounded-2xl border p-4 space-y-3 transition-[background,border-color] duration-300"
          style={{
            background: vibeStyle.gradient,
            borderColor: `${vibeStyle.accent}55`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="bio-preview" className="text-xs uppercase tracking-widest text-[var(--text-primary)]/80 font-semibold">
              {activeVibe.emoji} {activeVibe.label} · {activeFont.label}
            </label>
            <span className={`text-xs font-semibold ${overLimit ? "text-red-400" : "text-[var(--neon-green)]"}`}>
              {charCount} / {activePlatform.limit} ({activePlatform.label})
            </span>
          </div>

          {/* Live visual profile preview strip with GPU morph on style change (fixed min-height = 0 CLS) */}
          <div
            key={`morph-${morphTick}`}
            data-bio-stage
            className={`min-h-[96px] rounded-xl border border-white/10 bg-[var(--bg-secondary)]/85 px-4 py-3 flex items-center gap-3.5 ${morphTick > 0 ? "toy-bio-morph" : ""}`}
          >
            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-2xl"
              style={{ background: `${vibeStyle.accent}22`, border: `2px solid ${vibeStyle.accent}77` }}
            >
              {activeVibe.emoji}
            </span>
            <p className="min-w-0 flex-1 text-sm sm:text-base leading-relaxed text-[var(--text-primary)] whitespace-pre-line break-words">
              {displayBio}
            </p>
          </div>

          <textarea
            id="bio-preview"
            rows={4}
            value={displayBio}
            onChange={(e) => setCustomBio(e.target.value)}
            className="w-full bg-[var(--bg-secondary)] border border-white/10 rounded-xl px-4 py-3 text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-pink)] resize-y"
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => copyValue("main", displayBio)}
              className="btn-generate toy-press !px-6"
            >
              {copiedId === "main" ? "Copied! ✓" : "📋 Copy bio"}
            </button>
            <button
              type="button"
              onClick={saveBioCard}
              disabled={cardBusy || shuffling}
              data-toy-share-card={TOOL}
              className="toy-press inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.1)] px-4 py-2.5 text-sm font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] disabled:opacity-50"
            >
              <span aria-hidden="true">📸</span>
              <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 card"}</span>
            </button>
            {customBio !== null && (
              <button
                type="button"
                onClick={resetToBuilder}
                className="toy-press px-4 py-2.5 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60"
              >
                Reset to builder
              </button>
            )}
          </div>
          {/* Quick symbols */}
          <div>
            <p className="text-[11px] text-[var(--text-muted)] mb-1.5">Tap to append symbol:</p>
            <div className="flex flex-wrap gap-1.5">
              {BIO_SYMBOLS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => insertSymbol(sym)}
                  className="toy-press px-2.5 py-1 rounded-lg text-xs border border-white/10 bg-white/[0.03] text-[var(--text-primary)] hover:border-[var(--neon-pink)]/60 transition-colors"
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ready-to-copy presets for current vibe */}
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)] mb-3" style={{ fontFamily: "var(--font-display)" }}>
            Ready-to-copy {activeVibe.label} bios
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {filteredPresets.map((preset) => (
              <div
                key={preset.id}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    {preset.label}
                  </span>
                  <p className="text-sm text-[var(--text-primary)] whitespace-pre-line break-words">
                    {preset.text}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => copyValue(preset.id, preset.text)}
                    className={`toy-press flex-1 text-xs font-semibold py-1.5 rounded-lg transition-colors ${
                      copiedId === preset.id
                        ? "bg-[var(--neon-green)]/20 text-[var(--neon-green)]"
                        : "bg-white/5 text-[var(--text-secondary)] hover:bg-white/10"
                    }`}
                  >
                    {copiedId === preset.id ? "Copied!" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playToyFlip();
                      setCustomBio(preset.text);
                      setMorphTick((n) => n + 1);
                    }}
                    className="toy-press px-2.5 py-1.5 rounded-lg text-xs border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL}
        items={TOY_PLAY_NEXT[PATH]}
        heading="Play Next · Finish Your Profile Vibe"
      />
    </section>
  );
}

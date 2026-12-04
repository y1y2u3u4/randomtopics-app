"use client";

import { useMemo, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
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

export default function AestheticBioMaker() {
  const [platform, setPlatform] = useState<BioPlatform>("instagram");
  const [vibe, setVibe] = useState<BioVibe>("soft");
  const [fontId, setFontId] = useState<string>("small-caps");
  const [name, setName] = useState("luna · she/her");
  const [mood, setMood] = useState("iced matcha, books & golden hour");
  const [link, setLink] = useState("dms open · link below");
  const [customBio, setCustomBio] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState("");

  const activePlatform = BIO_PLATFORMS.find((p) => p.id === platform) ?? BIO_PLATFORMS[0];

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
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? "" : c)), 1500);
      track("copy_result", { tool_type: TOOL, locale: "en", result_type: id });
    }
  };

  const insertSymbol = (sym: string) => {
    setCustomBio((prev) => `${prev ?? generatedBio} ${sym}`);
  };

  const resetToBuilder = () => {
    setCustomBio(null);
  };

  const chip = (active: boolean) =>
    `px-3 py-1.5 rounded-full text-xs border transition-colors ${
      active
        ? "border-[var(--neon-pink)] text-[var(--text-primary)] bg-[var(--neon-pink)]/15"
        : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60"
    }`;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6">
      <div className="glass-card p-4 sm:p-8 space-y-6">
        {/* Platform selector */}
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">1. Platform limit</p>
          <div className="flex flex-wrap gap-2">
            {BIO_PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlatform(p.id)}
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
                  setVibe(v.id);
                  setCustomBio(null);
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
                  setFontId(f.id);
                  setCustomBio(null);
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

        {/* Live preview & editor */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="bio-preview" className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
              Your aesthetic bio (editable)
            </label>
            <span className={`text-xs font-semibold ${overLimit ? "text-red-400" : "text-[var(--neon-green)]"}`}>
              {charCount} / {activePlatform.limit} ({activePlatform.label})
            </span>
          </div>
          <textarea
            id="bio-preview"
            rows={4}
            value={displayBio}
            onChange={(e) => setCustomBio(e.target.value)}
            className="w-full bg-[var(--bg-secondary)] border border-white/10 rounded-xl px-4 py-3 text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-pink)] resize-y"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => copyValue("main", displayBio)}
              className="btn-generate !px-6"
            >
              {copiedId === "main" ? "Copied!" : "📋 Copy bio"}
            </button>
            {customBio !== null && (
              <button
                type="button"
                onClick={resetToBuilder}
                className="px-4 py-2.5 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60"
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
                  className="px-2.5 py-1 rounded-lg text-xs border border-white/10 bg-white/[0.03] text-[var(--text-primary)] hover:border-[var(--neon-pink)]/60 transition-colors"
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
            Ready-to-copy {BIO_VIBES.find((v) => v.id === vibe)?.label} bios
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
                    className={`flex-1 text-xs font-semibold py-1.5 rounded-lg transition-colors ${
                      copiedId === preset.id
                        ? "bg-[var(--neon-green)]/20 text-[var(--neon-green)]"
                        : "bg-white/5 text-[var(--text-secondary)] hover:bg-white/10"
                    }`}
                  >
                    {copiedId === preset.id ? "Copied!" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomBio(preset.text)}
                    className="px-2.5 py-1.5 rounded-lg text-xs border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

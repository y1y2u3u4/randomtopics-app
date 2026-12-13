"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  SAMPLE_TEXT,
  computeCharacterStats,
  evaluatePlatformLimits,
} from "@/lib/generators/characterCounter";
import { track } from "@/lib/track";

export default function CharacterCounterApp() {
  const [text, setText] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const hasTrackedTyping = useRef<boolean>(false);

  const stats = useMemo(() => computeCharacterStats(text), [text]);
  const platformStatuses = useMemo(
    () => evaluatePlatformLimits(stats.characters),
    [stats.characters],
  );

  const overLimitCount = useMemo(
    () => platformStatuses.filter((p) => p.isOverLimit).length,
    [platformStatuses],
  );

  const handleTextChange = (next: string) => {
    setText(next);
    setCopied(false);
    if (next.trim().length > 0 && !hasTrackedTyping.current) {
      hasTrackedTyping.current = true;
      track("generate_success", {
        generator: "character-counter",
        action: "live_input",
      });
    }
  };

  const handleLoadSample = () => {
    setText(SAMPLE_TEXT);
    setCopied(false);
    setStatusMessage("Sample text loaded — inspect live counts and platform limit bars below.");
    track("generate_success", {
      generator: "character-counter",
      action: "sample_text",
    });
  };

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setStatusMessage("Copied text to clipboard.");
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "character-counter",
      chars: stats.characters,
    });
    track("generate_success", {
      generator: "character-counter",
      action: "copy_text",
    });
  };

  const handleClear = () => {
    if (!text) return;
    setText("");
    setCopied(false);
    setStatusMessage("Cleared text editor.");
    track("generate_success", {
      generator: "character-counter",
      action: "clear",
    });
  };

  return (
    <section
      className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-character-counter-app
    >
      <div className="glass-card p-5 sm:p-7 space-y-5">
        {/* Top Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <label htmlFor="character-counter-textarea" className="control-label">
            Type or Paste Your Text
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-cc-sample
              onClick={handleLoadSample}
              className="category-tag text-xs font-semibold"
            >
              Sample Text
            </button>
            <button
              type="button"
              data-cc-copy
              disabled={text.length === 0}
              onClick={handleCopy}
              className="category-tag text-xs font-semibold disabled:opacity-35 disabled:cursor-not-allowed"
            >
              {copied ? "✓ Copied!" : "Copy Text"}
            </button>
            <button
              type="button"
              data-cc-clear
              disabled={text.length === 0}
              onClick={handleClear}
              className="category-tag text-xs font-semibold disabled:opacity-35 disabled:cursor-not-allowed"
            >
              Clear
            </button>
            <Link
              prefetch={false}
              href="/case-converter"
              data-cc-case-converter-link
              className="rounded-full border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-3 py-1.5 text-xs font-semibold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.16)] transition-colors"
            >
              Case Converter →
            </Link>
          </div>
        </div>

        {/* 6 Live Core Metrics */}
        <div
          data-cc-stats-grid
          aria-live="polite"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
        >
          <div className="rounded-xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.08)] px-3 py-2.5 min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] truncate">
              Characters
            </p>
            <p
              data-stat-chars
              className="mt-0.5 text-2xl font-extrabold tabular-nums text-[var(--neon-cyan)]"
            >
              {stats.characters.toLocaleString("en-US")}
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">with spaces</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3 py-2.5 min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] truncate">
              No Spaces
            </p>
            <p
              data-stat-chars-no-spaces
              className="mt-0.5 text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
            >
              {stats.charactersNoSpaces.toLocaleString("en-US")}
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">no spaces</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3 py-2.5 min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] truncate">
              Words
            </p>
            <p
              data-stat-words
              className="mt-0.5 text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
            >
              {stats.words.toLocaleString("en-US")}
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">total words</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3 py-2.5 min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] truncate">
              Sentences
            </p>
            <p
              data-stat-sentences
              className="mt-0.5 text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
            >
              {stats.sentences.toLocaleString("en-US")}
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">detected</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3 py-2.5 min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] truncate">
              Paragraphs
            </p>
            <p
              data-stat-paragraphs
              className="mt-0.5 text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
            >
              {stats.paragraphs.toLocaleString("en-US")}
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">text blocks</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3 py-2.5 min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] truncate">
              Read / Speak
            </p>
            <p
              data-stat-reading-time
              className="mt-1 text-sm font-extrabold tabular-nums text-[var(--text-primary)] truncate"
            >
              Read: {stats.readingTimeLabel}
            </p>
            <p
              data-stat-speaking-time
              className="text-xs font-semibold tabular-nums text-[var(--neon-pink)] truncate mt-0.5"
            >
              Speak: {stats.speakingTimeLabel}
            </p>
          </div>
        </div>

        {/* Live Textarea */}
        <textarea
          id="character-counter-textarea"
          data-cc-textarea
          rows={7}
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="Start typing or paste your X post, Instagram bio, SEO meta title, essay, or SMS draft here — or click 'Sample Text' to test all 6 platform character limits instantly..."
          className="w-full rounded-2xl bg-[rgba(8,8,15,0.75)] border border-white/15 p-4 text-sm sm:text-base leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/65 focus:outline-none focus:border-[var(--neon-cyan)] resize-y min-h-[170px]"
        />

        {statusMessage && (
          <p
            data-cc-status
            aria-live="polite"
            className="text-xs text-[var(--neon-cyan)]"
          >
            {statusMessage}
          </p>
        )}

        {/* 6 Platform Real-Time Character Limit Progress Bars */}
        <div className="space-y-3 pt-2 border-t border-white/[0.06]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="control-label">Live Platform Character Limits (6 Channels)</p>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              {overLimitCount > 0 ? (
                <strong className="text-rose-400">
                  {overLimitCount} of 6 over limit
                </strong>
              ) : (
                "All 6 within limit"
              )}
            </span>
          </div>

          <div
            data-platform-limits-grid
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {platformStatuses.map((platform) => {
              const cardBorder = platform.isOverLimit
                ? "border-rose-500/60 bg-rose-500/[0.09]"
                : platform.isNearLimit
                  ? "border-amber-400/45 bg-amber-500/[0.06]"
                  : "border-white/10 bg-[rgba(8,8,15,0.55)]";

              const barFill = platform.isOverLimit
                ? "bg-rose-500"
                : platform.isNearLimit
                  ? "bg-amber-400"
                  : "bg-[var(--neon-cyan)]";

              const statusColor = platform.isOverLimit
                ? "text-rose-400 font-bold"
                : platform.isNearLimit
                  ? "text-amber-300 font-semibold"
                  : "text-[var(--text-muted)]";

              return (
                <div
                  key={platform.id}
                  data-platform-card={platform.id}
                  data-over-limit={platform.isOverLimit ? "true" : "false"}
                  className={`rounded-xl border p-3.5 space-y-2 transition-colors min-w-0 ${cardBorder}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                      {platform.label}
                    </span>
                    <span
                      className={`text-xs font-mono tabular-nums shrink-0 ${
                        platform.isOverLimit ? "text-rose-400 font-bold" : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {platform.used.toLocaleString("en-US")} /{" "}
                      {platform.limit.toLocaleString("en-US")}
                    </span>
                  </div>

                  <div
                    className="h-2 w-full overflow-hidden rounded-full bg-white/10"
                    role="progressbar"
                    aria-label={`${platform.label} character limit`}
                    aria-valuenow={Math.min(platform.used, platform.limit)}
                    aria-valuemin={0}
                    aria-valuemax={platform.limit}
                  >
                    <div
                      data-platform-bar={platform.id}
                      style={{ width: `${platform.percent}%` }}
                      className={`h-full rounded-full transition-all duration-150 ${barFill}`}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                    <span className="text-[var(--text-muted)] truncate">{platform.hint}</span>
                    <span data-platform-status={platform.id} className={`shrink-0 ${statusColor}`}>
                      {platform.statusLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { track } from "@/lib/track";
import { playToyClick } from "@/lib/toy/sfx";

export interface ToyPlayNextItem {
  href: string;
  emoji: string;
  title: string;
  tagline: string;
  accent: string;
}

interface ToyPlayNextBarProps {
  from: string;
  toolType: string;
  items: readonly ToyPlayNextItem[];
  heading?: string;
  locale?: "en" | "es";
}

/**
 * Seamless "Play Next" 3-card visual toy discovery bar rendered immediately below
 * the result area. Uses native <a href> so Mediavine gets a fresh full-document load,
 * reserves fixed min-heights for strict 0 CLS, and logs `toy_next_click`.
 */
export default function ToyPlayNextBar({
  from,
  toolType,
  items,
  heading = "Play Next · Keep the Streak Going",
  locale = "en",
}: ToyPlayNextBarProps) {
  if (!items.length) return null;

  return (
    <nav
      aria-label="Play Next"
      data-toy-play-next={from}
      className="mt-5 rounded-2xl border border-white/10 bg-white/[0.025] p-3.5 sm:p-4 print:hidden"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--neon-cyan)]">
          {heading}
        </p>
        <span className="text-[11px] text-[#b4bfd8]">
          {locale === "es" ? "3 juegos rápidos →" : "3 quick toys →"}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {items.slice(0, 3).map((item, idx) => (
          <a
            key={item.href}
            href={item.href}
            data-toy-next-card={item.href}
            onClick={() => {
              playToyClick();
              const slot = `toy_next_${idx + 1}`;
              track("toy_next_click", {
                tool_type: toolType,
                from,
                target_path: item.href,
                slot,
                locale,
              });
              track("keep_playing_click", {
                tool_type: toolType,
                from,
                target_path: item.href,
                slot,
                locale,
              });
            }}
            className="toy-press toy-shimmer-card group flex min-h-[72px] items-center gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)]/90 px-3.5 py-2.5 text-left transition-colors hover:border-[var(--neon-cyan)]/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]"
          >
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl shadow-inner"
              style={{
                background: `linear-gradient(135deg, ${item.accent}33, ${item.accent}14)`,
                border: `1px solid ${item.accent}55`,
              }}
            >
              {item.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold leading-tight text-[var(--text-primary)] group-hover:text-[var(--neon-cyan)]">
                {item.title}
              </span>
              <span className="mt-0.5 block truncate text-xs leading-tight text-[#b4bfd8]">
                {item.tagline}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="shrink-0 text-sm font-bold text-[#9aa5c2] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--neon-cyan)]"
            >
              →
            </span>
          </a>
        ))}
      </div>
    </nav>
  );
}

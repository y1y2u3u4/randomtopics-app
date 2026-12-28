"use client";

import { useSyncExternalStore } from "react";
import { isToySfxEnabled, setToySfxEnabled, subscribeToySfx } from "@/lib/toy/sfx";
import { track } from "@/lib/track";

interface ToySoundToggleProps {
  toolType: string;
  locale?: "en" | "es";
  className?: string;
}

const getServerSnapshot = () => false;

/**
 * Compact doodles.toys-style Web Audio SFX toggle pill.
 * Default muted (0 CLS, consistent SSR snapshot), unlocks AudioContext on opt-in,
 * and logs `toy_sfx_toggle` to GA4 + Umami.
 */
export default function ToySoundToggle({
  toolType,
  locale = "en",
  className = "",
}: ToySoundToggleProps) {
  const enabled = useSyncExternalStore(subscribeToySfx, isToySfxEnabled, getServerSnapshot);

  const toggle = () => {
    const next = setToySfxEnabled(!enabled);
    track("toy_sfx_toggle", { tool_type: toolType, enabled: next, locale });
  };

  const labelOn = locale === "es" ? "Sonido: ON" : "Sound on";
  const labelOff = locale === "es" ? "Sonido: OFF" : "Sound off";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      data-toy-sfx-toggle={toolType}
      className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold tracking-wide transition-colors ${
        enabled
          ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] shadow-[0_0_16px_rgba(0,229,255,0.18)]"
          : "border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:border-white/30 hover:text-[var(--text-primary)]"
      } ${className}`}
    >
      <span aria-hidden="true" className="text-sm leading-none">
        {enabled ? "🔊" : "🔇"}
      </span>
      <span>{enabled ? labelOn : labelOff}</span>
    </button>
  );
}

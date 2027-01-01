// Zero-asset Web Audio synthesizer extensions for Batch 9 party & utility toys.
// Strictly honors the global default-muted `isToySfxEnabled()` toggle and never fetches external audio.
import { isToySfxEnabled } from "@/lib/toy/sfx";

type AudioContextCtor = typeof AudioContext;

let partyCtx: AudioContext | null = null;

function ensurePartyContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { webkitAudioContext?: AudioContextCtor };
  const Ctor = window.AudioContext ?? w.webkitAudioContext ?? null;
  if (!Ctor) return null;
  try {
    if (!partyCtx) partyCtx = new Ctor();
    if (partyCtx.state === "suspended") {
      void partyCtx.resume().catch(() => {});
    }
    return partyCtx;
  } catch {
    return null;
  }
}

/** Metallic two-harmonic coin toss clink + shimmer ring for 3D coin flip reveals. */
export function playToyCoinClink(): void {
  if (!isToySfxEnabled()) return;
  const ctx = ensurePartyContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const partials: readonly [number, number, number][] = [
      [1480, 0.055, 0.24],
      [2960, 0.028, 0.18],
      [4186, 0.014, 0.12],
    ];
    for (const [freq, peak, dur] of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.985, now + dur);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
  } catch {
    /* Web Audio is strictly decorative */
  }
}

/** Crisp mechanical split-flap tile clack for flip-calendar rolls. */
export function playToySplitFlap(progress = 0): void {
  if (!isToySfxEnabled()) return;
  const ctx = ensurePartyContext();
  if (!ctx) return;
  try {
    const clamped = Math.max(0, Math.min(1, progress));
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(420 - clamped * 140, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.022);
    gain.gain.setValueAtTime(0.036, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.026);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.028);
  } catch {
    /* decorative */
  }
}

/** Warm rising bell chime when the Icebreaker countdown timer completes. */
export function playToyTimerChime(): void {
  if (!isToySfxEnabled()) return;
  const ctx = ensurePartyContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes: readonly [number, number, number][] = [
      [880, 0, 0.34],
      [1174.66, 0.11, 0.44],
      [1760, 0.22, 0.5],
    ];
    for (const [freq, offset, dur] of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + offset;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0008, start);
      gain.gain.linearRampToValueAtTime(0.065, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }
  } catch {
    /* decorative */
  }
}

/** Soft countdown pip for the final 3 seconds of the Icebreaker timer. */
export function playToyCountdownPip(): void {
  if (!isToySfxEnabled()) return;
  const ctx = ensurePartyContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(740, now);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    /* decorative */
  }
}

/** Gentle low two-note cue when guessing a Truth instead of the Lie. */
export function playToyWrongGuess(): void {
  if (!isToySfxEnabled()) return;
  const ctx = ensurePartyContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    [330, 246.94].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.075;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.045, start);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.12);
    });
  } catch {
    /* decorative */
  }
}

// Lightweight zero-asset Web Audio synthesizer for doodles.toys-style tactile SFX.
// Default muted until user opts in via toggle; preference persists in localStorage.
// Safe no-op during SSR, tests, or browsers without Web Audio.

const SFX_STORAGE_KEY = "rt_toy_sfx_v1";

type AudioContextCtor = typeof AudioContext;

let sharedCtx: AudioContext | null = null;
let cachedEnabled: boolean | null = null;
const listeners = new Set<() => void>();

function getAudioCtor(): AudioContextCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

export function isToySfxEnabled(): boolean {
  if (cachedEnabled !== null) return cachedEnabled;
  if (typeof window === "undefined") return false;
  try {
    cachedEnabled = window.localStorage?.getItem(SFX_STORAGE_KEY) === "1";
  } catch {
    cachedEnabled = false;
  }
  return cachedEnabled;
}

export function subscribeToySfx(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function ensureContext(): AudioContext | null {
  const Ctor = getAudioCtor();
  if (!Ctor) return null;
  try {
    if (!sharedCtx) sharedCtx = new Ctor();
    if (sharedCtx.state === "suspended") {
      void sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

export function setToySfxEnabled(next: boolean): boolean {
  cachedEnabled = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage?.setItem(SFX_STORAGE_KEY, next ? "1" : "0");
    } catch {
      /* storage blocked — in-memory preference still works */
    }
  }
  if (next) {
    ensureContext();
    playToyClick(true);
  }
  listeners.forEach((fn) => fn());
  return next;
}

/** Short crisp tactile tap/click sound for buttons, chips, and toggles. */
export function playToyClick(force = false): void {
  if (!force && !isToySfxEnabled()) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.026);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  } catch {
    /* Web Audio is strictly decorative */
  }
}

/** Wooden peg clapper tick for spinning wheels; progress (0..1) softens pitch as wheel slows. */
export function playToyTick(progress = 0): void {
  if (!isToySfxEnabled()) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const clamped = Math.max(0, Math.min(1, progress));
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const startFreq = 920 - clamped * 340;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.02);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.024);
  } catch {
    /* decorative */
  }
}

/** Crisp two-note shuffle/flip snap for revealing cards or questions. */
export function playToyFlip(): void {
  if (!isToySfxEnabled()) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    [390, 560].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.032;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, start + 0.035);
      gain.gain.setValueAtTime(0.04, start);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.042);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.045);
    });
  } catch {
    /* decorative */
  }
}

/** Crisp celebratory major arpeggio chime on winner landing or daily solve. */
export function playToyWin(): void {
  if (!isToySfxEnabled()) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const base = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = base + idx * 0.06;
      const dur = idx === notes.length - 1 ? 0.36 : 0.22;
      osc.type = idx === notes.length - 1 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.075, start + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  } catch {
    /* decorative */
  }
}

/** Tactile low-pitch ink-stamp thump for passport/boarding-pass landings. */
export function playToyStamp(): void {
  if (!isToySfxEnabled()) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.085);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.095);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {
    /* decorative */
  }
}

/** Crisp scoreboard countdown-zero arena buzzer horn (respects global muted-by-default toggle). */
export function playToyBuzzer(): void {
  if (!isToySfxEnabled()) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    // Dual-detuned sawtooth/square chord through gentle envelope for unmistakable game-clock horn.
    const freqs = [174.61, 220.0, 261.63];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? "sawtooth" : "square";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.065 : 0.04, now + 0.025);
      gain.gain.setValueAtTime(idx === 0 ? 0.065 : 0.04, now + 0.56);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);
    });
  } catch {
    /* decorative */
  }
}

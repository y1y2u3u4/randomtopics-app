// Pure physics, angle-to-sector mapping, roster, and deck selection helpers for /spin-the-bottle.
// Zero DOM or AI dependencies so every mathematical invariant is unit-testable in Node.

import {
  PLAYER_PRESETS,
  SPIN_PROMPTS,
  type SpinModeId,
  type SpinPrompt,
} from "@/data/spinTheBottle";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 16;
export const DEFAULT_PLAYERS: readonly string[] = PLAYER_PRESETS[0].names;

/** Normalize any finite degree angle into [0, 360). */
export function normalizeAngle(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

/** Angular width (in degrees) of each player wedge for `count` players. */
export function sectorSpan(count: number): number {
  const safeCount = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, Math.floor(count)));
  return 360 / safeCount;
}

/** Center angle (in degrees, clockwise from 12 o'clock = 0 deg) for player `index`. */
export function sectorCenterAngle(index: number, count: number): number {
  const safeCount = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, Math.floor(count)));
  const safeIndex = ((Math.floor(index) % safeCount) + safeCount) % safeCount;
  return safeIndex * (360 / safeCount);
}

/**
 * Exact angle-to-sector mapping.
 * Player 0 is centered at 0 deg (12 o'clock) and owns [-span/2, +span/2) mod 360.
 * Player k is centered at k * span and owns [k * span - span/2, k * span + span/2) mod 360.
 */
export function sectorIndexFromAngle(angleDeg: number, count: number): number {
  const safeCount = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, Math.floor(count)));
  const span = 360 / safeCount;
  const shifted = normalizeAngle(angleDeg + span / 2);
  const idx = Math.floor(shifted / span);
  return idx >= safeCount ? 0 : idx;
}

/**
 * Smooth physical bottle spin easing curve (t in [0, 1] -> [0, 1]).
 * Blends a brief launch acceleration with natural viscous deceleration so the
 * bottle flicks smoothly, whirs fast, and glides softly into the winning wedge.
 */
export function dampedSpinProgress(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped === 0) return 0;
  if (clamped === 1) return 1;
  // Quartic ease-out with subtle initial flick impulse
  const inv = 1 - clamped;
  const easeOut = 1 - inv * inv * inv * inv;
  const smoothStart = clamped < 0.08 ? (clamped / 0.08) * 0.08 : 0.08 + (clamped - 0.08);
  return Math.min(1, easeOut * 0.96 + smoothStart * 0.04);
}

export interface SpinPlanInput {
  currentAngle: number;
  playerCount: number;
  usedIndices?: ReadonlySet<number>;
  avoidRepeats?: boolean;
  rng?: () => number;
}

export interface SpinPlan {
  targetIndex: number;
  targetAngle: number;
  turns: number;
  durationMs: number;
  resetCycle: boolean;
}

/**
 * Compute a fair spin plan that ALWAYS lands strictly inside the winning
 * player's sector (never ambiguously on a wedge divider).
 */
export function computeSpinPlan(input: SpinPlanInput): SpinPlan {
  const rng = input.rng ?? Math.random;
  const count = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, Math.floor(input.playerCount)));
  const used = input.usedIndices ?? new Set<number>();

  let eligible: number[] = [];
  let resetCycle = false;

  if (input.avoidRepeats) {
    for (let i = 0; i < count; i++) {
      if (!used.has(i)) eligible.push(i);
    }
    if (eligible.length === 0) {
      resetCycle = true;
      eligible = Array.from({ length: count }, (_, i) => i);
    }
  } else {
    eligible = Array.from({ length: count }, (_, i) => i);
  }

  const pickPos = Math.min(eligible.length - 1, Math.floor(rng() * eligible.length));
  const targetIndex = eligible[pickPos];

  const span = 360 / count;
  // Keep landing offset strictly within +/- 32% of sector span so the neck clearly points inside the wedge.
  const innerOffset = (rng() * 2 - 1) * (span * 0.32);
  const desiredMod = normalizeAngle(targetIndex * span + innerOffset);

  const currentMod = normalizeAngle(input.currentAngle);
  const forwardDelta = (desiredMod - currentMod + 360) % 360;
  const turns = 5 + Math.floor(rng() * 4); // 5 to 8 full rotations
  const totalDelta = turns * 360 + forwardDelta;
  const targetAngle = input.currentAngle + totalDelta;

  // Duration scales naturally with rotation count (3.5s - 4.6s)
  const durationMs = Math.round(3400 + (turns - 5) * 320 + rng() * 260);

  return {
    targetIndex,
    targetAngle,
    turns,
    durationMs,
    resetCycle,
  };
}

/** Unbiased Fisher-Yates shuffle returning a new array. */
export function shuffleList<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Clean up a player label so empty inputs still show a readable seat name. */
export function sanitizePlayerName(raw: string, fallbackIndex: number): string {
  const trimmed = raw.trim().replace(/\s+/g, " ");
  if (!trimmed) return `Player ${fallbackIndex + 1}`;
  return trimmed.slice(0, 22);
}

/** Filter prompts for the active pack or "all". */
export function getPromptsForMode(mode: SpinModeId): SpinPrompt[] {
  if (mode === "all") return SPIN_PROMPTS;
  return SPIN_PROMPTS.filter((p) => p.pack === mode);
}

/** Draw the next non-repeating prompt for the active mode, resetting cleanly once exhausted. */
export function pickNextPrompt(opts: {
  mode: SpinModeId;
  usedPromptIds: ReadonlySet<string>;
  rng?: () => number;
}): { prompt: SpinPrompt; resetDeck: boolean } {
  const rng = opts.rng ?? Math.random;
  const pool = getPromptsForMode(opts.mode);
  const unseen = pool.filter((p) => !opts.usedPromptIds.has(p.id));
  const resetDeck = unseen.length === 0;
  const source = resetDeck ? pool : unseen;
  const index = Math.min(source.length - 1, Math.floor(rng() * source.length));
  return { prompt: source[index], resetDeck };
}

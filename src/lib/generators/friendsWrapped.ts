// Pure logic for /friends-wrapped: state, sanitising, share-link encoding,
// award assignment and the friend-group personality. No DOM here, so the
// regression script can load it and a shared link reproduces the same cards.

import { AWARDS, PERSONALITIES, THEMES, TAG_LABELS, type Award, type Personality, type Tag } from "@/data/generators/friendsWrapped";
import { createRng, shuffle } from "@/lib/randomGenerators";

export interface WrappedState {
  group: string;
  year: number;
  theme: string;
  names: string[];
  hangouts: number;
  messages: number;
  spot: string;
  song: string;
  joke: string;
  moment: string;
  goal: string;
  tags: Tag[];
  /** Seed for award shuffling; "Shuffle awards" just changes it. */
  seed: number;
  /** Optional per-friend award ids (same order as names) once someone picks by hand. */
  awards?: string[];
}

export const MIN_FRIENDS = 2;
export const MAX_FRIENDS = 8;
export const NAME_MAX = 16;
export const TEXT_MAX = 42;
export const MAX_TAGS = 3;
export const SLIDES = ["cover", "numbers", "awards", "soundtrack", "moment", "personality", "summary"] as const;
export type Slide = (typeof SLIDES)[number];

export const SLIDE_LABELS: Record<Slide, string> = {
  cover: "Cover", numbers: "By the numbers", awards: "Awards", soundtrack: "Song & joke", moment: "Moment of the year", personality: "Group personality", summary: "Summary",
};

const TAG_IDS = Object.keys(TAG_LABELS) as Tag[];
const AWARD_IDS = new Set(AWARDS.map((a) => a.id));

const clean = (v: unknown, max: number): string =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";

const int = (v: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

/** Make any (possibly hostile) object into a valid state. Never throws. */
export function sanitize(raw: unknown, fallback: WrappedState): WrappedState {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const names = (Array.isArray(r.names) ? r.names : []).map((n) => clean(n, NAME_MAX)).filter(Boolean).slice(0, MAX_FRIENDS);
  const tags = (Array.isArray(r.tags) ? r.tags : []).filter((t): t is Tag => TAG_IDS.includes(t as Tag));
  const awards = Array.isArray(r.awards) ? r.awards.map((a) => (typeof a === "string" && AWARD_IDS.has(a) ? a : "")) : undefined;
  return {
    group: clean(r.group, TEXT_MAX) || fallback.group,
    year: int(r.year, 2000, 2100, fallback.year),
    theme: THEMES.some((t) => t.id === r.theme) ? (r.theme as string) : fallback.theme,
    names: names.length >= MIN_FRIENDS ? names : fallback.names,
    hangouts: int(r.hangouts, 0, 9999, fallback.hangouts),
    messages: int(r.messages, 0, 9_999_999, fallback.messages),
    spot: clean(r.spot, TEXT_MAX),
    song: clean(r.song, TEXT_MAX),
    joke: clean(r.joke, TEXT_MAX),
    moment: clean(r.moment, TEXT_MAX),
    goal: clean(r.goal, TEXT_MAX),
    tags: [...new Set(tags)].slice(0, MAX_TAGS),
    seed: int(r.seed, 1, 2_147_483_647, fallback.seed),
    ...(awards && awards.some(Boolean) ? { awards: awards.slice(0, MAX_FRIENDS) } : {}),
  };
}

// base64url over UTF-8 so names like "Zoë" or "陈" survive the share link.
function toB64Url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64Url(s: string): string {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** Compact share code for the URL hash (keeps the query string clean). */
export function encodeState(s: WrappedState): string {
  const o: Record<string, unknown> = {
    g: s.group, y: s.year, t: s.theme, n: s.names, h: s.hangouts, m: s.messages,
    sp: s.spot, so: s.song, j: s.joke, mo: s.moment, go: s.goal, tg: s.tags, s: s.seed,
  };
  if (s.awards?.some(Boolean)) o.aw = s.awards;
  return toB64Url(JSON.stringify(o));
}

export function decodeState(code: string | null | undefined, fallback: WrappedState): WrappedState | null {
  if (!code || code.length > 4000 || !/^[A-Za-z0-9_-]+$/.test(code)) return null;
  try {
    const o = JSON.parse(fromB64Url(code)) as Record<string, unknown>;
    if (!o || typeof o !== "object") return null;
    return sanitize({
      group: o.g, year: o.y, theme: o.t, names: o.n, hangouts: o.h, messages: o.m,
      spot: o.sp, song: o.so, joke: o.j, moment: o.mo, goal: o.go, tags: o.tg, seed: o.s, awards: o.aw,
    }, fallback);
  } catch {
    return null;
  }
}

/** One award per friend, no duplicates. Hand-picked awards win; the rest come from the seed. */
export function awardsFor(s: WrappedState): { name: string; award: Award }[] {
  const order = shuffle(AWARDS, createRng(s.seed));
  const picked = new Set<string>();
  const manual = s.names.map((_, i) => {
    const id = s.awards?.[i];
    if (id && !picked.has(id)) { picked.add(id); return AWARDS.find((a) => a.id === id)!; }
    return null;
  });
  const rest = order.filter((a) => !picked.has(a.id));
  let k = 0;
  return s.names.map((name, i) => ({ name, award: manual[i] ?? rest[k++] }));
}

/** Next award for one friend (tap to cycle), skipping awards other friends hold. */
export function cycleAward(s: WrappedState, index: number): string[] {
  const current = awardsFor(s);
  const taken = new Set(current.filter((_, i) => i !== index).map((x) => x.award.id));
  const start = AWARDS.findIndex((a) => a.id === current[index].award.id);
  let next = current[index].award;
  for (let step = 1; step <= AWARDS.length; step++) {
    const cand = AWARDS[(start + step) % AWARDS.length];
    if (!taken.has(cand.id)) { next = cand; break; }
  }
  return current.map((x, i) => (i === index ? next.id : x.award.id));
}

/** Best tag overlap wins; ties (and no tags) are broken by the seed so it's stable for a shared link. */
export function personalityFor(s: WrappedState): Personality {
  const order = shuffle(PERSONALITIES, createRng(s.seed ^ 0x5bd1e995));
  let best = order[0];
  let bestScore = -1;
  for (const p of order) {
    const score = p.tags.filter((t) => s.tags.includes(t)).length;
    if (score > bestScore) { best = p; bestScore = score; }
  }
  return best;
}

export function isDuo(s: WrappedState): boolean {
  return s.names.length === 2;
}

/** "Maya, Jordan & Priya" */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

export function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1).replace(/\.0$/, "")}M`;
  if (n >= 10_000) return `${(n / 1000).toFixed(n >= 100_000 ? 0 : 1).replace(/\.0$/, "")}K`;
  return n.toLocaleString("en-US");
}

/** Fun derived numbers. Labelled as estimates on the card. */
export function stats(s: WrappedState) {
  return {
    hours: s.hangouts * 3,
    perWeek: Math.round((s.hangouts / 52) * 10) / 10,
    perDay: Math.round(s.messages / 365),
  };
}

/** Plain-text version for the group chat. */
export function summaryText(s: WrappedState): string {
  const p = personalityFor(s);
  const lines = [
    `🎁 ${s.group} — ${s.year} Friends Wrapped`,
    `${s.hangouts} hangouts · ${fmt(s.messages)} messages`,
    ...(s.spot ? [`📍 Top spot: ${s.spot}`] : []),
    ...(s.song ? [`🎧 Song of the year: ${s.song}`] : []),
    ...(s.joke ? [`😂 Inside joke: ${s.joke}`] : []),
    ...(s.moment ? [`✨ Moment of the year: ${s.moment}`] : []),
    `${p.emoji} We are: ${p.name}`,
    ...awardsFor(s).map((a) => `${a.award.emoji} ${a.award.title}: ${a.name}`),
    ...(s.goal ? [`🎯 ${s.year + 1}: ${s.goal}`] : []),
  ];
  return lines.join("\n");
}

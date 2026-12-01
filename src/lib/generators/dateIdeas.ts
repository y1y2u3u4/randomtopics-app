// Pure logic for the date ideas cluster. No DOM, so scripts/date-ideas-regression.mjs can test it.
import { DATE_IDEAS, DATE_NIGHT_FOODS, DATE_NIGHT_TWISTS, type DateIdea, type Vibe, type Where } from "@/data/generators/dateIdeas";
import type { Rng } from "@/lib/randomGenerators";

export type Budget = "any" | "free" | "10" | "20" | "60" | "splurge";
export type Who = "any" | "couple" | "double" | "group";
export type Crowd = "adults" | "teens";

export interface DateFilters {
  budget: Budget;
  where: "any" | Where;
  who: Who;
  vibe: "any" | Vibe;
  crowd: Crowd;
}

export const DEFAULT_FILTERS: DateFilters = { budget: "any", where: "any", who: "any", vibe: "any", crowd: "adults" };

const BUDGET_TEST: Record<Budget, (usd: number) => boolean> = {
  any: () => true,
  free: (usd) => usd === 0,
  "10": (usd) => usd <= 10,
  "20": (usd) => usd <= 20,
  "60": (usd) => usd <= 60,
  splurge: (usd) => usd > 60,
};

export function filterIdeas(f: DateFilters, ideas: readonly DateIdea[] = DATE_IDEAS): DateIdea[] {
  return ideas.filter((i) =>
    BUDGET_TEST[f.budget](i.usd)
    && (f.where === "any" || i.where === f.where)
    && (f.who === "any" || i.who.includes(f.who))
    && (f.vibe === "any" || i.vibes.includes(f.vibe))
    && (f.crowd === "adults" || !i.adultsOnly));
}

/**
 * Draw one idea that is not in `seen`. When every idea in the pool has been
 * seen, the history resets (keeping only the last pick so it never repeats twice in a row).
 */
export function drawIdea(pool: readonly DateIdea[], seen: readonly string[], rng: Rng): { idea: DateIdea | null; seen: string[] } {
  if (!pool.length) return { idea: null, seen: [...seen] };
  let fresh = pool.filter((i) => !seen.includes(i.id));
  let nextSeen = [...seen];
  if (!fresh.length) {
    const last = seen[seen.length - 1];
    fresh = pool.length > 1 ? pool.filter((i) => i.id !== last) : pool.slice();
    nextSeen = [];
  }
  const idea = fresh[Math.floor(rng() * fresh.length)];
  return { idea, seen: [...nextSeen, idea.id] };
}

export function ideaById(id: string | null | undefined): DateIdea | null {
  return (id && DATE_IDEAS.find((i) => i.id === id)) || null;
}

export function costLabel(usd: number): string {
  if (usd === 0) return "Free";
  if (usd <= 10) return "Under $10";
  if (usd <= 20) return "Under $20";
  if (usd <= 60) return `About $${Math.round(usd / 5) * 5}`;
  return `$${Math.round(usd / 10) * 10}+`;
}

export const WHERE_LABEL: Record<Where, string> = { home: "At home", in: "Indoors", out: "Outdoors" };

/** FNV-1a so the daily pick is stable for a calendar day (UTC) on every device. */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * Today's date idea: same for everyone on the same UTC day; never adults-only.
 * Pages pass their preset (e.g. cheap) so the daily pick fits the page.
 */
export function dailyIdea(isoDay: string, preset: Partial<DateFilters> = {}): DateIdea {
  const f: DateFilters = { ...DEFAULT_FILTERS, ...preset, crowd: "teens" };
  const scoped = filterIdeas(f);
  const pool = scoped.length ? scoped : DATE_IDEAS.filter((i) => !i.adultsOnly);
  return pool[hashString(`date-ideas:${isoDay}`) % pool.length];
}

export function todayIso(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Split the plan steps between people/couples, round robin, so everyone owns a
 * piece of the planning ("effort signaling" from Tinder's 2027 trends).
 */
export function splitPlan(idea: DateIdea, parties: readonly string[]): { step: string; owner: string }[] {
  const who = parties.length ? parties : ["You"];
  return idea.plan.map((step, i) => ({ step, owner: who[i % who.length] }));
}

export function partiesFor(who: Who, groupSize: number): string[] {
  if (who === "double") return ["Couple A", "Couple B"];
  if (who === "group") return Array.from({ length: Math.max(2, Math.min(groupSize, 8)) }, (_, i) => `Person ${i + 1}`);
  return ["You", "Your date"];
}

/** Plain text to paste into a chat with your date or the group. */
export function planText(idea: DateIdea, url: string, parties: readonly string[] = []): string {
  const steps = parties.length
    ? splitPlan(idea, parties).map((s, i) => `${i + 1}. ${s.step} — ${s.owner}`)
    : idea.plan.map((s, i) => `${i + 1}. ${s}`);
  return [`Date idea: ${idea.title}`, idea.pitch, `Cost: ${costLabel(idea.usd)} · ${WHERE_LABEL[idea.where]}`, "Plan:", ...steps, url].join("\n");
}

// ── Date night builder ──────────────────────────────────────────
export interface DateNight { activity: DateIdea; food: (typeof DATE_NIGHT_FOODS)[number]; twist: (typeof DATE_NIGHT_TWISTS)[number] }
export type NightSlot = "activity" | "food" | "twist";

export function nightPools(atHome: boolean, maxUsd: number | null) {
  const fits = (usd: number) => maxUsd === null || usd <= maxUsd;
  const activities = DATE_IDEAS.filter((i) => i.who.includes("couple") && (atHome ? i.where === "home" : i.where !== "home") && fits(i.usd));
  const foods = DATE_NIGHT_FOODS.filter((f) => f.home === atHome && fits(f.usd));
  return { activities, foods, twists: DATE_NIGHT_TWISTS };
}

/** Roll every unlocked slot; locked slots keep their current value. */
export function rollNight(rng: Rng, atHome: boolean, maxUsd: number | null, current?: DateNight | null, locked: NightSlot[] = []): DateNight | null {
  const p = nightPools(atHome, maxUsd);
  if (!p.activities.length || !p.foods.length) return null;
  const pickOther = <T extends { id: string }>(list: readonly T[], prev?: T): T => {
    const options = prev && list.length > 1 ? list.filter((x) => x.id !== prev.id) : list;
    return options[Math.floor(rng() * options.length)];
  };
  const keep = (slot: NightSlot) => !!current && locked.includes(slot);
  return {
    activity: keep("activity") ? current!.activity : pickOther(p.activities, current?.activity),
    food: keep("food") ? current!.food : pickOther(p.foods, current?.food),
    twist: keep("twist") ? current!.twist : pickOther(p.twists, current?.twist),
  };
}

export function nightKey(n: DateNight): string {
  return `${n.activity.id}.${n.food.id}.${n.twist.id}`;
}

export function nightFromKey(key: string | null | undefined): DateNight | null {
  if (!key) return null;
  const [a, f, t] = key.split(".");
  const activity = ideaById(a);
  const food = DATE_NIGHT_FOODS.find((x) => x.id === f);
  const twist = DATE_NIGHT_TWISTS.find((x) => x.id === t);
  return activity && food && twist ? { activity, food, twist } : null;
}

export function nightCost(n: DateNight): number {
  return n.activity.usd + n.food.usd;
}

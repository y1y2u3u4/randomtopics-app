"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  CR_TIERS,
  INITIAL_LOOT_BUNDLE,
  LOOT_MODES,
  formatCoinsSummary,
  formatGp,
  formatLootCopyText,
  generateDndLoot,
  type CrTier,
  type LootBundle,
  type LootMode,
  type MagicRarity,
} from "@/data/dndLoot";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_dnd_loot_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:dnd-loot-favorites-change";

function subscribeFavorites(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(STORAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
  };
}

function getFavoritesSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerFavoritesSnapshot(): string {
  return "[]";
}

function writeFavorites(next: LootBundle[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage restrictions
  }
}

function parseFavorites(raw: string): LootBundle[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is LootBundle =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.cr === "string" &&
        typeof x.mode === "string" &&
        typeof x.totalGp === "number" &&
        Boolean(x.coins),
    );
  } catch {
    return [];
  }
}

const RARITY_BADGE: Record<MagicRarity, string> = {
  Common: "bg-slate-500/20 text-slate-200 border-slate-400/35",
  Uncommon: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Rare: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  "Very Rare": "bg-violet-500/15 text-violet-300 border-violet-400/35",
  Legendary: "bg-amber-500/15 text-amber-300 border-amber-400/40",
};

const COIN_META: readonly { key: "pp" | "gp" | "ep" | "sp" | "cp"; label: string; tone: string }[] = [
  { key: "pp", label: "PP", tone: "border-cyan-300/35 bg-cyan-400/10 text-cyan-200" },
  { key: "gp", label: "GP", tone: "border-amber-300/40 bg-amber-400/15 text-amber-200" },
  { key: "ep", label: "EP", tone: "border-indigo-300/35 bg-indigo-400/10 text-indigo-200" },
  { key: "sp", label: "SP", tone: "border-slate-300/35 bg-slate-400/10 text-slate-200" },
  { key: "cp", label: "CP", tone: "border-orange-300/35 bg-orange-400/10 text-orange-200" },
];

export default function DndLootGenerator() {
  const [cr, setCr] = useState<CrTier>("5-10");
  const [mode, setMode] = useState<LootMode>("hoard");
  const [partySize, setPartySize] = useState<number>(4);
  const [bundle, setBundle] = useState<LootBundle>(INITIAL_LOOT_BUNDLE);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const isCurrentSaved = useMemo(
    () => favorites.some((f) => f.id === bundle.id),
    [favorites, bundle.id],
  );

  const copyTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2200);
  }, []);

  const flashCopied = useCallback((key: string) => {
    setCopiedKey(key);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
  }, []);

  const rollLoot = useCallback(
    (nextCr: CrTier = cr, nextMode: LootMode = mode) => {
      const next = generateDndLoot(nextCr, nextMode);
      setBundle(next);
      track("generate_success", {
        tool_type: "dnd_loot_generator",
        cr: nextCr,
        mode: nextMode,
        total_gp: Math.round(next.totalGp),
        magic_items: next.magicItems.length,
      });
    },
    [cr, mode],
  );

  const handleSelectCr = useCallback(
    (nextCr: CrTier) => {
      setCr(nextCr);
      rollLoot(nextCr, mode);
    },
    [mode, rollLoot],
  );

  const handleSelectMode = useCallback(
    (nextMode: LootMode) => {
      setMode(nextMode);
      rollLoot(cr, nextMode);
    },
    [cr, rollLoot],
  );

  const handleCopyBundle = useCallback(
    async (target: LootBundle, key = "main") => {
      const ok = await copyText(formatLootCopyText(target, partySize));
      if (ok) {
        flashCopied(key);
        showFeedback("Loot list copied — ready to paste into Discord, Roll20, or DM notes.");
        track("copy_result", {
          tool_type: "dnd_loot_generator",
          source: key,
          cr: target.cr,
          mode: target.mode,
        });
      }
    },
    [partySize, flashCopied, showFeedback],
  );

  const handleCopySingleItem = useCallback(
    async (id: string, text: string) => {
      const ok = await copyText(text);
      if (ok) {
        flashCopied(id);
        track("copy_result", {
          tool_type: "dnd_loot_generator",
          source: "single_item",
        });
      }
    },
    [flashCopied],
  );

  const handleToggleSave = useCallback(() => {
    if (isCurrentSaved) {
      writeFavorites(favorites.filter((f) => f.id !== bundle.id));
      showFeedback("Removed hoard from saved loot.");
    } else {
      writeFavorites([bundle, ...favorites].slice(0, 25));
      showFeedback("Saved hoard to your browser shortlist.");
    }
  }, [bundle, favorites, isCurrentSaved, showFeedback]);

  const handleRemoveSaved = useCallback(
    (id: string) => {
      writeFavorites(favorites.filter((f) => f.id !== id));
    },
    [favorites],
  );

  const handleClearSaved = useCallback(() => {
    writeFavorites([]);
  }, []);

  const perPlayerGp = useMemo(
    () => Math.round((bundle.liquidGp / Math.max(1, partySize)) * 100) / 100,
    [bundle.liquidGp, partySize],
  );

  const activeTierMeta = useMemo(
    () => CR_TIERS.find((t) => t.id === cr) ?? CR_TIERS[1],
    [cr],
  );

  return (
    <section
      aria-label="D&D 5e loot generator controls and treasure results"
      className="mx-auto max-w-4xl space-y-5 px-4 sm:px-6"
    >
      {/* Controls Card */}
      <div className="glass-card space-y-4 p-4 sm:p-6">
        {/* CR Tier Selector */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Challenge Rating (5e Tier)
            </span>
            <span className="text-xs text-[var(--neon-cyan)] font-medium">
              {activeTierMeta.tierName}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Challenge Rating tier">
            {CR_TIERS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                data-dnd-cr={tier.id}
                aria-pressed={cr === tier.id}
                onClick={() => handleSelectCr(tier.id)}
                className={`min-h-11 cursor-pointer rounded-xl border px-3 py-2 text-left transition-all ${
                  cr === tier.id
                    ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-white shadow-[0_0_16px_rgba(0,229,255,0.18)]"
                    : "border-white/12 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/30 hover:text-white"
                }`}
              >
                <span className="block text-sm font-extrabold">{tier.label}</span>
                <span className="block truncate text-[11px] text-[var(--text-muted)]">
                  {tier.tierName.split(" · ")[1]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Mode & Party Split Row */}
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Treasure Mode
            </span>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Treasure mode">
              {LOOT_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-dnd-mode={m.id}
                  aria-pressed={mode === m.id}
                  onClick={() => handleSelectMode(m.id)}
                  className={`min-h-11 cursor-pointer rounded-xl border px-3 py-2 text-left transition-all ${
                    mode === m.id
                      ? "border-amber-300 bg-amber-400/15 text-amber-100"
                      : "border-white/12 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/30 hover:text-white"
                  }`}
                >
                  <span className="block text-sm font-bold">{m.label}</span>
                  <span className="hidden sm:block truncate text-[11px] text-[var(--text-muted)]">
                    {m.blurb}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="dnd-party-size"
              className="block text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]"
            >
              Party Split
            </label>
            <select
              id="dnd-party-size"
              value={partySize}
              onChange={(e) => setPartySize(Number(e.target.value))}
              className="min-h-11 w-full cursor-pointer rounded-xl border border-white/15 bg-slate-900/80 px-3 text-sm font-semibold text-white focus:outline-cyan-300 sm:w-36"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Player" : "Players"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            data-dnd-roll-btn="true"
            onClick={() => rollLoot(cr, mode)}
            className="min-h-11 flex-1 cursor-pointer rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-sky-400 px-5 text-sm font-extrabold text-slate-950 shadow-lg transition-transform hover:brightness-110 active:scale-[0.99] sm:flex-none"
          >
            🎲 Roll {mode === "hoard" ? "Treasure Hoard" : "Individual Loot"}
          </button>
          <button
            type="button"
            data-dnd-copy-btn="true"
            onClick={() => handleCopyBundle(bundle, "main")}
            className="min-h-11 cursor-pointer rounded-xl border border-cyan-300/35 bg-cyan-300/10 px-4 text-sm font-bold text-cyan-200 transition-colors hover:bg-cyan-300/20"
          >
            {copiedKey === "main" ? "✓ Copied Loot List" : "📋 Copy Loot List"}
          </button>
          <button
            type="button"
            data-dnd-save-btn="true"
            aria-pressed={isCurrentSaved}
            onClick={handleToggleSave}
            className={`min-h-11 cursor-pointer rounded-xl border px-4 text-sm font-bold transition-colors ${
              isCurrentSaved
                ? "border-amber-300 bg-amber-400/20 text-amber-200"
                : "border-white/15 bg-white/5 text-slate-200 hover:border-amber-300/60 hover:text-amber-200"
            }`}
          >
            {isCurrentSaved ? "★ Saved Hoard" : "☆ Save Hoard"}
          </button>
        </div>

        {feedback && (
          <p role="status" aria-live="polite" className="text-xs font-medium text-emerald-300">
            {feedback}
          </p>
        )}
      </div>

      {/* GP Totals Dashboard */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-dnd-totals="true">
        <div className="glass-card border-amber-300/30 p-3.5 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200/80">Total Value</p>
          <p className="mt-1 text-lg font-extrabold text-amber-300 sm:text-xl" data-dnd-total-gp="true">
            {formatGp(bundle.totalGp)}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">Coins + Gems + Art + Magic</p>
        </div>
        <div className="glass-card p-3.5 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Liquid Treasure</p>
          <p className="mt-1 text-lg font-extrabold text-white sm:text-xl">{formatGp(bundle.liquidGp)}</p>
          <p className="text-[11px] text-[var(--text-muted)]">Coins, gems &amp; art objects</p>
        </div>
        <div className="glass-card p-3.5 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Magic Items Est.</p>
          <p className="mt-1 text-lg font-extrabold text-violet-300 sm:text-xl">
            {formatGp(bundle.magicItemsGp)}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            {bundle.magicItems.length} {bundle.magicItems.length === 1 ? "item" : "items"} rolled
          </p>
        </div>
        <div className="glass-card p-3.5 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Per Player (÷{partySize})
          </p>
          <p className="mt-1 text-lg font-extrabold text-[var(--neon-cyan)] sm:text-xl">
            {formatGp(perPlayerGp)}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">Even liquid gp split</p>
        </div>
      </div>

      {/* Loot Breakdown */}
      <div className="space-y-4" data-dnd-results="true">
        {/* Coins */}
        <div className="glass-card space-y-3 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
              🪙 Coins
            </h2>
            <span className="font-mono text-sm font-bold text-amber-300">{formatGp(bundle.coinsGp)}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {COIN_META.map((c) => {
              const amount = bundle.coins[c.key];
              return (
                <div
                  key={c.key}
                  className={`rounded-xl border px-3 py-2.5 text-center ${
                    amount > 0 ? c.tone : "border-white/8 bg-white/[0.02] text-slate-500"
                  }`}
                >
                  <span className="block font-mono text-base font-extrabold">
                    {amount.toLocaleString("en-US")}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider">{c.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gems & Art Objects */}
        {(bundle.gems.length > 0 || bundle.artObjects.length > 0) && (
          <div className="grid gap-4 sm:grid-cols-2">
            {bundle.gems.length > 0 && (
              <div className="glass-card space-y-3 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
                    💎 Gemstones
                  </h2>
                  <span className="font-mono text-sm font-bold text-cyan-300">
                    {formatGp(bundle.gemsGp)}
                  </span>
                </div>
                <ul className="space-y-2">
                  {bundle.gems.map((g) => (
                    <li
                      key={`${g.name}-${g.unitGp}`}
                      className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-bold text-white">
                          {g.quantity}× {g.name}
                        </span>
                        <span className="shrink-0 font-mono text-xs font-bold text-amber-200">
                          {formatGp(g.totalGp)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {formatGp(g.unitGp)} each · {g.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {bundle.artObjects.length > 0 && (
              <div className="glass-card space-y-3 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
                    🏺 Art Objects
                  </h2>
                  <span className="font-mono text-sm font-bold text-pink-300">
                    {formatGp(bundle.artGp)}
                  </span>
                </div>
                <ul className="space-y-2">
                  {bundle.artObjects.map((a) => (
                    <li
                      key={`${a.name}-${a.unitGp}`}
                      className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-bold text-white">
                          {a.quantity}× {a.name}
                        </span>
                        <span className="shrink-0 font-mono text-xs font-bold text-amber-200">
                          {formatGp(a.totalGp)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {formatGp(a.unitGp)} each
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Magic Items */}
        <div className="glass-card space-y-3 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
              ✨ Magic Items
            </h2>
            <span className="font-mono text-sm font-bold text-violet-300">
              Est. {formatGp(bundle.magicItemsGp)}
            </span>
          </div>
          {bundle.magicItems.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              No magic items found in this individual pocket roll. Switch to{" "}
              <strong className="text-white">Treasure Hoard</strong> for guaranteed magic items scaled to CR {cr}.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {bundle.magicItems.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-white/12 bg-white/[0.03] p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-white">{item.name}</span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${RARITY_BADGE[item.rarity]}`}
                        >
                          {item.rarity}
                        </span>
                        <span className="rounded-full border border-white/12 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                          {item.type}
                        </span>
                        {item.attunement && (
                          <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-2 py-0.5 text-[11px] text-amber-200">
                            Attunement
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[var(--text-secondary)]">{item.effect}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-200">
                        ~{formatGp(item.estGp)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopySingleItem(
                            item.id,
                            `${item.name} (${item.rarity} ${item.type}${item.attunement ? ", requires attunement" : ""}) — ${item.effect}`,
                          )
                        }
                        className="min-h-8 cursor-pointer rounded-lg bg-cyan-300/10 px-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-300/20"
                      >
                        {copiedKey === item.id ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Saved Hoards Shortlist */}
      <div
        data-dnd-favorites="true"
        className="glass-card space-y-3 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-white">★ Saved Loot Hoards</h2>
            <span className="rounded-full bg-amber-400/15 px-2 py-0.5 font-mono text-xs font-bold text-amber-200">
              {favorites.length}
            </span>
          </div>
          {favorites.length > 0 && (
            <button
              type="button"
              onClick={handleClearSaved}
              className="min-h-8 cursor-pointer rounded-lg border border-white/15 px-2.5 text-xs font-semibold text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
            >
              Clear all
            </button>
          )}
        </div>
        {favorites.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Click <strong>☆ Save Hoard</strong> to store prepared encounter chests locally in your browser before session night.
          </p>
        ) : (
          <ul className="space-y-2">
            {favorites.map((saved) => (
              <li
                key={saved.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/20 bg-amber-400/[0.04] px-3 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCr(saved.cr);
                    setMode(saved.mode);
                    setBundle(saved);
                  }}
                  className="min-w-0 flex-1 cursor-pointer text-left"
                >
                  <p className="text-sm font-bold text-white">
                    CR {saved.cr} {saved.mode === "hoard" ? "Treasure Hoard" : "Individual Treasure"} ·{" "}
                    <span className="text-amber-300">{formatGp(saved.totalGp)}</span>
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {formatCoinsSummary(saved.coins)}
                    {saved.magicItems.length > 0
                      ? ` · ${saved.magicItems.map((m) => m.name).join(", ")}`
                      : ""}
                  </p>
                </button>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyBundle(saved, `saved-${saved.id}`)}
                    className="min-h-8 cursor-pointer rounded-lg bg-cyan-300/10 px-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-300/20"
                  >
                    {copiedKey === `saved-${saved.id}` ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveSaved(saved.id)}
                    aria-label="Remove saved hoard"
                    className="min-h-8 min-w-8 cursor-pointer rounded-lg border border-white/15 px-2 text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

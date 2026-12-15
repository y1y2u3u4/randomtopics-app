"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  CURATED_WEBSITES,
  WEBSITE_CATEGORIES,
  drawRandomWebsite,
  filterWebsites,
  formatWebsitesCopyText,
  type CuratedWebsite,
  type WebsiteCategory,
} from "@/data/randomWebsites";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_random_website_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:random-website-favorites-change";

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

function writeFavorites(next: CuratedWebsite[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function parseFavorites(raw: string): CuratedWebsite[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is CuratedWebsite =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.url === "string" &&
        x.url.startsWith("https://"),
    );
  } catch {
    return [];
  }
}

const CATEGORY_BADGE: Record<WebsiteCategory, string> = {
  Fun: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35",
  Science: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Art: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Games: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Relax: "bg-teal-500/15 text-teal-300 border-teal-400/35",
};

const INITIAL_WEBSITE: CuratedWebsite = CURATED_WEBSITES[0]; // The Deep Sea (neal.fun)

export default function RandomWebsiteGenerator() {
  const [category, setCategory] = useState<WebsiteCategory | "all">("all");
  const [noRepeat, setNoRepeat] = useState<boolean>(true);
  const [current, setCurrent] = useState<CuratedWebsite>(INITIAL_WEBSITE);
  const [history, setHistory] = useState<CuratedWebsite[]>([INITIAL_WEBSITE]);
  const [usedIds, setUsedIds] = useState<string[]>([INITIAL_WEBSITE.id]);

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const pool = useMemo(() => filterWebsites(category), [category]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((s) => !usedSet.has(s.id)).length;
  }, [pool, usedIds]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handlePickWebsite = useCallback(
    (overrideCategory?: WebsiteCategory | "all") => {
      const targetCategory = overrideCategory ?? category;
      const targetPool = filterWebsites(targetCategory);
      const { site, nextUsed, reshuffled } = drawRandomWebsite(targetPool, usedIds, noRepeat);
      if (!site) return;
      setCurrent(site);
      setUsedIds(nextUsed);
      setHistory((prev) => [site, ...prev.filter((item) => item.id !== site.id)].slice(0, 6));
      if (reshuffled) {
        showFeedback("You previewed every site in this category — reshuffled a fresh deck!");
      }
      track("generate_success", {
        tool_type: "random_website_generator",
        category: targetCategory,
        site_id: site.id,
      });
    },
    [category, usedIds, noRepeat, showFeedback],
  );

  const handleCategoryChange = useCallback(
    (nextCat: WebsiteCategory | "all") => {
      setCategory(nextCat);
      const targetPool = filterWebsites(nextCat);
      if (nextCat !== "all" && current.category !== nextCat && targetPool.length > 0) {
        const { site, nextUsed } = drawRandomWebsite(targetPool, usedIds, noRepeat);
        if (site) {
          setCurrent(site);
          setUsedIds(nextUsed);
          setHistory((prev) => [site, ...prev.filter((item) => item.id !== site.id)].slice(0, 6));
        }
      }
    },
    [current.category, usedIds, noRepeat],
  );

  const handleCopyUrl = useCallback(
    async (site: CuratedWebsite) => {
      try {
        await navigator.clipboard.writeText(`${site.name} — ${site.url}`);
        setCopiedId(site.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback(`Copied link for "${site.name}"!`);
        track("copy_result", { tool_type: "random_website_generator", single: true });
      } catch {
        showFeedback("Copy failed — copy the link manually.");
      }
    },
    [showFeedback],
  );

  const handleToggleFavorite = useCallback(
    (site: CuratedWebsite) => {
      const exists = favorites.some((f) => f.id === site.id);
      if (exists) {
        writeFavorites(favorites.filter((f) => f.id !== site.id));
        showFeedback(`Removed "${site.name}" from bookmarks.`);
      } else {
        writeFavorites([site, ...favorites]);
        showFeedback(`Saved "${site.name}" to bookmarks!`);
      }
    },
    [favorites, showFeedback],
  );

  const handleCopyFavorites = useCallback(async () => {
    if (favorites.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatWebsitesCopyText(favorites));
      showFeedback(`Copied ${favorites.length} bookmarked websites!`);
      track("copy_result", { tool_type: "random_website_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleReset = useCallback(() => {
    setCategory("all");
    setUsedIds([INITIAL_WEBSITE.id]);
    setCurrent(INITIAL_WEBSITE);
    setHistory([INITIAL_WEBSITE]);
    showFeedback("Category filter and draw history reset.");
  }, [showFeedback]);

  const isCurrentFav = favoriteIds.has(current.id);
  const isCurrentCopied = copiedId === current.id;

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Category Quick Pills */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Website category filter">
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              category === "all"
                ? "bg-[var(--neon-cyan)] text-slate-950"
                : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
            }`}
          >
            All ({CURATED_WEBSITES.length})
          </button>
          {WEBSITE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              data-website-category={cat}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                category === cat
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Draw Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePickWebsite()}
              data-website-generate
              className="rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity cursor-pointer"
            >
              🎲 Pick a Random Website
            </button>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
              ✓ 100% SFW Whitelist · Preview First
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => setNoRepeat(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>
                No repeats ({remainingCount}/{pool.length} left)
              </span>
            </label>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-white underline cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            data-website-feedback
            className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Spotlight Preview Card (Always preview before clicking out!) */}
        <div
          data-website-spotlight={current.id}
          className="rounded-2xl border border-[var(--neon-cyan)]/40 bg-slate-900/95 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${CATEGORY_BADGE[current.category]}`}
                >
                  {current.category}
                </span>
                <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                  {current.interaction}
                </span>
                <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
                  ⏱ {current.duration}
                </span>
              </div>
              <h2
                className="text-2xl sm:text-3xl font-extrabold text-white pt-1 break-words"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {current.name}
              </h2>
              <p className="text-xs font-mono text-[var(--neon-cyan)] break-all">
                https://{current.domain}
              </p>
            </div>

            <span className="shrink-0 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
              🔒 HTTPS Verified
            </span>
          </div>

          <p className="text-sm sm:text-base font-semibold text-white">
            {current.tagline}
          </p>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {current.description}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/10">
            <a
              href={current.url}
              target="_blank"
              rel="noopener noreferrer"
              data-website-visit
              onClick={() =>
                track("external_visit", {
                  tool_type: "random_website_generator",
                  site_id: current.id,
                  category: current.category,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-[var(--neon-cyan)] transition-colors"
            >
              Visit {current.name} ↗
            </a>
            <button
              type="button"
              onClick={() => handlePickWebsite()}
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 cursor-pointer"
            >
              Roll Another
            </button>
            <button
              type="button"
              onClick={() => handleCopyUrl(current)}
              data-website-copy-one
              className="rounded-xl border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
            >
              {isCurrentCopied ? "✓ Copied Link" : "📋 Copy Link"}
            </button>
            <button
              type="button"
              onClick={() => handleToggleFavorite(current)}
              data-website-fav-toggle
              aria-pressed={isCurrentFav}
              className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                isCurrentFav
                  ? "border-amber-400/60 bg-amber-500/15 text-amber-300"
                  : "border-white/15 text-[var(--text-secondary)] hover:border-amber-400/40 hover:text-amber-200"
              }`}
            >
              {isCurrentFav ? "★ Saved" : "☆ Save"}
            </button>
          </div>
        </div>

        {/* Recent Rolls History */}
        {history.length > 1 && (
          <div className="space-y-2" data-website-history>
            <h3 className="text-xs uppercase tracking-wider font-bold text-[var(--text-muted)]">
              Recent Picks ({history.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {history.slice(1).map((site) => (
                <div
                  key={site.id}
                  className="rounded-xl border border-white/12 bg-slate-900/75 p-3 flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">{site.name}</span>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${CATEGORY_BADGE[site.category]}`}
                      >
                        {site.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] line-clamp-2">
                      {site.tagline}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setCurrent(site)}
                      className="text-[var(--neon-cyan)] hover:underline font-semibold cursor-pointer"
                    >
                      Preview
                    </button>
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--text-secondary)] hover:text-white font-semibold"
                    >
                      Open ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Saved Bookmarks Shortlist */}
        <div
          data-website-favorites
          className="rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved Websites ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-website-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy List
                </button>
                <button
                  type="button"
                  onClick={() => {
                    writeFavorites([]);
                    showFeedback("Cleared saved websites.");
                  }}
                  data-website-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tap <strong>☆ Save</strong> on any picked website to keep a personal bookmark list stored locally in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-website-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <a
                      href={fav.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-white hover:text-[var(--neon-cyan)] hover:underline"
                    >
                      {fav.name} ↗
                    </a>{" "}
                    <span className="text-[var(--text-muted)]">
                      ({fav.category} · {fav.domain})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(fav)}
                      className="text-[var(--neon-cyan)] hover:underline font-semibold cursor-pointer"
                    >
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(fav)}
                      className="text-[var(--text-muted)] hover:text-rose-300 font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

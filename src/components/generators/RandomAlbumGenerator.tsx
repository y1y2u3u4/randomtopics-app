"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ALBUM_DECADES,
  ALBUM_GENRES,
  ALBUM_GENRE_STYLE,
  ALL_ALBUMS,
  filterAlbums,
  formatAlbumsCopyText,
  pickRandomAlbums,
  type AlbumDecade,
  type AlbumGenre,
  type ClassicAlbum,
} from "@/data/randomAlbums";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_random_album_listened_v1";
const STORAGE_CHANGE_EVENT = "rt:album-listened-change";
const VALID_ALBUM_IDS = new Set(ALL_ALBUMS.map((a) => a.id));

function subscribeListened(callback: () => void): () => void {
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

function getListenedSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerListenedSnapshot(): string {
  return "[]";
}

function writeListenedIds(nextIds: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors in private browsing
  }
}

function parseListenedIds(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cleaned = parsed.filter(
      (id): id is string => typeof id === "string" && VALID_ALBUM_IDS.has(id),
    );
    return Array.from(new Set(cleaned));
  } catch {
    return [];
  }
}

export default function RandomAlbumGenerator() {
  const [decade, setDecade] = useState<AlbumDecade | "all">("all");
  const [genre, setGenre] = useState<AlbumGenre | "all">("all");
  const [count, setCount] = useState<1 | 3>(1);
  const [hideListened, setHideListened] = useState<boolean>(false);
  const [showChecklist, setShowChecklist] = useState<boolean>(false);

  const [picked, setPicked] = useState<ClassicAlbum[]>([ALL_ALBUMS[0]]);
  const [seenIds, setSeenIds] = useState<string[]>([ALL_ALBUMS[0].id]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const rawListened = useSyncExternalStore(
    subscribeListened,
    getListenedSnapshot,
    getServerListenedSnapshot,
  );
  const listenedIds = useMemo(() => parseListenedIds(rawListened), [rawListened]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2600);
  }, []);

  const pool = useMemo(
    () => filterAlbums(decade, genre, hideListened, listenedIds),
    [decade, genre, hideListened, listenedIds],
  );

  const listenedSet = useMemo(() => new Set(listenedIds), [listenedIds]);

  const listenedAlbums = useMemo(
    () => ALL_ALBUMS.filter((a) => listenedSet.has(a.id)),
    [listenedSet],
  );

  const progressPercent = Math.round(
    (listenedIds.length / ALL_ALBUMS.length) * 100,
  );

  const handleGenerate = useCallback(
    (overrideCount?: 1 | 3) => {
      const drawCount = overrideCount ?? count;
      if (pool.length === 0) {
        showFeedback(
          "No albums match your current filters — try widening Decade/Genre or showing listened albums.",
        );
        return;
      }
      const { drawn, nextSeen, reshuffled } = pickRandomAlbums(
        pool,
        drawCount,
        seenIds,
      );
      setPicked(drawn);
      setSeenIds(nextSeen);
      if (reshuffled) {
        showFeedback("You toured every matching album — reshuffled fresh crates!");
      }
      track("generate_success", {
        tool_type: "random_album_generator",
        count: drawn.length,
        decade,
        genre,
      });
    },
    [count, pool, seenIds, decade, genre, showFeedback],
  );

  const toggleListened = useCallback(
    (albumId: string) => {
      const next = listenedIds.includes(albumId)
        ? listenedIds.filter((id) => id !== albumId)
        : [...listenedIds, albumId];
      writeListenedIds(next);
    },
    [listenedIds],
  );

  const handleCopy = useCallback(async () => {
    if (picked.length === 0) return;
    const text = formatAlbumsCopyText(picked);
    try {
      await navigator.clipboard.writeText(text);
      showFeedback(
        picked.length === 1
          ? "Copied album pick to clipboard!"
          : `Copied ${picked.length} albums to clipboard!`,
      );
      track("copy_result", { tool_type: "random_album_generator" });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [picked, showFeedback]);

  const handleClearChecklist = useCallback(() => {
    writeListenedIds([]);
    showFeedback("Listening challenge progress cleared.");
  }, [showFeedback]);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Listening Challenge Progress Bar */}
        <div
          className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5 sm:p-4 space-y-2"
          data-album-progress
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-base" aria-hidden="true">
                💿
              </span>
              <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                Listening Challenge:
              </span>
              <span
                data-album-progress-count
                className="rounded-full bg-[var(--neon-cyan)]/15 px-2.5 py-0.5 text-xs font-extrabold text-[var(--neon-cyan)] tabular-nums"
              >
                {listenedIds.length} / {ALL_ALBUMS.length} Listened
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => setShowChecklist((v) => !v)}
                className="font-semibold text-[var(--neon-cyan)] hover:underline"
              >
                {showChecklist ? "Hide Checklist" : "View Listened"}
              </button>
              {listenedIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChecklist}
                  className="text-[var(--text-muted)] hover:text-white underline"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="album-decade-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Decade
            </label>
            <select
              id="album-decade-select"
              value={decade}
              onChange={(e) => setDecade(e.target.value as AlbumDecade | "all")}
              aria-label="Filter albums by decade"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Decades (1960s–2020s)</option>
              {ALBUM_DECADES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="album-genre-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Genre
            </label>
            <select
              id="album-genre-select"
              value={genre}
              onChange={(e) => setGenre(e.target.value as AlbumGenre | "all")}
              aria-label="Filter albums by genre"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All 8 Genres</option>
              {ALBUM_GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Albums per draw
            </span>
            <div className="grid grid-cols-2 gap-2">
              {([1, 3] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setCount(n);
                    handleGenerate(n);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-bold transition-all ${
                    count === n
                      ? "bg-[var(--neon-cyan)] text-slate-950"
                      : "border border-white/15 bg-slate-950/60 text-[var(--text-secondary)] hover:border-white/30"
                  }`}
                >
                  {n === 1 ? "1 Album" : "3 Albums"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleGenerate()}
              data-album-generate
              className="rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-fuchsia-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity"
            >
              🎲 {count === 1 ? "Pick Random Album" : "Pick 3 Random Albums"}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              data-album-copy
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40"
            >
              📋 Copy List
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideListened}
                onChange={(e) => setHideListened(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>Unlistened only ({pool.length} matching)</span>
            </label>
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            data-album-feedback
            className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div
          className={`grid gap-3 ${
            picked.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3"
          }`}
          data-album-results
        >
          {picked.map((album) => {
            const style = ALBUM_GENRE_STYLE[album.genre];
            const isListened = listenedSet.has(album.id);
            return (
              <article
                key={album.id}
                className="rounded-2xl border border-white/15 bg-slate-900/90 p-4 sm:p-5 flex flex-col justify-between gap-4"
                style={{ boxShadow: `inset 4px 0 0 ${style.accent}` }}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                      style={{ backgroundColor: `${style.accent}33`, border: `1px solid ${style.accent}66` }}
                    >
                      {style.badge}
                    </span>
                    <span className="text-xs font-mono font-semibold text-[var(--text-muted)]">
                      {album.year} · {album.decade}
                    </span>
                  </div>

                  <div>
                    <h2
                      className="text-lg sm:text-xl font-extrabold text-white leading-snug"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {album.title}
                    </h2>
                    <p className="text-sm font-semibold text-[var(--neon-cyan)] mt-0.5">
                      {album.artist}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                    {album.highlight}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleListened(album.id)}
                    data-album-listened-btn={album.id}
                    aria-pressed={isListened}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                      isListened
                        ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-300"
                        : "border border-white/15 bg-white/5 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-white"
                    }`}
                  >
                    {isListened ? "Listened ✓" : "Mark Listened ✓"}
                  </button>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Saved locally
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Optional Expanded Checklist */}
        {showChecklist && (
          <div className="pt-3 border-t border-white/10 space-y-2" data-album-checklist>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Your Listened Albums ({listenedAlbums.length})
            </h3>
            {listenedAlbums.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No albums checked off yet. Tap &ldquo;Mark Listened ✓&rdquo; on any pick to track your challenge progress.
              </p>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {listenedAlbums.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-secondary)] px-3 py-2"
                  >
                    <span className="min-w-0 truncate text-[var(--text-primary)]">
                      <strong>{a.title}</strong> — {a.artist} ({a.year})
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleListened(a.id)}
                      className="shrink-0 text-[11px] text-[var(--text-muted)] hover:text-rose-300"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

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
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderRandomAlbumCardBlob } from "@/lib/toy/shareCard";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";

const TOOL = "random_album_generator";
const PATH = "/random-album-generator";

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
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const [spinning, setSpinning] = useState(false);
  const [cardBusy, setCardBusy] = useState(false);
  const [drawKey, setDrawKey] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const rawListened = useSyncExternalStore(
    subscribeListened,
    getListenedSnapshot,
    getServerListenedSnapshot,
  );
  const listenedIds = useMemo(() => parseListenedIds(rawListened), [rawListened]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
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
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      const finishDraw = () => {
        setSpinning(false);
        setPicked(drawn);
        setSeenIds(nextSeen);
        setFlippedMap({});
        setDrawKey((k) => k + 1);
        playToyFlip();
        if (reshuffled) {
          showFeedback("You toured every matching album — reshuffled fresh crates!");
        }
        track("generate_success", {
          tool_type: TOOL,
          count: drawn.length,
          decade,
          genre,
        });
        track("toy_play_complete", {
          tool_type: TOOL,
          count: drawn.length,
          locale: "en",
        });
      };

      if (prefersReducedMotion() || pool.length <= 1) {
        finishDraw();
        return;
      }

      setSpinning(true);
      const start = performance.now();
      const duration = 360;
      let lastStep = -1;
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const step = Math.floor(progress * 5);
        if (step !== lastStep && progress < 1) {
          lastStep = step;
          playToyTick(progress);
          const previewIdx = (step * 7 + seenIds.length) % pool.length;
          setPicked(
            Array.from({ length: Math.min(drawCount, pool.length) }, (_, idx) => pool[(previewIdx + idx) % pool.length]),
          );
        }
        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          finishDraw();
        }
      };
      rafRef.current = window.requestAnimationFrame(tick);
    },
    [count, pool, seenIds, decade, genre, showFeedback],
  );

  const toggleFlip = useCallback((albumId: string) => {
    setFlippedMap((prev) => ({ ...prev, [albumId]: !prev[albumId] }));
    playToyFlip();
  }, []);

  const toggleListened = useCallback(
    (albumId: string) => {
      const adding = !listenedIds.includes(albumId);
      const next = adding
        ? [...listenedIds, albumId]
        : listenedIds.filter((id) => id !== albumId);
      writeListenedIds(next);
      if (adding) {
        playToyWin();
      } else {
        playToyClick();
      }
    },
    [listenedIds],
  );

  const handleSaveCard = useCallback(async () => {
    if (picked.length === 0 || cardBusy) return;
    setCardBusy(true);
    try {
      const lead = picked[0];
      const style = ALBUM_GENRE_STYLE[lead.genre];
      const blob = await renderRandomAlbumCardBlob({
        album: {
          title: lead.title,
          artist: lead.artist,
          year: lead.year,
          decade: lead.decade,
          genre: lead.genre,
          highlight: lead.highlight,
          accent: style.accent,
          badge: style.badge,
        },
        extras: picked.slice(1).map((a) => ({ title: a.title, artist: a.artist, year: a.year })),
        listenedCount: listenedIds.length,
        totalCatalog: ALL_ALBUMS.length,
        isListened: listenedSet.has(lead.id),
      });
      const slug = lead.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "random-album";
      const res = await exportToyCardBlob(blob, `${slug}-vinyl-1080x1350.png`, `${lead.title} — ${lead.artist} (${lead.year})`, { preferDownload: true });
      if (res.status === "failed") {
        showFeedback("Could not create the 1080×1350 vinyl card PNG.");
      } else if (res.status !== "aborted") {
        playToyWin();
        if (!prefersReducedMotion()) {
          launchToyConfetti({ originY: 0.36, count: 44 });
        }
        showFeedback(
          res.status === "copied_and_downloaded"
            ? "1080×1350 Vinyl Card PNG saved & copied ✓ (no watermark)"
            : "1080×1350 Vinyl Card PNG saved ✓ (no watermark)",
        );
        track("toy_share_card", { tool_type: TOOL, count: picked.length, genre: lead.genre, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  }, [picked, cardBusy, listenedIds.length, listenedSet, showFeedback]);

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
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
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
                  className="text-slate-300 hover:text-white underline"
                >
                  Reset
                </button>
              )}
              <ToySoundToggle toolType={TOOL} />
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
              disabled={spinning}
              data-album-generate
              className="toy-press rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-fuchsia-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity disabled:opacity-70"
            >
              🎲 {spinning ? "Flipping Crates…" : count === 1 ? "Pick Random Album" : "Pick 3 Random Albums"}
            </button>
            <button
              type="button"
              onClick={() => void handleSaveCard()}
              disabled={cardBusy}
              data-album-png-btn
              className="toy-press rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#d8fbff] hover:border-[var(--neon-cyan)] disabled:opacity-60"
            >
              🖼️ {cardBusy ? "Rendering…" : "Save 1080×1350 Vinyl PNG"}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              data-album-copy
              className="toy-press rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40"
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

        <div className="min-h-[38px] flex items-center" aria-live="polite">
          {feedback ? (
            <p
              role="status"
              data-album-feedback
              className="w-full rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
            >
              {feedback}
            </p>
          ) : (
            <p className="text-xs text-slate-300">
              Tap any vinyl sleeve to flip for liner notes, or save a clean 1080×1350 vinyl card PNG.
            </p>
          )}
        </div>

        {/* Result Cards with Tactile Vinyl Sleeve Flip */}
        <div
          key={drawKey}
          className={`grid gap-4 ${
            picked.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3"
          }`}
          data-album-results
        >
          {picked.map((album) => {
            const style = ALBUM_GENRE_STYLE[album.genre];
            const isListened = listenedSet.has(album.id);
            const isFlipped = Boolean(flippedMap[album.id]);
            return (
              <article
                key={album.id}
                className="group rounded-2xl border border-white/15 bg-slate-900/90 p-4 sm:p-5 flex flex-col justify-between gap-4"
                style={{ boxShadow: `inset 4px 0 0 ${style.accent}` }}
                data-sleeve-open={isFlipped ? "true" : "false"}
              >
                <div className="music-flip-scene">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleFlip(album.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleFlip(album.id);
                      }
                    }}
                    aria-label={`Flip vinyl sleeve for ${album.title} by ${album.artist}`}
                    data-album-vinyl-sleeve={album.id}
                    data-flipped={isFlipped ? "true" : "false"}
                    className="music-flip-card min-h-[244px] w-full cursor-pointer rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]"
                  >
                    {/* Front Vinyl Sleeve */}
                    <div
                      aria-hidden={isFlipped}
                      className="music-flip-face relative flex min-h-[244px] flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-gradient-to-br from-slate-900 via-[#151a2e] to-[#0b0e18] p-4"
                    >
                      {/* Peeking Grooved Vinyl Disc */}
                      <div
                        aria-hidden="true"
                        className="music-vinyl-disc pointer-events-none absolute -right-12 top-1/2 -mt-16 h-32 w-32 rounded-full border border-white/15 bg-[#0c0d13] shadow-xl flex items-center justify-center"
                      >
                        <div className="music-vinyl-spin h-28 w-28 rounded-full border border-white/10 flex items-center justify-center" style={{ background: "repeating-radial-gradient(circle, #14161f 0px, #14161f 3px, #0b0c12 4px, #0b0c12 6px)" }}>
                          <span className="flex h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: style.accent }}>
                            <span className="h-2.5 w-2.5 rounded-full bg-[#0b0e18]" />
                          </span>
                        </div>
                      </div>

                      <div className="relative z-10 pr-16 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                            style={{ backgroundColor: `${style.accent}33`, border: `1px solid ${style.accent}88` }}
                          >
                            {style.badge}
                          </span>
                          <span className="text-xs font-mono font-semibold text-slate-300">
                            {album.year} · {album.decade}
                          </span>
                        </div>

                        <h2
                          className="text-lg sm:text-xl font-extrabold text-white leading-snug"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {album.title}
                        </h2>
                        <p className="text-sm font-semibold text-[var(--neon-cyan)]">
                          {album.artist}
                        </p>
                      </div>

                      <div className="relative z-10 mt-4 flex items-center justify-between gap-2 pr-14 pt-3 border-t border-white/10">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300">
                          33⅓ RPM · LP SLEEVE
                        </span>
                        <span className="text-xs font-bold text-[var(--neon-cyan)]">
                          ↻ Flip sleeve
                        </span>
                      </div>
                    </div>

                    {/* Back Vinyl Sleeve (Liner Notes) */}
                    <div
                      aria-hidden={!isFlipped}
                      className="music-flip-back flex min-h-[244px] flex-col justify-between rounded-xl border p-4 bg-[#101424]"
                      style={{ borderColor: `${style.accent}77` }}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: style.accent }}>
                            Back Sleeve · Liner Notes
                          </span>
                          <span className="text-[11px] font-mono text-slate-300">
                            {album.year}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-white">
                          {album.title} — {album.artist}
                        </p>
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
                          {album.highlight}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs">
                        <span className="font-mono text-slate-300">STEREO · {album.genre.toUpperCase()}</span>
                        <span className="font-bold text-[var(--neon-cyan)]">↻ Front cover</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Always-visible highlight excerpt for instant scannability + SEO */}
                <p className="min-h-[3.75rem] text-xs sm:text-sm leading-relaxed text-slate-200">
                  {album.highlight}
                </p>

                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleListened(album.id)}
                      data-album-listened-btn={album.id}
                      aria-pressed={isListened}
                      className={`toy-press rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                        isListened
                          ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-200"
                          : "border border-white/15 bg-white/5 text-slate-200 hover:border-[var(--neon-cyan)]/40 hover:text-white"
                      }`}
                    >
                      {isListened ? "Listened ✓" : "Mark Listened ✓"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFlip(album.id)}
                      data-album-flip-btn={album.id}
                      aria-pressed={isFlipped}
                      className="toy-press rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)]"
                    >
                      ↻ {isFlipped ? "Front" : "Liner Notes"}
                    </button>
                  </div>
                  <span className="text-[11px] text-slate-300">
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
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              Your Listened Albums ({listenedAlbums.length})
            </h3>
            {listenedAlbums.length === 0 ? (
              <p className="text-xs text-slate-300">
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
                      className="shrink-0 text-[11px] text-slate-300 hover:text-rose-300"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <ToyPlayNextBar
          from={PATH}
          toolType={TOOL}
          items={TOY_PLAY_NEXT[PATH]}
          heading="Play Next · Music Matrix Loop"
        />
      </div>
    </section>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { copyText, shareText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { createRng, newSeed } from "@/lib/randomGenerators";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyWin } from "@/lib/toy/sfx";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  DEFAULT_SONG_FILTERS,
  MAX_SONG_WORDS,
  SONG_DECADES,
  SONG_GENRES,
  SONG_MOODS,
  SONG_WORD_BANKS,
  TAYLOR_SWIFT,
  TAYLOR_SWIFT_ALBUMS,
  decadeLabel,
  filterSongs,
  formatSongList,
  formatSongWords,
  generateSongWords,
  genreMeta,
  moodMeta,
  rollSongs,
  shareSearch,
  songsFromSearch,
  spotifySearchUrl,
  topArtists,
  youtubeSearchUrl,
  type Song,
  type SongFilters,
  type SongWordBank,
  type SongWordSet,
} from "@/lib/generators/randomSongs";

const TOOL = "random_song_generator";
const PATH = "/random-song-generator";

const chip = (active: boolean) =>
  `toy-press text-sm px-3 py-1.5 rounded-lg border transition-all ${
    active
      ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
      : "border-[rgba(255,255,255,0.08)] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
  }`;
const ghostBtn =
  "toy-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)]";
const linkBtn =
  "toy-press inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)]";

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

// Deterministic first results so the server HTML already shows real picks.
const SAMPLE = rollSongs(DEFAULT_SONG_FILTERS, 3, [], createRng(20261230)).songs;
const SAMPLE_WORDS = generateSongWords(8, [], createRng(20261230));
const ARTISTS = topArtists(3);

function SongCard({ song, index }: { song: Song; index: number }) {
  const g = genreMeta(song.genre);
  return (
    <li className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5" data-song-card={song.id}>
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] font-mono text-sm font-bold tabular-nums text-[var(--neon-cyan)]"
        >
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold text-[var(--text-primary)] break-words" style={{ fontFamily: "var(--font-display)" }}>
            {song.title}
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            {song.artist} · <span className="tabular-nums">{song.year}</span>
            {song.album ? <> · <em>{song.album}</em></> : null}
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Genre and mood">
            <li className="text-xs px-2 py-0.5 rounded-full border border-white/10 text-[var(--text-secondary)]">
              {g.emoji} {g.label}
            </li>
            {song.moods.map((m) => (
              <li key={m} className="text-xs px-2 py-0.5 rounded-full border border-white/10 text-[var(--text-secondary)]">
                {moodMeta(m).emoji} {moodMeta(m).label}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={youtubeSearchUrl(song)}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className={linkBtn}
              onClick={() => track("outbound_click", { tool_type: TOOL, destination: "youtube", locale: "en" })}
            >
              ▶ YouTube
            </a>
            <a
              href={spotifySearchUrl(song)}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className={linkBtn}
              onClick={() => track("outbound_click", { tool_type: TOOL, destination: "spotify", locale: "en" })}
            >
              ♫ Spotify
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function RandomSongGeneratorTool() {
  const [tab, setTab] = useState<"songs" | "words">("songs");
  const [filters, setFilters] = useState<SongFilters>(DEFAULT_SONG_FILTERS);
  const [count, setCount] = useState(3);
  const [songs, setSongs] = useState<Song[]>(SAMPLE);
  const [isSample, setIsSample] = useState(true);
  const [used, setUsed] = useState<string[]>([]);
  const [rolls, setRolls] = useState(0);
  const [note, setNote] = useState("");
  const [flash, setFlash] = useState<"" | "copy" | "share" | "words">("");
  const [wordCount, setWordCount] = useState(8);
  const [banks, setBanks] = useState<SongWordBank[]>([]);
  const [wordSet, setWordSet] = useState<SongWordSet>(SAMPLE_WORDS);

  // Restore a shared list (?songs=a,b,c) once, after mount.
  useEffect(() => {
    const shared = songsFromSearch(window.location.search);
    if (!shared.length) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from the URL
    setSongs(shared);
    setIsSample(false);
    setUsed(shared.map((s) => s.id));
    track("shared_result_open", { tool_type: TOOL, locale: "en" });
  }, []);

  const pool = useMemo(() => filterSongs(filters), [filters]);
  const isTaylor = filters.artist === TAYLOR_SWIFT;
  const activeFilters =
    filters.decades.length + filters.genres.length + filters.moods.length + (filters.artist ? 1 : 0) + filters.albums.length;

  const update = useCallback((name: string, value: string, next: (f: SongFilters) => SongFilters) => {
    playToyClick();
    setFilters((f) => next(f));
    track("filter_select", { tool_type: TOOL, filter_name: name, filter_value: value || "all", locale: "en" });
  }, []);

  const roll = useCallback(() => {
    track("generate_start", { tool_type: TOOL, requested_count: count, locale: "en" });
    const result = rollSongs(filters, count, used, createRng(newSeed()));
    if (!result.songs.length) return;
    setSongs(result.songs);
    setUsed(result.used);
    setIsSample(false);
    setRolls((n) => n + 1);
    setNote(result.cycled ? `You've seen all ${result.poolSize} songs for these filters — starting a fresh round.` : "");
    window.history.replaceState(null, "", `${window.location.pathname}${shareSearch(result.songs)}`);
    playToyWin();
    if (!prefersReducedMotion()) launchToyConfetti({ originX: 0.5, originY: 0.4, count: 28 });
    track("generate_success", { tool_type: TOOL, result_count: result.songs.length, result_source: "editorial_pool", locale: "en", cycled: result.cycled });
    track("random_song_generator_use", { tool_type: TOOL, mode: isTaylor ? "taylor_swift" : "songs", count: result.songs.length, locale: "en" });
  }, [count, filters, used, isTaylor]);

  const flashFor = (kind: typeof flash) => {
    setFlash(kind);
    window.setTimeout(() => setFlash(""), 1600);
  };

  const copyList = async () => {
    if (await copyText(formatSongList(songs))) {
      flashFor("copy");
      track("copy_result", { tool_type: TOOL, locale: "en" });
    }
  };

  const share = async () => {
    const url = `${window.location.origin}${PATH}${shareSearch(songs)}`;
    const res = await shareText({ title: "My random songs", text: formatSongList(songs), url });
    if (res.status === "shared") {
      flashFor("share");
      track("share_click", { tool_type: TOOL, locale: "en", share_method: res.method });
    }
  };

  const rollWords = () => {
    playToyClick();
    setWordSet(generateSongWords(wordCount, banks, createRng(newSeed())));
    track("random_song_generator_words", { tool_type: TOOL, count: wordCount, banks: banks.join(",") || "all", locale: "en" });
  };

  const copyWords = async () => {
    if (await copyText(formatSongWords(wordSet))) {
      flashFor("words");
      track("copy_result", { tool_type: TOOL, mode: "words", locale: "en" });
    }
  };

  const tabBtn = (id: "songs" | "words", label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => {
        playToyClick();
        setTab(id);
      }}
      className={`toy-press flex-1 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
        tab === id ? "bg-[#0d2c38] text-[#e0fbff]" : "text-[var(--text-secondary)] hover:text-[var(--neon-cyan)]"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6" data-random-song-studio="true">
      <div className="glass-card p-5 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div role="tablist" aria-label="Generator mode" className="flex w-full sm:w-auto gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1">
            {tabBtn("songs", "🎵 Random Songs")}
            {tabBtn("words", "✍️ Song Words")}
          </div>
          <ToySoundToggle toolType={TOOL} locale="en" />
        </div>

        {tab === "songs" ? (
          <div role="tabpanel" aria-label="Random songs">
            <FilterRow label="Quick pick">
              <button
                type="button"
                onClick={() => update("artist", isTaylor ? "" : TAYLOR_SWIFT, (f) => ({ ...f, artist: isTaylor ? "" : TAYLOR_SWIFT, albums: [], genres: [], decades: [] }))}
                className={chip(isTaylor)}
                aria-pressed={isTaylor}
                data-taylor-mode
              >
                💜 Taylor Swift mode
              </button>
              <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <span className="sr-only">Artist</span>
                <select
                  value={filters.artist}
                  onChange={(e) => update("artist", e.target.value, (f) => ({ ...f, artist: e.target.value, albums: [] }))}
                  className="min-h-9 rounded-lg border border-white/10 bg-[#101428] px-2.5 py-1.5 text-sm text-[var(--text-primary)]"
                >
                  <option value="">Any artist</option>
                  {ARTISTS.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.name} ({a.count})
                    </option>
                  ))}
                </select>
              </label>
            </FilterRow>

            {isTaylor ? (
              <FilterRow label="Taylor Swift album / era">
                <button type="button" onClick={() => update("album", "", (f) => ({ ...f, albums: [] }))} className={chip(!filters.albums.length)} aria-pressed={!filters.albums.length}>
                  All eras
                </button>
                {TAYLOR_SWIFT_ALBUMS.map((a) => (
                  <button key={a} type="button" onClick={() => update("album", a, (f) => ({ ...f, albums: toggle(f.albums, a) }))} className={chip(filters.albums.includes(a))} aria-pressed={filters.albums.includes(a)}>
                    {a}
                  </button>
                ))}
              </FilterRow>
            ) : (
              <>
                <FilterRow label="Decade">
                  <button type="button" onClick={() => update("decade", "", (f) => ({ ...f, decades: [] }))} className={chip(!filters.decades.length)} aria-pressed={!filters.decades.length}>
                    Any
                  </button>
                  {SONG_DECADES.map((d) => (
                    <button key={d} type="button" onClick={() => update("decade", String(d), (f) => ({ ...f, decades: toggle(f.decades, d) }))} className={chip(filters.decades.includes(d))} aria-pressed={filters.decades.includes(d)}>
                      {decadeLabel(d)}
                    </button>
                  ))}
                </FilterRow>
                <FilterRow label="Genre">
                  <button type="button" onClick={() => update("genre", "", (f) => ({ ...f, genres: [] }))} className={chip(!filters.genres.length)} aria-pressed={!filters.genres.length}>
                    Any
                  </button>
                  {SONG_GENRES.map((g) => (
                    <button key={g.id} type="button" onClick={() => update("genre", g.id, (f) => ({ ...f, genres: toggle(f.genres, g.id) }))} className={chip(filters.genres.includes(g.id))} aria-pressed={filters.genres.includes(g.id)}>
                      <span aria-hidden="true">{g.emoji}</span> {g.label}
                    </button>
                  ))}
                </FilterRow>
              </>
            )}
            <FilterRow label="Mood">
              <button type="button" onClick={() => update("mood", "", (f) => ({ ...f, moods: [] }))} className={chip(!filters.moods.length)} aria-pressed={!filters.moods.length}>
                Any
              </button>
              {SONG_MOODS.map((m) => (
                <button key={m.id} type="button" onClick={() => update("mood", m.id, (f) => ({ ...f, moods: toggle(f.moods, m.id) }))} className={chip(filters.moods.includes(m.id))} aria-pressed={filters.moods.includes(m.id)}>
                  <span aria-hidden="true">{m.emoji}</span> {m.label}
                </button>
              ))}
            </FilterRow>
            <FilterRow label="How many songs">
              {[1, 3, 5, 10].map((n) => (
                <button key={n} type="button" onClick={() => { playToyClick(); setCount(n); }} className={chip(count === n)} aria-pressed={count === n}>
                  {n}
                </button>
              ))}
            </FilterRow>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
              <button type="button" onClick={roll} disabled={pool.length === 0} data-song-roll className="btn-generate toy-press disabled:opacity-40">
                <span aria-hidden="true">🎲</span> {isSample ? `Pick ${count === 1 ? "a random song" : `${count} random songs`}` : "Pick again"}
              </button>
              {activeFilters > 0 && (
                <button type="button" onClick={() => update("reset", "", () => DEFAULT_SONG_FILTERS)} className="text-xs text-[var(--text-muted)] underline hover:text-[var(--neon-cyan)]">
                  Clear {activeFilters} filter{activeFilters > 1 ? "s" : ""}
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--text-muted)] text-center mt-3" aria-live="polite">
              {pool.length === 0
                ? "No songs match every filter — remove one to widen the pool."
                : note || `${pool.length} songs match · no repeats until you've heard them all`}
            </p>

            <div className="mt-6">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--neon-cyan)] mb-3">
                {isSample ? "Sample picks — press the button for yours" : rolls === 0 ? "Shared songs — press the button for your own" : `Your songs · Roll #${rolls}`}
              </p>
              <ol className="grid gap-3 sm:grid-cols-2" aria-live="polite">
                {songs.map((s, i) => (
                  <SongCard key={s.id} song={s} index={i} />
                ))}
              </ol>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={copyList} className={ghostBtn}>
                  {flash === "copy" ? "✓ Copied" : "📋 Copy list"}
                </button>
                <button type="button" onClick={share} className={ghostBtn}>
                  {flash === "share" ? "✓ Link ready" : "🔗 Share these songs"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div role="tabpanel" aria-label="Song words">
            <FilterRow label="Word types">
              <button type="button" onClick={() => { playToyClick(); setBanks([]); }} className={chip(!banks.length)} aria-pressed={!banks.length}>
                All
              </button>
              {SONG_WORD_BANKS.map((b) => (
                <button key={b.id} type="button" onClick={() => { playToyClick(); setBanks((list) => toggle(list, b.id)); }} className={chip(banks.includes(b.id))} aria-pressed={banks.includes(b.id)}>
                  <span aria-hidden="true">{b.emoji}</span> {b.label}
                </button>
              ))}
            </FilterRow>
            <FilterRow label="How many words">
              {[4, 8, 12, MAX_SONG_WORDS].map((n) => (
                <button key={n} type="button" onClick={() => { playToyClick(); setWordCount(n); }} className={chip(wordCount === n)} aria-pressed={wordCount === n}>
                  {n}
                </button>
              ))}
            </FilterRow>
            <div className="flex justify-center mt-6">
              <button type="button" onClick={rollWords} data-song-words-roll className="btn-generate toy-press">
                <span aria-hidden="true">✍️</span> Generate song words
              </button>
            </div>
            <div className="mt-6 space-y-4" aria-live="polite">
              <ul className="flex flex-wrap gap-2" aria-label="Random words for your song">
                {wordSet.words.map((w) => (
                  <li key={`${w.bank}:${w.word}`} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-base font-semibold text-[var(--text-primary)]">
                    {w.word}
                  </li>
                ))}
              </ul>
              <div className="rounded-2xl border border-white/10 bg-[#0b2230] p-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--neon-cyan)] mb-2">Title sparks</p>
                <ul className="space-y-1 text-[#ecfeff]">
                  {wordSet.titles.map((t, i) => (
                    <li key={`${t}-${i}`} className="font-semibold">“{t}”</li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-[#ecfeff]">
                  <strong>Prompt:</strong> {wordSet.prompt}
                </p>
              </div>
              <div className="flex justify-center">
                <button type="button" onClick={copyWords} className={ghostBtn}>
                  {flash === "words" ? "✓ Copied" : "📋 Copy words & prompt"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ToyPlayNextBar from={PATH} toolType={TOOL} items={TOY_PLAY_NEXT[PATH]} />
    </section>
  );
}

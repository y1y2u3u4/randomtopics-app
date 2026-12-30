// Regression suite for /random-song-generator (Item #595, 2026-12-30):
//  1. Catalog integrity + copyright guard: facts only (title/artist/year/genre/mood),
//     no lyrics, no cover art, no embeds; only YouTube/Spotify *search* links.
//  2. Filters, 1–10 no-repeat roll with per-pool cycling, Taylor Swift album mode,
//     share-link round trip, song-word generator.
//  3. SEO/GEO + Mediavine guardrails and site wiring (sitemap, llms.txt, registry,
//     adPublicPaths, EN_ONLY_PATHS, Play Next, music-hub SSR links).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");
const m = load("src/lib/generators/randomSongs.ts");
const pageMod = load("src/app/random-song-generator/page.tsx");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();
const PATH = "/random-song-generator";

// 1. Catalog integrity ------------------------------------------------------
const { SONGS } = m;
assert.ok(SONGS.length >= 300, `Expected 300+ songs, got ${SONGS.length}`);
const genreIds = new Set(m.SONG_GENRES.map((g) => g.id));
const moodIds = new Set(m.SONG_MOODS.map((x) => x.id));
const ids = new Set();
const pairs = new Set();
for (const s of SONGS) {
  assert.ok(!ids.has(s.id), `Duplicate id ${s.id}`);
  ids.add(s.id);
  const pair = `${s.title.toLowerCase()}|${s.artist.toLowerCase()}`;
  assert.ok(!pairs.has(pair), `Duplicate song ${pair}`);
  pairs.add(pair);
  assert.match(s.id, /^[a-z0-9-]+--[a-z0-9-]+$/, `Bad id ${s.id}`);
  assert.ok(Number.isInteger(s.year) && s.year >= 1960 && s.year <= 2025, `Year out of range: ${s.title} ${s.year}`);
  assert.ok(genreIds.has(s.genre), `Bad genre on ${s.title}`);
  assert.ok(s.moods.length >= 1 && s.moods.every((x) => moodIds.has(x)), `Bad moods on ${s.title}`);
  assert.deepEqual(
    Object.keys(s).filter((k) => !["id", "title", "artist", "year", "genre", "moods", "album"].includes(k)),
    [],
    `Song ${s.id} carries non-fact fields (lyrics/art/audio must never be added)`,
  );
}
for (const g of m.SONG_GENRES) {
  assert.ok(SONGS.filter((s) => s.genre === g.id).length >= 8, `Genre ${g.id} too thin`);
}
for (const d of m.SONG_DECADES) {
  assert.ok(SONGS.filter((s) => m.decadeOf(s.year) === d).length >= 20, `Decade ${d} too thin`);
}
for (const mood of m.SONG_MOODS) {
  assert.ok(m.filterSongs({ ...m.DEFAULT_SONG_FILTERS, moods: [mood.id] }).length >= 30, `Mood ${mood.id} too thin`);
}
const taylor = SONGS.filter((s) => s.artist === m.TAYLOR_SWIFT);
assert.ok(taylor.length >= 40, `Taylor Swift mode needs 40+ songs, got ${taylor.length}`);
assert.ok(taylor.every((s) => s.album), "Every Taylor Swift song needs its album");
assert.ok(SONGS.filter((s) => s.album).every((s) => s.artist === m.TAYLOR_SWIFT), "album field is only for Taylor Swift mode");
assert.ok(m.TAYLOR_SWIFT_ALBUMS.length >= 11, "Expected 11+ Taylor Swift albums");
assert.equal(m.topArtists(3)[0].name, m.TAYLOR_SWIFT);

const libSrc = read("src/lib/generators/randomSongs.ts");
const toolSrc = read("src/components/generators/RandomSongGeneratorTool.tsx");
const pageSrc = read("src/app/random-song-generator/page.tsx");
for (const [name, src] of [["lib", libSrc], ["tool", toolSrc], ["page", pageSrc]]) {
  assert.doesNotMatch(src, /lyric[s]?\s*:/i, `${name}: no lyric fields`);
  assert.doesNotMatch(src, /<iframe|<audio|<img|ytimg\.com|i\.scdn\.co|mzstatic|coverart|cover_url|preview_url/i, `${name}: no embeds, audio or cover art`);
  assert.doesNotMatch(src, /api\.spotify\.com|googleapis\.com\/youtube|openrouter|fetch\(/i, `${name}: zero network/API calls`);
}

// 2. Behaviour --------------------------------------------------------------
const rng = m.createRng(42);
const r1 = m.rollSongs(m.DEFAULT_SONG_FILTERS, 10, [], rng);
assert.equal(r1.songs.length, 10);
assert.equal(new Set(r1.songs.map((s) => s.id)).size, 10, "No repeats inside a roll");
assert.equal(m.rollSongs(m.DEFAULT_SONG_FILTERS, 99, [], rng).songs.length, m.MAX_SONGS_PER_ROLL, "Clamp to 10");
assert.equal(m.rollSongs(m.DEFAULT_SONG_FILTERS, 0, [], rng).songs.length, 1, "Clamp to 1");

// No repeats across rolls until the filtered pool is exhausted, then cycle.
const tsFolklore = { ...m.DEFAULT_SONG_FILTERS, artist: m.TAYLOR_SWIFT, albums: ["folklore"] };
const folkPool = m.filterSongs(tsFolklore);
assert.ok(folkPool.length >= 4 && folkPool.every((s) => s.album === "folklore"));
let used = ["unrelated--id"];
const seen = [];
for (let i = 0; i < folkPool.length; i++) {
  const r = m.rollSongs(tsFolklore, 1, used, rng);
  assert.equal(r.cycled, false);
  seen.push(r.songs[0].id);
  used = r.used;
}
assert.equal(new Set(seen).size, folkPool.length, "Every folklore song once before any repeat");
assert.ok(used.includes("unrelated--id"), "Other pools' history survives a filter change");
assert.equal(m.rollSongs(tsFolklore, 1, used, rng).cycled, true, "Pool exhaustion starts a fresh round");

// Filters
const nineties = m.filterSongs({ ...m.DEFAULT_SONG_FILTERS, decades: [1990], genres: ["hiphop"], moods: ["chill"] });
assert.ok(nineties.length >= 2 && nineties.every((s) => s.year >= 1990 && s.year < 2000 && s.genre === "hiphop" && s.moods.includes("chill")));
assert.equal(m.filterSongs({ ...m.DEFAULT_SONG_FILTERS, artist: "Nobody", decades: [1960] }).length, 0);
assert.ok(m.filterSongs({ ...m.DEFAULT_SONG_FILTERS, artist: "Beyoncé" }).some((s) => s.artist === "Beyoncé feat. Jay-Z"), "Lead-artist match includes features");
assert.equal(m.rollSongs({ ...m.DEFAULT_SONG_FILTERS, artist: "Nobody" }, 3, [], rng).songs.length, 0);

// Links + share
const s0 = SONGS.find((s) => s.title === "Hey Ya!");
assert.equal(m.youtubeSearchUrl(s0), "https://www.youtube.com/results?search_query=Hey%20Ya!%20Outkast");
assert.equal(m.spotifySearchUrl(s0), "https://open.spotify.com/search/Hey%20Ya!%20Outkast");
const shared = m.songsFromSearch(m.shareSearch(r1.songs));
assert.deepEqual(shared.map((s) => s.id), r1.songs.map((s) => s.id), "Share link round trip");
assert.deepEqual(m.songsFromSearch("?songs=bogus,,x"), []);
assert.match(m.formatSongList(r1.songs.slice(0, 2)), /^1\. .+ — .+ \(\d{4}/);

// Song words
const w = m.generateSongWords(12, ["imagery", "feelings"], rng);
assert.equal(w.words.length, 12);
assert.ok(w.words.every((x) => x.bank === "imagery" || x.bank === "feelings"));
assert.equal(new Set(w.words.map((x) => x.word)).size, 12, "No duplicate words in a set");
assert.equal(w.titles.length, 3);
// Title sparks read as titles: first letter capped, articles lowercase, no bare "in Parking Lot" (12-30 Chrome check).
const placesBank = m.SONG_WORD_BANKS.find((b) => b.id === "places").words;
for (const place of ["parking lot", "motel", "rooftop", "hallway", "backseat"]) {
  assert.ok(!placesBank.includes(place), `Place "${place}" needs an article for title templates`);
}
for (let i = 0; i < 200; i++) {
  for (const t of m.generateSongWords(1, [], rng).titles) {
    assert.match(t, /^[A-Z0-9“"]/, `Title spark must start capitalised: ${t}`);
    assert.doesNotMatch(t, / (The|A|An) /, `Articles stay lowercase mid-title: ${t}`);
  }
}
assert.ok(w.prompt.includes(w.words[0].word));
assert.equal(m.generateSongWords(500, [], rng).words.length, m.MAX_SONG_WORDS);
for (const b of m.SONG_WORD_BANKS) {
  assert.ok(b.words.length >= 25, `Word bank ${b.id} too small`);
  assert.equal(new Set(b.words).size, b.words.length, `Duplicate word in ${b.id}`);
}
assert.ok(m.formatSongWords(w).startsWith("Words: "));
console.log(`PASS 1-2: ${SONGS.length} songs, ${taylor.length} Taylor Swift, filters, no-repeat cycling, share link & song words`);

// 3. SEO / wiring ------------------------------------------------------------
const title = pageSrc.match(/const TITLE =\s*"([^"]+)"/)[1];
const desc = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)[1];
assert.ok(title.startsWith("Random Song Generator") && /free/i.test(title) && /no sign-up/i.test(title), title);
assert.ok(title.length <= 62, `Title too long (${title.length})`);
assert.ok(desc.length >= 130 && desc.length <= 160, `Description length ${desc.length}`);
assert.match(desc, /random song generator/i);
assert.match(desc, /words to write a song/i, "Description must cover the song-words intent");

const html = renderToStaticMarkup(pageMod.default());
assert.match(html, /<h1\b[^>]*>[\s\S]*Random Song Generator[\s\S]*Free, No Sign-Up[\s\S]*<\/h1>/i);
assert.ok(html.includes('"@type":"SoftwareApplication"') && html.includes('"@type":"FAQPage"'));
assert.ok(!/AggregateRating/i.test(html), "No AggregateRating");
assert.ok(html.includes('data-random-song-studio="true"'), "Tool must SSR");
assert.ok((html.match(/data-song-card=/g) || []).length >= 3, "SSR shows sample songs");
assert.ok(html.includes("youtube.com/results?search_query=") && html.includes("open.spotify.com/search/"));
assert.ok(html.includes('rel="noopener noreferrer nofollow"'), "Outbound search links are nofollow");
assert.ok(html.includes(`data-toy-play-next="${PATH}"`));
assert.ok(html.includes('data-toy-sfx-toggle="random_song_generator"'));
assert.ok(html.includes("mv-content"), "Mediavine wrapper");
assert.ok(/Taylor Swift mode/.test(html), "Taylor Swift mode visible in SSR");
assert.ok(!/my-9-games/i.test(html));
assert.ok(!/adsterra|popunder|highperformanceformat|profitablecpmrate/i.test(html));
assert.ok(!/tunesplit/i.test(html), "Do not cross-link frozen tunesplit");

assert.ok(EN_ONLY_PATHS.has(PATH));
assert.ok(sitemap.some((e) => e.url === `https://randomtopics.app${PATH}`));
assertSitemap(sitemap);
assert.ok(JSON.parse(read("src/data/adPublicPaths.json")).includes(PATH));
assert.ok(read("public/llms.txt").includes(`https://randomtopics.app${PATH}`));
assert.ok(RANDOM_GENERATORS.some((g) => g.href === PATH && !g.crossLinkOnly));
assert.ok(RELATED_TOOLS.some((t) => t.href === PATH));
const playNext = TOY_PLAY_NEXT[PATH];
assert.equal(playNext.length, 3);
for (const item of playNext) {
  assert.notEqual(item.href, PATH);
  assert.ok(existsSync(`src/app${item.href}/page.tsx`), `Play Next target missing ${item.href}`);
}
for (const hub of ["random-album-generator", "my-9-songs", "mixtape-for-you"]) {
  assert.ok(read(`src/app/${hub}/page.tsx`).includes(PATH), `${hub} must link to ${PATH}`);
}
console.log("PASS 3: SEO/GEO guardrails, Mediavine, sitemap, llms.txt, registry & music-hub links");

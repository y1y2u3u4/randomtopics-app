import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const lib = load("src/lib/generators/mixtape.ts");
let passed = 0;
const test = (name, fn) => { fn(); passed += 1; };

test("styles and examples are valid", () => {
  assert.equal(new Set(lib.STYLES.map((s) => s.id)).size, lib.STYLES.length);
  assert.ok(lib.EXAMPLES.length >= 3);
  for (const ex of lib.EXAMPLES) {
    assert.ok(lib.STYLES.some((s) => s.id === ex.mix.style), ex.id);
    assert.ok(ex.mix.tracks.length >= lib.MIN_SUGGESTED && ex.mix.tracks.length <= lib.MAX_TRACKS, ex.id);
    for (const t of ex.mix.tracks) assert.ok(t.title && t.artist, ex.id);
  }
});

test("encode/decode roundtrip incl. unicode", () => {
  for (const ex of lib.EXAMPLES) assert.deepEqual(lib.decodeMix(lib.encodeMix(ex.mix)), lib.normalize(ex.mix));
  const m = { style: "midnight", title: "Für dich 💌", to: "Ana", from: "Léo", note: "ありがとう — x", tracks: [{ title: "Song & \"quote\"", artist: "Ärtist", url: "https://open.spotify.com/track/abc" }] };
  const code = lib.encodeMix(m);
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(lib.decodeMix(code), lib.normalize(m));
});

test("url safety and normalize caps", () => {
  assert.equal(lib.safeMusicUrl("https://www.youtube.com/watch?v=x"), "https://www.youtube.com/watch?v=x");
  assert.equal(lib.safeMusicUrl("http://open.spotify.com/x"), undefined);
  assert.equal(lib.safeMusicUrl("https://evil.com/spotify.com"), undefined);
  assert.equal(lib.safeMusicUrl("https://open.spotify.com.evil.com/x"), undefined);
  assert.equal(lib.safeMusicUrl("javascript:alert(1)"), undefined);
  assert.equal(lib.safeMusicUrl("https://user:pw@open.spotify.com/x"), undefined);
  const many = { tracks: Array.from({ length: 20 }, (_, i) => ({ title: `T${i}`.padEnd(100, "x"), artist: "A", url: "https://evil.com" })) };
  const n = lib.normalize(many);
  assert.equal(n.tracks.length, lib.MAX_TRACKS);
  assert.ok(n.tracks.every((t) => t.title.length <= lib.LIMITS.song && !t.url));
  assert.equal(lib.normalize({ tracks: [{ title: "", artist: "" }, { title: "a", artist: "" }] }).tracks.length, 1);
  assert.equal(lib.styleById(lib.normalize({ style: "nope", tracks: [] }).style).id, lib.STYLES.find((s) => s.id === lib.styleById("nope").id).id);
});

test("decode rejects junk; location parsing", () => {
  for (const bad of ["", "abc", "!!!", "a".repeat(lib.MAX_SHARE_CODE_LENGTH + 1), lib.encodeMix({ style: "classic", title: "x", to: "", from: "", note: "", tracks: [] })]) assert.equal(lib.decodeMix(bad), null);
  const code = lib.encodeMix(lib.EXAMPLES[0].mix);
  assert.ok(lib.mixFromLocation(`#m=${code}`, ""));
  assert.ok(lib.mixFromLocation("", `?m=${code}`));
  assert.equal(lib.mixFromLocation("", ""), null);
  assert.equal(lib.rawMixCodeFromLocation(`#m=${code}`, ""), code);
  assert.equal(lib.rawMixCodeFromLocation("", ""), null);
});

test("12-track multilingual max-length roundtrip (ja/ko/zh/latin)", () => {
  const prefixes = [
    "窓に映る海", "夕暮れの駅", "満月の手紙", "海辺の列車", "雨上がりの道", "静かな港",
    "별빛 아래서", "새벽 기차", "月光下的信", "夏夜微风", "Nuit d'été", "Último Tren",
  ];
  const tracks = prefixes.map((prefix, i) => ({
    title: `${prefix}（海辺の小さな町で秋の夕暮れに録音した十二人のための特別演奏会より弦楽器とピアノによる長編組曲の最終楽章）`.slice(0, lib.LIMITS.song),
    artist: `${i % 2 === 0 ? "北の港町の室内楽団と旅する弦楽奏者たちによる夏の野外演奏会特別編成" : "서울 야경 앙상블 · 台北室內樂團 · Orchestre d'Été"} (${i + 1})`.slice(0, lib.LIMITS.artist),
    url: i % 2 === 0
      ? `https://music.apple.com/jp/album/summer-evening-chamber-concert-special-edition-live-recording/1234567890?i=${1200000000 + i}&uo=4`
      : `https://open.spotify.com/track/${String(i).padStart(22, "a")}?si=multilingualtestlongqueryparam${String(i).padStart(20, "0")}`,
  }));
  const mix = {
    style: "midnight",
    title: "十二曲の夕暮れの演奏会 · 밤의 기록 · 夏夜歌单".slice(0, lib.LIMITS.title),
    to: "あかり / 민준 / 小雨".slice(0, lib.LIMITS.to),
    from: "はるき / 지수 / Léo".slice(0, lib.LIMITS.from),
    note: "十二曲を並べて聴くと、海辺の小さな町で過ごした秋の夕暮れを思い出します。밤바람과 夏夜微风，从第一首到第十二首按顺序听完吧！".repeat(3).slice(0, lib.LIMITS.note),
    tracks,
  };
  const built = lib.buildShareCode(mix);
  assert.equal(built.ok, true);
  assert.ok(built.code.length > 6000, `expected >6000 char code, got ${built.code.length}`);
  assert.ok(built.code.length <= lib.MAX_SHARE_CODE_LENGTH, `code ${built.code.length} exceeded MAX_SHARE_CODE_LENGTH ${lib.MAX_SHARE_CODE_LENGTH}`);
  const decoded = lib.mixFromLocation(`#m=${built.code}`, "");
  assert.ok(decoded, "12-track multilingual link must decode");
  assert.deepEqual(decoded, lib.normalize(mix));
  assert.equal(decoded.tracks.length, 12);
  const [sideA, sideB] = lib.sides(decoded.tracks);
  assert.equal(sideA.length, 6);
  assert.equal(sideB.length, 6);
  for (let i = 0; i < 12; i += 1) {
    assert.equal(decoded.tracks[i].title, tracks[i].title);
    assert.equal(decoded.tracks[i].artist, tracks[i].artist);
    assert.equal(decoded.tracks[i].url, tracks[i].url);
  }
});

test("single-track short link roundtrip", () => {
  const shortMix = {
    style: "clear",
    title: "One Song",
    to: "Sam",
    from: "Jo",
    note: "Just this one.",
    tracks: [{ title: "Yellow", artist: "Coldplay", url: "https://open.spotify.com/track/3AJwUDP919kvQ9QcozQPxg" }],
  };
  const built = lib.buildShareCode(shortMix);
  assert.equal(built.ok, true);
  assert.ok(built.code.length < 300);
  const decoded = lib.mixFromLocation(`#m=${built.code}`, "");
  assert.deepEqual(decoded, lib.normalize(shortMix));
  const [a, b] = lib.sides(decoded.tracks);
  assert.equal(a.length, 1);
  assert.equal(b.length, 0);
});

test("legacy 6,456-char v1 Japanese 12-track link compatibility", () => {
  const titles = [
    "窓に映る海", "夕暮れの駅", "満月の手紙", "海辺の列車", "雨上がりの道", "静かな港",
    "最後の花びら", "空色の木陰", "小さな港", "夏の終りの席", "最初の雨", "光の足音",
  ];
  const suffix = "（海辺の小さな町で秋の夕暮れに録音した十二人のための特別演奏会より弦楽器とピアノによる長編組曲の最終楽章）";
  const artist = "北の港町の室内楽団と旅する弦楽奏者たちによる夏の野外演奏会特別編成";
  const note = "十二曲を並べて聴くと、海辺の小さな町で過ごした秋の夕暮れを思い出します。季節が変わっても静かに流れる旋律を、あの日の景色と一緒にもう一度届けたくて作りました。今年もこの手紙と一緒に送ります。次に会えたら、また最初の曲から一緒に聴きましょう。";
  const legacyPayload = [
    1,
    "classic",
    "十二曲の夕暮れの演奏会",
    "",
    "",
    note,
    titles.map((t, i) => [
      `${t}${suffix}`,
      artist,
      `https://music.apple.com/jp/album/summer-evening-chamber-concert/1234567890?i=${1200000000 + i}`,
    ]),
  ];
  const legacyCode = Buffer.from(JSON.stringify(legacyPayload), "utf8").toString("base64url");
  assert.ok(legacyCode.length > 6400 && legacyCode.length < 6600, `legacy code length ${legacyCode.length}`);
  const decoded = lib.mixFromLocation(`#m=${legacyCode}`, "");
  assert.ok(decoded, "legacy 6,456-char link must decode");
  assert.equal(decoded.title, "十二曲の夕暮れの演奏会");
  assert.equal(decoded.note, note);
  assert.equal(decoded.tracks.length, 12);
  const [sideA, sideB] = lib.sides(decoded.tracks);
  assert.equal(sideA.length, 6);
  assert.equal(sideB.length, 6);
  assert.equal(sideA[0].title, `${titles[0]}${suffix}`.slice(0, lib.LIMITS.song));
  assert.equal(sideB[5].title, `${titles[11]}${suffix}`.slice(0, lib.LIMITS.song));
  assert.equal(sideB[5].url, "https://music.apple.com/jp/album/summer-evening-chamber-concert/1234567890?i=1200000011");
});

test("over-limit input blocks share code and surfaces clear warning", () => {
  const emptyRes = lib.buildShareCode({ style: "classic", title: "x", to: "", from: "", note: "", tracks: [] });
  assert.equal(emptyRes.ok, false);
  assert.equal(emptyRes.reason, "empty");
  assert.match(lib.shareCodeErrorMessage(emptyRes), /at least one song/i);

  const tooLongRes = lib.buildShareCode(lib.EXAMPLES[0].mix, 120);
  assert.equal(tooLongRes.ok, false);
  assert.equal(tooLongRes.reason, "too_long");
  assert.ok(tooLongRes.codeLength > 120);
  const msg = lib.shareCodeErrorMessage(tooLongRes);
  assert.match(msg, /too long to share/i);
  assert.match(msg, /shorten/i);

  const uiSrc = readFileSync("src/components/generators/MixtapeMaker.tsx", "utf8");
  assert.ok(uiSrc.includes("buildShareCode(mix, maxShareCodeLength)"), "copyLink must validate via buildShareCode before copying");
  assert.ok(uiSrc.includes("shareCodeErrorMessage(share)"), "copyLink must show clear error message when blocked");
});

test("sides split and svg escaping", () => {
  const tr = (n) => Array.from({ length: n }, (_, i) => ({ title: `t${i}`, artist: "a" }));
  assert.deepEqual(lib.sides(tr(7)).map((x) => x.length), [4, 3]);
  assert.deepEqual(lib.sides(tr(1)).map((x) => x.length), [1, 0]);
  const svg = lib.cassetteSvg(lib.normalize({ title: "<script>&", to: "\"x\"", from: "y", tracks: tr(2) }));
  assert.ok(svg.startsWith("<svg") && !svg.includes("<script>") && svg.includes("&lt;script&gt;&amp;"));
  assert.ok(lib.cassetteSvg(lib.normalize({ tracks: tr(1) }), { spin: true }).includes("mt-reel"));
  const links = lib.searchLinks({ title: "A B", artist: "C" });
  assert.ok(links.youtube.startsWith("https://www.youtube.com/results?search_query=") && links.spotify.startsWith("https://open.spotify.com/search/"));
});

test("mobile reorder moveTrack boundaries, cross A/B side move, and artist/url integrity", () => {
  assert.equal(lib.MOBILE_REORDER_BOARD_KEY, "2026-12-06/randomtopics/reorder-mixtape-tracks-on-mobile");
  const tracks = Array.from({ length: 8 }, (_, i) => ({
    title: `Song ${i + 1}`,
    artist: `Artist ${i + 1}`,
    url: `https://open.spotify.com/track/${String(i + 1).padStart(22, "0")}`,
  }));

  // Out-of-bounds moves are rejected cleanly
  assert.equal(lib.moveTrack(tracks, 0, -1), null);
  assert.equal(lib.moveTrack(tracks, 7, 1), null);
  assert.equal(lib.moveTrack(tracks, -1, 1), null);
  assert.equal(lib.moveTrack(tracks, 8, -1), null);

  // Move track #4 (index 3, end of Side A) down to track #5 (index 4, start of Side B)
  const crossDown = lib.moveTrack(tracks, 3, 1);
  assert.ok(crossDown);
  assert.equal(crossDown.direction, "down");
  assert.equal(crossDown.fromIndex, 3);
  assert.equal(crossDown.toIndex, 4);
  assert.equal(crossDown.fromSide, "A");
  assert.equal(crossDown.toSide, "B");
  assert.equal(crossDown.crossedSideBoundary, true);

  const [sideA1, sideB1] = lib.sides(crossDown.tracks);
  assert.equal(sideA1.length, 4);
  assert.equal(sideB1.length, 4);
  assert.deepEqual(sideA1[3], tracks[4]);
  assert.deepEqual(sideB1[0], tracks[3]);

  // Share link roundtrip preserves reordered tracks + artists + play URLs
  const built = lib.buildShareCode({ style: "sunset", title: "Mobile Order", to: "A", from: "B", note: "", tracks: crossDown.tracks });
  assert.equal(built.ok, true);
  const decoded = lib.mixFromLocation(`#m=${built.code}`, "");
  assert.deepEqual(decoded.tracks, crossDown.tracks);

  // Move track #5 (formerly #4) back up across B -> A boundary
  const crossUp = lib.moveTrack(crossDown.tracks, 4, -1);
  assert.ok(crossUp);
  assert.equal(crossUp.direction, "up");
  assert.equal(crossUp.fromSide, "B");
  assert.equal(crossUp.toSide, "A");
  assert.equal(crossUp.crossedSideBoundary, true);
  assert.deepEqual(crossUp.tracks, tracks);

  // Same-side move does not flag boundary crossing
  const sameSide = lib.moveTrack(tracks, 0, 1);
  assert.ok(sameSide);
  assert.equal(sameSide.crossedSideBoundary, false);
  assert.equal(sameSide.fromSide, "A");
  assert.equal(sameSide.toSide, "A");

  // UI invariants: controls visible on mobile (no hidden sm:flex), disabled boundary props, mobile board telemetry
  const uiSrc = readFileSync("src/components/generators/MixtapeMaker.tsx", "utf8");
  assert.ok(!uiSrc.includes("hidden sm:flex"), "reorder buttons must not be hidden on mobile viewports");
  assert.ok(uiSrc.includes('title="Move up"'), "Move up button must preserve title attribute");
  assert.ok(uiSrc.includes('title="Move down"'), "Move down button must preserve title attribute");
  assert.ok(uiSrc.includes("disabled={i === 0}"), "first track Move up must be disabled");
  assert.ok(uiSrc.includes("disabled={i === mix.tracks.length - 1}"), "last track Move down must be disabled");
  assert.ok(uiSrc.includes('track("mixtape_track_reorder"'), "mobile reorder telemetry must be tracked");
  assert.ok(uiSrc.includes("MOBILE_REORDER_BOARD_KEY"), "telemetry must reference MOBILE_REORDER_BOARD_KEY");
});

console.log(`mixtape regression: ${passed} tests passed`);

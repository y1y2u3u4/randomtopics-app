// Mixtape for you: a cassette-style playlist card for a friend.
// The whole mixtape lives in the share link (#m=…, never sent to a server). Pure functions only.

export interface Track { title: string; artist: string; url?: string }
export interface Mixtape { style: string; title: string; to: string; from: string; note: string; tracks: Track[]; sticker?: string }
export interface TapeStyle { id: string; label: string; shell: string; label2: string; ink: string; accent: string; window: string; stripe: string }
export interface LabelStickerPalette {
  id: string;
  label: string;
  paper: string;
  lines: string;
  ink: string;
  stripe: string;
  accent: string;
  tape: string;
  badge: string;
}

export const LABEL_STICKERS: LabelStickerPalette[] = [
  { id: "match", label: "Tape Default", paper: "", lines: "rgba(0,0,0,0.08)", ink: "", stripe: "", accent: "", tape: "rgba(255,255,255,0.28)", badge: "C-60" },
  { id: "cream-lined", label: "Vintage Paper", paper: "#faf3e0", lines: "#d9ccb0", ink: "#241d15", stripe: "#d94e34", accent: "#2b6e58", tape: "#f0d799", badge: "HI-FI" },
  { id: "mint-washi", label: "Mint Washi", paper: "#e6fbf2", lines: "#b3e5d1", ink: "#0f3328", stripe: "#149c73", accent: "#0d6b52", tape: "#8ee6c5", badge: "MINT" },
  { id: "peach-doodle", label: "Peach Tape", paper: "#fff0e5", lines: "#f2cbb2", ink: "#441c0c", stripe: "#e85d3f", accent: "#b82e52", tape: "#ffc59e", badge: "LOVE" },
  { id: "lilac-ink", label: "Lilac Ink", paper: "#f3ecff", lines: "#d5c4f7", ink: "#251447", stripe: "#7c4dff", accent: "#c22b86", tape: "#cbb4ff", badge: "DREAM" },
  { id: "butter-note", label: "Butter Note", paper: "#fff9d6", lines: "#ead88a", ink: "#362a07", stripe: "#e59400", accent: "#b54816", tape: "#ffe47a", badge: "SUNNY" },
  { id: "noir-gold", label: "Midnight Foil", paper: "#181b2c", lines: "#2e3554", ink: "#f7eed2", stripe: "#f5c451", accent: "#38e8ff", tape: "#f5c451", badge: "GOLD" },
];
export const stickerById = (id: string | undefined): LabelStickerPalette =>
  LABEL_STICKERS.find((p) => p.id === id) ?? LABEL_STICKERS[0];

export const MAX_TRACKS = 12;
export const MIN_SUGGESTED = 6;
export const MAX_SHARE_CODE_LENGTH = 12000;
export const MOBILE_REORDER_BOARD_KEY = "2026-12-06/randomtopics/reorder-mixtape-tracks-on-mobile";
export const LIMITS = { title: 40, to: 24, from: 24, note: 200, song: 60, artist: 40, url: 200 } as const;

export const STYLES: TapeStyle[] = [
  { id: "classic", label: "Classic black", shell: "#1d1d22", label2: "#f3ead7", ink: "#1d1d22", accent: "#e8452c", window: "#2c2c33", stripe: "#e8452c" },
  { id: "sunset", label: "Sunset", shell: "#f08a3c", label2: "#fff4e3", ink: "#3b1d0b", accent: "#d6336c", window: "#c9672a", stripe: "#ffc94a" },
  { id: "clear", label: "Clear blue", shell: "#7fb8e6", label2: "#f7fbff", ink: "#12324d", accent: "#2f6fd6", window: "#5d9bd0", stripe: "#2f6fd6" },
  { id: "bubblegum", label: "Bubblegum", shell: "#f5a8c8", label2: "#fff7fb", ink: "#5a1838", accent: "#b8327a", window: "#e087ad", stripe: "#9b7bf0" },
  { id: "cream", label: "Retro cream", shell: "#e9dcc0", label2: "#fffaf0", ink: "#3d3326", accent: "#2e7d5b", window: "#cbbd9f", stripe: "#c0572b" },
  { id: "midnight", label: "Midnight", shell: "#22265c", label2: "#e9ecff", ink: "#161a45", accent: "#ffcc33", window: "#353a7a", stripe: "#ffcc33" },
];
export const styleById = (id: string) => STYLES.find((s) => s.id === id) ?? STYLES[0];

const t = (title: string, artist: string): Track => ({ title, artist });

export const EXAMPLES: { id: string; label: string; mix: Mixtape }[] = [
  {
    id: "roadtrip",
    label: "Road trip",
    mix: {
      style: "sunset", title: "Windows Down", to: "Sam", from: "Alex", note: "For the drive to the coast. Skip nothing.",
      tracks: [t("Mr. Brightside", "The Killers"), t("Go Your Own Way", "Fleetwood Mac"), t("Electric Feel", "MGMT"), t("Life Is a Highway", "Tom Cochrane"), t("Dancing in the Moonlight", "King Harvest"), t("Midnight City", "M83"), t("Take Me Home, Country Roads", "John Denver"), t("Riptide", "Vance Joy")],
    },
  },
  {
    id: "birthday",
    label: "Best friend's birthday",
    mix: {
      style: "bubblegum", title: "Happy Birthday, You", to: "Maya", from: "Jo", note: "Every song here reminds me of a day with you. Happy birthday!",
      tracks: [t("Good as Hell", "Lizzo"), t("Dancing Queen", "ABBA"), t("Shake It Off", "Taylor Swift"), t("Levitating", "Dua Lipa"), t("September", "Earth, Wind & Fire"), t("Walking on Sunshine", "Katrina and the Waves"), t("Count on Me", "Bruno Mars")],
    },
  },
  {
    id: "love",
    label: "Long-distance love",
    mix: {
      style: "midnight", title: "Same Moon", to: "Lena", from: "Theo", note: "Play this when you miss me. 4,312 km is nothing.",
      tracks: [t("Yellow", "Coldplay"), t("Lover", "Taylor Swift"), t("Make You Feel My Love", "Adele"), t("Here Comes the Sun", "The Beatles"), t("Video Games", "Lana Del Rey"), t("Sweet Disposition", "The Temper Trap"), t("Until I Found You", "Stephen Sanchez"), t("At Last", "Etta James")],
    },
  },
  {
    id: "study",
    label: "Study focus",
    mix: {
      style: "cream", title: "Deep Work", to: "Priya", from: "Ken", note: "Finals week survival kit. You've got this.",
      tracks: [t("Clair de Lune", "Claude Debussy"), t("Intro", "The xx"), t("Experience", "Ludovico Einaudi"), t("Holocene", "Bon Iver"), t("Weightless", "Marconi Union"), t("Nuvole Bianche", "Ludovico Einaudi")],
    },
  },
];

export const blankMix = (): Mixtape => ({ style: "classic", title: "", to: "", from: "", note: "", tracks: Array.from({ length: MIN_SUGGESTED }, () => t("", "")) });
export const cloneMix = (m: Mixtape): Mixtape => ({ ...m, tracks: m.tracks.map((x) => ({ ...x })) });

const MUSIC_HOSTS = /^(open\.spotify\.com|spotify\.link|(www\.|m\.|music\.)?youtube\.com|youtu\.be|music\.apple\.com|(www\.|m\.)?soundcloud\.com|on\.soundcloud\.com|(www\.)?deezer\.com|(listen\.)?tidal\.com|[a-z0-9-]+\.bandcamp\.com)$/i;

/** Only https links to known music services are kept (the share link cannot point people anywhere else). */
export function safeMusicUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" || !MUSIC_HOSTS.test(u.hostname) || u.username || u.password) return undefined;
    const s = u.toString();
    return s.length <= LIMITS.url ? s : undefined;
  } catch {
    return undefined;
  }
}

const clip = (s: unknown, n: number) => (typeof s === "string" ? s.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "");

/** Trim, cap and drop empty tracks — what actually gets shared and drawn. */
export function normalize(m: Partial<Mixtape>): Mixtape {
  const tracks = (Array.isArray(m.tracks) ? m.tracks : [])
    .map((x) => ({ title: clip(x?.title, LIMITS.song), artist: clip(x?.artist, LIMITS.artist), url: safeMusicUrl(typeof x?.url === "string" ? x.url : undefined) }))
    .filter((x) => x.title || x.artist)
    .slice(0, MAX_TRACKS)
    .map((x) => (x.url ? x : { title: x.title, artist: x.artist }));
  const sticker = typeof m.sticker === "string" ? stickerById(m.sticker).id : "match";
  const base: Mixtape = {
    style: styleById(typeof m.style === "string" ? m.style : "").id,
    title: clip(m.title, LIMITS.title),
    to: clip(m.to, LIMITS.to),
    from: clip(m.from, LIMITS.from),
    note: clip(m.note, LIMITS.note),
    tracks,
  };
  return sticker !== "match" ? { ...base, sticker } : base;
}

// ---- share link: compact JSON array → UTF-8 → base64url ----
function toB64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64Url(s: string): Uint8Array {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

export type ShareCodeResult =
  | { ok: true; code: string; mix: Mixtape }
  | { ok: false; reason: "empty" | "too_long"; codeLength: number; maxLength: number };

export function encodeMix(m: Mixtape): string {
  const n = normalize(m);
  const data: unknown[] = [1, n.style, n.title, n.to, n.from, n.note, n.tracks.map((x) => (x.url ? [x.title, x.artist, x.url] : [x.title, x.artist]))];
  if (n.sticker && n.sticker !== "match") data.push(n.sticker);
  return toB64Url(new TextEncoder().encode(JSON.stringify(data)));
}

export function decodeMix(code: string, maxLength = MAX_SHARE_CODE_LENGTH): Mixtape | null {
  try {
    if (!code || code.length > maxLength) return null;
    const d = JSON.parse(new TextDecoder().decode(fromB64Url(code)));
    if (!Array.isArray(d) || d[0] !== 1 || !Array.isArray(d[6])) return null;
    const mix = normalize({
      style: d[1], title: d[2], to: d[3], from: d[4], note: d[5],
      tracks: d[6].filter(Array.isArray).map((x: unknown[]) => ({ title: x[0] as string, artist: x[1] as string, url: x[2] as string | undefined })),
      ...(typeof d[7] === "string" ? { sticker: d[7] } : {}),
    });
    return mix.tracks.length ? mix : null;
  } catch {
    return null;
  }
}

/** Validate and build a share code guaranteed to round-trip within the decoder's max length. */
export function buildShareCode(m: Mixtape, maxLength = MAX_SHARE_CODE_LENGTH): ShareCodeResult {
  const n = normalize(m);
  if (!n.tracks.length) return { ok: false, reason: "empty", codeLength: 0, maxLength };
  const code = encodeMix(n);
  if (code.length > maxLength || !decodeMix(code, maxLength)) {
    return { ok: false, reason: "too_long", codeLength: code.length, maxLength };
  }
  return { ok: true, code, mix: n };
}

export function shareCodeErrorMessage(result: Extract<ShareCodeResult, { ok: false }>): string {
  if (result.reason === "empty") return "Add at least one song first.";
  return "This mixtape link is too long to share — try shortening a few song titles, notes, or links.";
}

/** Extract the raw #m=… (or ?m=…) parameter from a location hash/search, if present. */
export function rawMixCodeFromLocation(hash: string, search = ""): string | null {
  const h = new URLSearchParams(hash.replace(/^#/, "")).get("m");
  if (h !== null) return h;
  return new URLSearchParams(search.replace(/^\?/, "")).get("m");
}

/** Read #m=… (or ?m=… as a fallback) from a location hash/search. */
export function mixFromLocation(hash: string, search = "", maxLength = MAX_SHARE_CODE_LENGTH): Mixtape | null {
  return decodeMix(rawMixCodeFromLocation(hash, search) ?? "", maxLength);
}

/** Side A gets the first half (rounded up), Side B the rest. */
export function sides(tracks: Track[]): [Track[], Track[]] {
  const a = Math.ceil(tracks.length / 2);
  return [tracks.slice(0, a), tracks.slice(a)];
}

export interface TrackMoveResult {
  tracks: Track[];
  fromIndex: number;
  toIndex: number;
  direction: "up" | "down";
  crossedSideBoundary: boolean;
  fromSide: "A" | "B";
  toSide: "A" | "B";
}

/** Swap a track one slot up or down, preserving title/artist/url and reporting A/B side boundary crossings. */
export function moveTrack(tracks: readonly Track[], index: number, delta: -1 | 1): TrackMoveResult | null {
  const target = index + delta;
  if (index < 0 || index >= tracks.length || target < 0 || target >= tracks.length) return null;
  const next = [...tracks];
  [next[index], next[target]] = [next[target], next[index]];
  const sideACount = Math.ceil(tracks.length / 2);
  const fromSide: "A" | "B" = index < sideACount ? "A" : "B";
  const toSide: "A" | "B" = target < sideACount ? "A" : "B";
  return {
    tracks: next,
    fromIndex: index,
    toIndex: target,
    direction: delta === -1 ? "up" : "down",
    crossedSideBoundary: fromSide !== toSide,
    fromSide,
    toSide,
  };
}

export const searchLinks = (x: Track) => {
  const q = encodeURIComponent(`${x.title} ${x.artist}`.trim());
  return { youtube: `https://www.youtube.com/results?search_query=${q}`, spotify: `https://open.spotify.com/search/${q}` };
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** The cassette as an SVG string (viewBox 0 0 600 380). Used for the on-page preview and drawn into the PNG. */
export function cassetteSvg(m: Mixtape, opts: { spin?: boolean; side?: "A" | "B" } = {}): string {
  const s = styleById(m.style);
  const st = stickerById(m.sticker);
  const customSticker = st.id !== "match";
  const paper = customSticker ? st.paper : s.label2;
  const ink = customSticker ? st.ink : s.ink;
  const stripe = customSticker ? st.stripe : s.stripe;
  const accent = customSticker ? st.accent : s.accent;
  const side = opts.side === "B" ? "B" : "A";
  const [sideA, sideB] = sides(m.tracks);
  const title = esc(cut(m.title || "A mixtape for you", 28));
  const sub = side === "A"
    ? esc(cut([m.to && `for ${m.to}`, m.from && `from ${m.from}`].filter(Boolean).join(" · ") || "made with love", 40))
    : esc(cut(
      m.note
        ? `“${m.note}”`
        : sideB.length
          ? `Side B: ${sideB.slice(0, 2).map((x) => x.title || x.artist).join(" · ")}`
          : "Flip back for Side A tracks",
      44,
    ));
  const font = "ui-rounded, 'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";
  const handFont = "'Bradley Hand', 'Segoe Print', 'Chalkboard SE', ui-rounded, cursive, sans-serif";
  const sideCountLabel = side === "A"
    ? `${m.tracks.length || 0} songs`
    : `${sideB.length} on Side B`;
  const reel = (cx: number) => {
    const teeth = [0, 60, 120, 180, 240, 300]
      .map((a) => `<rect x="${cx - 3}" y="${222 - 22}" width="6" height="10" rx="2" fill="${s.window}" transform="rotate(${a} ${cx} 222)"/>`)
      .join("");
    return `<g${opts.spin ? ` class="mt-reel" style="transform-origin:${cx}px 222px"` : ""}><circle cx="${cx}" cy="222" r="34" fill="#f7f3ea"/><circle cx="${cx}" cy="222" r="24" fill="#d9d2c3"/>${teeth}<circle cx="${cx}" cy="222" r="9" fill="${s.window}"/></g>`;
  };
  const ruledLines = `<line x1="74" y1="122" x2="526" y2="122" stroke="${st.lines}" stroke-width="1.5"/><line x1="74" y1="156" x2="526" y2="156" stroke="${st.lines}" stroke-width="1.5"/>`;
  const stickerDecor = customSticker
    ? `<rect x="44" y="34" width="64" height="18" rx="4" fill="${st.tape}" opacity="0.88" transform="rotate(-11 76 43)"/><rect x="492" y="34" width="64" height="18" rx="4" fill="${st.tape}" opacity="0.88" transform="rotate(11 524 43)"/><rect x="470" y="68" width="66" height="24" rx="12" fill="${accent}"/><text x="503" y="84" text-anchor="middle" font-family="${font}" font-size="12" font-weight="800" fill="${paper}">${st.badge}</text>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380" role="img" aria-label="${title} cassette side ${side}">
<rect x="6" y="6" width="588" height="368" rx="30" fill="${s.shell}"/>
<rect x="6" y="6" width="588" height="368" rx="30" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="4"/>
<circle cx="34" cy="34" r="7" fill="#000" fill-opacity=".22"/><circle cx="566" cy="34" r="7" fill="#000" fill-opacity=".22"/>
<circle cx="34" cy="346" r="7" fill="#000" fill-opacity=".22"/><circle cx="566" cy="346" r="7" fill="#000" fill-opacity=".22"/>
<rect x="52" y="40" width="496" height="244" rx="16" fill="${paper}"/>
<rect x="52" y="40" width="496" height="16" rx="4" fill="${stripe}"/><rect x="52" y="60" width="496" height="6" fill="${accent}"/>
${ruledLines}
${stickerDecor}
<text x="300" y="112" text-anchor="middle" font-family="${customSticker ? handFont : font}" font-size="36" font-weight="800" fill="${ink}">${title}</text>
<text x="300" y="146" text-anchor="middle" font-family="${customSticker ? handFont : font}" font-size="19" fill="${ink}" fill-opacity=".82">${sub}</text>
<rect x="150" y="178" width="300" height="88" rx="44" fill="${s.window}"/>
<rect x="232" y="196" width="136" height="52" rx="8" fill="#000" fill-opacity=".35"/>
${reel(196)}${reel(404)}
<rect x="68" y="242" width="34" height="32" rx="8" fill="${accent}"/><text x="85" y="265" text-anchor="middle" font-family="${font}" font-size="20" font-weight="800" fill="${paper}">${side}</text>
<text x="530" y="266" text-anchor="end" font-family="${font}" font-size="15" font-weight="700" fill="${ink}" fill-opacity=".75">${sideCountLabel} · ${sideA.length}A/${sideB.length}B</text>
<path d="M150 374 L178 306 H422 L450 374 Z" fill="#000" fill-opacity=".18"/>
<circle cx="230" cy="344" r="9" fill="#000" fill-opacity=".3"/><circle cx="370" cy="344" r="9" fill="#000" fill-opacity=".3"/>
</svg>`;
}

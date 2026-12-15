export interface GiveawayEntry {
  id: string;
  /** Display handle or entrant name (IG handles are normalized with leading @). */
  handle: string;
  /** Lowercased deduplication key (without leading @). */
  normalizedHandle: string;
  /** Optional comment text associated with the entry. */
  comment: string;
  /** Original cleaned entry line. */
  rawLine: string;
  /** 1-based source order index. */
  lineNumber: number;
}

export interface GiveawayFilterOptions {
  removeDuplicates: boolean;
  keywordFilter: string;
  excludeHandles?: string;
}

export interface ParsedGiveawayStats {
  entries: GiveawayEntry[];
  totalParsed: number;
  uniqueHandleCount: number;
  duplicatesRemoved: number;
  filteredOut: number;
  excludedCount: number;
  eligible: GiveawayEntry[];
}

export interface GiveawayDrawResult {
  drawId: string;
  title: string;
  timestampIso: string;
  winners: GiveawayEntry[];
  backups: GiveawayEntry[];
  totalParsed: number;
  eligibleCount: number;
  duplicatesRemoved: number;
  keywordFilter: string;
  removeDuplicates: boolean;
}

export const MAX_GIVEAWAY_ENTRIES = 5000;
export const MIN_WINNERS = 1;
export const MAX_WINNERS = 10;
export const MIN_BACKUPS = 0;
export const MAX_BACKUPS = 5;

const IG_HANDLE_CORE = "[A-Za-z0-9](?:[A-Za-z0-9._]{0,28}[A-Za-z0-9_])?";
const STANDALONE_HANDLE_RE = new RegExp(`^@?(${IG_HANDLE_CORE})$`);
const LEADING_AT_HANDLE_RE = new RegExp(`^@(${IG_HANDLE_CORE})(?:\\s*[:\\-|\\t,]\\s*|\\s+)(.+)$`);
const LEADING_PLAIN_COLON_RE = new RegExp(`^(${IG_HANDLE_CORE})\\s*[:\\-|\\t]\\s*(.+)$`);
const EMBEDDED_AT_HANDLE_RE = new RegExp(`(?:^|\\s)@(${IG_HANDLE_CORE})(?![A-Za-z0-9._])`);

/** Common Instagram web UI chrome lines when copying straight from a post's comment section. */
const IG_NOISE_LINE_RE =
  /^(?:reply|like|likes?|liked by author|see translation|hide translation|view replies?(?:\s*\(\d+\))?|hide replies?|view all \d+ comments?|edited|author|pinned|top comment|\d+\s+likes?|\d+\s*[smhdwy]|\d+\s*(?:sec|min|hr|hrs|hour|hours|day|days|wk|wks|week|weeks)\s*(?:ago)?)$/i;

function isIgNoiseLine(line: string): boolean {
  return IG_NOISE_LINE_RE.test(line.trim());
}

function stripLeadingListMarker(line: string): string {
  return line.replace(/^\s*(?:\d+[.)]\s+|[-*•▪︎◦]\s+)/, "").trim();
}

function formatDisplayHandle(rawHandle: string, forceAt: boolean): string {
  const cleaned = rawHandle.trim().replace(/^@+/, "");
  if (!cleaned) return "";
  if (forceAt || STANDALONE_HANDLE_RE.test(cleaned)) {
    return `@${cleaned}`;
  }
  return cleaned;
}

function parseSingleLineEntry(line: string, lineNumber: number): GiveawayEntry | null {
  const cleaned = stripLeadingListMarker(line);
  if (!cleaned || isIgNoiseLine(cleaned)) return null;

  // 1. "@handle: comment" / "@handle - comment" / "@handle comment"
  const leadingAt = cleaned.match(LEADING_AT_HANDLE_RE);
  if (leadingAt) {
    const core = leadingAt[1];
    const comment = leadingAt[2].trim();
    return {
      id: `entry-${lineNumber}`,
      handle: `@${core}`,
      normalizedHandle: core.toLowerCase(),
      comment,
      rawLine: cleaned,
      lineNumber,
    };
  }

  // 2. Standalone "@handle" or "username_123"
  const standalone = cleaned.match(STANDALONE_HANDLE_RE);
  if (standalone) {
    const core = standalone[1];
    return {
      id: `entry-${lineNumber}`,
      handle: `@${core}`,
      normalizedHandle: core.toLowerCase(),
      comment: "",
      rawLine: cleaned,
      lineNumber,
    };
  }

  // 3. "username: comment" / "username - comment" / "username\tcomment"
  const leadingPlain = cleaned.match(LEADING_PLAIN_COLON_RE);
  if (leadingPlain) {
    const core = leadingPlain[1];
    const comment = leadingPlain[2].trim();
    return {
      id: `entry-${lineNumber}`,
      handle: `@${core}`,
      normalizedHandle: core.toLowerCase(),
      comment,
      rawLine: cleaned,
      lineNumber,
    };
  }

  // 4. Embedded "@handle" inside a line (e.g., CSV row or copied note)
  const embedded = cleaned.match(EMBEDDED_AT_HANDLE_RE);
  if (embedded) {
    const core = embedded[1];
    const comment = cleaned.replace(new RegExp(`@${core.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"), "").trim();
    return {
      id: `entry-${lineNumber}`,
      handle: `@${core}`,
      normalizedHandle: core.toLowerCase(),
      comment,
      rawLine: cleaned,
      lineNumber,
    };
  }

  // 5. Fallback plain display name (e.g. "Maya Chen" or "Sarah Johnson")
  const normalized = cleaned.toLowerCase().replace(/\s+/g, " ");
  return {
    id: `entry-${lineNumber}`,
    handle: formatDisplayHandle(cleaned, false),
    normalizedHandle: normalized,
    comment: "",
    rawLine: cleaned,
    lineNumber,
  };
}

/**
 * Parses pasted Instagram comments, @username lists, CSV rows, or plain names.
 * Supports:
 *  - "@handle: comment #hashtag" / "@handle comment"
 *  - Multi-line Instagram copy-paste blocks (username line -> optional "2h" -> comment line -> "Reply")
 *  - Comma-separated @handle lists on a single line
 *  - Plain line-by-line entrant names
 */
export function parseInstagramEntries(raw: string): GiveawayEntry[] {
  if (!raw || !raw.trim()) return [];

  const rawLines = raw
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !isIgNoiseLine(l));

  if (rawLines.length === 0) return [];

  // Special case: single-line or multi-line comma-separated @handles / plain names
  // (only expand commas if a line has no colon/dash comment delimiter and >= 2 comma parts that look like handles/names)
  const expandedLines: string[] = [];
  for (const line of rawLines) {
    const hasCommentDelim = /[:\-\t|]/.test(line);
    if (!hasCommentDelim && line.includes(",")) {
      const parts = line
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      const allShortHandlesOrNames =
        parts.length >= 2 &&
        parts.every((p) => STANDALONE_HANDLE_RE.test(p) || (p.length <= 32 && !p.includes("#") && p.split(/\s+/).length <= 3));
      if (allShortHandlesOrNames) {
        expandedLines.push(...parts);
        continue;
      }
    }
    expandedLines.push(line);
  }

  // Detect raw Instagram web block layout: standalone handle on line i followed by multi-word comment on line i+1.
  // Heuristic: only merge consecutive lines when line i is a standalone handle (has no spaces) AND line i+1
  // is clearly a comment (contains spaces, punctuation/emoji/hashtag, and is NOT itself a standalone handle or @handle-led entry).
  const entries: GiveawayEntry[] = [];
  let i = 0;
  while (i < expandedLines.length && entries.length < MAX_GIVEAWAY_ENTRIES) {
    const current = stripLeadingListMarker(expandedLines[i]);
    const next = i + 1 < expandedLines.length ? stripLeadingListMarker(expandedLines[i + 1]) : "";

    const currentIsStandaloneHandle = STANDALONE_HANDLE_RE.test(current);
    const nextLooksLikePairedComment =
      Boolean(next) &&
      !STANDALONE_HANDLE_RE.test(next) &&
      !LEADING_AT_HANDLE_RE.test(next) &&
      !LEADING_PLAIN_COLON_RE.test(next) &&
      (next.includes("#") || next.includes("!") || next.includes("?") || next.split(/\s+/).length >= 4);

    if (currentIsStandaloneHandle && nextLooksLikePairedComment) {
      const core = current.replace(/^@+/, "");
      const idx = entries.length + 1;
      entries.push({
        id: `entry-${idx}`,
        handle: `@${core}`,
        normalizedHandle: core.toLowerCase(),
        comment: next,
        rawLine: `@${core}: ${next}`,
        lineNumber: idx,
      });
      i += 2;
      continue;
    }

    const parsed = parseSingleLineEntry(current, entries.length + 1);
    if (parsed) entries.push(parsed);
    i += 1;
  }

  return entries;
}

function parseFilterTokens(raw: string): string[] {
  return raw
    .split(/[\s,]+/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
}

function parseExcludedHandles(raw: string | undefined): Set<string> {
  if (!raw || !raw.trim()) return new Set();
  return new Set(
    raw
      .split(/[\s,]+/)
      .map((h) => h.trim().replace(/^@+/, "").toLowerCase())
      .filter(Boolean),
  );
}

/**
 * Applies optional handle exclusions, keyword/#hashtag filtering, and case-insensitive
 * per-user deduplication. Filtering runs before deduplication so a user who left one valid
 * comment with the required #hashtag and one off-topic reply still qualifies once.
 */
export function prepareGiveawayPool(raw: string, opts: GiveawayFilterOptions): ParsedGiveawayStats {
  const entries = parseInstagramEntries(raw);
  const tokens = parseFilterTokens(opts.keywordFilter);
  const excludedSet = parseExcludedHandles(opts.excludeHandles);

  let excludedCount = 0;
  let filteredOut = 0;
  const matching: GiveawayEntry[] = [];

  for (const entry of entries) {
    if (excludedSet.size > 0 && excludedSet.has(entry.normalizedHandle)) {
      excludedCount += 1;
      continue;
    }

    if (tokens.length > 0) {
      const haystack = `${entry.comment} ${entry.rawLine}`.toLowerCase();
      const matchesAll = tokens.every((token) => haystack.includes(token));
      if (!matchesAll) {
        filteredOut += 1;
        continue;
      }
    }

    matching.push(entry);
  }

  const allUniqueHandles = new Set(entries.map((e) => e.normalizedHandle)).size;

  if (!opts.removeDuplicates) {
    return {
      entries,
      totalParsed: entries.length,
      uniqueHandleCount: allUniqueHandles,
      duplicatesRemoved: 0,
      filteredOut,
      excludedCount,
      eligible: matching,
    };
  }

  const seen = new Set<string>();
  const eligible: GiveawayEntry[] = [];
  let duplicatesRemoved = 0;

  for (const entry of matching) {
    if (seen.has(entry.normalizedHandle)) {
      duplicatesRemoved += 1;
      continue;
    }
    seen.add(entry.normalizedHandle);
    eligible.push(entry);
  }

  return {
    entries,
    totalParsed: entries.length,
    uniqueHandleCount: allUniqueHandles,
    duplicatesRemoved,
    filteredOut,
    excludedCount,
    eligible,
  };
}

/** Unbiased random integer in [0, maxExclusive) using Web Crypto when available. */
function secureRandomInt(maxExclusive: number, rng?: () => number): number {
  if (maxExclusive <= 1) return 0;
  if (rng) {
    return Math.min(maxExclusive - 1, Math.floor(rng() * maxExclusive));
  }
  const cryptoObj = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    const buf = new Uint32Array(1);
    let value = 0;
    do {
      cryptoObj.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return value % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function generateDrawId(now: Date, rng?: () => number): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += alphabet[secureRandomInt(alphabet.length, rng)];
  }
  return `IG-${y}${m}${d}-${code}`;
}

export function drawGiveawayWinners(
  eligible: GiveawayEntry[],
  winnerCount: number,
  backupCount: number,
  opts?: {
    title?: string;
    totalParsed?: number;
    duplicatesRemoved?: number;
    keywordFilter?: string;
    removeDuplicates?: boolean;
    now?: Date;
    rng?: () => number;
  },
): GiveawayDrawResult {
  const safeWinners = Math.max(MIN_WINNERS, Math.min(MAX_WINNERS, Math.floor(winnerCount) || 1));
  const safeBackups = Math.max(MIN_BACKUPS, Math.min(MAX_BACKUPS, Math.floor(backupCount) || 0));
  const now = opts?.now ?? new Date();

  const pool = [...eligible];
  // Fisher-Yates shuffle with unbiased crypto random integers
  for (let i = pool.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1, opts?.rng);
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }

  const winners = pool.slice(0, Math.min(safeWinners, pool.length));
  const remaining = pool.slice(winners.length);
  const backups = remaining.slice(0, Math.min(safeBackups, remaining.length));

  return {
    drawId: generateDrawId(now, opts?.rng),
    title: (opts?.title ?? "").trim() || "Instagram Giveaway",
    timestampIso: now.toISOString(),
    winners,
    backups,
    totalParsed: opts?.totalParsed ?? eligible.length,
    eligibleCount: eligible.length,
    duplicatesRemoved: opts?.duplicatesRemoved ?? 0,
    keywordFilter: (opts?.keywordFilter ?? "").trim(),
    removeDuplicates: opts?.removeDuplicates ?? true,
  };
}

export function formatCertificateTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZoneName: "short",
  });
}

export function formatCertificateText(result: GiveawayDrawResult): string {
  const lines: string[] = [
    `🎉 ${result.title.toUpperCase()} — OFFICIAL WINNER CERTIFICATE`,
    `Draw ID: ${result.drawId}`,
    `Timestamp: ${formatCertificateTimestamp(result.timestampIso)}`,
    `Entries: ${result.totalParsed} total · ${result.eligibleCount} eligible${
      result.removeDuplicates
        ? ` (${result.duplicatesRemoved} duplicate${result.duplicatesRemoved === 1 ? "" : "s"} removed)`
        : " (duplicates allowed)"
    }${result.keywordFilter ? ` · Filter: ${result.keywordFilter}` : ""}`,
    "",
    result.winners.length === 1 ? "🏆 WINNER:" : `🏆 WINNERS (${result.winners.length}):`,
    ...result.winners.map((w, idx) =>
      w.comment ? `${idx + 1}. ${w.handle} — "${w.comment}"` : `${idx + 1}. ${w.handle}`,
    ),
  ];

  if (result.backups.length > 0) {
    lines.push(
      "",
      `🛟 BACKUP ${result.backups.length === 1 ? "WINNER" : `WINNERS (${result.backups.length})`} (if unclaimed):`,
      ...result.backups.map((b, idx) =>
        b.comment ? `Backup #${idx + 1}: ${b.handle} — "${b.comment}"` : `Backup #${idx + 1}: ${b.handle}`,
      ),
    );
  }

  lines.push(
    "",
    "Picked fairly via randomtopics.app/instagram-giveaway-picker (100% browser Web Crypto draw)",
  );
  return lines.join("\n");
}

// ── 100 Realistic Sample Instagram Giveaway Comments ────────────────────────
// Includes 86 unique handles + 14 realistic duplicate comments so hosts can
// immediately preview Remove Duplicates and #hashtag / keyword filtering.

const SAMPLE_UNIQUE_HANDLES: readonly string[] = [
  "maya.bakes", "liam_shoots", "chloe.creates", "noah_travels", "ava.skincare",
  "ethan_kicks", "sofia.studio", "lucas_brews", "mia.journals", "oliver.lifts",
  "aria_ceramics", "jack.frames", "zoe_playlists", "henry.cooks", "layla.bloom",
  "leo_sketches", "nora.reads", "caleb_cycles", "hannah.glow", "owen_roasts",
  "ruby.stitches", "mateo_waves", "claire.notes", "eli_minimal", "violet.vibes",
  "samir.codes", "elena_yoga", "diego.vinyl", "hazel.plants", "isaac_trails",
  "freya.knits", "julian_beats", "ivy.polaroid", "marcus.grills", "stella_art",
  "adrian.runs", "luna_matcha", "gavin.builds", "audrey.film", "roman_coffee",
  "naomi.thrift", "devon_hoops", "piper.bakes", "ezra_design", "willow.home",
  "kai.surfclub", "clara_letters", "miles.analog", "sienna.style", "theo_garden",
  "iris.candles", "jude_skates", "maya.pilates", "finn_camp", "cora.bistro",
  "beckett.pics", "amara_beauty", "rowan.wood", "tessa_reads", "brody.tacos",
  "gemma.florals", "kieran_sound", "jade.kitchen", "malcolm_fit", "phoebe.ink",
  "ash.streetwear", "dahlia_decor", "cooper.dogs", "esme_pastries", "rafael.lens",
  "margot.paris", "zane_gaming", "sylvie.crafts", "omar.espresso", "penelope_diy",
  "tomas.hikes", "wren_pottery", "declan.bmx", "camille.chic", "jonah_synth",
  "bianca.nails", "niko.ramen", "elodie_cozy", "trent.bbq", "simone.glow",
  "kobe_sneakers",
];

const SAMPLE_COMMENTS: readonly string[] = [
  "Count me in! Tagging @bestie.vibes #giveaway #holiday2026",
  "Obsessed with this prize bundle! #giveaway",
  "Fingers crossed so hard!! @alex.daily #giveaway #win",
  "Would love to win this for my studio #giveaway #holiday2026",
  "Entering with @sam.creates — love your page! #giveaway",
  "YES PLEASE!! Been eyeing this all month #win #giveaway",
  "Sharing to my story right now! #holiday2026 #giveaway",
  "Me + @jordan.k need this asap #giveaway",
  "Such an awesome giveaway, thank you!! #giveaway #win",
  "Manifesting a win today ✨ #holiday2026",
  "Love everything you post! Entering #giveaway",
  "Tagging @taylor.makes — imagine winning this! #giveaway #win",
  "Done, done, and done! #giveaway #holiday2026",
  "This would make my whole week!! #win",
  "Best giveaway on my feed this year #giveaway",
  "Jumping in!! @riley_day #giveaway #holiday2026",
  "Pick me please 🙌 #win #giveaway",
  "So excited for this drop! #giveaway",
  "Already following & liked! #holiday2026 #giveaway",
  "Tagging @casey.b — good luck everyone! #giveaway #win",
];

// 14 handles that intentionally post a second comment to demonstrate Remove Duplicates
const SAMPLE_DUPLICATE_INDICES: readonly number[] = [0, 2, 5, 9, 12, 18, 24, 31, 37, 45, 52, 60, 71, 80];

export const SAMPLE_GIVEAWAY_LINES: readonly string[] = (() => {
  const lines: string[] = [];
  for (let i = 0; i < SAMPLE_UNIQUE_HANDLES.length; i++) {
    const handle = SAMPLE_UNIQUE_HANDLES[i];
    const comment = SAMPLE_COMMENTS[i % SAMPLE_COMMENTS.length];
    lines.push(`@${handle}: ${comment}`);
  }
  for (let j = 0; j < SAMPLE_DUPLICATE_INDICES.length; j++) {
    const idx = SAMPLE_DUPLICATE_INDICES[j];
    const handle = SAMPLE_UNIQUE_HANDLES[idx];
    const comment = `Extra comment entry! Tagging @friend_${j + 1} #giveaway #win`;
    lines.push(`@${handle}: ${comment}`);
  }
  return lines;
})();

export const SAMPLE_GIVEAWAY_TEXT: string = SAMPLE_GIVEAWAY_LINES.join("\n");

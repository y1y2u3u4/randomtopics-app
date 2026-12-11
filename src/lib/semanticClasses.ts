import {
  CUSTOM_SPANISH_ALTERNATES,
  FRENCH_ALTERNATES,
  GERMAN_ALTERNATES,
  INDONESIAN_ALTERNATES,
  JAPANESE_ALTERNATES,
  PORTUGUESE_ALTERNATES,
  TURKISH_ALTERNATES,
} from "@/i18n/config";

/**
 * Mediavine / Journey semantic class taxonomy for RandomTopics.
 *
 * Strictly follows Journey by Mediavine Launch Specialist guidelines:
 *  1. Every page's `<main>` carries `mv-content` (+ `mv-content-<primary>`).
 *  2. `<body>` receives the page's semantic class directly in initial SSR HTML:
 *     - `/` -> `home`
 *     - Speech template pages (`/speech`, `/speech/*`, `/impromptu-speech-topics`, etc.) -> `speech` (+ slug for sub/tool pages)
 *     - This or That pages (`/this-or-that`, `/this-or-that/*`) -> `this-or-that` (+ subpage slug)
 *     - Spin the Wheel pages (`/spin-the-wheel`, `/wheel-of-names`, etc.) -> `spin-the-wheel` (+ slug for wheel variants)
 *     - All topic / category pages (`/topics`, `/topics/*`, `/categories/*`, `/[mode]/[category]`, `/topic-of-the-day`) -> `topic`
 *     - All other tool / generator / content pages -> pure URL slug with no extra prefix
 *       (e.g. `/would-you-rather` -> `would-you-rather`, `/bingo-card-generator` -> `bingo-card-generator`)
 *  3. Translated versions (`/es/*`, `/pt/*`, `/fr/*`, `/de/*`, `/ja/*`, `/tr/*`)
 *     resolve to their canonical English counterpart and emit the EXACT SAME
 *     `<body>` classes as the English version (e.g. `/es/spin-the-wheel` -> `spin-the-wheel`,
 *     `/es` -> `home`, `/es/topics/*` -> `topic`, `/pt/isso-ou-aquilo` -> `this-or-that`).
 */

export interface PageSemanticInfo {
  /** Normalized incoming pathname (no query/hash, no trailing slash except `/`). */
  pathname: string;
  /** Canonical English-equivalent path after stripping/mapping locale prefix. */
  canonicalPath: string;
  /** Locale prefix if non-English (`es`, `pt`, `fr`, `de`, `ja`, `tr`), else `en`. */
  locale: string;
  /** Primary Mediavine template/page class on `<body>`. */
  template: string;
  /** Deduplicated ordered list of semantic classes to render on `<body>`. */
  bodyClasses: string[];
  /** Deduplicated ordered list of semantic classes to render on `<main>`. */
  mainClasses: string[];
}

const SUPPORTED_NON_EN_LOCALES = new Set(["es", "pt", "fr", "de", "ja", "tr", "id"]);
const TOPIC_MODES = new Set(["conversation", "writing", "debate", "speech", "icebreaker"]);

const SPEECH_TOOL_SLUGS = new Set([
  "1-minute-speech-topics",
  "5-minute-speech-topics",
  "impromptu-speech-topics",
  "table-topics-generator",
  "presentation-topic-generator",
]);

const SPEECH_SUBROUTES = new Set(["informative", "persuasive", "account", "practice"]);

const DEBATE_SUBROUTES = new Set([
  "college",
  "funny",
  "high-school",
  "middle-school",
  "motions",
  "questions",
  "students",
]);

const WHEEL_TOOL_SLUGS = new Set([
  "spin-the-wheel-custom",
  "wheel-of-names",
  "classroom-name-picker-wheel",
  "random-wheel",
  "name-wheel",
  "food-wheel",
  "raffle-wheel",
  "yes-or-no-wheel",
  "picker-wheel",
]);

/**
 * Reverse lookup from non-mirrored translated URLs to their canonical English
 * path, built directly from the single-source-of-truth alternate maps in
 * `src/i18n/config.ts`.
 */
const LOCALIZED_TO_ENGLISH: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>();
  const tables = [
    CUSTOM_SPANISH_ALTERNATES,
    PORTUGUESE_ALTERNATES,
    TURKISH_ALTERNATES,
    FRENCH_ALTERNATES,
    GERMAN_ALTERNATES,
    JAPANESE_ALTERNATES,
    INDONESIAN_ALTERNATES,
  ];
  for (const table of tables) {
    for (const [enPath, localizedPath] of Object.entries(table)) {
      map.set(localizedPath.toLowerCase(), enPath.toLowerCase());
    }
  }
  // Standalone localized pages without an explicit hreflang pair in config.ts
  map.set("/tr/unprompted", "/impromptu-speech-topics");
  return map;
})();

/** Convert arbitrary URL segment(s) into a safe CSS class token. */
function toCssSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Normalize a raw pathname (strips query/hash, collapses slashes, lowercases). */
export function normalizePathname(raw: string): string {
  const withoutQuery = (raw || "/").split(/[?#]/)[0] || "/";
  const collapsed = withoutQuery.replace(/\/+/g, "/");
  const withLeading = collapsed.startsWith("/") ? collapsed : `/${collapsed}`;
  if (withLeading.length > 1 && withLeading.endsWith("/")) {
    return withLeading.slice(0, -1).toLowerCase();
  }
  return withLeading.toLowerCase();
}

function dedupe(classes: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const cls of classes) {
    if (!cls || seen.has(cls)) continue;
    seen.add(cls);
    out.push(cls);
  }
  return out;
}

/**
 * Resolve any localized URL to its canonical English path so translated pages
 * always emit the exact same semantic body classes as their English counterpart.
 */
export function resolveCanonicalEnglishPath(rawPathname: string): {
  pathname: string;
  canonicalPath: string;
  locale: string;
} {
  const pathname = normalizePathname(rawPathname);
  const rawSegments = pathname.split("/").filter(Boolean);
  const locale =
    rawSegments.length > 0 && SUPPORTED_NON_EN_LOCALES.has(rawSegments[0])
      ? rawSegments[0]
      : "en";

  const mapped = LOCALIZED_TO_ENGLISH.get(pathname);
  if (mapped) {
    return { pathname, canonicalPath: normalizePathname(mapped), locale };
  }

  if (locale !== "en") {
    const rest = rawSegments.slice(1);
    const canonicalPath = rest.length === 0 ? "/" : `/${rest.join("/")}`;
    return { pathname, canonicalPath, locale };
  }

  return { pathname, canonicalPath: pathname, locale };
}

/**
 * Resolve the Mediavine semantic template, `<body>` classes, and `<main>` classes
 * for any pathname on randomtopics.app.
 */
export function getPageSemanticInfo(rawPathname: string): PageSemanticInfo {
  const { pathname, canonicalPath, locale } = resolveCanonicalEnglishPath(rawPathname);
  const segments = canonicalPath.split("/").filter(Boolean);

  const finalize = (template: string, extraBody: string[] = []): PageSemanticInfo => ({
    pathname,
    canonicalPath,
    locale,
    template,
    bodyClasses: dedupe([template, ...extraBody]),
    mainClasses: dedupe(["mv-content", `mv-content-${template}`]),
  });

  // 1. Homepage: `/` and all translated homepages (`/es`, `/pt`, `/fr`, `/de`, `/ja`, `/tr`)
  if (segments.length === 0) {
    return finalize("home");
  }

  const [first, second, ...rest] = segments;
  const fullSlug = toCssSlug(segments.join("-"));

  // 2. Speech routes
  if (first === "speech") {
    if (!second) {
      return finalize("speech");
    }
    if (SPEECH_SUBROUTES.has(second)) {
      return finalize("speech", [`speech-${toCssSlug(second)}`]);
    }
    // `/speech/<category>` (e.g. `/speech/science`): both speech and topic
    return finalize("speech", ["topic"]);
  }
  if (SPEECH_TOOL_SLUGS.has(first)) {
    const extras = second ? [toCssSlug(first), fullSlug] : [fullSlug];
    return finalize("speech", extras);
  }

  // 3. This or That routes
  if (first === "this-or-that") {
    return finalize("this-or-that", second ? [fullSlug] : []);
  }

  // 4. Spin the Wheel & wheel picker routes
  if (first === "spin-the-wheel") {
    return finalize("spin-the-wheel", second ? [fullSlug] : []);
  }
  if (WHEEL_TOOL_SLUGS.has(first)) {
    return finalize("spin-the-wheel", [fullSlug]);
  }

  // 5. All Topic / Category / Mode×Category pages -> `topic`
  if (first === "topics" || first === "categories" || first === "topic-of-the-day") {
    return finalize("topic");
  }
  if (
    TOPIC_MODES.has(first) &&
    second &&
    rest.length === 0 &&
    !(first === "debate" && DEBATE_SUBROUTES.has(second))
  ) {
    return finalize("topic");
  }

  // 6. All other tool, generator, game, and info pages:
  //    Pure URL slug with no extra prefix (e.g. `/would-you-rather` -> `would-you-rather`,
  //    `/would-you-rather/kids` -> `would-you-rather would-you-rather-kids`).
  const baseSlug = toCssSlug(first);
  if (!second) {
    return finalize(baseSlug);
  }
  return finalize(baseSlug, [fullSlug]);
}

/** Space-delimited semantic class string for `<body>`. */
export function getBodySemanticClassName(pathname: string): string {
  return getPageSemanticInfo(pathname).bodyClasses.join(" ");
}

/** Space-delimited semantic class string for `<main>` (`mv-content mv-content-<template>`). */
export function getMainSemanticClassName(pathname: string): string {
  return getPageSemanticInfo(pathname).mainClasses.join(" ");
}

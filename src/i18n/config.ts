// i18n configuration. English is served at the root (no prefix) and stays the
// canonical/default locale; Spanish lives under the /es path prefix. This is an
// additive design — no existing English URL changes.

import { CATEGORIES, MODES } from "@/data/types";

export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Derive the active locale from a pathname (e.g. "/es/debate" -> "es"). */
export function localeFromPath(pathname: string): Locale {
  const seg = pathname.split("/")[1];
  return isLocale(seg) ? seg : defaultLocale;
}

/** Path prefix for a locale ("" for English/root, "/es" for Spanish). */
export function localeBase(locale: Locale): string {
  return locale === defaultLocale ? "" : `/${locale}`;
}

/**
 * Prefix an app-relative path with the locale base.
 * localizePath("/debate", "es") -> "/es/debate"; ("/debate", "en") -> "/debate".
 */
export function localizePath(path: string, locale: Locale): string {
  const base = localeBase(locale);
  if (path === "/") return base || "/";
  return `${base}${path}`;
}

/** Strip a leading locale segment, returning the root-relative English path. */
export function stripLocale(pathname: string): string {
  const seg = pathname.split("/")[1];
  if (isLocale(seg) && seg !== defaultLocale) {
    const rest = pathname.slice(`/${seg}`.length);
    return rest === "" ? "/" : rest;
  }
  return pathname;
}

export const SITE_URL = "https://randomtopics.app";

/**
 * Search-led Spanish pages whose URL intentionally follows natural Spanish
 * wording instead of mirroring the English slug.
 */
export const CUSTOM_SPANISH_ALTERNATES: Readonly<Record<string, string>> = {
  "/classroom-noise-monitor": "/es/medidor-de-ruido-en-el-aula",
  "/presentation-topic-generator": "/es/generador-de-temas-para-exponer",
  "/research-topic-generator": "/es/generador-de-temas-para-investigar",
  "/random-learning-topic-generator": "/es/generador-de-temas-para-estudiar",
  "/couples-daily-question": "/es/pregunta-diaria-pareja",
  "/random-team-generator": "/es/generador-de-equipos-aleatorios",
  "/random-animal-generator": "/es/generador-de-animales-aleatorios",
  "/free-fire-name-generator": "/es/nombres-de-free-fire",
  "/charades/adults": "/es/charades/adultos",
  "/last-name-generator": "/es/generador-de-apellidos",
  "/random-word-generator": "/es/generador-de-palabras-aleatorias",
  // 2026-10-21 batch (src/data/localePages/es.ts)
  "/philosophical-questions": "/es/preguntas-filosoficas",
  "/moral-dilemma-examples": "/es/dilemas-morales",
  "/essay-topic-generator": "/es/temas-para-ensayos",
  "/trivia-questions": "/es/preguntas-de-cultura-general",
  "/deep-conversation-question-generator": "/es/preguntas-profundas",
  "/random-drawing-generator": "/es/ideas-para-dibujar",
  "/riddles-for-kids": "/es/adivinanzas-para-ninos",
  "/journal-prompts": "/es/preguntas-para-diario",
  "/facts": "/es/datos-curiosos",
  "/paranoia-questions": "/es/preguntas-de-paranoia",
  // 2026-11-06 batch 2 (src/data/localePages/es.batch2.ts)
  "/pictionary-word-generator": "/es/palabras-para-pictionary",
  "/21-questions": "/es/21-preguntas-para-conocer-a-alguien",
  "/story-prompt-generator": "/es/ideas-para-escribir-historias",
  "/put-a-finger-down": "/es/baja-un-dedo-preguntas",
  "/group-discussion-topics": "/es/temas-para-debatir-en-grupo",
  "/wheel-of-names": "/es/ruleta-de-nombres",
  "/yes-or-no-wheel": "/es/ruleta-si-o-no",
  "/random-letter-generator": "/es/ruleta-de-letras",
  "/random-number-generator": "/es/ruleta-de-numeros",
};

export function spanishCounterpartPath(englishPath: string): string | null {
  return CUSTOM_SPANISH_ALTERNATES[englishPath] ?? null;
}

/**
 * Mode/category pages that have demonstrated search demand in GSC and contain
 * enough differentiated copy + real examples to remain standalone landing
 * pages. Keep this deliberately small: new entries should only be added after
 * they earn clicks or sustained impressions, rather than publishing all 80
 * permutations by default.
 *
 * Evidence window: 2026-07-16 through 2026-08-12.
 */
export const INDEXABLE_MODE_CATEGORY_PATHS = [
  "/writing/philosophy",
  "/writing/psychology",
  "/speech/politics",
  "/debate/technology",
  "/conversation/philosophy",
  // 2026-11-03: 320 impressions in 28 days while noindex (GSC October review).
  "/speech/technology",
] as const;

const INDEXABLE_MODE_CATEGORY_SET: ReadonlySet<string> = new Set(
  INDEXABLE_MODE_CATEGORY_PATHS,
);

/**
 * Root-relative paths that exist only in English (no /es mirror yet). Single
 * source of truth so the sitemap omits their es alternate and the locale
 * switcher hides the (nonexistent) Spanish toggle instead of 404-ing.
 */
export const EN_ONLY_PATHS: ReadonlySet<string> = new Set([
  "/classroom-packs",
  "/classroom/present",
  "/topics/get-to-know-you-questions-for-students",
  "/topics/book-club-questions",
  "/topics/random-topics-to-talk-about-with-friends",
  "/topics/psychology-topics-to-talk-about",
  "/morning-meeting-questions",
  "/riddles-for-kids",
  "/classroom-noise-monitor/animals",
  "/classroom-noise-monitor/monster",
  "/classroom-noise-monitor/fish",
  "/classroom-noise-monitor/christmas",
  "/classroom-noise-monitor/alarm",
  "/classroom-timer",
  "/random-group-generator",
  "/account",
  "/yo-mama-randomizer",
  "/how-we-curate",
  "/random-drawing-generator",
  "/story-prompt-generator",
  "/random-category-generator",
  "/random-idea-generator",
  "/topic-of-the-day",
  "/philosophical-questions",
  "/hypothetical-questions",
  "/conversation-starters",
  "/moral-dilemma-examples",
  "/facts",
  "/random-object-generator",
  "/random-state-generator",
  "/country-name-generator",
  "/band-name-generator",
  "/dragon-name-generator",
  "/random-learning-topic-generator",
  "/writing-topic-generator",
  "/research-topic-generator",
  "/presentation-topic-generator",
  "/pro-and-con-debate-topics",
  "/essay-topic-generator",
  "/debate/questions",
  "/debate/motions",
  "/speech/persuasive",
  "/speech/informative",
  "/journal-prompts",
  "/group-discussion-topics",
  "/question-of-the-day-for-students",
  "/question-of-the-day-for-work",
  "/paranoia-questions",
  "/trivia-questions",
  "/trivia-questions/halloween",
  "/trivia-questions/christmas",
  "/trivia-questions/new-year",
  "/charades/christmas",
  "/charades/kids",
  "/charades/actions",
  "/mcu-team-generator",
  "/random-theme-generator",
  "/topics/ethical-dilemmas-for-students",
  "/topics/workplace-ethical-dilemmas",
  "/topics/ethical-dilemmas-for-adults",
  "/deep-conversation-question-generator",
  "/5-minute-speech-topics",
  "/1-minute-speech-topics",
  "/funny-question-of-the-day",
  "/dnd-name-generator",
  "/viking-name-generator",
  "/character-name-generator",
  "/fake-name-generator",
  "/fake-address-generator",
  "/fake-identity-generator",
  "/fake-person-generator",
  "/random-zip-code-generator",
  "/pictionary-word-generator",
  "/pictionary-phrase-generator",
  "/pictionary-words",
  "/random-date-generator",
  "/21-questions",
  "/random-character-generator",
  "/random-marvel-character-generator",
  "/book-idea-generator",
  "/minimax-h3-prompt-generator",
  "/ai-prompt-generator",
  "/mixtape-for-you",
  "/random-concept-generator",
  "/random-historical-event-generator",
  "/business-name-generator",
  "/megacorp-name-generator",
  "/bracket-maker",
  "/super-bowl-prop-bets",
  "/leprechaun-trap-ideas",
  "/all-about-my-mom-printable",
  "/valentines-day-bingo",
  "/super-bowl-bingo",
  "/super-bowl-squares",
  "/scattergories-list-generator",
  "/family-feud-game-maker",
  "/random-nba-team-generator",
  "/random-mlb-team-generator",
  "/random-nfl-team-generator",
  "/charades-generator",
  "/icebreaker-questions",
  "/team-name-generator",
  "/random-bible-verse-generator",
  "/random-aesthetic-generator",
  "/random-quote-generator",
  "/random-paragraph-generator",
  "/random-password-generator",
  "/coin-flip",
  "/countdown-timer",
  "/stopwatch",
  "/percentage-calculator",
  "/phone-down-challenge",
  "/imposter-game",
  "/wavelength-game",
  "/seating-chart-generator",
  "/age-calculator",
  "/tip-calculator",
  "/case-converter",
  "/bmi-calculator",
  "/character-counter",
  "/compound-interest-calculator",
  "/loan-calculator",
  "/mortgage-calculator",
  "/salary-calculator",
  "/date-calculator",
  "/calorie-calculator",
  "/discount-calculator",
  "/sales-tax-calculator",
  "/time-duration-calculator",
  "/gpa-calculator",
  "/unit-converter",
  "/pace-calculator",
  "/auto-loan-calculator",
  "/savings-calculator",
  "/retirement-calculator",
  "/fraction-calculator",
  "/inches-calculator",
  "/hours-from-now-calculator",
  "/time-zone-converter",
  "/utc-to-pst",
  "/est-to-pst",
  "/ist-to-est",
  "/credit-card-payoff-calculator",
  "/budget-calculator",
  "/investment-calculator",
  "/paycheck-calculator",
  "/random-nhl-team-generator",
  "/random-album-generator",
  "/random-adjective-generator",
  "/superhero-name-generator",
  "/planet-name-generator",
  "/nickname-generator",
  "/dnd-loot-generator",
  "/surname-generator",
  "/french-name-generator",
  "/random-website-generator",
  "/random-celebrity-generator",
  "/star-wars-name-generator",
  "/roman-name-generator",
  "/fantasy-city-name-generator",
  "/otp-prompt-generator",
  "/middle-name-generator",
  "/druid-name-generator",
  "/discord-name-generator",
  "/fantasy-world-name-generator",
  "/demon-name-generator",
  "/art-prompt-generator",
  "/drag-name-generator",
  "/italian-name-generator",
  "/random-thing-generator",
  "/random-bird-generator",
  "/podcast-name-generator",
  "/random-flower-generator",
  "/bakery-name-generator",
  "/random-dessert-generator",
  "/random-cocktail-generator",
  "/random-recipe-generator",
  "/hunger-games-district-quiz",
  "/hunger-games-name-generator",
  "/wow-name-generator",
  "/poe2-name-generator",
  "/medieval-name-generator",
  "/tiefling-name-generator",
  "/greek-name-generator",
  "/town-name-generator",
  "/village-name-generator",
  "/witch-name-generator",
  "/freaky-font-generator",
  "/instagram-font-generator",
  "/stylish-name-generator",
  "/secret-santa-generator",
  "/question-of-the-day/archive",
  "/question-of-the-day/november",
  "/question-of-the-day/december",
  "/question-of-the-day/thanksgiving",
  "/question-of-the-day/christmas",
  "/question-of-the-day/new-year",
  "/question-of-the-day/january",
  "/4-characters-i-like",
  "/ship-dynamic-template",
  "/ship-name-generator",
  "/ship-tier-list",
  "/gnome-name-generator",
  "/warrior-cat-name-generator",
  "/covey-name-generator",
  "/elf-name-generator",
  "/orc-name-generator",
  "/dragonborn-name-generator",
  "/fake-word-generator",
  "/dwarf-name-generator",
  "/god-name-generator",
  "/german-name-generator",
  "/english-name-generator",
  "/wizard-name-generator",
  "/random-superpower-generator",
  "/xbox-username-generator",
  "/oc-name-generator",
  "/woman-name-generator",
  "/random-person-generator",
  "/aesthetic-username-generator",
  "/catchphrase-generator",
  "/wingding-translator",
  "/hieroglyphics-translator",
  "/acronym-generator",
  "/random-4-digit-number-generator",
  "/point-buy-calculator-5e",
  "/fantasy-world-generator",
  "/random-place-generator",
  "/vampire-name-generator",
  "/pirate-name-generator",
  "/incorrect-quote-generator",
  "/headcanon-generator",
  "/put-a-finger-down",
  "/random-food-generator",
  "/japanese-name-generator",
  "/chinese-name-generator",
  "/korean-name-generator",
  "/japanese-name-converter",
  "/random-color-generator",
  "/fantasy-map-maker",
  "/my-9-albums",
  "/games-that-shaped-me",
  "/my-9-anime",
  "/my-9-movies",
  "/my-9-books",
  "/my-9-songs",
  "/my-9-artists",
  "/my-9-shows",
  "/my-9-manga",
  "/my-9-characters",
  "/my-9-grid",
  "/apa-citation-generator",
  "/random-movie-generator",
  "/wu-tang-name-generator",
  "/adopt-me-font-generator",
  "/date-ideas-generator",
  "/double-date-ideas",
  "/group-date-ideas",
  "/cheap-date-ideas",
  "/date-night-generator",
  "/friends-wrapped",
  "/paladin-name-generator",
  "/dnd-character-generator",
  "/random-string-generator",
  "/pixel-font-generator",
  "/small-caps-generator",
  "/christmas-name-generator",
  "/new-years-resolution-generator",
  "/aesthetic-bio-maker",
  "/cyberpunk-name-generator",
  "/roblox-font-generator",
  "/roll-a-username-codes",
  "/asa-citation-generator",
  "/acs-citation-generator",
  "/chicago-citation-generator",
  "/vancouver-citation-generator",
  "/random-name-picker",
  "/decision-maker",
  "/teacher-warm-ups",
  "/question-of-the-day-widget",
  "/slack-icebreaker-bot",
  "/discord-qotd-bot",
  "/writing-journal",
  "/number-randomizer",
  "/random-name-generator",
  "/fantasy-name-generator",
  "/random-country-generator",
  "/1-or-2",
  "/flip-a-coin",
  "/toss-a-coin",
  "/heads-or-tails",
  "/picker-wheel",
  "/food-wheel",
  "/name-wheel",
  "/spin-the-wheel-custom",
  "/random-wheel",
  "/classroom-name-picker-wheel",
  "/raffle-wheel",
  "/dice-roller",
  "/bingo-card-generator",
  "/will-you-be-my-valentine",
  "/2027-bingo-card",
  "/2027-prediction-generator",
  "/new-year-trivia-generator",
  "/oscar-ballot",
  "/book-bracket",
  "/crossword-puzzle-maker",
  "/word-search-maker",
  "/march-madness-bracket-generator",
  "/old-english-translator",
  "/old-norse-translator",
  "/spin-the-bottle",
  "/ascii-art-generator",
  "/end-of-year-questions",
  "/morse-code-generator",
  "/tier-list-maker",
  "/raffle-ticket-maker",
  "/ambigram-generator",
  "/random-job-generator",
  "/random-song-generator",
  "/round-robin-generator",
  "/coat-of-arms-maker",
  "/online-scoreboard",
  "/bingo-caller",
  "/jeopardy-game-maker",
  "/superhero-character-builder",
  "/word-of-the-year-generator",
  "/random-city-generator",
  "/random-sentence-generator",
  "/random-noun-generator",
  "/random-emoji-generator",
  "/random-nba-player-generator",
  "/tarkov-random-weapon-generator",
  "/scenario-generator",
  "/roast-me-in-one-sentence",
  "/magic-8-ball",
  "/random-pokemon-generator",
  "/ai-metadata-remover",
  "/western-baby-name-generator",
  "/this-or-that/couples",
  "/this-or-that/hard",
  "/this-or-that/work",
  "/this-or-that/thanksgiving",
  "/this-or-that/christmas",
  "/would-you-rather/thanksgiving",
  "/would-you-rather/christmas",
  "/would-you-rather/new-year",
  "/impromptu-speech-topics/students",
  "/impromptu-speech-topics/funny",
  "/impromptu-speech-topics/1-minute",
  "/fancy-text-generator",
  "/cursed-text-generator",
  "/glitch-text-generator",
  "/weird-text-generator",
  "/creepy-text-generator",
  "/scary-text-generator",
  "/strikethrough-text-generator",
  "/subscript-generator",
  "/username-generator",
  "/city-name-generator",
  "/instagram-giveaway-picker",
]);

/** Spanish-only editorial pages with no honest one-to-one English alternate. */
export const ES_ONLY_PATHS: ReadonlySet<string> = new Set([
  "/topics/quien-es-mas-probable-parejas",
  "/topics/quien-es-mas-probable-preguntas-fuertes",
  "/topics/quien-es-mas-probable-amigos",
  "/topics/quien-es-mas-probable-preguntas-incomodas",
  "/topics/quien-es-mas-probable-amigas",
  "/topics/quien-es-mas-probable-preguntas-chistosas",
  "/topics/preguntas-incomodas",
  "/topics/que-prefieres-pareja",
  "/topics/verdad-o-reto-amigos",
  "/topics/preguntas-para-mi-novio",
  "/topics/temas-de-conversacion-con-mi-novia",
  "/topics/yo-nunca-nunca-amigos",
  "/ruleta-de-preguntas",
]);

export function isEsOnly(rootPath: string): boolean {
  return ES_ONLY_PATHS.has(rootPath);
}

const STANDALONE_LOCALE_PREFIX_RE = /^\/(?:id|pt|tr|fr|de|ja)(?:\/|$)/;

function englishCounterpartForStandalone(pathname: string): string | null {
  const maps = [
    INDONESIAN_ALTERNATES,
    PORTUGUESE_ALTERNATES,
    TURKISH_ALTERNATES,
    FRENCH_ALTERNATES,
    GERMAN_ALTERNATES,
    JAPANESE_ALTERNATES,
  ];
  for (const map of maps) {
    const entry = Object.entries(map).find(([, value]) => value === pathname);
    if (entry) return entry[0];
  }
  return null;
}

/** Resolve a real locale counterpart, including non-mirrored Spanish slugs. */
export function localeCounterpartPath(pathname: string, target: Locale): string | null {
  if (STANDALONE_LOCALE_PREFIX_RE.test(pathname)) {
    const enPath = englishCounterpartForStandalone(pathname);
    if (!enPath) return null;
    if (target === "en") return enPath;
    const custom = spanishCounterpartPath(enPath);
    if (custom) return custom;
    if (isEnOnly(enPath)) return null;
    return localizePath(enPath, "es");
  }

  const rootPath = stripLocale(pathname);

  if (target === "es") {
    const custom = spanishCounterpartPath(rootPath);
    if (custom) return custom;
    if (isEnOnly(rootPath)) return null;
    return localizePath(rootPath, "es");
  }

  const spanishPath = pathname.startsWith("/es") ? pathname : localizePath(rootPath, "es");
  const customEnglish = Object.entries(CUSTOM_SPANISH_ALTERNATES).find(([, value]) => value === spanishPath)?.[0];
  if (customEnglish) return customEnglish;
  if (isEsOnly(rootPath)) return null;
  return rootPath;
}

const MODE_SLUGS: ReadonlySet<string> = new Set(MODES.map((m) => m.slug));
const CATEGORY_IDS: ReadonlySet<string> = new Set(CATEGORIES.map((c) => c.id));

/**
 * True for a mode×category combo path such as "/debate/technology". These are
 * templated permutations — 5 modes × 16 categories = 80 per locale.
 */
export function isModeCategoryPath(rootPath: string): boolean {
  const seg = rootPath.split("/");
  return seg.length === 3 && MODE_SLUGS.has(seg[1]) && CATEGORY_IDS.has(seg[2]);
}

export function isIndexableModeCategoryPath(rootPath: string): boolean {
  return INDEXABLE_MODE_CATEGORY_SET.has(rootPath);
}

/**
 * True when a root-relative path has no *indexable* Spanish counterpart.
 *
 * Combo paths are English-only by this rule even though /es/<mode>/<category>
 * still renders. Only the small, GSC-backed English allowlist is indexable;
 * excluding the Spanish permutations keeps crawl focus on the /es hubs and
 * topic articles that already demonstrate demand.
 */
export function isEnOnly(rootPath: string): boolean {
  return EN_ONLY_PATHS.has(rootPath) || rootPath.startsWith("/share") || isModeCategoryPath(rootPath);
}

/**
 * Build the alternates.languages map for a given root-relative path so every
 * page emits correct hreflang (en, es, x-default) links.
 */
export function hreflangAlternates(path: string): Record<string, string> {
  return withStandaloneLocales(path, hreflangAlternatesEnEs(path));
}

/**
 * Standalone Portuguese (pt-BR) pages, 2026-10-21. Portuguese is not a site
 * locale (no dictionaries); only these EN pages have a pt counterpart, and
 * every member of the set (en, es, pt) lists all of them.
 */
export const PORTUGUESE_ALTERNATES: Readonly<Record<string, string>> = {
  "/": "/pt",
  "/conversation": "/pt/temas-para-conversar",
  "/debate": "/pt/temas-para-debate",
  "/speech": "/pt/temas-para-apresentacao",
  "/question-of-the-day": "/pt/pergunta-do-dia",
  "/random-subject-generator": "/pt/gerador-de-materias-aleatorias",
  // 2026-10-21 batch (src/data/localePages/pt.ts)
  "/philosophical-questions": "/pt/perguntas-filosoficas",
  "/deep-conversation-question-generator": "/pt/perguntas-profundas",
  "/trivia-questions": "/pt/perguntas-de-conhecimentos-gerais",
  "/riddles-for-kids": "/pt/charadas-para-criancas",
  "/random-drawing-generator": "/pt/ideias-para-desenhar",
  "/random-word-generator": "/pt/gerador-de-palavras-aleatorias",
  "/writing": "/pt/temas-para-redacao",
  "/research-topic-generator": "/pt/temas-para-pesquisa",
  "/this-or-that": "/pt/isso-ou-aquilo",
  "/icebreaker": "/pt/perguntas-para-quebrar-o-gelo",
  "/random-animal-generator": "/pt/gerador-de-animais-aleatorios",
  // 2026-10-28 batch 1 (src/data/localePages/pt.batch1.ts)
  "/spin-the-wheel": "/pt/roleta-de-temas",
  "/topics/ethical-dilemma-questions": "/pt/dilemas-eticos",
  "/charades": "/pt/palavras-para-mimica",
  "/impromptu-speech-topics": "/pt/temas-para-discurso-improvisado",
  "/funny": "/pt/perguntas-engracadas",
  "/would-you-rather": "/pt/voce-prefere",
  "/topics/conversation-topics-for-teens": "/pt/assuntos-para-adolescentes",
  "/question-generator": "/pt/gerador-de-perguntas",
  "/japanese-name-generator": "/pt/gerador-de-nomes-japoneses",
  "/topics/toastmasters-table-topics": "/pt/temas-para-toastmasters",
  "/random-food-generator": "/pt/o-que-comer-hoje",
  "/funny-question-of-the-day": "/pt/pergunta-do-dia-engracada",
  "/most-likely-to": "/pt/quem-e-mais-provavel",
  "/5-minute-speech-topics": "/pt/temas-para-discurso-de-5-minutos",
  "/random-character-generator": "/pt/gerador-de-personagens-aleatorios",
  // 2026-11-07 gap batch (src/data/localePages/batch1/pt-c.ts)
  "/never-have-i-ever": "/pt/eu-nunca",
  "/truth-or-dare": "/pt/verdade-ou-desafio",
  "/two-truths-and-a-lie": "/pt/duas-verdades-e-uma-mentira",
  "/topics/conversation-starters-for-couples": "/pt/perguntas-para-casais",
  "/21-questions": "/pt/perguntas-para-conhecer-alguem",
};

/**
 * Standalone Turkish pages (2026-10-19, extended 2026-10-27). Turkish is not a
 * site locale either; every EN page listed here lists its tr page and back.
 */
export const TURKISH_ALTERNATES: Readonly<Record<string, string>> = {
  "/": "/tr",
  "/spin-the-wheel": "/tr/rastgele-konu-carki",
  "/research-topic-generator": "/tr/rastgele-arastirma-konulari",
  "/impromptu-speech-topics/1-minute": "/tr/1-dakika-konusma-konulari",
  "/debate": "/tr/munazara-konulari",
  "/conversation": "/tr/sohbet-konulari",
  // 2026-10-28 batch 1 (src/data/localePages/tr.batch1.ts)
  "/question-of-the-day": "/tr/gunun-sorusu",
  "/speech": "/tr/konusma-konulari",
  "/this-or-that": "/tr/bu-mu-su-mu",
  "/topics/ethical-dilemma-questions": "/tr/etik-ikilemler",
  "/charades": "/tr/mimik-oyunu-kelimeleri",
  "/writing": "/tr/kompozisyon-konulari",
  "/random-subject-generator": "/tr/rastgele-ders-secici",
  "/impromptu-speech-topics": "/tr/dogaclama-konusma-konulari",
  "/funny": "/tr/komik-sorular",
  "/would-you-rather": "/tr/hangisini-tercih-edersin",
  "/topics/conversation-topics-for-teens": "/tr/genc-sohbet-konulari",
  "/question-generator": "/tr/soru-uretici",
  "/japanese-name-generator": "/tr/japon-isim-uretici",
  "/topics/toastmasters-table-topics": "/tr/hitabet-konulari",
  "/random-food-generator": "/tr/bugun-ne-yesem",
  // 2026-11-07 gap batch (src/data/localePages/batch1/tr-c.ts)
  "/most-likely-to": "/tr/en-cok-kim",
  "/never-have-i-ever": "/tr/ben-daha-once-hic",
  "/truth-or-dare": "/tr/dogruluk-mu-cesaret-mi",
  "/two-truths-and-a-lie": "/tr/iki-dogru-bir-yalan",
  "/topics/conversation-starters-for-couples": "/tr/sevgiliye-sorulacak-sorular",
};

/**
 * Standalone French pages (2026-10-27). French is not a site locale (no
 * dictionaries); only EN pages with a real fr counterpart list an fr alternate.
 */
export const FRENCH_ALTERNATES: Readonly<Record<string, string>> = {
  "/": "/fr",
  "/conversation": "/fr/sujets-de-discussion",
  "/question-of-the-day": "/fr/question-du-jour",
  "/would-you-rather": "/fr/tu-preferes",
  "/charades": "/fr/idees-de-mime",
  "/debate": "/fr/sujets-de-debat",
  // 2026-10-28 batch 1 (src/data/localePages/fr.batch1.ts)
  "/spin-the-wheel": "/fr/roue-des-sujets",
  "/speech": "/fr/sujets-de-discours",
  "/this-or-that": "/fr/plutot-ceci-ou-cela",
  "/topics/ethical-dilemma-questions": "/fr/dilemmes-ethiques",
  "/writing": "/fr/idees-d-ecriture",
  "/random-subject-generator": "/fr/generateur-de-matieres",
  "/impromptu-speech-topics": "/fr/sujets-de-discours-improvise",
  "/funny": "/fr/questions-droles",
  "/topics/conversation-topics-for-teens": "/fr/sujets-de-conversation-ados",
  "/question-generator": "/fr/generateur-de-questions",
  "/japanese-name-generator": "/fr/generateur-de-prenoms-japonais",
  "/topics/toastmasters-table-topics": "/fr/sujets-d-eloquence",
  "/random-food-generator": "/fr/quoi-manger-ce-soir",
  "/funny-question-of-the-day": "/fr/question-du-jour-drole",
  "/most-likely-to": "/fr/qui-est-le-plus-susceptible-de",
};

/**
 * Standalone German pages (2026-11-06 pilot). German is not a site locale; only
 * EN pages with a real de counterpart list a de alternate.
 */
export const GERMAN_ALTERNATES: Readonly<Record<string, string>> = {
  "/": "/de",
  "/truth-or-dare": "/de/wahrheit-oder-pflicht-fragen",
  "/would-you-rather": "/de/wuerdest-du-eher-fragen",
  "/this-or-that": "/de/dies-oder-das-fragen",
  "/conversation": "/de/gespraechsthemen",
  "/most-likely-to": "/de/wer-wuerde-am-ehesten-fragen",
  "/charades": "/de/scharade-begriffe",
  "/question-of-the-day": "/de/frage-des-tages",
  "/debate": "/de/diskussionsthemen",
  "/philosophical-questions": "/de/philosophische-fragen",
  "/never-have-i-ever": "/de/ich-hab-noch-nie-fragen",
};

/**
 * Standalone Japanese pages (2026-11-06 pilot). 究極の二択 maps to the Would You
 * Rather page, ジェスチャーゲーム to Charades.
 */
export const JAPANESE_ALTERNATES: Readonly<Record<string, string>> = {
  "/": "/ja",
  "/would-you-rather": "/ja/kyukyoku-no-nitaku",
  "/charades": "/ja/gesture-game-odai",
};

/**
 * Standalone Indonesian pages (2026-12-12). Indonesian is not a site locale
 * (no dictionaries); only EN pages with a real id counterpart list an id alternate.
 */
export const INDONESIAN_ALTERNATES: Readonly<Record<string, string>> = {
  "/chinese-name-generator": "/id/generator-nama-china",
  "/japanese-name-generator": "/id/generator-nama-jepang",
  "/korean-name-generator": "/id/generator-nama-korea",
};

function withStandaloneLocales(path: string, languages: Record<string, string>): Record<string, string> {
  const { "x-default": xDefault, ...rest } = languages;
  const out: Record<string, string> = { ...rest };
  if (PORTUGUESE_ALTERNATES[path]) out.pt = `${SITE_URL}${PORTUGUESE_ALTERNATES[path]}`;
  if (TURKISH_ALTERNATES[path]) out.tr = `${SITE_URL}${TURKISH_ALTERNATES[path]}`;
  if (FRENCH_ALTERNATES[path]) out.fr = `${SITE_URL}${FRENCH_ALTERNATES[path]}`;
  if (GERMAN_ALTERNATES[path]) out.de = `${SITE_URL}${GERMAN_ALTERNATES[path]}`;
  if (JAPANESE_ALTERNATES[path]) out.ja = `${SITE_URL}${JAPANESE_ALTERNATES[path]}`;
  if (INDONESIAN_ALTERNATES[path]) out.id = `${SITE_URL}${INDONESIAN_ALTERNATES[path]}`;
  out["x-default"] = xDefault;
  return out;
}

function hreflangAlternatesEnEs(path: string): Record<string, string> {
  const en = `${SITE_URL}${path === "/" ? "" : path}` || SITE_URL;
  const customSpanishPath = spanishCounterpartPath(path);
  if (customSpanishPath) {
    return {
      en: en || SITE_URL,
      es: `${SITE_URL}${customSpanishPath}`,
      "x-default": en || SITE_URL,
    };
  }
  if (isEnOnly(path)) {
    return {
      en: en || SITE_URL,
      "x-default": en || SITE_URL,
    };
  }
  const esPath = localizePath(path, "es");
  const es = `${SITE_URL}${esPath}`;
  return {
    en: en || SITE_URL,
    es,
    "x-default": en || SITE_URL,
  };
}

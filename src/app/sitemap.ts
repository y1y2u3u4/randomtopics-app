import { MetadataRoute } from "next";
import { CATEGORIES, MODES } from "@/data/types";
import { SEO_ARTICLES } from "@/data/seoContent";
import { SEO_ARTICLES_ES } from "@/data/seoContent.es";
import {
  INDEXABLE_MODE_CATEGORY_PATHS,
  SITE_URL,
  localizePath,
  isEnOnly,
  spanishCounterpartPath,
  PORTUGUESE_ALTERNATES,
  TURKISH_ALTERNATES,
  FRENCH_ALTERNATES,
  GERMAN_ALTERNATES,
  JAPANESE_ALTERNATES,
  INDONESIAN_ALTERNATES,
  hreflangAlternates,
} from "@/i18n/config";
import { ES_PAGES } from "@/data/localePages/es";
import { ES_BATCH2 } from "@/data/localePages/es.batch2";

// Spanish pages first published 2026-10-21 (their EN originals are older).
const ES_BATCH_1021: ReadonlySet<string> = new Set(ES_PAGES.map((p) => p.path));
const ES_BATCH_1106: ReadonlySet<string> = new Set(ES_BATCH2.map((p) => p.path));

// Bilingual sitemap: every route is emitted for both English (root) and Spanish
// (/es), and each entry carries hreflang alternates (en / es / x-default) so
// Google serves the right language version. hreflang via sitemap is officially
// supported, which keeps the English page files untouched.

type Entry = {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  lastModified?: string | Date;
  esLastModified?: string | Date;
};

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: Entry[] = [
    { path: "/", changeFrequency: "daily", priority: 1 },
    { path: "/question-of-the-day/archive", changeFrequency: "daily", priority: 0.7 },
    { path: "/topics", changeFrequency: "weekly", priority: 0.8 },
    { path: "/categories", changeFrequency: "weekly", priority: 0.8 },
    { path: "/funny", changeFrequency: "weekly", priority: 0.8 },
    { path: "/yo-mama-randomizer", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-02" },
    { path: "/press", changeFrequency: "monthly", priority: 0.4 },
    { path: "/stats", changeFrequency: "weekly", priority: 0.6 },
    { path: "/about", changeFrequency: "monthly", priority: 0.5 },
    { path: "/how-we-curate", changeFrequency: "monthly", priority: 0.5 },
    { path: "/facts", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-10-18" },
    { path: "/pro-and-con-debate-topics", changeFrequency: "monthly", priority: 0.85 },
    { path: "/privacy", changeFrequency: "monthly", priority: 0.3 },
    { path: "/terms", changeFrequency: "monthly", priority: 0.3 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.4 },
  ];

  // Standalone keyword tool pages
  const premiumPaths = new Set([
    "question-of-the-day-for-students",
    "question-of-the-day-for-work",
    "topics/ethical-dilemmas-for-students",
    "topics/workplace-ethical-dilemmas",
    "topics/ethical-dilemmas-for-adults",
    "deep-conversation-question-generator",
    "5-minute-speech-topics",
    "funny-question-of-the-day",
  ]);
  const septemberPremiumPaths = new Set([
    "topics/ethical-dilemmas-for-adults",
    "deep-conversation-question-generator",
    "5-minute-speech-topics",
    "funny-question-of-the-day",
  ]);
  for (const p of [
    "argument-generator",
    "table-topics-generator",
    "random-subject-generator",
    "random-drawing-generator",
    "story-prompt-generator",
    "random-category-generator",
    "random-idea-generator",
    "topic-of-the-day",
    "philosophical-questions",
    "hypothetical-questions",
    "conversation-starters",
    "moral-dilemma-examples",
    "random-object-generator",
    "random-state-generator",
    "country-name-generator",
    "band-name-generator",
    "dragon-name-generator",
    "random-learning-topic-generator",
    "writing-topic-generator",
    "research-topic-generator",
    "presentation-topic-generator",
    "essay-topic-generator",
    "impromptu-speech-topics",
    "debate/students",
    "debate/funny",
    "debate/middle-school",
    "debate/high-school",
    "debate/college",
    "debate/questions",
    "debate/motions",
    "speech/persuasive",
    "speech/informative",
    "charades",
    "journal-prompts",
    "hot-seat-questions",
    "group-discussion-topics",
    "question-of-the-day",
    "question-of-the-day-for-students",
    "question-of-the-day-for-work",
    "topics/ethical-dilemmas-for-students",
    "topics/workplace-ethical-dilemmas",
    "topics/ethical-dilemmas-for-adults",
    "deep-conversation-question-generator",
    "5-minute-speech-topics",
    "funny-question-of-the-day",
    "paranoia-questions",
    "question-generator",
    "would-you-rather",
    "never-have-i-ever",
    "spin-the-wheel",
    "truth-or-dare",
    "this-or-that",
    "most-likely-to",
    "two-truths-and-a-lie",
  ]) {
    entries.push({
      path: `/${p}`,
      changeFrequency: "weekly",
      priority: premiumPaths.has(p) ? 0.88 : 0.85,
      ...(premiumPaths.has(p)
        ? { lastModified: septemberPremiumPaths.has(p) ? "2026-09-01" : "2026-08-31" }
        : {}),
    });
  }

  // 2026-10-14 inner pages.
  for (const p of ["apa-citation-generator", "random-movie-generator", "wu-tang-name-generator"]) {
    entries.push({ path: `/${p}`, changeFrequency: "monthly", priority: 0.85, lastModified: "2026-10-14" });
  }

  // 2026-12-01 Adopt Me font generator (old-demand inner page).
  entries.push({ path: "/adopt-me-font-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-01" });

  // 2026-12-01 date ideas cluster (Tinder Year in Swipe trends).
  // 2026-12-02 Friends Wrapped (December year-in-review season).
  entries.push({ path: "/friends-wrapped", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-02" });
  entries.push({ path: "/paladin-name-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-06" });
  entries.push({ path: "/dnd-character-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-06" });
  entries.push({ path: "/random-string-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-06" });
  entries.push({ path: "/pixel-font-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-06" });
  entries.push({ path: "/small-caps-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-06" });
  entries.push({ path: "/christmas-name-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-04" });
  entries.push({ path: "/new-years-resolution-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-04" });
  entries.push({ path: "/will-you-be-my-valentine", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-26" });
  entries.push({ path: "/2027-bingo-card", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-26" });
  entries.push({ path: "/2027-prediction-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-27" });
  entries.push({ path: "/new-year-trivia-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-27" });
  entries.push({ path: "/oscar-ballot", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-27" });
  entries.push({ path: "/crossword-puzzle-maker", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-30" });
  entries.push({ path: "/word-search-maker", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-30" });
  entries.push({ path: "/book-bracket", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-30" });
  entries.push({ path: "/march-madness-bracket-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-27" });
  entries.push({ path: "/old-english-translator", changeFrequency: "monthly", priority: 0.9, lastModified: "2026-12-27" });
  entries.push({ path: "/old-norse-translator", changeFrequency: "monthly", priority: 0.88, lastModified: "2026-12-27" });
  entries.push({ path: "/spin-the-bottle", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-28" });
  entries.push({ path: "/ascii-art-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-28" });
  entries.push({ path: "/end-of-year-questions", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/morse-code-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/tier-list-maker", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/raffle-ticket-maker", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/ambigram-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/random-job-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-30" });
  entries.push({ path: "/random-song-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-30" });
  entries.push({ path: "/round-robin-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-31" });
  entries.push({ path: "/coat-of-arms-maker", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-31" });
  entries.push({ path: "/online-scoreboard", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-31" });
  entries.push({ path: "/bingo-caller", changeFrequency: "weekly", priority: 0.92, lastModified: "2027-01-01" });
  entries.push({ path: "/jeopardy-game-maker", changeFrequency: "weekly", priority: 0.92, lastModified: "2027-01-02" });
  entries.push({ path: "/word-of-the-year-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-26" });
  entries.push({ path: "/aesthetic-bio-maker", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-04" });
  entries.push({ path: "/cyberpunk-name-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-04" });
  entries.push({ path: "/roblox-font-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-04" });
  entries.push({ path: "/roll-a-username-codes", changeFrequency: "weekly", priority: 0.85, lastModified: "2026-12-09" });
  entries.push({ path: "/chinese-name-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-12" });
  entries.push({ path: "/free-fire-name-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-14" });
  entries.push({ path: "/covey-name-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-14" });
  entries.push({ path: "/korean-name-generator", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-12" });
  for (const p of ["date-ideas-generator", "double-date-ideas", "group-date-ideas", "cheap-date-ideas", "date-night-generator"]) {
    entries.push({ path: `/${p}`, changeFrequency: "monthly", priority: 0.85, lastModified: "2026-12-01" });
  }

  // Trivia question bank + seasonal pages.
  for (const p of ["trivia-questions", "trivia-questions/halloween", "trivia-questions/christmas", "charades/christmas", "charades/kids"]) {
    entries.push({ path: `/${p}`, changeFrequency: "weekly", priority: 0.88, lastModified: "2026-10-14" });
  }
  entries.push({ path: "/trivia-questions/new-year", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-07" });

  // Classroom packs landing page (2026-10-14; free tools strip 2026-10-16).
  for (const path of [
    "/classroom-noise-monitor",
    "/classroom-noise-monitor/animals",
    "/classroom-noise-monitor/monster",
    "/classroom-noise-monitor/fish",
    "/classroom-noise-monitor/christmas",
    "/classroom-noise-monitor/alarm",
  ]) {
    entries.push({ path, changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-17" });
  }
  entries.push({ path: "/classroom-packs", changeFrequency: "weekly", priority: 0.85, lastModified: "2026-10-16" });

  // Classroom pages, batches 1–3 (2026-10-16).
  for (const p of ["this-or-that/kids", "would-you-rather/kids", "topics/get-to-know-you-questions-for-students", "morning-meeting-questions", "riddles-for-kids", "classroom-timer"]) {
    entries.push({ path: `/${p}`, changeFrequency: "monthly", priority: 0.88, lastModified: "2026-10-16" });
  }

  // Fake name generator + address / identity / person variants (2026-10-19).
  for (const p of ["fake-name-generator", "fake-address-generator", "fake-identity-generator", "fake-person-generator"]) {
    entries.push({ path: `/${p}`, changeFrequency: "monthly", priority: p === "fake-name-generator" ? 0.9 : 0.88, lastModified: "2026-10-19" });
  }

  // Random Marvel character generator (2026-10-27).
  entries.push({ path: "/charades/actions", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-12-27" });
  entries.push({ path: "/charades/adults", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-12-27" });
  entries.push({ path: "/mcu-team-generator", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-12-27" });
  entries.push({ path: "/random-marvel-character-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-10-27" });
  entries.push({ path: "/superhero-character-builder", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-27" });
  entries.push({ path: "/book-idea-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-10-27" });
  entries.push({ path: "/minimax-h3-prompt-generator", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-10-27" });
  entries.push({ path: "/ai-prompt-generator", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-11-07" });
  entries.push({ path: "/4-characters-i-like", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-11-07" });
  entries.push({ path: "/ship-dynamic-template", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-11-10" });
  entries.push({ path: "/ship-tier-list", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-11-10" });
  entries.push({ path: "/mixtape-for-you", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-11-07" });
  // GSC gap pages + seasonal QOTD + Turkish unprompted (2026-11-08).
  entries.push({ path: "/random-concept-generator", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-11-08" });
  entries.push({ path: "/random-historical-event-generator", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-11-08" });
  entries.push({ path: "/business-name-generator", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-11-08" });
  entries.push({ path: "/1-or-2", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-11-29" });
  entries.push({ path: "/megacorp-name-generator", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-11-26" });
  entries.push({ path: "/bracket-maker", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-11-08" });
  entries.push({ path: "/super-bowl-prop-bets", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-12-27" });
  entries.push({ path: "/leprechaun-trap-ideas", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-12-27" });
  entries.push({ path: "/all-about-my-mom-printable", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-12-27" });
  entries.push({ path: "/valentines-day-bingo", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-12-27" });
  entries.push({ path: "/super-bowl-bingo", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-12-26" });
  entries.push({ path: "/super-bowl-squares", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-12-26" });
  entries.push({ path: "/scattergories-list-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/family-feud-game-maker", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/random-nba-team-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/random-mlb-team-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/random-nfl-team-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/charades-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/icebreaker-questions", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/team-name-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/random-bible-verse-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/random-aesthetic-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/random-quote-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/random-paragraph-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/random-password-generator", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-13" });
  entries.push({ path: "/coin-flip", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/countdown-timer", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/stopwatch", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/percentage-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/phone-down-challenge", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/imposter-game", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/wavelength-game", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/seating-chart-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/age-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/tip-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/case-converter", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/bmi-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/character-counter", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/compound-interest-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/loan-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/mortgage-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/salary-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/date-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/calorie-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/discount-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/sales-tax-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-13" });
  entries.push({ path: "/time-duration-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/gpa-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/unit-converter", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/pace-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/auto-loan-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/savings-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/retirement-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/fraction-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/inches-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/hours-from-now-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/time-zone-converter", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/utc-to-pst", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/est-to-pst", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/ist-to-est", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-29" });
  entries.push({ path: "/credit-card-payoff-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/budget-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/investment-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/paycheck-calculator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-14" });
  entries.push({ path: "/random-nhl-team-generator", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-14" });
  entries.push({ path: "/random-album-generator", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-14" });
  entries.push({ path: "/random-adjective-generator", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-14" });
  entries.push({ path: "/superhero-name-generator", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-14" });
  entries.push({ path: "/planet-name-generator", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-14" });
  entries.push({ path: "/nickname-generator", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-14" });
  entries.push({ path: "/dnd-loot-generator", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-14" });
  entries.push({ path: "/surname-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-15" });
  entries.push({ path: "/french-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-15" });
  entries.push({ path: "/random-website-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-15" });
  entries.push({ path: "/instagram-giveaway-picker", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-15" });
  entries.push({ path: "/random-celebrity-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-16" });
  entries.push({ path: "/star-wars-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-16" });
  entries.push({ path: "/roman-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-16" });
  entries.push({ path: "/fantasy-city-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-17" });
  entries.push({ path: "/otp-prompt-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-17" });
  entries.push({ path: "/middle-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-18" });
  entries.push({ path: "/druid-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-18" });
  entries.push({ path: "/discord-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-18" });
  entries.push({ path: "/fantasy-world-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-19" });
  entries.push({ path: "/demon-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-19" });
  entries.push({ path: "/art-prompt-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-19" });
  entries.push({ path: "/drag-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-20" });
  entries.push({ path: "/italian-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-20" });
  entries.push({ path: "/random-thing-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-20" });
  entries.push({ path: "/random-bird-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-21" });
  entries.push({ path: "/podcast-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-21" });
  entries.push({ path: "/hunger-games-district-quiz", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-23" });
  entries.push({ path: "/hunger-games-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-21" });
  entries.push({ path: "/wow-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-31" });
  entries.push({ path: "/ship-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2027-01-02" });
  entries.push({ path: "/poe2-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2027-01-02" });
  entries.push({ path: "/medieval-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-31" });
  entries.push({ path: "/tiefling-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-31" });
  entries.push({ path: "/greek-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-31" });
  entries.push({ path: "/random-flower-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-22" });
  entries.push({ path: "/bakery-name-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-22" });
  entries.push({ path: "/random-dessert-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-23" });
  entries.push({ path: "/random-cocktail-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-23" });
  entries.push({ path: "/random-recipe-generator", changeFrequency: "weekly", priority: 0.92, lastModified: "2026-12-23" });
  entries.push({ path: "/town-name-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/village-name-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/witch-name-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/freaky-font-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/instagram-font-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-13" });
  entries.push({ path: "/stylish-name-generator", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-25" });
  entries.push({ path: "/secret-santa-generator", changeFrequency: "weekly", priority: 0.88, lastModified: "2026-12-02" });
  entries.push({ path: "/question-of-the-day/november", changeFrequency: "weekly", priority: 0.85, lastModified: "2026-11-08" });
  entries.push({ path: "/question-of-the-day/december", changeFrequency: "weekly", priority: 0.85, lastModified: "2026-11-08" });
  entries.push({ path: "/question-of-the-day/thanksgiving", changeFrequency: "weekly", priority: 0.85, lastModified: "2026-11-08" });
  entries.push({ path: "/question-of-the-day/christmas", changeFrequency: "weekly", priority: 0.85, lastModified: "2026-11-08" });
  entries.push({ path: "/question-of-the-day/new-year", changeFrequency: "weekly", priority: 0.85, lastModified: "2026-11-15" });
  entries.push({ path: "/question-of-the-day/january", changeFrequency: "weekly", priority: 0.85, lastModified: "2026-11-15" });

  // Random ZIP code generator (2026-10-19).
  entries.push({ path: "/random-zip-code-generator", changeFrequency: "monthly", priority: 0.88, lastModified: "2026-10-19" });

  // Party games + random date generator (2026-10-19).
  for (const p of ["pictionary-word-generator", "pictionary-phrase-generator", "pictionary-words", "random-date-generator", "21-questions"]) {
    entries.push({ path: `/${p}`, changeFrequency: "monthly", priority: 0.88, lastModified: "2026-10-19" });
  }

  // This or that + impromptu speech inner pages (2026-10-19).
  for (const p of ["this-or-that/couples", "this-or-that/hard", "this-or-that/work", "impromptu-speech-topics/students", "impromptu-speech-topics/funny", "impromptu-speech-topics/1-minute"]) {
    entries.push({ path: `/${p}`, changeFrequency: "monthly", priority: 0.85, lastModified: "2026-10-19" });
  }

  // Holiday this-or-that and would-you-rather decks. English only.
  for (const p of ["this-or-that/thanksgiving", "would-you-rather/thanksgiving", "this-or-that/christmas", "would-you-rather/christmas"]) {
    entries.push({ path: `/${p}`, changeFrequency: "weekly", priority: 0.86, lastModified: "2026-11-13" });
  }
  entries.push({ path: "/would-you-rather/new-year", changeFrequency: "weekly", priority: 0.86, lastModified: "2026-12-07" });

  // Text style tools + username/city generators (2026-10-22).
  for (const p of ["fancy-text-generator", "cursed-text-generator", "glitch-text-generator", "weird-text-generator", "creepy-text-generator", "scary-text-generator", "strikethrough-text-generator", "subscript-generator", "username-generator", "city-name-generator"]) {
    entries.push({ path: `/${p}`, changeFrequency: "monthly", priority: 0.85, lastModified: "2026-10-22" });
  }

  // Random generator pages (2026-10-10 inner-page batch).
  for (const p of [
    "random-animal-generator",
    "last-name-generator",
    "dnd-name-generator",
    "viking-name-generator",
    "character-name-generator",
    "random-character-generator",
    "gnome-name-generator",
    "warrior-cat-name-generator",
    "elf-name-generator",
    "orc-name-generator",
    "dragonborn-name-generator",
    "fake-word-generator",
    "dwarf-name-generator",
    "god-name-generator",
    "german-name-generator",
    "english-name-generator",
    "wizard-name-generator",
    "random-superpower-generator",
    "xbox-username-generator",
    "oc-name-generator",
    "woman-name-generator",
    "random-person-generator",
    "aesthetic-username-generator",
    "catchphrase-generator",
    "wingding-translator",
    "hieroglyphics-translator",
    "acronym-generator",
    "random-4-digit-number-generator",
    "point-buy-calculator-5e",
    "fantasy-world-generator",
    "random-place-generator",
    "vampire-name-generator",
    "pirate-name-generator",
    "incorrect-quote-generator",
    "headcanon-generator",
    "put-a-finger-down",
    "random-food-generator",
    "random-word-generator",
    "japanese-name-generator",
    "japanese-name-converter",
    "random-color-generator",
    "fantasy-map-maker",
    "my-9-albums",
    "games-that-shaped-me",
    "my-9-anime",
    "my-9-movies",
    "my-9-books",
    "my-9-songs",
    "my-9-artists",
    "my-9-shows",
    "my-9-manga",
    "my-9-characters",
    "my-9-grid",
    "asa-citation-generator",
    "acs-citation-generator",
    "chicago-citation-generator",
    "vancouver-citation-generator",
    "random-name-picker",
    "ai-metadata-remover",
    "western-baby-name-generator",
    "random-theme-generator",
  ]) {
    entries.push({ path: `/${p}`, changeFrequency: "monthly", priority: 0.85, lastModified: "2026-10-10" });
  }

  // Random generator matrix, batch 1 (2026-10-28).
  for (const p of [
    "wheel-of-names",
    "random-name-generator",
    "fantasy-name-generator",
    "random-country-generator",
    "flip-a-coin",
    "toss-a-coin",
    "heads-or-tails",
    "picker-wheel",
    "food-wheel",
    "name-wheel",
    "spin-the-wheel-custom",
    "random-wheel",
    "classroom-name-picker-wheel",
    "raffle-wheel",
    "dice-roller",
    "bingo-card-generator",
    "yes-or-no-wheel",
    "random-city-generator",
    "random-sentence-generator",
    "random-noun-generator",
    "random-emoji-generator",
    "random-nba-player-generator",
    "tarkov-random-weapon-generator",
    "scenario-generator",
    "roast-me-in-one-sentence",
    "magic-8-ball",
    "random-pokemon-generator",
  ]) {
    entries.push({ path: `/${p}`, changeFrequency: "monthly", priority: 0.85, lastModified: "2026-10-28" });
  }

  // Small random tools upgrade: presets, history, share links (2026-10-28).
  for (const p of ["random-letter-generator", "random-group-generator", "random-team-generator", "decision-maker", "number-randomizer", "random-number-generator"]) {
    entries.push({ path: `/${p}`, changeFrequency: "monthly", priority: 0.88, lastModified: "2026-10-28" });
  }

  // Embeddable QOTD + wheel widgets for teachers (2026-11-07).
  entries.push({ path: "/question-of-the-day-widget", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-11-07" });

  // Speech timer collection (2026-10-27).
  entries.push({ path: "/1-minute-speech-topics", changeFrequency: "monthly", priority: 0.85, lastModified: "2026-10-27" });

  // Subscription product landing pages (2026-10-24). The Spanish couples page comes in through CUSTOM_SPANISH_ALTERNATES.
  for (const p of ["teacher-warm-ups", "slack-icebreaker-bot", "discord-qotd-bot", "writing-journal", "couples-daily-question"]) {
    entries.push({ path: `/${p}`, changeFrequency: "weekly", priority: 0.8, lastModified: "2026-10-24" });
  }

  for (const mode of MODES) entries.push({ path: `/${mode.slug}`, changeFrequency: "weekly", priority: 0.9 });
  for (const cat of CATEGORIES) entries.push({ path: `/categories/${cat.id}`, changeFrequency: "weekly", priority: 0.7 });
  for (const path of INDEXABLE_MODE_CATEGORY_PATHS) {
    entries.push({ path, changeFrequency: "weekly", priority: 0.7 });
  }
  for (const article of SEO_ARTICLES) {
    const spanishArticle = SEO_ARTICLES_ES.find((candidate) => candidate.slug === article.slug);
    entries.push({
      path: `/topics/${article.slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
      lastModified: article.lastModified,
      esLastModified: spanishArticle?.lastModified,
    });
  }
  // Non-allowlisted mode×category pages stay noindexed and out of the sitemap.

  const abs = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

  const result: MetadataRoute.Sitemap = [];
  for (const e of entries) {
    const enUrl = abs(e.path);

    const customSpanishPath = spanishCounterpartPath(e.path);
    if (isEnOnly(e.path) && !customSpanishPath) {
      const languages = hreflangAlternates(e.path);
      result.push({
        url: enUrl,
        ...(e.lastModified ? { lastModified: e.lastModified } : {}),
        changeFrequency: e.changeFrequency,
        priority: e.priority,
        alternates: { languages },
      });
      continue;
    }

    const esUrl = abs(customSpanishPath ?? localizePath(e.path, "es"));
    const languages = hreflangAlternates(e.path);
    // One entry per locale, each advertising both alternates.
    result.push({
      url: enUrl,
      ...(e.lastModified ? { lastModified: e.lastModified } : {}),
      changeFrequency: e.changeFrequency,
      priority: e.priority,
      alternates: { languages },
    });
    result.push({
      url: esUrl,
      ...(customSpanishPath
        ? { lastModified: ES_BATCH_1106.has(customSpanishPath) ? "2026-11-06" : ES_BATCH_1021.has(customSpanishPath) ? "2026-10-21" : e.esLastModified ?? e.lastModified ?? "2026-08-31" }
        : e.esLastModified || e.lastModified
          ? { lastModified: e.esLastModified ?? e.lastModified }
          : {}),
      changeFrequency: e.changeFrequency,
      priority: Math.max(0.1, e.priority - 0.1),
      alternates: { languages },
    });
  }

  // These Spanish editorial clusters answer search demand that does not yet
  // have a true English equivalent. Do not invent reciprocal hreflang URLs.
  for (const path of [
    "/es/topics/quien-es-mas-probable-parejas",
    "/es/topics/quien-es-mas-probable-preguntas-fuertes",
    "/es/topics/quien-es-mas-probable-amigos",
  ]) {
    const url = abs(path);
    result.push({
      url,
      lastModified: "2026-08-31",
      changeFrequency: "monthly",
      priority: 0.82,
      alternates: { languages: { es: url, "x-default": url } },
    });
  }
  // Added 2026-10-19 for "quien es mas probable" phrasings with GSC
  // impressions but no page (incómodas, amigas, chistosas).
  for (const path of [
    "/es/topics/quien-es-mas-probable-preguntas-incomodas",
    "/es/topics/quien-es-mas-probable-amigas",
    "/es/topics/quien-es-mas-probable-preguntas-chistosas",
  ]) {
    const url = abs(path);
    result.push({
      url,
      lastModified: "2026-10-19",
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: { languages: { es: url, "x-default": url } },
    });
  }
  // Spanish search-intent lists with no unpaired English URL (2026-11-13).
  // Existing English lists already have their own /es/topics mirrors, so these
  // stay self-referencing instead of inventing a second hreflang pair.
  for (const path of [
    "/es/topics/preguntas-incomodas",
    "/es/topics/que-prefieres-pareja",
    "/es/topics/verdad-o-reto-amigos",
    "/es/topics/preguntas-para-mi-novio",
    "/es/topics/temas-de-conversacion-con-mi-novia",
    "/es/topics/yo-nunca-nunca-amigos",
    "/es/ruleta-de-preguntas",
  ]) {
    const url = abs(path);
    result.push({
      url,
      lastModified: "2026-11-13",
      changeFrequency: "monthly",
      priority: 0.84,
      alternates: { languages: { es: url, "x-default": url } },
    });
  }

  // Turkish-only page with no EN counterpart (2026-11-08): self-referencing tr alternate only.
  {
    const url = abs("/tr/unprompted");
    result.push({ url, lastModified: "2026-11-08", changeFrequency: "weekly", priority: 0.8, alternates: { languages: { tr: url, "x-default": url } } });
  }

  // Standalone Turkish, Portuguese, French, German and Japanese pages. None is a site locale;
  // each is the counterpart of an EN page and carries the same full alternate
  // set (en / es where it exists / pt / tr / fr / x-default) as that page.
  const standalone: [Record<string, string>, string, number][] = [
    [TURKISH_ALTERNATES, "2026-10-27", 0.8],
    [PORTUGUESE_ALTERNATES, "2026-10-21", 0.8],
    [FRENCH_ALTERNATES, "2026-10-27", 0.8],
    [GERMAN_ALTERNATES, "2026-11-06", 0.8],
    [JAPANESE_ALTERNATES, "2026-11-06", 0.8],
    [INDONESIAN_ALTERNATES, "2026-12-12", 0.8],
  ];
  for (const [map, lastModified, priority] of standalone) {
    for (const [enPath, localPath] of Object.entries(map)) {
      result.push({
        url: abs(localPath),
        lastModified: localPath === "/pt" ? "2026-10-27" : lastModified,
        changeFrequency: "monthly",
        priority: enPath === "/" ? 0.85 : priority,
        alternates: { languages: hreflangAlternates(enPath) },
      });
    }
  }

  return result;
}

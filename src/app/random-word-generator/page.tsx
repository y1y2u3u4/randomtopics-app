import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import WordGenerator from "@/components/generators/WordGenerator";
import { WORDS } from "@/lib/generators/words";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-word-generator";
// Old title (rollback, 2026-11-06): "Random Word Generator — Nouns, Verbs & Adjectives by Difficulty"
// Old title (rollback, 2026-11-30, 71 chars): `Random Word Generator: Words at Random, ${WORDS.en.length}+ Nouns, Verbs & Adjectives`
// Old title (rollback, 2026-12-05, 54 chars): `Random Word Generator: ${WORDS.en.length}+ Free Words (Nouns, Verbs)`
// Old desc  (rollback, 2026-12-05, 153 chars): `Generate 1–50 random words instantly from ${WORDS.en.length}+ English words. Filter by noun, verb, adjective, letter, length or drawable words. Free, no signup.`
// Rollback 2026-12-18 (Item #1712 Wave-15):
// old title (57): `Random Word Generator — Free 1–50 Words (${WORDS.en.length}+ & Filters)`
// old desc  (151): `Get 1–50 random words in 1 click from ${WORDS.en.length}+ real words. Filter by noun, verb, adjective, letter or Pictionary—no repeats, 1-tap copy, free & no signup.`
// Rollback 2026-12-22 (Item #1978 Wave-48):
// Old title (rollback, 2026-12-22, 55 chars): `Random Word Generator: 1–50 Free Words (${WORDS.en.length}, No Login)`
// Old desc  (rollback, 2026-12-22, 148 chars): `Free 1-click random word generator: draw 1–50 words from ${WORDS.en.length} nouns, verbs, adjectives & Pictionary picks. No repeats, instant copy, no login.`
// Old title (rollback, 2026-12-22 Wave-46 #1987, 58 chars): "Random Word Generator: Free 1–50 Words (Nouns, Verbs, A–Z)"
// Old desc  (rollback, 2026-12-22 Wave-46 #1987, 144 chars): `Free random word generator: roll 1–50 of ${WORDS.en.length} real English words by noun, verb, adjective, letter, length or Pictionary. Instant copy, no login.`
const TITLE = `Random Word Generator: ${WORDS.en.length} Free Words (1–50 Instant)`;
const DESCRIPTION = `Free random word generator: draw 1–50 of ${WORDS.en.length} English words—filter nouns, verbs, adjectives, A–Z letter, length or Pictionary. Copy, no login.`;

const SOCIAL = generatorSocial({ card: "random-word-generator", title: TITLE, description: DESCRIPTION, alt: "Random Word Generator — dictionary with word cards" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["random word generator", "random word", "random noun generator", "random verb generator", "random adjective generator", "pictionary word generator", "random words list"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

// Deterministic sample so the page shows a real list of words in its HTML.
const SAMPLE_STEP = Math.max(1, Math.floor(WORDS.en.length / 120));
const SAMPLE_WORDS = WORDS.en.filter((_, i) => i % SAMPLE_STEP === 0).slice(0, 120);

const FAQ = [
  {
    question: "How does the random word generator work?",
    answer: `Choose any filters you want — part of speech, difficulty, length, first letter or drawable only — then press Generate. Words are drawn at random from a hand-checked list of ${WORDS.en.length}+ common English words and never repeat until you have seen every word that matches your filters.`,
  },
  {
    question: "Can I get only nouns, verbs or adjectives?",
    answer:
      "Yes. Tick Nouns, Verbs, Adjectives or Adverbs (or several at once). That makes it a random noun generator, random verb generator or random adjective generator in one place — handy for grammar lessons and Mad Libs-style games.",
  },
  {
    question: "Which words are good for Pictionary or charades?",
    answer:
      "Turn on 'Drawable / actable only'. You'll only get concrete things and actions that can be sketched or mimed, like giraffe, umbrella or swim. Pair it with Easy for kids or Hard for a tougher round.",
  },
  {
    question: "Are these real words?",
    answer:
      "Yes — every word is a common English word in standard American spelling, chosen by hand rather than pulled from a dictionary dump. That means no obscure archaic terms, no proper nouns and nothing unsuitable for a classroom.",
  },
  {
    question: "Can I generate multiple random words at once without repeats?",
    answer:
      "Yes. Pick 1 to 50 random words per click and copy the full list in one tap. Words never repeat until you have gone through every matching word in the pool.",
  },
  {
    question: "How can I use random words for writing?",
    answer:
      "Generate three random words and write a story, poem or paragraph that uses all three. Hard adjectives make great vocabulary warm-ups, and a random verb is a quick way to break writer's block.",
  },
  {
    question: "Is this random word generator free with instant copy and no login?",
    answer: `Yes. Draw 1, 3, 5, 10, 20, or 50 non-repeating words from ${WORDS.en.length} real English words in one click, copy your entire list or share a link instantly, and use every filter for Pictionary, writing, or classrooms—100% free with no login.`,
  },
];

export default function RandomWordGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Word Generator"
      heading={["Random Word Generator:", "Free 1–50 Words by Type & Letter"]}
      intro={`Roll 1–50 random words in 1 click from ${WORDS.en.length} hand-checked English words — filter by noun, verb, adjective, starting letter (A–Z), length, difficulty, or drawable Pictionary words. No repeats, instant copy, free with no login.`}
      description={DESCRIPTION}
      updated="2026-12-22"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free 1-click random word generator draws 1–50 non-repeating words from {WORDS.en.length} hand-checked English words. Filter by
          noun, verb, adjective, adverb, difficulty, word length, starting letter, or drawable Pictionary words, then copy or share your list instantly with no login.
        </>
      }
      related={[
        { href: "/random-adjective-generator", label: "Random adjective generator" },
        { href: "/random-drawing-generator", label: "Random drawing generator" },
        { href: "/random-color-generator", label: "Random color generator" },
        { href: "/charades", label: "Charades generator" },
        { href: "/writing", label: "Writing prompt generator" },
        { href: "/scattergories-list-generator", label: "Scattergories list generator" },
        { href: "/random-letter-generator", label: "Random letter generator" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/random-object-generator", label: "Random object generator" },
        { href: "/fake-word-generator", label: "Fake word generator (made-up words)" },
      ]}
      content={
        <>
          <SectionTitle>Random words you can actually use</SectionTitle>
          <p>
            Most random word generators pull from a huge dictionary, so you get words nobody has heard of. This{" "}
            <strong>random word generator</strong> draws from a hand-picked list of everyday and advanced English words, each tagged with its
            part of speech, difficulty and whether it can be drawn or acted out — so the word you get fits the game, lesson or story you
            have in mind.
          </p>
          <SectionTitle>How to get words at random</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>Choose how many random words you want (1 to 50) and any filters, or leave them all off for a fully random mix.</li>
            <li>Press <strong>Generate</strong>. Words are drawn at random and do not repeat until you have seen every match.</li>
            <li>Copy the list, share the link, or press Generate again for a fresh set.</li>
          </ol>
          <SectionTitle>Filter random words by type, letter or difficulty</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Part of speech</strong> — nouns, verbs, adjectives, adverbs, or any mix.</li>
            <li><strong>Difficulty</strong> — easy words kids know, everyday words, or advanced vocabulary like &quot;ephemeral&quot;.</li>
            <li><strong>Length</strong> — short (3–4 letters), medium (5–7) or long (8+), useful for spelling and word puzzles.</li>
            <li><strong>Starts with</strong> — pick a letter, or draw one with the <Link prefetch={false} href="/random-letter-generator" className={linkClass}>random letter generator</Link>.</li>
            <li><strong>Drawable / actable</strong> — only concrete nouns and actions for Pictionary and charades.</li>
          </ul>
          <SectionTitle>Ideas for random words</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Pictionary</strong> — drawable + easy, one word per turn; for solo sketch practice try the <Link prefetch={false} href="/random-drawing-generator" className={linkClass}>random drawing generator</Link>; for acting rounds use the <Link prefetch={false} href="/charades" className={linkClass}>charades generator</Link>; for a creature to draw or write about, spin the <Link prefetch={false} href="/random-animal-generator" className={linkClass}>random animal generator</Link>.</li>
            <li><strong>Three-word stories</strong> — generate three words and write a story that uses all of them; more ideas in the <Link prefetch={false} href="/writing" className={linkClass}>writing prompt generator</Link>.</li>
            <li><strong>Vocabulary warm-ups</strong> — hard adjectives or verbs: define it, use it in a sentence, find a synonym — or filter by mood and syllables in our dedicated <Link prefetch={false} href="/random-adjective-generator" className={linkClass}>random adjective generator</Link>.</li>
            <li><strong>Word games</strong> — Taboo-style clue giving, 20 Questions, spelling bees, or a full party round with the <Link prefetch={false} href="/scattergories-list-generator" className={linkClass}>Scattergories list generator</Link>.</li>
          </ul>
          <SectionTitle>{`A list of ${SAMPLE_WORDS.length} random words`}</SectionTitle>
          <p>
            Need words right now without pressing anything? Here are {SAMPLE_WORDS.length} words from the list, picked evenly across the
            whole collection: {SAMPLE_WORDS.map((w) => w.w).join(", ")}.
          </p>
        </>
      }
    >
      <WordGenerator locale="en" />
    </GeneratorPageShell>
  );
}

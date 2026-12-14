import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomAdjectiveGenerator from "@/components/generators/RandomAdjectiveGenerator";
import { ADJECTIVE_CATEGORIES, ALL_ADJECTIVES } from "@/data/randomAdjectives";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-adjective-generator";
const UPDATED = "2026-12-14";
const TITLE = "Random Adjective Generator — 260 Words by Mood & Letter";
const DESCRIPTION =
  "Free random adjective generator with 260 vivid English adjectives. Filter by category, letter A–Z & syllables, draw 1–20 words & tap to copy.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random Adjective Generator — 260 curated English adjectives filterable by mood category, starting letter A-Z, and syllable count",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random adjective generator",
    "adjective generator",
    "random adjectives list",
    "descriptive adjective generator",
    "positive adjective generator",
    "writing adjectives by letter",
    "adjectives by syllable count",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
    images: SOCIAL.images,
  },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How many adjectives are in this random adjective generator?",
    answer: `The curated bank includes ${ALL_ADJECTIVES.length} vivid, natural English adjectives — 52 words in each of 5 tone categories (Positive, Creative, Descriptive, Personality, and Dark-Moody) with coverage across every starting letter from A to Z.`,
  },
  {
    question: "Can I filter adjectives by starting letter (A–Z) and syllable count?",
    answer:
      "Yes. Pick any letter from A to Z for alliteration, brand naming, or acrostic poems, and filter by 1 Syllable, 2 Syllables, or 3+ Syllables to control rhythm in poetry, copywriting, and character names.",
  },
  {
    question: "How many random adjectives can I generate at once?",
    answer:
      "Generate anywhere from 1 to 20 adjectives per click. No-repeat mode stays on by default so you see fresh vocabulary until every word matching your filters has been drawn.",
  },
  {
    question: "How do I copy a single adjective vs. the entire list?",
    answer:
      "Click or tap any adjective card to copy that single word instantly with a confirmation badge. To grab every word on screen at once, press Copy All.",
  },
  {
    question: "What are the best ways to use random adjectives for writing and naming?",
    answer:
      "Pair a Descriptive or Dark-Moody adjective with a noun from our Random Noun Generator for instant story titles, brand names, or gaming handles, or draw three Personality adjectives to sketch a memorable fictional character.",
  },
  {
    question: "Is this random adjective picker free and private?",
    answer:
      "Yes — 100% free, instant in-browser generation with zero sign-up, zero AI latency, and concise definitions included on every card.",
  },
];

export default function RandomAdjectiveGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Adjective Generator"
      heading={["Random Adjective", "Generator"]}
      intro={`Generate 1 to 20 vivid English adjectives from ${ALL_ADJECTIVES.length} hand-curated words with crisp definitions. Filter by mood category, starting letter (A–Z), and syllable count — tap any word to copy or grab the full set with Copy All.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random adjective generator draws 1–20 curated English adjectives from a {ALL_ADJECTIVES.length}-word
          bank spanning five categories (<strong>{ADJECTIVE_CATEGORIES.join(", ")}</strong>) and every starting letter{" "}
          <strong>A–Z</strong>. Filter by category, first letter, and syllable count (1, 2, or 3+ syllables), click any
          card to copy a single adjective, or press <strong>Copy All</strong>.
        </>
      }
      related={[
        { href: "/random-word-generator", label: "Random word generator" },
        { href: "/random-noun-generator", label: "Random noun generator" },
        { href: "/random-sentence-generator", label: "Random sentence generator" },
        { href: "/writing", label: "Writing prompt generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/business-name-generator", label: "Business name generator" },
        { href: "/random-letter-generator", label: "Random letter generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Adjective categories &amp; syllable quick reference</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-adjective-categories-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Count</th>
                  <th className="py-2 pr-3">1 / 2 / 3+ Syl</th>
                  <th className="py-2">Sample Adjectives</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {ADJECTIVE_CATEGORIES.map((cat) => {
                  const items = ALL_ADJECTIVES.filter((a) => a.category === cat);
                  const s1 = items.filter((a) => a.syllables === 1).length;
                  const s2 = items.filter((a) => a.syllables === 2).length;
                  const s3 = items.filter((a) => a.syllables === 3).length;
                  const sample = items.slice(0, 5).map((a) => a.word).join(", ");
                  return (
                    <tr key={cat}>
                      <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                        {cat}
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap tabular-nums text-[var(--text-primary)] font-medium">
                        {items.length}
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap tabular-nums font-mono text-xs text-[var(--text-secondary)]">
                        {s1} / {s2} / {s3}
                      </td>
                      <td className="py-2">{sample}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>How writers, teachers &amp; namers use random adjectives</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Character &amp; Brand Naming:</strong> Combine a punchy 1- or 2-syllable adjective with a{" "}
              <Link prefetch={false} href="/random-noun-generator" className={linkClass}>
                random noun
              </Link>{" "}
              or test ideas alongside our{" "}
              <Link prefetch={false} href="/business-name-generator" className={linkClass}>
                business name generator
              </Link>
              .
            </li>
            <li>
              <strong>Creative Writing &amp; Poetry Rhythm:</strong> Lock the syllable filter to hit exact meter in
              haiku, lyrics, or snappy headlines, then expand scenes with{" "}
              <Link prefetch={false} href="/writing" className={linkClass}>
                writing prompts
              </Link>
              .
            </li>
            <li>
              <strong>Classroom Vocabulary &amp; Alliteration:</strong> Choose a single starting letter (A–Z) and draw
              5–10 adjectives so students can build alliterative sentences or upgrade tired modifiers like &ldquo;nice&rdquo;
              and &ldquo;very big&rdquo;.
            </li>
          </ul>

          <SectionTitle>Complete English word &amp; writing toolkit</SectionTitle>
          <p>
            Need other parts of speech? Mix nouns, verbs, and adverbs in our{" "}
            <Link prefetch={false} href="/random-word-generator" className={linkClass}>
              random word generator
            </Link>
            , pull concrete objects from the{" "}
            <Link prefetch={false} href="/random-noun-generator" className={linkClass}>
              random noun generator
            </Link>
            , spin full lines with the{" "}
            <Link prefetch={false} href="/random-sentence-generator" className={linkClass}>
              random sentence generator
            </Link>
            , or build fictional protagonists with the{" "}
            <Link prefetch={false} href="/character-name-generator" className={linkClass}>
              character name generator
            </Link>
            .
          </p>
        </>
      }
    >
      <RandomAdjectiveGenerator />
    </GeneratorPageShell>
  );
}

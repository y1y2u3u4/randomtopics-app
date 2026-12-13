import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomParagraphGenerator from "@/components/generators/RandomParagraphGenerator";
import {
  PARAGRAPHS,
  PARAGRAPH_CATEGORIES,
  countWords,
} from "@/data/paragraphs";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-paragraph-generator";
const UPDATED = "2026-12-13";
const TITLE = "Random Paragraph Generator — 210+ Original Paragraphs";
const DESCRIPTION =
  "Free random paragraph generator with 210+ original paragraphs in 6 categories. Draw 1, 3, or 5 with live word count, HTML <p> copy & favorites.";

const SOCIAL = generatorSocial({
  card: "random-sentence-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free random paragraph generator with 210+ original English paragraphs across 6 categories, live word count, HTML p-tag copy and favorites",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random paragraph generator",
    "paragraph generator",
    "random English paragraph",
    "lorem ipsum alternative",
    "random text paragraph",
    "writing warmup paragraphs",
    "typing practice paragraphs",
    "HTML placeholder paragraphs",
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

const COMPARISON_ROWS = [
  {
    criterion: "Readability & Natural English",
    ours: "100% fluent, original English prose (60–83 words, 3–5 sentences each)",
    lorem: "Scrambled pseudo-Latin with unnatural word breaks and zero meaning",
  },
  {
    criterion: "Design & Typography Testing",
    ours: "Exposes real line-measure, hyphenation, and card-height balance immediately",
    lorem: "Masks awkward English line wraps until final copy arrives before launch",
  },
  {
    criterion: "Creative Writing & Warmups",
    ours: "Works as story starters, editing drills, dictation & typing-speed passages",
    lorem: "Unusable for fiction prompts, reading comprehension, or typing drills",
  },
  {
    criterion: "Topic & Tone Control",
    ours: "6 tailored categories (Fiction, Science, Everyday, History, Warmup, Design)",
    lorem: "Single monotonous block regardless of product or editorial context",
  },
  {
    criterion: "Developer & Writer Export",
    ours: "One-click Plain Text & HTML <p> copy plus live word/sentence/char counters",
    lorem: "Usually plain text only without live sentence stats or saved favorites",
  },
] as const;

const FAQ = [
  {
    question: "How many paragraphs are in this random paragraph generator?",
    answer: `This free random paragraph generator includes ${PARAGRAPHS.length} original, non-duplicate English paragraphs evenly split across 6 categories (35 each): Creative & Fiction, Nature & Science, Everyday Life, History & Culture, Writing Warmup, and Design & Layout.`,
  },
  {
    question: "How long is each generated paragraph?",
    answer:
      "Every paragraph contains 3 to 5 complete sentences and roughly 60 to 83 words — the ideal medium length for creative story hooks, typing speed warmups, ESL reading passages, and realistic UI/editorial mockups.",
  },
  {
    question: "Can I generate 3 or 5 paragraphs at once and copy HTML <p> tags?",
    answer:
      "Yes. Choose 1, 3, or 5 Paragraphs in the Count selector, check the real-time word, sentence, and character counters, and click Copy Plain Text or Copy HTML <p> to paste clean markup directly into Figma, CMS drafts, or HTML templates.",
  },
  {
    question: "Why use real English random paragraphs instead of Lorem Ipsum?",
    answer:
      "Real English paragraphs mirror authentic word lengths, punctuation, and sentence cadence. Designers and stakeholders immediately spot cramped line heights, overflowing cards, and readability issues that pseudo-Latin Lorem Ipsum hides.",
  },
  {
    question: "Does the generator repeat paragraphs during my session?",
    answer:
      "No. Every draw pulls from a non-repeating deck and records recent results in your History tab until you have cycled through every paragraph in the selected category, then reshuffles automatically (or tap Reset Deck anytime).",
  },
  {
    question: "Are the paragraphs free to use with no sign-up or AI latency?",
    answer:
      "Yes. All paragraphs are stored locally in the browser for instant zero-latency generation with zero AI calls, zero sign-up, and local browser Favorites so you can bookmark useful passages anytime.",
  },
];

export default function RandomParagraphGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Paragraph Generator"
      heading={["Random Paragraph", "Generator"]}
      intro={`Generate ${PARAGRAPHS.length} original, fluent English paragraphs across 6 practical categories — draw 1, 3, or 5 at once with live word, sentence, and character counts, one-click Plain Text or HTML <p> copy, no-repeat history, and saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random paragraph generator draws from {PARAGRAPHS.length}{" "}
          original, zero-duplicate English paragraphs (3–5 sentences, ~60–83
          words each) across 6 categories: Creative &amp; Fiction, Nature &amp;
          Science, Everyday Life, History &amp; Culture, Writing Warmup, and
          Design &amp; Layout. Generate 1, 3, or 5 paragraphs instantly with
          real-time word/sentence/character counts, one-click Plain Text and
          HTML <code>&lt;p&gt;</code> copy, session history, and browser
          favorites.
        </>
      }
      related={[
        {
          href: "/case-converter",
          label: "Case Converter (Title, UPPER, camel & snake)",
        },
        {
          href: "/tip-calculator",
          label: "Tip & Bill Split Calculator",
        },
        {
          href: "/random-quote-generator",
          label: "Random Quote Generator",
        },
        {
          href: "/random-sentence-generator",
          label: "Random Sentence Generator",
        },
        {
          href: "/writing-topic-generator",
          label: "Writing Topic Generator",
        },
        {
          href: "/icebreaker-questions",
          label: "Icebreaker Questions",
        },
        {
          href: "/random-word-generator",
          label: "Random Word Generator",
        },
        {
          href: "/random-password-generator",
          label: "Random Password Generator",
        },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Random Paragraph Generator vs. Lorem Ipsum
          </SectionTitle>
          <p>
            Whether you are wireframing a landing page, running a classroom
            reading drill, or breaking writer&apos;s block, meaningful English
            paragraphs outperform scrambled Latin placeholder text on every
            practical metric:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-paragraph-comparison-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Use Case / Criterion</th>
                  <th className="py-2 pr-3 text-[var(--neon-cyan)]">
                    Random Paragraph Generator
                  </th>
                  <th className="py-2">Traditional Lorem Ipsum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.criterion}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">
                      {row.ours}
                    </td>
                    <td className="py-2.5 text-[var(--text-muted)]">
                      {row.lorem}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Paragraph category quick-reference table
          </SectionTitle>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-paragraph-category-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Count</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2">Tone</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {PARAGRAPH_CATEGORIES.map((cat) => {
                  const items = PARAGRAPHS.filter((p) => p.category === cat.id);
                  return (
                    <tr key={cat.id}>
                      <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {cat.emoji} {cat.label}
                      </td>
                      <td className="py-2 pr-3 tabular-nums">{items.length}</td>
                      <td className="py-2 pr-3">{cat.bestFor}</td>
                      <td className="py-2 text-[var(--neon-cyan)] whitespace-nowrap">
                        {cat.tone}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>Sample paragraphs from each category</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PARAGRAPH_CATEGORIES.map((cat) => {
              const items = PARAGRAPHS.filter((p) => p.category === cat.id);
              const sample = items[0];
              return (
                <div
                  key={cat.id}
                  className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5 space-y-1.5"
                >
                  <p className="font-bold text-[var(--text-primary)]">
                    {cat.emoji} {cat.label} ({items.length})
                  </p>
                  <p className="text-xs text-[var(--neon-cyan)] font-semibold">
                    {sample.title} · {countWords(sample.text)} words
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {sample.text}
                  </p>
                </div>
              );
            })}
          </div>

          <SectionTitle>
            Best ways to use random paragraphs every day
          </SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Break writer&apos;s block in 60 seconds:</strong> Filter
              to <em>Creative &amp; Fiction</em>, generate 1 paragraph, and
              challenge yourself to write the very next scene without editing.
            </li>
            <li>
              <strong>Prototype real web &amp; Figma layouts:</strong> Choose{" "}
              <em>Design &amp; Layout</em>, switch to <strong>3</strong> or{" "}
              <strong>5 Paragraphs</strong>, and click{" "}
              <strong>Copy HTML &lt;p&gt;</strong> to test typography, line
              height, and responsive spacing with believable English copy.
            </li>
            <li>
              <strong>Run typing, dictation &amp; ESL reading drills:</strong>{" "}
              Use <em>Writing Warmup</em>, <em>Nature &amp; Science</em>, or{" "}
              <em>Everyday Life</em> passages alongside the live word counter to
              measure reading fluency and WPM accuracy.
            </li>
            <li>
              <strong>Build a reusable passage bank:</strong> Star your favorite
              paragraphs to keep them saved in local browser storage for lessons,
              design templates, or editorial style guides.
            </li>
          </ol>

          <SectionTitle>More writing &amp; daily inspiration tools</SectionTitle>
          <p>
            Need a single punchy opener instead of a full paragraph? Try our{" "}
            <Link
              prefetch={false}
              href="/random-sentence-generator"
              className={linkClass}
            >
              Random Sentence Generator
            </Link>{" "}
            or pull a timeless quotation from the{" "}
            <Link
              prefetch={false}
              href="/random-quote-generator"
              className={linkClass}
            >
              Random Quote Generator
            </Link>
            . Planning a workshop, classroom exercise, or team warmup? Pair a
            short passage with{" "}
            <Link
              prefetch={false}
              href="/writing-topic-generator"
              className={linkClass}
            >
              Writing Topic Generator
            </Link>{" "}
            or{" "}
            <Link
              prefetch={false}
              href="/icebreaker-questions"
              className={linkClass}
            >
              Icebreaker Questions
            </Link>
            , clean up capitalization or code casing in our{" "}
            <Link prefetch={false} href="/case-converter" className={linkClass}>
              Case Converter
            </Link>
            , split group meal checks with the{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , or browse every free generator on the{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topic Generator
            </Link>{" "}
            homepage.
          </p>
        </>
      }
    >
      <RandomParagraphGenerator />
    </GeneratorPageShell>
  );
}

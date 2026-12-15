import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomQuoteGenerator from "@/components/generators/RandomQuoteGenerator";
import {
  QUOTES,
  QUOTE_CATEGORIES,
  formatQuoteAttribution,
  quoteOfTheDayIndexForDate,
} from "@/data/quotes";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

// Hourly ISR so the server-rendered "Quote of the Day" (UTC) stays current for crawlers.
export const revalidate = 3600;

const PATH = "/random-quote-generator";
const UPDATED = "2026-12-13";
const TITLE = "Random Quote Generator — 216+ Famous Quotes & Daily Pick";
const DESCRIPTION =
  "Free random quote generator with 216+ famous quotes across 6 topics, Quote of the Day, 5-quote draws, favorites & 1-click copy. No signup.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free random quote generator with 216+ famous quotes across 6 categories, Quote of the Day, 5-quote batch draws and one-click copy",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random quote generator",
    "quote generator",
    "quote of the day",
    "random inspirational quote",
    "stoic quote generator",
    "famous quotes generator",
    "motivational quotes generator",
    "classic literature quotes",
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
    question: "How many quotes and categories are in this random quote generator?",
    answer: `This free random quote generator includes ${QUOTES.length} curated, accurately attributed quotes across 6 categories: Motivation & Success, Stoic & Philosophy, Creativity & Art, Leadership & Wisdom, Love & Friendship, and Classic Literature.`,
  },
  {
    question: "How does the Quote of the Day work?",
    answer:
      "The Quote of the Day card selects one verified quote deterministically from the calendar date, so everyone visiting on the same day sees the same daily quote — ideal for morning routines, team standups, classrooms, and journals.",
  },
  {
    question: "Can I generate 5 random quotes at once?",
    answer:
      "Yes. Switch the Draw toggle from 1 Quote to 5 Quotes, pick any category (or All), and click Copy All 5 to copy all five quotes with full author attributions in one click.",
  },
  {
    question: "Does the generator repeat quotes when I draw again?",
    answer:
      "No. Each draw pulls from a session no-repeat deck and tracks your recent draws in the History tab until every quote in the active category has appeared, then reshuffles automatically (or click Reset Deck anytime).",
  },
  {
    question: "Can I save my favorite quotes for later?",
    answer:
      "Yes. Tap Favorite on any quote (including the Quote of the Day) to store it locally in your browser's Favorites tab, where you can review or copy your entire saved list anytime with zero account required.",
  },
  {
    question: "Are the quote attributions accurate and free to use?",
    answer:
      "Every quote in the collection is vetted for accurate historical and literary attribution, including the author and original work where applicable. The generator runs 100% client-side with zero sign-up and zero AI latency.",
  },
];

export default function RandomQuoteGeneratorPage() {
  const now = new Date();
  const utcDate = new Date(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const initialDailyIndex = quoteOfTheDayIndexForDate(utcDate);
  const initialDateLabel = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Quote Generator"
      heading={["Random Quote", "Generator"]}
      intro={`Draw verified, timeless wisdom from ${QUOTES.length} curated quotes across 6 categories — with a daily Quote of the Day, 5-quote batch draws, no-repeat history, browser favorites, and one-click copy with author attribution.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random quote generator features {QUOTES.length} curated,
          accurately attributed quotes across 6 categories (Motivation &amp;
          Success, Stoic &amp; Philosophy, Creativity &amp; Art, Leadership
          &amp; Wisdom, Love &amp; Friendship, and Classic Literature). Read
          today&apos;s deterministic Quote of the Day, draw 1 or 5 non-repeating
          quotes, save favorites in your browser, and copy with author
          attribution in one click.
        </>
      }
      related={[
        {
          href: "/random-bible-verse-generator",
          label: "Random Bible Verse Generator",
        },
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/icebreaker-questions", label: "Icebreaker Questions" },
        {
          href: "/random-paragraph-generator",
          label: "Random Paragraph Generator",
        },
        {
          href: "/random-password-generator",
          label: "Random Password Generator",
        },
        {
          href: "/random-website-generator",
          label: "Random Website Generator",
        },
        {
          href: "/random-aesthetic-generator",
          label: "Random Aesthetic Generator",
        },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Quote category quick-reference table</SectionTitle>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-quote-category-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2 pr-3">Tone</th>
                  <th className="py-2">Sample Authors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {QUOTE_CATEGORIES.map((cat) => {
                  const authors = Array.from(
                    new Set(
                      QUOTES.filter((q) => q.category === cat.id).map(
                        (q) => q.author,
                      ),
                    ),
                  )
                    .slice(0, 3)
                    .join(", ");
                  return (
                    <tr key={cat.id}>
                      <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {cat.emoji} {cat.label}
                      </td>
                      <td className="py-2 pr-3">{cat.bestFor}</td>
                      <td className="py-2 pr-3 text-[var(--neon-cyan)] whitespace-nowrap">
                        {cat.tone}
                      </td>
                      <td className="py-2">{authors}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>Featured quotes by category</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {QUOTE_CATEGORIES.map((cat) => {
              const items = QUOTES.filter((q) => q.category === cat.id);
              const samples = items.slice(0, 2);
              return (
                <div
                  key={cat.id}
                  className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5"
                >
                  <p className="font-bold text-[var(--text-primary)]">
                    {cat.emoji} {cat.label} ({items.length})
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {cat.blurb}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs sm:text-sm list-disc pl-4">
                    {samples.map((s) => (
                      <li key={s.id}>
                        &ldquo;{s.text}&rdquo; —{" "}
                        <strong className="text-[var(--text-primary)]">
                          {formatQuoteAttribution(s)}
                        </strong>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <SectionTitle>Ways to use a random quote each day</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              <strong>Morning journaling &amp; Stoic reflection:</strong> Start
              with the <em>Quote of the Day</em> or filter to{" "}
              <em>Stoic &amp; Philosophy</em> to write a 3-sentence reflection
              before opening your inbox.
            </li>
            <li>
              <strong>Presentations, newsletters &amp; social posts:</strong>{" "}
              Switch to <strong>5 Quotes</strong> mode in{" "}
              <em>Motivation &amp; Success</em> or{" "}
              <em>Leadership &amp; Wisdom</em> to compare options fast and copy
              with accurate author attribution.
            </li>
            <li>
              <strong>Meetings, classrooms &amp; creative warm-ups:</strong>{" "}
              Pair a quote with our{" "}
              <Link
                prefetch={false}
                href="/question-of-the-day"
                className={linkClass}
              >
                Question of the Day
              </Link>{" "}
              or{" "}
              <Link
                prefetch={false}
                href="/icebreaker-questions"
                className={linkClass}
              >
                Icebreaker Questions
              </Link>{" "}
              to spark conversation in under two minutes.
            </li>
          </ol>

          <SectionTitle>More daily reflection &amp; creative tools</SectionTitle>
          <p>
            Looking for scripture to pair with daily wisdom? Try our{" "}
            <Link
              prefetch={false}
              href="/random-bible-verse-generator"
              className={linkClass}
            >
              Random Bible Verse Generator
            </Link>
            . Need a daily prompt for teams or classrooms? Open today&apos;s{" "}
            <Link
              prefetch={false}
              href="/question-of-the-day"
              className={linkClass}
            >
              Question of the Day
            </Link>{" "}
            or{" "}
            <Link
              prefetch={false}
              href="/icebreaker-questions"
              className={linkClass}
            >
              Icebreaker Questions
            </Link>
            . Building a moodboard, writing warmup, or creative caption? Pair a
            line from <em>Creativity &amp; Art</em> with our{" "}
            <Link
              prefetch={false}
              href="/random-paragraph-generator"
              className={linkClass}
            >
              Random Paragraph Generator
            </Link>{" "}
            or{" "}
            <Link
              prefetch={false}
              href="/random-aesthetic-generator"
              className={linkClass}
            >
              Random Aesthetic Generator
            </Link>{" "}
            or browse every free tool on the{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topic Generator
            </Link>{" "}
            homepage.
          </p>
        </>
      }
    >
      <RandomQuoteGenerator
        initialDailyIndex={initialDailyIndex}
        initialDateLabel={initialDateLabel}
      />
    </GeneratorPageShell>
  );
}

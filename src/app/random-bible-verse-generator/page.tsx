import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RandomBibleVerseGenerator from "@/components/generators/RandomBibleVerseGenerator";
import {
  BIBLE_VERSES,
  BIBLE_VERSE_CATEGORIES,
  formatVerseCitation,
  verseOfTheDayIndexForDate,
} from "@/data/bibleVerses";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

// Hourly ISR so the server-rendered "Verse of the Day" (UTC) stays current for crawlers.
export const revalidate = 3600;

const PATH = "/random-bible-verse-generator";
const UPDATED = "2026-12-13";
const TITLE = "Random Bible Verse Generator — Daily KJV Verses by Topic";
const DESCRIPTION =
  "Free random Bible verse generator with 196 public-domain KJV verses across 7 topics, Verse of the Day, 3-verse draws & 1-click copy. No signup.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free random Bible verse generator with 196 KJV scriptures across 7 topics, Verse of the Day, 3-verse draws and one-click copy",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random bible verse generator",
    "bible verse generator",
    "random kjv bible verse",
    "verse of the day kjv",
    "christmas bible verses kjv",
    "bible verses for peace and anxiety",
    "bible verses for strength and courage",
    "daily bible verse generator",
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
    question: "Which Bible translation does this random Bible verse generator use?",
    answer:
      "Every scripture in this generator is from the classic King James Version (KJV), which is 100% public domain and clearly cited with book, chapter, verse, and (KJV) notation (for example, Psalm 23:1-3 (KJV)).",
  },
  {
    question: "How many Bible verses and topics are included?",
    answer: `This free random Bible verse generator includes ${BIBLE_VERSES.length} curated, non-duplicate KJV verses across 7 topics: Peace & Anxiety, Hope & Encouragement, Strength & Courage, Love & Family, Christmas & Nativity, Wisdom & Guidance, and Gratitude & Joy.`,
  },
  {
    question: "How does the Verse of the Day work?",
    answer:
      "The Verse of the Day card picks one scripture deterministically from the calendar date, so everyone visiting on the same day sees the same daily KJV verse — ideal for family devotionals, Advent countdowns, church groups, and morning reflection.",
  },
  {
    question: "Can I draw 3 Bible verses at once for a devotional or card?",
    answer:
      "Yes. Toggle the Draw selector between 1 Verse and 3 Verses, filter by any topic (such as Christmas & Nativity or Peace & Anxiety), and click Copy All 3 to copy the full passages with citations in one click.",
  },
  {
    question: "Does the generator repeat verses when I draw again?",
    answer:
      "No. Each draw pulls from a session no-repeat deck and saves your recent draws in the History tab until you have seen every verse in the active topic, then reshuffles automatically (or you can click Reset Deck anytime).",
  },
  {
    question: "Is this random Bible verse generator free with no sign-up?",
    answer:
      "Yes — 100% free, instant in-browser scripture generation with zero sign-up, zero AI wait time, local browser favorites, and one-click copy with full KJV references.",
  },
];

export default function RandomBibleVerseGeneratorPage() {
  const now = new Date();
  const utcDate = new Date(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const initialDailyIndex = verseOfTheDayIndexForDate(utcDate);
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
      name="Random Bible Verse Generator"
      heading={["Random Bible Verse", "Generator"]}
      intro={`Draw encouraging, public-domain King James Version (KJV) scriptures from ${BIBLE_VERSES.length} curated verses across 7 topics — plus a daily Verse of the Day, 3-verse devotional draws, favorites, and one-click copy with citations.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random Bible verse generator offers {BIBLE_VERSES.length} classic public-domain King James Version
          (KJV) scriptures across 7 topics (Peace &amp; Anxiety, Hope &amp; Encouragement, Strength &amp; Courage, Love
          &amp; Family, Christmas &amp; Nativity, Wisdom &amp; Guidance, and Gratitude &amp; Joy). Read today&apos;s
          deterministic Verse of the Day, draw 1 or 3 non-repeating verses, save favorites, and copy with full chapter
          citations in one click.
        </>
      }
      related={[
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/random-quote-generator", label: "Random Quote Generator" },
        { href: "/icebreaker-questions", label: "Icebreaker Questions" },
        { href: "/christmas-name-generator", label: "Christmas Name Generator" },
        { href: "/journal-prompts", label: "Journal Prompt Generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Bible verse topic quick-reference table</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-bible-verse-category-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Topic</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2 pr-3">Tone</th>
                  <th className="py-2">Sample KJV References</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {BIBLE_VERSE_CATEGORIES.map((cat) => {
                  const samples = BIBLE_VERSES.filter((v) => v.category === cat.id)
                    .slice(0, 2)
                    .map((v) => formatVerseCitation(v))
                    .join(", ");
                  return (
                    <tr key={cat.id}>
                      <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {cat.emoji} {cat.label}
                      </td>
                      <td className="py-2 pr-3">{cat.bestFor}</td>
                      <td className="py-2 pr-3 text-[var(--neon-cyan)] whitespace-nowrap">{cat.tone}</td>
                      <td className="py-2">{samples}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>Featured KJV Bible verses by topic</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BIBLE_VERSE_CATEGORIES.map((cat) => {
              const items = BIBLE_VERSES.filter((v) => v.category === cat.id);
              const samples = items.slice(0, 2);
              return (
                <div key={cat.id} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5">
                  <p className="font-bold text-[var(--text-primary)]">
                    {cat.emoji} {cat.label} ({items.length})
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{cat.blurb}</p>
                  <ul className="mt-2 space-y-1.5 text-xs sm:text-sm list-disc pl-4">
                    {samples.map((s) => (
                      <li key={s.id}>
                        <strong className="text-[var(--text-primary)]">{formatVerseCitation(s)}:</strong> &ldquo;
                        {s.text}&rdquo;
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <SectionTitle>Ways to use a random Bible verse each day</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              <strong>Morning devotional ritual:</strong> Read the <em>Verse of the Day</em> aloud with coffee, or
              draw 3 verses from <em>Peace &amp; Anxiety</em> or <em>Wisdom &amp; Guidance</em> for journaling.
            </li>
            <li>
              <strong>Christmas cards &amp; Advent countdown:</strong> Filter to <em>Christmas &amp; Nativity</em> for
              classic KJV verses like Isaiah 9:6 and Luke 2:10-14 to write in holiday cards or read on Christmas Eve.
            </li>
            <li>
              <strong>Small groups &amp; family dinner:</strong> Pair a scripture with a conversation opener from our{" "}
              <Link prefetch={false} href="/question-of-the-day" className={linkClass}>
                Question of the Day
              </Link>{" "}
              or{" "}
              <Link prefetch={false} href="/icebreaker-questions" className={linkClass}>
                Icebreaker Questions
              </Link>{" "}
              to spark meaningful discussion.
            </li>
          </ol>

          <SectionTitle>More daily reflection &amp; holiday tools</SectionTitle>
          <p>
            Looking for a daily group prompt or timeless wisdom to pair with scripture? Try today&apos;s{" "}
            <Link prefetch={false} href="/question-of-the-day" className={linkClass}>
              Question of the Day
            </Link>
            , draw classic inspiration with our{" "}
            <Link prefetch={false} href="/random-quote-generator" className={linkClass}>
              Random Quote Generator
            </Link>
            , or warm up your church small group with{" "}
            <Link prefetch={false} href="/icebreaker-questions" className={linkClass}>
              Icebreaker Questions
            </Link>
            . Planning a December gathering? Add lighthearted fun with our{" "}
            <Link prefetch={false} href="/christmas-name-generator" className={linkClass}>
              Christmas Name Generator
            </Link>{" "}
            or explore all free generators on the{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topic Generator
            </Link>{" "}
            homepage.
          </p>
        </>
      }
    >
      <RandomBibleVerseGenerator
        initialDailyIndex={initialDailyIndex}
        initialDateLabel={initialDateLabel}
      />
    </GeneratorPageShell>
  );
}

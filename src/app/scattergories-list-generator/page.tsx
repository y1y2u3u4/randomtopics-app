import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import ScattergoriesGenerator from "@/components/generators/ScattergoriesGenerator";
import {
  CLASSIC_20_DIE_LETTERS,
  EXCLUDED_CLASSIC_LETTERS,
  SCATTERGORIES_DECKS,
  TOTAL_SCATTERGORIES_CATEGORIES,
} from "@/data/scattergories";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/scattergories-list-generator";
const UPDATED = "2026-12-13";
const TITLE = "Scattergories List Generator — Free Lists, Die & Timer";
const DESCRIPTION = `Free Scattergories list generator with ${TOTAL_SCATTERGORIES_CATEGORIES} categories in ${SCATTERGORIES_DECKS.length} themed decks, a 20-sided letter die, adjustable 3-minute timer, print sheets and share links.`;

const SOCIAL = generatorSocial({
  card: "random-letter-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Scattergories list generator with 20-sided letter die and countdown timer",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "scattergories list generator",
    "scattergories generator",
    "scattergories online",
    "scattergories categories",
    "scattergories letter generator",
    "20 sided letter die",
    "scattergories timer",
    "printable scattergories lists",
    "christmas scattergories",
    "party word game generator",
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
    question: "How does this Scattergories list generator work?",
    answer: `Pick a themed deck (or All Decks Mix), choose 6, 12 or 18 categories, roll the 20-sided letter die and start the countdown timer. Everyone writes one answer per category starting with the rolled letter. Press Share Link so every player sees the exact same list and letter on their phone, or Print Sheet for a clean 3-round paper handout.`,
  },
  {
    question: "Which letters are on the 20-sided Scattergories die?",
    answer: `The classic 20-sided letter die includes ${CLASSIC_20_DIE_LETTERS.join(", ")} and leaves out ${EXCLUDED_CLASSIC_LETTERS.join(", ")} because very few everyday words start with those six letters. You can switch to All 26 at any time for a harder round, and the die never repeats a letter until all letters in the bag have been rolled.`,
  },
  {
    question: "How long should a round of Scattergories be?",
    answer: "A standard 12-category round uses a 3-minute (180-second) timer. For faster party rounds or 6-category lists, try 1:00 or 1:30; for younger kids or 18-category marathon cards, use 3:00 or tap +15s to add extra time.",
  },
  {
    question: "How do you score Scattergories?",
    answer: "When the buzzer sounds, players read their answers aloud one category at a time. Any valid answer that nobody else wrote scores 1 point. If two or more players wrote the same answer, both cross it out for 0 points. Many groups award 2 points for creative alliteration (such as 'Super Santa' for letter S). Play 3 rounds and the highest total wins.",
  },
  {
    question: "Can we play Scattergories on Zoom or over group chat?",
    answer: "Yes. Click Share Link to copy a URL that locks in the exact category list, deck and starting letter, or click Copy List to paste the numbered categories straight into Zoom chat, Slack, WhatsApp or iMessage. Turn on Type Answers to fill out your card right in the browser.",
  },
  {
    question: "Are there Christmas, holiday and kid-friendly decks?",
    answer: `Yes. The generator includes ${SCATTERGORIES_DECKS.length} curated decks: Classic Party, Christmas & New Year, Family & Kids, Pop Culture & Movies, Food & Travel, Game Night (Adults, brand-safe PG-13) and Work & Icebreaker — ${TOTAL_SCATTERGORIES_CATEGORIES} original categories total.`,
  },
  {
    question: "Can I print Scattergories lists and answer sheets?",
    answer: "Yes. Press Print Sheet to open a clean black-and-white 3-round Scattergories sheet with your chosen categories, the current letter in Round 1, blank spaces for Rounds 2 and 3, and a score row at the bottom.",
  },
  {
    question: "Is this Scattergories generator free and private?",
    answer: "Yes — 100% free with no account, no app download and no AI wait time. Lists, dice rolls and typed answers stay locally in your browser.",
  },
];

export default function ScattergoriesListGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Scattergories List Generator"
      heading={["Scattergories", "List Generator"]}
      intro={`Instant 6, 12 or 18-category game cards across ${SCATTERGORIES_DECKS.length} themed decks (${TOTAL_SCATTERGORIES_CATEGORIES} prompts), a no-repeat 20-sided letter die, adjustable countdown timer, printable 3-round sheets and shareable links — free, no sign-up.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free Scattergories list generator builds instant 6, 12 or 18-category cards from{" "}
          {TOTAL_SCATTERGORIES_CATEGORIES} curated prompts across {SCATTERGORIES_DECKS.length} themed decks (including
          Classic Party, Christmas &amp; New Year, Family &amp; Kids and Work Icebreakers). It pairs every card with a
          no-repeat 20-sided letter die (skipping Q, U, V, X, Y, Z, with an All-26 option), an adjustable 1–3 minute
          buzzer timer, an optional in-browser answer sheet, 3-round printable pages and one-click share links.
        </>
      }
      related={[
        { href: "/christmas-name-generator", label: "Christmas name generator" },
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/decision-maker", label: "Decision maker" },
        { href: "/heads-or-tails", label: "Heads or tails coin flip" },
        { href: "/random-category-generator", label: "Random category generator" },
        { href: "/random-letter-generator", label: "Random letter generator" },
        { href: "/random-word-generator", label: "Random word generator" },
        { href: "/charades-generator", label: "Charades party generator" },
        { href: "/charades", label: "Charades generator" },
        { href: "/pictionary-word-generator", label: "Pictionary word generator" },
        { href: "/trivia-questions", label: "Trivia questions" },
        { href: "/would-you-rather", label: "Would You Rather" },
      ]}
      content={
        <>
          <SectionTitle>How to play Scattergories online or at a party</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              <strong>Pick a deck and list size:</strong> Classic 12-item cards work best for 3-minute rounds, while 6-item
              cards are great for quick warm-ups or Zoom breaks.
            </li>
            <li>
              <strong>Share or print the card:</strong> Tap <em>Share Link</em> so everyone sees the exact same list on
              their phone, or press <em>Print Sheet</em> for a 3-round paper handout.
            </li>
            <li>
              <strong>Roll the 20-sided letter die &amp; start the timer:</strong> Every player writes one answer per
              category that starts with the rolled letter before the buzzer sounds.
            </li>
            <li>
              <strong>Read aloud &amp; tally points:</strong> Unique answers score 1 point; duplicate answers cancel out
              for 0 points. Roll a fresh letter for Round 2 and Round 3!
            </li>
          </ol>

          <SectionTitle>Scattergories scoring &amp; rules quick reference</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Situation</th>
                  <th className="py-2 pr-3">Points</th>
                  <th className="py-2">House-rule note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">Unique valid answer</td>
                  <td className="py-2 pr-3 text-[var(--neon-cyan)] font-semibold">+1 pt</td>
                  <td className="py-2">Must start with the rolled letter (articles &ldquo;A&rdquo;, &ldquo;An&rdquo;, &ldquo;The&rdquo; are usually ignored).</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">Alliteration bonus</td>
                  <td className="py-2 pr-3 text-[var(--neon-cyan)] font-semibold">+2 pts</td>
                  <td className="py-2">Optional rule: two or more words starting with the letter (e.g., &ldquo;Spicy Salsa&rdquo; for S).</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">Duplicate answer</td>
                  <td className="py-2 pr-3">0 pts</td>
                  <td className="py-2">If two or more players write the same answer, every player with that answer crosses it out.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">Blank or wrong letter</td>
                  <td className="py-2 pr-3">0 pts</td>
                  <td className="py-2">Leaving a line empty carries no penalty beyond missing the point.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">Challenged answer</td>
                  <td className="py-2 pr-3">Group vote</td>
                  <td className="py-2">Creative stretch? Put it to a quick thumbs-up/thumbs-down vote; majority decides.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <SectionTitle>{SCATTERGORIES_DECKS.length} themed category decks ({TOTAL_SCATTERGORIES_CATEGORIES} prompts)</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Deck</th>
                  <th className="py-2 pr-3">Prompts</th>
                  <th className="py-2">Best for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {SCATTERGORIES_DECKS.map((deck) => (
                  <tr key={deck.id}>
                    <td className="py-2 pr-3 font-medium text-[var(--text-primary)] whitespace-nowrap">
                      {deck.emoji} {deck.label}
                    </td>
                    <td className="py-2 pr-3 tabular-nums">{deck.categories.length}</td>
                    <td className="py-2">{deck.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Why the classic die has 20 letters</SectionTitle>
          <p>
            Official Scattergories uses a 20-sided icosahedron die featuring{" "}
            <strong className="text-[var(--text-primary)]">{CLASSIC_20_DIE_LETTERS.join(", ")}</strong>. It drops{" "}
            <strong className="text-[var(--text-primary)]">{EXCLUDED_CLASSIC_LETTERS.join(", ")}</strong> so players
            aren&apos;t stuck trying to invent a breakfast food or capital city starting with X. Want extra chaos? Toggle{" "}
            <em>All 26</em> right on the die card above — or use our standalone{" "}
            <Link prefetch={false} href="/random-letter-generator" className={linkClass}>
              random letter generator
            </Link>{" "}
            and{" "}
            <Link prefetch={false} href="/random-category-generator" className={linkClass}>
              random category generator
            </Link>{" "}
            for custom classroom drills.
          </p>

          <SectionTitle>More party &amp; word games for game night</SectionTitle>
          <p>
            Keep the party rolling after three rounds: act out clues with the{" "}
            <Link prefetch={false} href="/charades" className={linkClass}>
              charades generator
            </Link>
            , sketch fast with the{" "}
            <Link prefetch={false} href="/pictionary-word-generator" className={linkClass}>
              Pictionary word generator
            </Link>
            , host a pub-style quiz from{" "}
            <Link prefetch={false} href="/trivia-questions" className={linkClass}>
              trivia questions
            </Link>
            , or warm up a crowd with{" "}
            <Link prefetch={false} href="/random-word-generator" className={linkClass}>
              random words
            </Link>
            ,{" "}
            <Link prefetch={false} href="/would-you-rather" className={linkClass}>
              Would You Rather
            </Link>
            , or hand out festive holiday nicknames with our{" "}
            <Link prefetch={false} href="/christmas-name-generator" className={linkClass}>
              Christmas name generator
            </Link>
            .
          </p>
        </>
      }
    >
      <ScattergoriesGenerator />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-4 print:hidden">
        <p className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <b className="text-[var(--text-secondary)]">Unofficial fan-made word-game tool.</b> Free category list
          generator, letter die and timer for parties, classrooms and family game nights. Not affiliated with or
          endorsed by Hasbro or Scattergories.
        </p>
      </div>
    </GeneratorPageShell>
  );
}

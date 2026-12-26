import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import NewYearTriviaGenerator from "@/components/generators/NewYearTriviaGenerator";
import {
  NEW_YEAR_TRIVIA_CATEGORIES,
  NEW_YEAR_TRIVIA_QUESTIONS,
} from "@/data/newYearTrivia";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/new-year-trivia-generator";
const COUNT = NEW_YEAR_TRIVIA_QUESTIONS.length;
const TITLE = "New Year Trivia Generator: 120 Free NYE Questions (2027)";
const DESCRIPTION =
  "Free New Year trivia generator with 120 original questions & answers. Filter by difficulty or topic, run Party Host mode with timer, score teams & print.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "new year trivia generator",
    "random new year trivia generator",
    "new years eve trivia generator",
    "new year trivia questions 2027",
    "printable new year trivia cards",
    "new years eve party trivia game",
    "new year traditions trivia",
    "new year quiz generator",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const PARTY_FORMATS = [
  {
    name: "Quick 5-Question Countdown",
    group: "Solo or 2–6 Players",
    how: "Set Draw Size to 5 Questions in Mixed mode and play a brisk warm-up round at 11:30 p.m. while snacks and drinks are served.",
  },
  {
    name: "Team A vs Team B Host Showdown",
    group: "Living Room / Office Party",
    how: "Switch to Party Host mode, enable the 30-second countdown timer, draw 10 questions per round (Easy → Medium → Hard), and track live team scores.",
  },
  {
    name: "Family & Classroom Table Cards",
    group: "Mixed Ages & Students",
    how: "Filter to Easy difficulty with Choices (A–D) turned on, then press Print Quiz Cards to hand out paper sheets while keeping the Answer Key on page 2.",
  },
  {
    name: "Themed Speed Rounds",
    group: "Trivia Buffs",
    how: "Run four 5-question specialty rounds—Traditions, History, World & Pop Culture, and Fun Facts—using the Reset Pool button only after you finish all 120.",
  },
];

const FAQ = [
  {
    question: "How does the New Year Trivia Generator work?",
    answer: `Choose Solo Play or Party Host mode, filter by difficulty (All, Easy, Medium, Hard) and category (Mixed, Traditions, History, World, Fun Facts), pick 1, 5, or 10 questions, and click Shuffle New Questions. Every question is drawn from ${COUNT} original, fact-checked prompts with zero repeats until you finish the filtered deck.`,
  },
  {
    question: "What is the difference between Solo Play and Party Host mode?",
    answer:
      "Solo Play lets you click A–D multiple-choice answers directly with instant right/wrong feedback, explanations, and a personal score and streak counter. Party Host mode hides answers by default and adds an editable Team A vs Team B scoreboard (expandable up to 4 teams) plus an optional 15s–60s countdown timer.",
  },
  {
    question: "Can I print New Year trivia cards with a separate answer key?",
    answer:
      "Yes. Click Print Quiz Cards under your generated round. The print layout hides menus, buttons, and ads, formats clean numbered player cards on the first page, and automatically isolates the Host Answer Key with explanations on a separate page. You can also copy plain text or download a .txt sheet.",
  },
  {
    question: "Do generated New Year trivia questions repeat during a party?",
    answer: `Never within a deck cycle. The generator tracks every question ID you have drawn across all ${COUNT} prompts and displays how many unseen questions remain in your active filter. Once a filtered pool is exhausted, it cleanly reshuffles with no duplicates inside any round.`,
  },
  {
    question: "Are these New Year trivia questions safe for families and classrooms?",
    answer: `Yes. All ${COUNT} questions focus on global New Year traditions, calendar and Times Square history, classic movies, music, science, and resolution psychology—with zero adult, political, or financial content.`,
  },
  {
    question: "What other 2027 New Year games pair well with this trivia generator?",
    answer:
      "Between rounds, seal fun forecasts in our 2027 Prediction Generator, build a goal grid with the 2027 Bingo Card Template, roll midnight goals with the New Year's Resolution Generator, or play our 120-question New Year's Eve Trivia deck.",
  },
];

export default function NewYearTriviaGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="New Year Trivia Generator"
      heading={["New Year Trivia", "Generator"]}
      intro={`Generate 1, 5, or 10 original New Year trivia questions from ${COUNT} hand-crafted prompts across Traditions, History, World & Fun Facts—with Solo Play, Party Host team scoreboard, timer & printable cards.`}
      description={DESCRIPTION}
      updated="2026-12-27"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          A free, zero-AI <strong>New Year trivia generator</strong> powered by{" "}
          <strong>{COUNT} original questions and answers</strong> across 4
          categories (Traditions, History, World &amp; Pop Culture, Fun Facts)
          and 3 difficulty tiers (Easy, Medium, Hard). Draw 1, 5, or 10
          no-repeat questions, switch between Solo Play and Party Host mode
          (Team A vs Team B scoreboard + optional countdown timer), copy to
          clipboard, or print clean quiz cards with a separate answer key.
        </>
      }
      related={[
        { href: "/2027-prediction-generator", label: "2027 prediction generator" },
        { href: "/2027-bingo-card", label: "2027 bingo card template" },
        {
          href: "/new-years-resolution-generator",
          label: "New Year's resolution generator",
        },
        { href: "/trivia-questions/new-year", label: "New Year's Eve trivia deck" },
        { href: "/trivia-questions", label: "All trivia questions" },
        {
          href: "/would-you-rather/new-year",
          label: "New Year's Eve would you rather",
        },
        {
          href: "/question-of-the-day/new-year",
          label: "New Year question of the day",
        },
        { href: "/random-team-generator", label: "Random team generator" },
      ]}
      content={
        <>
          <SectionTitle>
            How to run a New Year&apos;s Eve trivia round in 60 seconds
          </SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Pick Solo Play or Party Host.</strong> Use{" "}
              <strong>Solo Play</strong> to test your own knowledge with
              interactive A–D choices and streaks, or switch to{" "}
              <strong>Party Host</strong> to keep answers hidden while managing
              the Team A vs Team B scoreboard and countdown timer.
            </li>
            <li>
              <strong>Filter by category and difficulty.</strong> Choose{" "}
              <strong>Mixed</strong> for a balanced party blend across all four
              topics, or focus on <strong>Traditions</strong>,{" "}
              <strong>History</strong>, <strong>World</strong>, or{" "}
              <strong>Fun Facts</strong> at Easy, Medium, or Hard difficulty.
            </li>
            <li>
              <strong>Draw 1, 5, or 10 with zero repeats.</strong> Press{" "}
              <strong>Shuffle New Questions</strong> to deal a fresh batch—the
              generator remembers every question already shown so rounds never
              loop back to earlier answers.
            </li>
            <li>
              <strong>Copy, download, or print quiz cards.</strong> Paste
              spoiler-free questions into a group chat, download a{" "}
              <code>.txt</code> host sheet, or press{" "}
              <strong>Print Quiz Cards</strong> for clean paper sheets with the
              Answer Key isolated on its own page.
            </li>
          </ol>

          <SectionTitle>
            4 ways to play New Year Trivia at a party or classroom
          </SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]">
                  <th className="py-2 pr-3">Format</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2">How to run it</th>
                </tr>
              </thead>
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                {PARTY_FORMATS.map((f) => (
                  <tr key={f.name}>
                    <td className="font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {f.name}
                    </td>
                    <td className="whitespace-nowrap">{f.group}</td>
                    <td>{f.how}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Browse all {COUNT} original New Year trivia questions by topic
          </SectionTitle>
          <p>
            Every question in the generator is written and fact-checked in-house
            so there is zero AI lag or stale record trivia. Tap any question
            below to peek at the answer and fact note without spoiling the rest.
          </p>
          <div className="space-y-6 pt-2">
            {NEW_YEAR_TRIVIA_CATEGORIES.map((cat) => {
              const catQuestions = NEW_YEAR_TRIVIA_QUESTIONS.filter(
                (q) => q.category === cat.id,
              );
              return (
                <div key={cat.id} className="space-y-2">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    <span aria-hidden="true" className="mr-1.5">
                      {cat.emoji}
                    </span>
                    {cat.fullTitle} ({catQuestions.length} questions)
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {cat.description}
                  </p>
                  <div className="space-y-1.5">
                    {catQuestions.map((q, idx) => (
                      <details
                        key={q.id}
                        className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm"
                      >
                        <summary className="cursor-pointer font-medium text-[var(--text-primary)]">
                          <span className="text-xs uppercase tracking-wide text-[var(--neon-cyan)] mr-2">
                            {idx + 1}. {q.difficulty}
                          </span>
                          {q.question}
                        </summary>
                        <p className="mt-2 text-xs sm:text-sm text-emerald-300 font-semibold">
                          Answer: {q.answer}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          {q.explanation}
                        </p>
                      </details>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <SectionTitle>Keep the 2027 countdown going</SectionTitle>
          <p>
            Want more zero-prep New Year&apos;s Eve games for your party? Seal a
            midnight time capsule with our{" "}
            <Link
              prefetch={false}
              href="/2027-prediction-generator"
              className={linkClass}
            >
              2027 prediction generator
            </Link>
            , build a custom goal grid on the{" "}
            <Link
              prefetch={false}
              href="/2027-bingo-card"
              className={linkClass}
            >
              2027 bingo card template
            </Link>
            , or roll realistic and funny goals in the{" "}
            <Link
              prefetch={false}
              href="/new-years-resolution-generator"
              className={linkClass}
            >
              New Year&apos;s resolution generator
            </Link>
            . Need even more quiz questions? Explore our companion{" "}
            <Link
              prefetch={false}
              href="/trivia-questions/new-year"
              className={linkClass}
            >
              New Year&apos;s Eve trivia deck
            </Link>
            , browse all ten year-round categories on{" "}
            <Link
              prefetch={false}
              href="/trivia-questions"
              className={linkClass}
            >
              trivia questions
            </Link>
            , split guests evenly with the{" "}
            <Link
              prefetch={false}
              href="/random-team-generator"
              className={linkClass}
            >
              random team generator
            </Link>
            , or debate{" "}
            <Link
              prefetch={false}
              href="/would-you-rather/new-year"
              className={linkClass}
            >
              New Year&apos;s Eve would you rather
            </Link>
            .
          </p>
        </>
      }
    >
      <NewYearTriviaGenerator />
    </GeneratorPageShell>
  );
}

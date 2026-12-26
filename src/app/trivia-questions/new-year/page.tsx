import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import TriviaGame from "@/components/trivia/TriviaGame";
import { TriviaHero, TriviaList } from "@/components/trivia/TriviaExtras";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { DIFFICULTIES, TRIVIA_BANKS } from "@/lib/trivia";

const PATH = "/trivia-questions/new-year";
const BANK = TRIVIA_BANKS["new-year"];
const COUNT = BANK.length;
const TITLE = "New Year's Eve Trivia Questions & Answers (2026–2027)";
const DESCRIPTION = `${COUNT} New Year's Eve trivia questions and answers: global traditions, Times Square, songs & history. Multiple choice, host timer & printable quiz sheet.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "new years eve trivia",
    "new years eve trivia questions and answers",
    "new year trivia",
    "new year trivia questions",
    "printable new years eve trivia",
    "new years trivia quiz",
    "new year traditions trivia",
    "new years eve party game",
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
};

const LEVEL = {
  easy: "🎆 Easy New Year's Eve trivia",
  medium: "🥂 Medium New Year's Eve trivia",
  hard: "🕰️ Hard New Year's Eve trivia",
} as const;
const LIST = DIFFICULTIES.map((d) => ({
  id: d,
  title: LEVEL[d],
  questions: BANK.filter((q) => q.difficulty === d),
}));

const FAQ = [
  {
    question: "What topics do these New Year's Eve trivia questions cover?",
    answer: "Times Square ball drop history, midnight traditions from Spain, Japan, Scotland, Brazil, Denmark and Greece, calendar and leap-year history, classic New Year songs and movies, lucky holiday foods, fireworks chemistry and New Year's resolutions.",
  },
  {
    question: "Can I print a New Year's Eve trivia quiz sheet with a separate answer key?",
    answer: "Yes. Click Print Quiz Sheet + Answer Key above or beside the full list. The print layout hides menus and ads, outputs clean numbered questions with write-in lines on the first pages, and puts the complete Host Answer Key on a separate page.",
  },
  {
    question: "How do I host a New Year's Eve trivia game at a party?",
    answer: "Open Host mode to display each question full screen with a countdown timer (10 to 90 seconds, or off) and a scoreboard for 2 to 8 teams. Run an Easy warm-up round, a Medium round before 11 p.m., and a Hard final right before the midnight countdown.",
  },
  {
    question: "Are these New Year's trivia questions family-friendly and kid-safe?",
    answer: "Yes. Every question is clean for mixed family tables, office parties and classrooms returning in January. Switch on Easy difficulty with Choices enabled for younger players.",
  },
  {
    question: "Do questions repeat during a game?",
    answer: `Never within a game. The generator tracks every question you have drawn across all ${COUNT} prompts and tells you when a filtered round is finished so you can start a fresh game.`,
  },
  {
    question: "What other New Year's Eve games pair well with trivia?",
    answer: "Try New Year's Eve Would You Rather for quick midnight debates, roll realistic or funny goals with the New Year's Resolution Generator, or warm up with the New Year Question of the Day.",
  },
];

export default function NewYearTriviaPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="New Year's Eve Trivia"
      heading={["New Year's Eve", "Trivia"]}
      intro={`${COUNT} New Year's Eve trivia questions and answers. Play multiple choice, host a timed team quiz, or print a clean quiz sheet with a separate answer key.`}
      description={DESCRIPTION}
      updated="2026-12-07"
      faq={FAQ}
      related={[
        { href: "/2027-bingo-card", label: "2027 bingo card template" },
        { href: "/2027-prediction-generator", label: "2027 prediction generator" },
        { href: "/new-year-trivia-generator", label: "New Year trivia generator" },
        { href: "/would-you-rather/new-year", label: "New Year's Eve would you rather" },
        { href: "/new-years-resolution-generator", label: "New Year's resolution generator" },
        { href: "/question-of-the-day/new-year", label: "New Year question of the day" },
        { href: "/trivia-questions/christmas", label: "Christmas trivia" },
        { href: "/would-you-rather/christmas", label: "Christmas would you rather" },
        { href: "/trivia-questions", label: "All trivia questions" },
        { href: "/random-team-generator", label: "Random team generator" },
      ]}
      afterTool={
        <>
          <TriviaHero
            src="/art/trivia/new-year-hero.jpg"
            alt="Illustrated New Year's Eve midnight clock, fireworks, confetti and trivia question cards beside a team scoreboard"
            variant="new-year"
          />
          <TriviaList
            heading={`All ${COUNT} New Year's Eve Trivia Questions and Answers`}
            intro="Sorted from easy to hard. Tap a question to reveal the answer and the story behind it, or print a clean quiz sheet with a separate answer key."
            groups={LIST}
          />
        </>
      }
      inShort={
        <>
          These {COUNT} New Year&apos;s Eve trivia questions cover global midnight traditions, Times Square history, calendars, music, films,
          lucky foods and resolutions, each with an answer and a one-line explanation. Play interactively with multiple choice and host mode, or
          print a clean quiz sheet with the answer key isolated on its own page.
        </>
      }
      content={
        <>
          <SectionTitle>A ready-to-run New Year&apos;s Eve quiz (on screen or on paper)</SectionTitle>
          <p>
            Instead of scrolling through a cluttered article while trying not to flash the answers, start playing in the first screen: press{" "}
            <strong>Next question</strong>, choose <strong>Choices</strong> (four shuffled options) or <strong>Open</strong> answer, then reveal
            the explanation when your group locks in. Hosting a living-room party or office countdown? Open <strong>Host mode</strong> for a full-screen
            timer and 2–8 team scoreboard, or click <strong>Print Quiz Sheet + Answer Key</strong> to hand out clean paper sheets while keeping every
            answer on a separate host page.
          </p>

          <SectionTitle>What&apos;s inside the {COUNT}-question deck</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Global midnight traditions:</strong> Spain&apos;s 12 grapes at Puerta del Sol, Japan&apos;s 108 Joya no Kane temple bells and toshikoshi soba, Scotland&apos;s Hogmanay first-footing, Denmark&apos;s smashed plates and Brazil&apos;s seven ocean waves.</li>
            <li><strong>Times Square &amp; iconic countdowns:</strong> the 1907 iron-and-wood ball, Waterford crystal triangles, Sydney Harbour Bridge, Big Ben and the Vienna New Year&apos;s Concert.</li>
            <li><strong>Calendar &amp; time-zone history:</strong> Julius Caesar&apos;s 45 BCE reform, Pope Gregory XIII, Janus, leap-year century rules, Kiribati&apos;s UTC+14 and Baker Island&apos;s UTC-12.</li>
            <li><strong>Songs, movies &amp; pop culture:</strong> Robert Burns&apos;s &quot;Auld Lang Syne&quot;, ABBA, U2, Taylor Swift, <em>When Harry Met Sally</em>, <em>The Apartment</em>, <em>Trading Places</em> and Germany&apos;s <em>Dinner for One</em>.</li>
            <li><strong>Lucky foods, fireworks &amp; resolutions:</strong> Hoppin&apos; John and collard greens, Italian lentils, Greek Vasilopita, Dutch oliebollen, strontium and copper fireworks chemistry, and ancient Babylonian promises.</li>
          </ul>

          <SectionTitle>How to pace a midnight trivia night</SectionTitle>
          <p>
            Split into teams with the <Link prefetch={false} href="/random-team-generator" className={linkClass}>random team generator</Link>, set
            the Host mode timer to 20 seconds for Easy, 30 seconds for Medium and 40 seconds for Hard, and play three ten-question rounds leading up
            to midnight. Between rounds, debate a few{" "}
            <Link prefetch={false} href="/would-you-rather/new-year" className={linkClass}>New Year&apos;s Eve would you rather</Link> dilemmas,
            draw a midnight goal with the{" "}
            <Link prefetch={false} href="/new-years-resolution-generator" className={linkClass}>New Year&apos;s resolution generator</Link>, build a{" "}
            <Link prefetch={false} href="/2027-bingo-card" className={linkClass}>2027 bingo card</Link> with friends, seal a{" "}
            <Link prefetch={false} href="/2027-prediction-generator" className={linkClass}>2027 prediction generator</Link> time capsule, or open
            today&apos;s <Link prefetch={false} href="/question-of-the-day/new-year" className={linkClass}>New Year question of the day</Link>. Still
            in the holiday stretch between December 25 and January 1? Pair this deck with{" "}
            <Link prefetch={false} href="/trivia-questions/christmas" className={linkClass}>Christmas trivia</Link> and{" "}
            <Link prefetch={false} href="/would-you-rather/christmas" className={linkClass}>Christmas would you rather</Link>, or browse all ten
            year-round categories on <Link prefetch={false} href="/trivia-questions" className={linkClass}>trivia questions</Link>.
          </p>
        </>
      }
    >
      <TriviaGame bank="new-year" seed={20270101} />
    </GeneratorPageShell>
  );
}

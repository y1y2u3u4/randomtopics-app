/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import PartyGenerator from "@/components/PartyGenerator";
import QuestionBank from "@/components/QuestionBank";
import PartyGameLinks from "@/components/PartyGameLinks";
import { PartyIllustration } from "@/components/CategoryIllustration";
import FaqSchema from "@/components/FaqSchema";
import KidsVersionSwitch from "@/components/KidsVersionSwitch";
import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";
import { hreflangAlternates } from "@/i18n/config";
import { WOULD_YOU_RATHER } from "@/data/partyQuestions";
import KeepPlaying from "@/components/KeepPlaying";
import NextListLink from "@/components/NextListLink";
import HostPassEntry from "@/components/host/HostPassEntry";
import TryNext from "@/components/TryNext";
import ToolSidebar, { TOOL_DESKTOP_SHELL_CLASS } from "@/components/ToolSidebar";

// Old title (rollback, 2026-12-03 G-19, 54 chars): "Would You Rather Generator: 60+ Clean Questions (Free)"
// Old desc  (rollback, 2026-12-03 G-19, 144 chars): "Generate 60+ clean Would You Rather questions with a no-repeat deck. One click per dilemma for parties, road trips & classrooms. Free, no signup."
const TITLE = "Would You Rather Generator: 60+ Free Questions (1-Click)";
const DESCRIPTION =
  "Play 60+ clean Would You Rather questions in 1 click—no-repeat deck for parties, couples, kids, classrooms & road trips. Printable, free, no login.";

export const metadata: Metadata = withSocial({
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "would you rather questions",
    "would you rather generator",
    "would you rather game",
    "would you rather questions for adults",
    "hard would you rather",
    "funny would you rather",
  ],
  alternates: { canonical: "/would-you-rather", languages: hreflangAlternates("/would-you-rather") },
});

const FAQ_ITEMS = [
  {
    question: "What is the Would You Rather game?",
    answer:
      "Would You Rather is a conversation game where players choose between two options — often equally appealing, equally awful, or hilariously absurd — and defend their choice. The fun isn't the pick itself; it's the reasoning and the arguments that follow.",
  },
  {
    question: "How do you play Would You Rather?",
    answer:
      "Generate a question, have everyone answer (no 'neither' allowed!), then let each person defend their choice in a sentence or two. In groups, vote first and make the minority defend their side — instant friendly debate.",
  },
  {
    question: "Are these Would You Rather questions clean?",
    answer:
      "Yes — every question in this deck is party-safe and appropriate for mixed company, classrooms, and family game nights. No adult themes.",
  },
  {
    question: "Can teachers use this in the classroom?",
    answer:
      "Absolutely. Would You Rather works as a bell-ringer, a persuasive writing warm-up (pick a side, defend it in one paragraph), and an ESL speaking exercise. The no-repeat deck means you can run it daily without duplicates.",
  },
  {
    question: "How is this different from your other generators?",
    answer:
      "This is a dedicated deck of 60+ curated either/or dilemmas with no-repeat cycling. For open-ended prompts, try the random question generator; for arguable propositions with pro/con points, use the debate or argument generators.",
  },
  {
    question: "Can I spin random Would You Rather questions in 1 click with no login?",
    answer:
      "Yes. Click the button at the top of the page to draw an instant clean Would You Rather dilemma from our 60+ no-repeat deck, copy or share any question in one tap, or print the whole deck—100% free with no login or signup.",
  },
  {
    question: "Do you have Would You Rather questions for kids, couples, or holidays?",
    answer:
      "Yes. Use the Kids switch above the generator for our 100-question K–6 kids edition, browse 398 categorized dilemmas (funny, hard, couples, work, and kids), or play our seasonal Thanksgiving, Christmas, and New Year's Eve Would You Rather decks.",
  },
];

export default function WouldYouRatherPage() {
  return (
    <>
      <FaqSchema items={FAQ_ITEMS} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-would-you-rather">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Would You Rather" },
          ]}
        />
        <div className={TOOL_DESKTOP_SHELL_CLASS}>
          <div className="min-w-0 flex-1 xl:max-w-[calc(100%-332px)]">
            <KidsVersionSwitch general="/would-you-rather" kids="/would-you-rather/kids" active="general" />
            <PartyIllustration game="would-you-rather" />
            <PartyGenerator
              questions={WOULD_YOU_RATHER}
              title="Would You Rather Generator"
              subtitle="Click below for an instant clean Would You Rather dilemma — 60+ no-repeat questions for parties, couples, road trips & classrooms. Free, no login."
              emoji="🤔"
            />
            <HostPassEntry generator="would-you-rather" />
            <TryNext path="/would-you-rather" />
            <PartyGameLinks currentPath="/would-you-rather" />
            <p className="max-w-3xl mx-auto px-4 sm:px-6 pb-6 text-center text-sm text-[var(--text-muted)]">
              Want a full list with a vote screen? Browse the <a href="/topics/would-you-rather-questions" className="text-[var(--neon-cyan)] hover:underline">398 would you rather questions by category</a> or{" "}
              <a href="/spin-the-wheel" className="text-[var(--neon-cyan)] hover:underline">spin the wheel</a> to pick who goes first.
              For the holidays, play <a href="/would-you-rather/thanksgiving" className="text-[var(--neon-cyan)] hover:underline">Thanksgiving</a>,{" "}
              <a href="/would-you-rather/christmas" className="text-[var(--neon-cyan)] hover:underline">Christmas</a>, or{" "}
              <a href="/would-you-rather/new-year" className="text-[var(--neon-cyan)] hover:underline">New Year&apos;s Eve would you rather</a>, or build a{" "}
              <a href="/2027-bingo-card" className="text-[var(--neon-cyan)] hover:underline">2027 bingo card</a>, lock{" "}
              <a href="/2027-prediction-generator" className="text-[var(--neon-cyan)] hover:underline">2027 predictions</a>, or host{" "}
              <a href="/new-year-trivia-generator" className="text-[var(--neon-cyan)] hover:underline">New Year trivia</a>.
            </p>

            {/* SEO Content */}
            <article aria-label="Would You Rather guide and FAQ" className="mv-article-body entry-content">
            <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
              <div className="glass-card p-8 sm:p-10">
                <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
                  The Perfect Question Game for Any Group
                </h2>
                <div className="space-y-5 text-[var(--text-secondary)] text-[15px] leading-7">
              <p>
                <strong>Would You Rather</strong> works because it forces a choice. Open questions let
                people shrug; an either/or dilemma demands a position, and positions demand reasons.
                That&apos;s why the game fills awkward silences at parties, wakes up sleepy classrooms,
                and survives twelve-hour road trips. This generator deals from a hand-curated deck of
                60+ <strong>clean would you rather questions</strong> — silly hypotheticals, life
                trade-offs, and impossible food choices — with no repeats until the deck runs out.
              </p>
              <p>
                Turn it into a daily habit with a <a href="/question-of-the-day" className="text-[var(--neon-cyan)] hover:underline">question of the day</a> everyone answers, warm up a group with the <a href="/speech" className="text-[var(--neon-cyan)] hover:underline">speech topic generator</a>, or get people moving with <a href="/charades" className="text-[var(--neon-cyan)] hover:underline">charades words for adults and kids</a>.
              </p>
              <p>
                Want a printable list instead? See
                our <a href="/topics/would-you-rather-questions" className="text-[var(--neon-cyan)] hover:underline">398 would you rather questions</a> collection.
                For more party ammunition,
                try <a href="/truth-or-dare" className="text-[var(--neon-cyan)] hover:underline">Truth or Dare</a>,{" "}
                <a href="/never-have-i-ever" className="text-[var(--neon-cyan)] hover:underline">Never Have I Ever</a>,
                the <a href="/question-generator" className="text-[var(--neon-cyan)] hover:underline">random question generator</a>,
                or <a href="/funny" className="text-[var(--neon-cyan)] hover:underline">funny topics</a>.
                Can&apos;t decide what to eat after the game? Let the <a href="/random-food-generator" className="text-[var(--neon-cyan)] hover:underline">random food generator</a> pick, build a <a href="/games-that-shaped-me" className="text-[var(--neon-cyan)] hover:underline">Games That Shaped Me 3×3 grid</a>, or settle a debate with a <a href="/random-animal-generator" className="text-[var(--neon-cyan)] hover:underline">random animal</a>.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Ways to Play
              </h3>
              <ul className="space-y-2 list-disc pl-5">
                <li><strong>Classic circle:</strong> everyone answers the same question, then the group grills the most controversial pick.</li>
                <li><strong>Majority rules:</strong> vote simultaneously on a count of three; the minority must defend their choice for 30 seconds.</li>
                <li><strong>Predict-your-friend:</strong> guess what the person next to you will pick before they reveal it. Score a point per correct prediction.</li>
                <li><strong>Classroom debate seed:</strong> use a question as a mini persuasive-writing prompt — one paragraph defending your side. Great with our <a href="/debate/middle-school" className="text-[var(--neon-cyan)] hover:underline">middle school debate generator</a> as a follow-up.</li>
              </ul>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Frequently Asked Questions
              </h3>

              {FAQ_ITEMS.map((item) => (
                <div key={item.question}>
                  <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">{item.question}</h4>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-5" style={{ fontFamily: "var(--font-display)" }}>
              Five Ways to Play Would You Rather
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p><strong className="text-[var(--text-primary)]">Classic circle.</strong> Everyone answers the same question at once (thumbs left or right), then one volunteer defends their pick for 30 seconds. Works from 3 players to a full classroom.</p>
              <p><strong className="text-[var(--text-primary)]">Guess the split.</strong> Before revealing answers, each player predicts what percentage of the group will pick option A. Closest guess earns a point &mdash; this variant turns the game into reading the room, and it is where the biggest laughs live.</p>
              <p><strong className="text-[var(--text-primary)]">Chain rule.</strong> Whoever ends up in the minority on a question reads the next one. Keeps the phone moving and stops one person from hosting all night.</p>
              <p><strong className="text-[var(--text-primary)]">Couples predict.</strong> Answer for yourself first, then predict your partner&apos;s answer before they reveal. Score a point per correct prediction &mdash; a surprisingly honest compatibility check.</p>
              <p><strong className="text-[var(--text-primary)]">ESL / classroom four corners.</strong> Label two walls A and B, students walk to their answer, then explain their choice in a full sentence. Movement plus speaking practice in one warm-up.</p>
              <p className="text-xs text-[var(--text-muted)]">Facilitator tip: when a question splits the group 50/50, stop and let both sides argue &mdash; those are the questions worth slowing down for.</p>
            </div>
          </div>
        </section>
        <QuestionBank
          heading="All 60 Would You Rather Questions"
          intro="The full curated deck, numbered for easy reference. Mix of everyday dilemmas and impossible hypotheticals, all clean and party-safe."
          questions={WOULD_YOU_RATHER}
        />
            </article>
        <NextListLink path="/would-you-rather" />
        <KeepPlaying path="/would-you-rather" />
          </div>
          <ToolSidebar path="/would-you-rather" />
        </div>
      </main>
      <Footer />
    </>
  );
}

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import PartyGenerator from "@/components/PartyGenerator";
import QuestionBank from "@/components/QuestionBank";
import PartyGameLinks from "@/components/PartyGameLinks";
import { PartyIllustration } from "@/components/CategoryIllustration";
import FaqSchema from "@/components/FaqSchema";
import Link from "next/link";
import KidsVersionSwitch from "@/components/KidsVersionSwitch";
import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";
import { WOULD_YOU_RATHER } from "@/data/partyQuestions";
import KeepPlaying from "@/components/KeepPlaying";
import NextListLink from "@/components/NextListLink";
import HostPassEntry from "@/components/host/HostPassEntry";
import TryNext from "@/components/TryNext";
import ToolSidebar, { TOOL_DESKTOP_SHELL_CLASS } from "@/components/ToolSidebar";

const TITLE = "Would You Rather Generator: 60+ Clean Questions (Free)";
const DESCRIPTION =
  "Generate 60+ clean Would You Rather questions with a no-repeat deck. One click per dilemma for parties, road trips & classrooms. Free, no signup.";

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
  alternates: { canonical: "/would-you-rather" },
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
              subtitle="60+ clean either/or dilemmas — one click per question, no repeats until you've seen the whole deck."
              emoji="🤔"
            />
            <HostPassEntry generator="would-you-rather" />
            <TryNext path="/would-you-rather" />
            <PartyGameLinks currentPath="/would-you-rather" />
            <p className="max-w-3xl mx-auto px-4 sm:px-6 pb-6 text-center text-sm text-[var(--text-muted)]">
              Want a full list with a vote screen? Browse the <Link prefetch={false} href="/topics/would-you-rather-questions" className="text-[var(--neon-cyan)] hover:underline">398 would you rather questions by category</Link> or{" "}
              <Link prefetch={false} href="/spin-the-wheel" className="text-[var(--neon-cyan)] hover:underline">spin the wheel</Link> to pick who goes first.
              For the holidays, play <Link prefetch={false} href="/would-you-rather/thanksgiving" className="text-[var(--neon-cyan)] hover:underline">Thanksgiving would you rather</Link> or{" "}
              <Link prefetch={false} href="/would-you-rather/christmas" className="text-[var(--neon-cyan)] hover:underline">Christmas would you rather</Link>.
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
                Turn it into a daily habit with a <Link prefetch={false} href="/question-of-the-day" className="text-[var(--neon-cyan)] hover:underline">daily question</Link> everyone answers, or get people moving with <Link prefetch={false} href="/charades" className="text-[var(--neon-cyan)] hover:underline">charades words for adults and kids</Link>.
              </p>
              <p>
                Want a printable list instead? See
                our <Link prefetch={false} href="/topics/would-you-rather-questions" className="text-[var(--neon-cyan)] hover:underline">80 would you rather questions</Link> collection.
                For more party ammunition,
                try <Link prefetch={false} href="/never-have-i-ever" className="text-[var(--neon-cyan)] hover:underline">Never Have I Ever</Link>,
                the <Link prefetch={false} href="/question-generator" className="text-[var(--neon-cyan)] hover:underline">random question generator</Link>,
                or <Link prefetch={false} href="/funny" className="text-[var(--neon-cyan)] hover:underline">funny topics</Link>.
                Can&apos;t decide what to eat after the game? Let the <Link prefetch={false} href="/random-food-generator" className="text-[var(--neon-cyan)] hover:underline">random food generator</Link> pick, or settle a debate with a <Link prefetch={false} href="/random-animal-generator" className="text-[var(--neon-cyan)] hover:underline">random animal</Link>.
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
                <li><strong>Classroom debate seed:</strong> use a question as a mini persuasive-writing prompt — one paragraph defending your side. Great with our <Link prefetch={false} href="/debate/middle-school" className="text-[var(--neon-cyan)] hover:underline">middle school debate generator</Link> as a follow-up.</li>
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

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import PartyGenerator from "@/components/PartyGenerator";
import QuestionBank from "@/components/QuestionBank";
import { PartyIllustration } from "@/components/CategoryIllustration";
import FaqSchema from "@/components/FaqSchema";
import Link from "next/link";
import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";
import { TWO_TRUTHS_AND_A_LIE } from "@/data/partyGames";
import KeepPlaying from "@/components/KeepPlaying";
import TryNext from "@/components/TryNext";

export const metadata: Metadata = withSocial({
  title: "Two Truths and a Lie — Idea Generator & Prompts",
  description:
    "Free Two Truths and a Lie idea generator: themed prompts that help you craft convincing rounds fast. Great for icebreakers, classrooms, team building, and parties. No signup.",
  keywords: [
    "two truths and a lie",
    "two truths and a lie ideas",
    "two truths and a lie generator",
    "two truths and a lie examples",
    "icebreaker game ideas",
  ],
  alternates: { canonical: "/two-truths-and-a-lie" },
});

const FAQ_ITEMS = [
  {
    question: "How do you play Two Truths and a Lie?",
    answer:
      "Each player shares three statements about themselves — two true and one false — and everyone else guesses which one is the lie. The best lies are believable and the truths are surprising, which is where a themed prompt helps.",
  },
  {
    question: "What does this generator give me?",
    answer:
      "It gives you a themed prompt each click — like 'make your statements about places you've traveled' — so you can quickly craft a strong, convincing round instead of staring at a blank page.",
  },
  {
    question: "Is this good for icebreakers at work or school?",
    answer:
      "Yes. Two Truths and a Lie is a classic icebreaker for classrooms, new teams, onboarding, and virtual meetings because it helps people share something real about themselves in a fun, low-pressure way.",
  },
  {
    question: "What makes a good lie?",
    answer:
      "The best lie is boringly believable and sits next to two surprising truths. Match the tone and detail of your true statements so the lie doesn't stand out — the themed prompts help you keep all three consistent.",
  },
  {
    question: "How many people do you need?",
    answer:
      "It works with any group of three or more. Everyone takes a turn presenting their three statements while the rest vote on the lie.",
  },
];

export default function TwoTruthsAndALiePage() {
  return (
    <>
      <FaqSchema items={FAQ_ITEMS} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-two-truths-and-a-lie">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Two Truths and a Lie" }]} />
        <PartyIllustration game="two-truths-and-a-lie" />
        <PartyGenerator
          questions={TWO_TRUTHS_AND_A_LIE}
          title="Two Truths and a Lie"
          subtitle="Themed prompts to help you craft a convincing round — one click per idea, no repeats until you've seen the whole deck."
          emoji="🕵️"
        />
        <TryNext path="/two-truths-and-a-lie" />

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-6">
          <p className="glass-card p-5 text-base leading-relaxed text-[var(--text-secondary)]">
            Want specific statements to adapt? Browse <Link prefetch={false} href="/topics/two-truths-and-a-lie-ideas" className="text-[var(--neon-cyan)] underline underline-offset-4">120 Two Truths and a Lie examples</Link> for work, students, and friends, and edit a three-statement round. This page draws themes for writing your own.
          </p>
        </section>

        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
              The Icebreaker Everyone Already Knows How to Play
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p>
                <strong>Two Truths and a Lie</strong> is a staple icebreaker — but the hard part is thinking
                of three good statements on the spot. This generator hands you a themed angle each click, so
                you can build a believable round in seconds. Draw a theme, jot two surprising truths and one
                boringly believable lie, and let the group guess.
              </p>
              <p>
                Pair it with more group games:{" "}
                <Link prefetch={false} href="/most-likely-to" className="text-[var(--neon-cyan)] hover:underline">Most Likely To</Link>,{" "}
                <Link prefetch={false} href="/would-you-rather" className="text-[var(--neon-cyan)] hover:underline">Would You Rather</Link>,{" "}
                <Link prefetch={false} href="/this-or-that" className="text-[var(--neon-cyan)] hover:underline">This or That</Link>, or{" "}
                <Link prefetch={false} href="/icebreaker" className="text-[var(--neon-cyan)] hover:underline">icebreaker questions</Link> for work.
              </p>

              <h3 className="text-lg font-semibold text-[var(--text-primary)] pt-3" style={{ fontFamily: "var(--font-display)" }}>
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
              Four Ways to Play Two Truths and a Lie
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p><strong className="text-[var(--text-primary)]">Classic circle.</strong> Each player states three claims, the group votes on the lie, then the truth comes out. Points to everyone who spotted it &mdash; and a point to the liar for every person fooled.</p>
              <p><strong className="text-[var(--text-primary)]">Interrogation round.</strong> Before voting, the group gets 30 seconds to cross-examine. Watching someone defend a fake vacation in real time is where this game earns its keep.</p>
              <p><strong className="text-[var(--text-primary)]">Post-it wall.</strong> For big groups: everyone writes their three claims anonymously, the wall gets read aloud, and the room guesses both the author and the lie. Two mysteries per card.</p>
              <p><strong className="text-[var(--text-primary)]">Work-safe onboarding.</strong> New-team icebreaker rules: claims stay professional-adjacent (hobbies, travel, skills &mdash; use the prompt list above), and the manager goes first to set the tone.</p>
              <p className="text-xs text-[var(--text-muted)]">Strategy note: the best lie is a boring one sandwiched between two wild truths. Nobody suspects the mundane claim.</p>
            </div>
          </div>
        </section>
        <QuestionBank
          heading="All 30 Prompt Ideas for Two Truths and a Lie"
          intro="Stuck on what to claim? Thirty ready-made angles &mdash; travel stories, odd skills, brushes with fame &mdash; to build your two truths and one lie around."
          questions={TWO_TRUTHS_AND_A_LIE}
        />
        <KeepPlaying path="/two-truths-and-a-lie" />
      </main>
      <Footer />
    </>
  );
}

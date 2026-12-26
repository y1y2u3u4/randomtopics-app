import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import Prediction2027Generator from "@/components/generators/Prediction2027Generator";
import { ALL_PREDICTIONS, PREDICTION_CATEGORIES } from "@/data/predictions2027";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/2027-prediction-generator";
const TITLE = "2027 Prediction Generator: Random Predictions & Share Card";
const DESCRIPTION = `Free 2027 prediction generator with ${ALL_PREDICTIONS.length} fun personal, career, travel & party predictions. Roll 1, 3, 5 or 10, lock your time capsule & export a PNG card.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "2027 prediction generator",
    "2027 predictions",
    "random 2027 predictions",
    "new year 2027 predictions",
    "2027 time capsule",
    "funny 2027 predictions",
    "2027 prediction card",
    "new years eve prediction game",
    "friends 2027 predictions",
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
    name: "Midnight Time Capsule",
    players: "Solo or 2–10",
    how: "Roll 5 predictions, rewrite 1 or 2 to fit your real life, press Lock Time Capsule, and save the PNG to a shared album to reopen on Dec 31, 2027.",
  },
  {
    name: "Hot-Take Swap",
    players: "Friends & Parties",
    how: "Pick the Friends & Party category, draw 3 predictions for the person on your left, customize one inside joke, and send them the share link.",
  },
  {
    name: "2027 Bingo Combo",
    players: "Solo or Group Chat",
    how: "Generate 10 predictions here, pick your funniest 5, and turn them into trackable squares on your 2027 Bingo Card.",
  },
  {
    name: "Pop Culture Draft",
    players: "3–8 Players",
    how: "Switch to Fun & Pop Culture, generate 10 predictions, and take turns drafting 3 bold takes—whoever gets the most right by December wins dinner.",
  },
];

const FAQ = [
  {
    question: "How does the 2027 Prediction Generator work?",
    answer: `Pick a format (1 single fortune or a 3, 5, or 10-item 2027 prediction list), choose a category (Mixed, Personal, Career & Habits, Fun & Pop Culture, Friends & Party, or Travel & Adventure), and press Generate. Every prompt comes from ${ALL_PREDICTIONS.length} original editor-written ideas—no AI delay, no login, and no repeats in your list.`,
  },
  {
    question: "Can I rewrite predictions or write my own before locking my time capsule?",
    answer: "Yes. Click the pencil icon on any prediction to rewrite it in your own words, pin your favorites so rerolling keeps them, or add your own custom 2027 predictions. When you are happy with your list, press Lock Time Capsule to seal it with today's date.",
  },
  {
    question: "How do I save and share my 2027 Prediction Card?",
    answer: "Press Export PNG Card to download a crisp 1080×1350 image locally in your browser (ready for Instagram Stories, TikTok, or your group chat) in Midnight Gold, Neon Arcade, or Warm Ivory. You can also copy plain text or copy a shareable capsule link.",
  },
  {
    question: "Where is my sealed 2027 time capsule stored?",
    answer: "Everything stays privately in your own browser (localStorage) and inside any share link you choose to copy. Nothing is uploaded to a server and no account is required.",
  },
  {
    question: "Are these predictions safe for family parties, classrooms, and group chats?",
    answer: "Yes. All 180 predictions focus on lighthearted everyday milestones, creative habits, pop culture, friendships, and travel adventures—with zero financial, medical, or political speculation.",
  },
  {
    question: "What New Year's Eve tools pair well with 2027 predictions?",
    answer: "Turn your favorite predictions into year-long goals on our 2027 Bingo Card Template, roll concrete January habits with the New Year's Resolution Generator, or play New Year's Eve Trivia with your group.",
  },
];

export default function Prediction2027GeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="2027 Prediction Generator"
      heading={["2027 Prediction", "Generator"]}
      intro={`Draw a single fortune or build a 3, 5, or 10-item 2027 prediction list from ${ALL_PREDICTIONS.length} hand-crafted ideas. Edit, lock your time capsule, and export a 1080×1350 PNG share card.`}
      description={DESCRIPTION}
      updated="2026-12-27"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          A free, zero-AI <strong>2027 prediction generator &amp; time capsule maker</strong> with{" "}
          <strong>{ALL_PREDICTIONS.length} original predictions</strong> across 5 categories (Personal, Career &amp; Habits, Fun &amp; Pop Culture, Friends &amp; Party, Travel &amp; Adventure) plus Mixed mode.
          Draw 1 single fortune or generate a 3, 5, or 10-item list, rewrite or pin any line, lock your 2027 time capsule locally, and download a 1080×1350 PNG prediction card or copy a share link.
        </>
      }
      related={[
        { href: "/2027-bingo-card", label: "2027 bingo card template" },
        { href: "/new-years-resolution-generator", label: "New Year's resolution generator" },
        { href: "/trivia-questions/new-year", label: "New Year's Eve trivia" },
        { href: "/would-you-rather/new-year", label: "New Year's Eve would you rather" },
        { href: "/question-of-the-day/new-year", label: "New Year question of the day" },
        { href: "/friends-wrapped", label: "Friends Wrapped ideas" },
        { href: "/magic-8-ball", label: "Magic 8 Ball online" },
      ]}
      content={
        <>
          <SectionTitle>How to make your 2027 Prediction Time Capsule</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Pick your format &amp; category.</strong> Choose <strong>Single Draw</strong> for one quick 2027 fortune, or select <strong>3, 5, or 10</strong> to build a full prediction list across Personal, Career &amp; Habits, Fun &amp; Pop Culture, Friends &amp; Party, Travel &amp; Adventure, or Mixed.
            </li>
            <li>
              <strong>Customize &amp; pin keepers.</strong> Tap <strong>📌</strong> to lock favorite picks while rerolling the rest, click <strong>✏️</strong> to rewrite any prediction with your own inside jokes, or add custom lines of your own.
            </li>
            <li>
              <strong>Lock your time capsule.</strong> Add your name or party crew, hit <strong>Lock Time Capsule</strong> to stamp today&apos;s date, and bookmark this page to check your score on December 31, 2027.
            </li>
            <li>
              <strong>Export PNG or share the link.</strong> Pick Midnight Gold, Neon Arcade, or Warm Ivory, download your 1080×1350 PNG card for Stories or group chats, or copy a read-only share link so friends can build theirs too.
            </li>
          </ol>

          <SectionTitle>4 ways to play 2027 Predictions at a New Year&apos;s Eve party</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]">
                  <th className="py-2 pr-3">Format</th>
                  <th className="py-2 pr-3">Group</th>
                  <th className="py-2">How to play</th>
                </tr>
              </thead>
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                {PARTY_FORMATS.map((f) => (
                  <tr key={f.name}>
                    <td className="font-semibold text-[var(--text-primary)] whitespace-nowrap">{f.name}</td>
                    <td className="whitespace-nowrap">{f.players}</td>
                    <td>{f.how}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>All {ALL_PREDICTIONS.length} 2027 prediction ideas by category</SectionTitle>
          <p>
            Need inspiration for a group chat countdown, journal entry, or New Year&apos;s Eve toast? Every hand-written prediction in the generator is listed below—100% lighthearted, zero financial or medical advice, and ready to customize.
          </p>
          <div className="space-y-5 pt-2">
            {PREDICTION_CATEGORIES.map((cat) => (
              <div key={cat.id}>
                <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">
                  <span aria-hidden="true" className="mr-1.5">{cat.emoji}</span>
                  {cat.label} ({cat.predictions.length} predictions)
                </h3>
                <p className="text-xs text-[var(--text-muted)] mb-2">{cat.description}</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 list-disc pl-5 text-sm">
                  {cat.predictions.map((prediction) => (
                    <li key={prediction}>{prediction}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <SectionTitle>Keep planning 2027 with more New Year tools</SectionTitle>
          <p>
            Ready to turn your predictions into concrete wins you can check off all year? Build a printable grid with our{" "}
            <Link prefetch={false} href="/2027-bingo-card" className={linkClass}>2027 bingo card template</Link>{" "}
            or roll doable January habits and funny meme goals in the{" "}
            <Link prefetch={false} href="/new-years-resolution-generator" className={linkClass}>New Year&apos;s resolution generator</Link>.
            Hosting friends for the countdown? Pair your time capsule with{" "}
            <Link prefetch={false} href="/trivia-questions/new-year" className={linkClass}>New Year&apos;s Eve trivia</Link>,{" "}
            <Link prefetch={false} href="/would-you-rather/new-year" className={linkClass}>New Year&apos;s Eve would you rather</Link>,{" "}
            <Link prefetch={false} href="/question-of-the-day/new-year" className={linkClass}>New Year question of the day</Link>,{" "}
            <Link prefetch={false} href="/friends-wrapped" className={linkClass}>Friends Wrapped ideas</Link>, or ask the{" "}
            <Link prefetch={false} href="/magic-8-ball" className={linkClass}>Magic 8 Ball</Link> for a quick yes-or-no verdict.
          </p>
        </>
      }
    >
      <Prediction2027Generator />
    </GeneratorPageShell>
  );
}

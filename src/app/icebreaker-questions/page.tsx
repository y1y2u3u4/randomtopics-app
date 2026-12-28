import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import IcebreakerQuestionsGenerator from "@/components/generators/IcebreakerQuestionsGenerator";
import { ICEBREAKER_CATEGORIES, ICEBREAKER_QUESTIONS } from "@/data/icebreakerQuestions";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/icebreaker-questions";
const UPDATED = "2026-12-13";
const TITLE = "Icebreaker Questions Generator — Work, Zoom & Holiday";
const DESCRIPTION =
  "Free icebreaker questions generator with 252+ work, Zoom, Christmas party, funny, deep & classroom prompts. Draw 1, 5 or 10, save favorites & copy.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free icebreaker questions generator for work meetings, Zoom calls, Christmas holiday parties, classrooms and quick 1-minute check-ins",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "icebreaker questions",
    "icebreaker questions generator",
    "icebreaker questions for work",
    "zoom icebreaker questions",
    "christmas icebreaker questions",
    "holiday party icebreakers",
    "funny icebreaker questions",
    "classroom icebreaker questions",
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

const SCENARIO_GUIDE = [
  {
    scenario: "Zoom & Remote Standup",
    category: "💼 Work & Zoom Meetings",
    batch: "1 Question",
    tip: "Drop the prompt in Zoom chat 2 minutes before kickoff so quiet teammates can type or unmute.",
  },
  {
    scenario: "Christmas & Holiday Party",
    category: "🎄 Christmas & Holiday Party",
    batch: "5 Questions",
    tip: "Pair a light holiday debate (like white vs. multicolor lights) with Secret Santa or dinner rounds.",
  },
  {
    scenario: "Friday Happy Hour / Mixer",
    category: "😂 Funny & Light",
    batch: "5 Questions",
    tip: "Keep answers under 45 seconds per person so energy stays high and everyone gets a laugh.",
  },
  {
    scenario: "Team Offsite / Retreat",
    category: "🌊 Deep & Meaningful",
    batch: "5 Questions",
    tip: "Split into groups of 3–4 people first so thoughtful questions feel safe and unhurried.",
  },
  {
    scenario: "First Day of Class / Advisory",
    category: "🎒 Students & Classroom",
    batch: "5 or 10 Questions",
    tip: "Let students pick 1 of 3 displayed prompts with a partner before sharing aloud.",
  },
  {
    scenario: "Large All-Hands (20+ People)",
    category: "⚡ Quick 1-Minute",
    batch: "1 Question",
    tip: "Use rapid one-word or either/or prompts in a waterfall chat where everyone hits Enter together.",
  },
];

const FAQ = [
  {
    question: "How many icebreaker questions are in this generator?",
    answer: `This free icebreaker questions generator includes ${ICEBREAKER_QUESTIONS.length} hand-curated, non-duplicate questions across 6 high-use categories: Work & Zoom Meetings, Christmas & Holiday Party, Funny & Light, Deep & Meaningful, Students & Classroom, and Quick 1-Minute.`,
  },
  {
    question: "Can I generate a list of 5 or 10 icebreaker questions for a meeting?",
    answer:
      "Yes. Switch the draw selector from 1 Question to 5 Questions or 10 Questions, then click Copy Meeting List to copy a clean numbered list ready to paste into Zoom chat, Slack, Microsoft Teams, or your calendar invite.",
  },
  {
    question: "Are these icebreaker questions safe for work and Zoom meetings?",
    answer:
      "Yes. The Work & Zoom Meetings, Quick 1-Minute, and Christmas & Holiday Party categories are written specifically to be workplace-safe, inclusive, and easy to answer in 30–60 seconds without putting anyone on the spot.",
  },
  {
    question: "Does the generator repeat questions during a session?",
    answer:
      "No. Every drawn prompt is tracked in your non-repeating deck and History tab until you have seen every question in your selected category, after which the deck reshuffles automatically (or whenever you tap Reset Deck).",
  },
  {
    question: "How do Favorites work?",
    answer:
      "Tap Favorite on any question card or history item to save it in your browser. Open the Favorites tab to review your custom shortlist and copy all saved icebreakers in one click for your upcoming meeting or holiday party.",
  },
  {
    question: "What makes a great icebreaker question for remote or holiday groups?",
    answer:
      "The best icebreakers are specific, low-stakes, and easy to answer in under a minute — like favorite holiday treats, desk mugs, or playful either/or debates — so introverts and extroverts alike can jump in comfortably.",
  },
];

export default function IcebreakerQuestionsPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Icebreaker Questions Generator"
      heading={["Icebreaker Questions", "Generator"]}
      intro={`Draw from ${ICEBREAKER_QUESTIONS.length} curated, non-duplicate icebreaker questions across Work & Zoom Meetings, Christmas & Holiday Party, Funny & Light, Deep & Meaningful, Students & Classroom, and Quick 1-Minute check-ins. Draw 1, 5, or 10 at once, save favorites, and copy your meeting list in one click.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free icebreaker questions generator gives you {ICEBREAKER_QUESTIONS.length} unique, workplace-safe and
          party-ready prompts across 6 categories (Work &amp; Zoom Meetings, Christmas &amp; Holiday Party, Funny &amp;
          Light, Deep &amp; Meaningful, Students &amp; Classroom, and Quick 1-Minute). Filter by category, draw 1, 5,
          or 10 questions with zero repeats, star favorites, and copy a formatted meeting icebreaker list instantly.
        </>
      }
      related={[
        { href: "/end-of-year-questions", label: "End of year questions for teams and friends" },
        { href: "/imposter-game", label: "Imposter word game" },
        { href: "/wavelength-game", label: "Wavelength spectrum game" },
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/would-you-rather", label: "Would You Rather" },
        { href: "/charades-generator", label: "Charades generator" },
        { href: "/truth-or-dare", label: "Truth or Dare" },
        { href: "/question-of-the-day-for-work", label: "Question of the day for work" },
        { href: "/this-or-that/work", label: "This or That for work" },
        { href: "/team-name-generator", label: "Team Name Generator" },
        { href: "/random-paragraph-generator", label: "Random Paragraph Generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Icebreaker scenario quick-reference table</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-icebreaker-scenario-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Scenario</th>
                  <th className="py-2 pr-3">Best Category</th>
                  <th className="py-2 pr-3">Batch Size</th>
                  <th className="py-2">Host Tip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {SCENARIO_GUIDE.map((row) => (
                  <tr key={row.scenario}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.scenario}
                    </td>
                    <td className="py-2 pr-3 text-[var(--neon-cyan)] whitespace-nowrap">{row.category}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{row.batch}</td>
                    <td className="py-2">{row.tip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Sample icebreaker questions by category</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ICEBREAKER_CATEGORIES.map((cat) => {
              const items = ICEBREAKER_QUESTIONS.filter((q) => q.category === cat.id);
              const samples = items.slice(0, 3);
              return (
                <div key={cat.id} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5">
                  <p className="font-bold text-[var(--text-primary)]">
                    {cat.emoji} {cat.label} ({items.length})
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{cat.blurb}</p>
                  <ul className="mt-2 space-y-1 text-xs sm:text-sm list-disc pl-4">
                    {samples.map((s) => (
                      <li key={s.id}>{s.question}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <SectionTitle>How to run a great Zoom or holiday icebreaker in 3 minutes</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              <strong>Match the category to the room:</strong> Pick <em>Work &amp; Zoom Meetings</em> for Monday
              standups, <em>Christmas &amp; Holiday Party</em> for December socials, or <em>Quick 1-Minute</em> when
              you have 15+ people on the call.
            </li>
            <li>
              <strong>Model a crisp 20-second answer first:</strong> Hosts set the pace — a short, specific first answer
              keeps the whole group moving smoothly.
            </li>
            <li>
              <strong>Use popcorn or chat waterfall:</strong> Have each speaker tag the next person, or ask everyone to
              type their answer in Zoom chat and press Enter together.
            </li>
            <li>
              <strong>Save your favorites for next week:</strong> Star the questions that spark the best laughs and
              export your shortlist with one click.
            </li>
          </ol>

          <SectionTitle>Keep the conversation &amp; party going</SectionTitle>
          <p>
            Need a daily team check-in? Try our{" "}
            <Link prefetch={false} href="/question-of-the-day" className={linkClass}>
              Question of the Day
            </Link>{" "}
            or spin rapid dilemmas in{" "}
            <Link prefetch={false} href="/would-you-rather" className={linkClass}>
              Would You Rather
            </Link>
            . Hosting a holiday party or game night? Jump straight into the{" "}
            <Link prefetch={false} href="/charades-generator" className={linkClass}>
              Charades generator
            </Link>{" "}
            or{" "}
            <Link prefetch={false} href="/truth-or-dare" className={linkClass}>
              Truth or Dare
            </Link>
            , try a quick writing warmup with our{" "}
            <Link prefetch={false} href="/random-paragraph-generator" className={linkClass}>
              Random Paragraph Generator
            </Link>
            , or explore all tools from the{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topic Generator
            </Link>
            . Ready for full pass-and-play party rounds? Play{" "}
            <Link prefetch={false} href="/imposter-game" className={linkClass}>
              Imposter Word Game
            </Link>{" "}
            or{" "}
            <Link prefetch={false} href="/wavelength-game" className={linkClass}>
              Wavelength Spectrum Game
            </Link>
            .
          </p>
        </>
      }
    >
      <IcebreakerQuestionsGenerator />
    </GeneratorPageShell>
  );
}

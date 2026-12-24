import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import PictionaryQuickPick from "@/components/generators/PictionaryQuickPick";
import { PICTIONARY_THEMES, PICTIONARY_WORDS, levelLabel } from "@/data/pictionary";
import { withSocial } from "@/lib/metadata/social";
import { hreflangAlternates } from "@/i18n/config";

const PATH = "/pictionary-words";
const TOTAL = PICTIONARY_WORDS.length;
// Rollback 2026-12-17 (Item #1688 Wave-13):
// old TITLE (47): `Pictionary Words: ${TOTAL} Easy to Hard Ideas (Free)`
// old DESCRIPTION (151): `Printable list of ${TOTAL} Pictionary words for kids & adults: animals, objects, actions & movies sorted easy, medium & hard. Copy, print or pick random.`
const TITLE = `Pictionary Words: ${TOTAL} Easy to Hard + Picker (No Login)`;
const DESCRIPTION = `${TOTAL} free Pictionary words (easy, medium & hard) for kids & adults: animals, objects, actions & movies. 1-click picker, copy all or print PDF. No login.`;

export const metadata: Metadata = withSocial({
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["pictionary words", "pictionary word list", "pictionary ideas", "things to draw for pictionary", "easy pictionary words", "hard pictionary words", "pictionary words for kids", "printable pictionary words"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
});

const FAQ = [
  {
    question: "What are good Pictionary words?",
    answer: "Words with one clear visual shape that cannot be confused with something else: elephant, umbrella, lighthouse, juggling. Avoid words that need letters (a brand name) or are too vague (thing, stuff). Every word on this 240-word list was chosen to be drawable without letters.",
  },
  {
    question: "What are easy Pictionary words for kids?",
    answer: "The Easy column in each theme: cat, fish, ball, sun, jump, swim, Finding Nemo. They can be sketched in a few quick lines and are familiar to most kids by age six.",
  },
  {
    question: "What are hard Pictionary words for adults?",
    answer: "The Hard column: platypus, metronome, procrastinating, eavesdropping, The Truman Show. For even harder multi-word prompts, try the Pictionary phrase generator with idioms.",
  },
  {
    question: "Can I pick a random Pictionary word, copy the list, or print a PDF with no login?",
    answer: "Yes. Press Pick a random word at the top to draw non-repeating prompts in one click, hit Copy the whole list to paste all 240 words grouped by theme, or press Print / PDF for a clean printable sheet — completely free with no login or sign-up.",
  },
  {
    question: "How many Pictionary words do I need for a full game?",
    answer: "Plan on about 10 words per player for a full game: a group of eight uses roughly 80 words. With 240 total words (60 per theme across animals, objects, actions, and movies), you can run multiple rounds without repeats.",
  },
];

const COMPARE = [
  { feature: "Words per theme", us: "60 (animals, objects, actions, movies)", them: "One mixed list" },
  { feature: "Easy / medium / hard labels", us: "Every word", them: "Sometimes" },
  { feature: "Random pick, copy and print on one page", us: "Yes", them: "List only" },
  { feature: "Timer and team score", us: "In the generator", them: "No" },
];

export default function PictionaryWordsPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Pictionary Words"
      heading={["Pictionary Words:", `${TOTAL} Easy to Hard + 1-Click Picker`]}
      intro={`Tap "Pick a random word" below for an instant drawable prompt, or browse ${TOTAL} Pictionary words (easy, medium & hard) across 4 themes — copy all or print PDF, free with no login.`}
      description={DESCRIPTION}
      updated="2026-12-17"
      compactHeroOnMobile
      faq={FAQ}
      inShort={
        <>
          This is a free list of {TOTAL} Pictionary words: 60 each for animals, objects, actions and movies, and each labelled easy, medium
          or hard. Press the button to pick one at random, or use the{" "}
          <Link prefetch={false} href="/pictionary-word-generator" className={linkClass}>Pictionary word generator</Link> for a timer and team scores.
        </>
      }
      related={[
        { href: "/pictionary-word-generator", label: "Pictionary word generator" },
        { href: "/pictionary-phrase-generator", label: "Pictionary phrase generator" },
        { href: "/charades", label: "Charades generator" },
        { href: "/21-questions", label: "21 Questions game" },
        { href: "/random-drawing-generator", label: "Random drawing ideas" },
        { href: "/es/ideas-para-dibujar", label: "Ideas para dibujar (Español)" },
        { href: "/es/palabras-para-pictionary", label: "Palabras para Pictionary (Español)" },
      ]}
      content={
        <>
          {PICTIONARY_THEMES.map((t) => (
            <div key={t.id} data-pictionary-list={t.id}>
              <SectionTitle>{`${t.emoji} ${t.label} Pictionary words`}</SectionTitle>
              <p className="text-sm text-[var(--text-muted)] mb-3">Drawing tip: {t.tip}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {([1, 2, 3] as const).map((d) => (
                  <div key={d}>
                    <p className="font-semibold text-[var(--text-primary)] mb-1">{levelLabel(d)}</p>
                    <ul className="list-disc pl-5 space-y-0.5 text-sm">
                      {PICTIONARY_WORDS.filter((e) => e.t === t.id && e.d === d).map((e) => <li key={e.w}>{e.w}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <SectionTitle>How to use this list</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li><strong>On a screen:</strong> press Pick a random word, show it to the drawer only, and start drawing.</li>
            <li><strong>On paper:</strong> press Print / PDF, cut the words into slips and draw them from a bowl.</li>
            <li><strong>For a timed game:</strong> open the <Link prefetch={false} href="/pictionary-word-generator" className={linkClass}>generator</Link> with a 60-second timer, team scores and projector mode.</li>
          </ol>

          <SectionTitle>How it compares</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15"><th className="py-2 pr-3">Feature</th><th className="py-2 pr-3">This list</th><th className="py-2">Typical word lists</th></tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.feature} className="border-b border-white/10 align-top">
                    <td className="py-2 pr-3">{r.feature}</td><td className="py-2 pr-3 text-[var(--text-primary)]">{r.us}</td><td className="py-2">{r.them}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      }
    >
      <PictionaryQuickPick />
    </GeneratorPageShell>
  );
}

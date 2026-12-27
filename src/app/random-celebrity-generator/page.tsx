/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomCelebrityGenerator from "@/components/generators/RandomCelebrityGenerator";
import {
  CELEBRITIES,
  CELEBRITY_CATEGORIES,
} from "@/data/celebrities";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-celebrity-generator";
const UPDATED = "2026-12-22";
// Old title (rollback, 2026-12-22 Item #2000, 54 chars): "Random Celebrity Generator — 160+ Famous People Picker"
// Old desc  (rollback, 2026-12-22 Item #2000, 151 chars): "Free random celebrity generator with 160+ actors, musicians, athletes, icons & historical figures. Draw 1–10 at once for Charades, Pictionary & writing."
const TITLE = "Random Celebrity Generator: Free 160+ Famous People Picker";
const DESCRIPTION =
  "Free random celebrity generator: draw 1–10 of 160+ actors, musicians, athletes & icons in 1 click for Charades, Pictionary & trivia. Zero signup.";

const SOCIAL = generatorSocial({
  card: "random-character-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random celebrity generator with 160+ curated actors, musicians, athletes, icons, and historical figures with era, bio, party game tips, and batch draw",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random celebrity generator",
    "random famous person generator",
    "celebrity generator for charades",
    "celebrity pictionary generator",
    "random actor generator",
    "random musician generator",
    "random athlete generator",
    "random historical figure generator",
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
    question: "How many famous people are inside this random celebrity generator?",
    answer: `The curated deck holds ${CELEBRITIES.length} globally recognizable public figures divided evenly across five categories: Actors, Musicians, Athletes, Cultural Icons (directors, chefs, astronauts, artists, comedians), and Historical Figures.`,
  },
  {
    question: "Can I use this celebrity picker for Charades, Pictionary, or Heads Up?",
    answer:
      "Yes. Turn on Party Hints (enabled by default) to see a quick acting or drawing prompt on each card, or turn it off if you want clean cards for trivia rounds. You can draw 1 celebrity per turn or batch-draw up to 10 at once for a team round.",
  },
  {
    question: "Will the generator repeat the same celebrity during a game night?",
    answer:
      "No. Keep No Repeats checked and every figure stays out of the active deck until every matching celebrity in your chosen category has been drawn, after which the deck automatically reshuffles.",
  },
  {
    question: "Can I re-roll just one card without losing the rest of my draw?",
    answer:
      "Yes. Click Re-roll on any individual celebrity card to swap just that pick with a fresh figure from your active category filter while keeping the other cards untouched.",
  },
  {
    question: "How do writers and classrooms use a random famous person generator?",
    answer:
      "Creative writers use random pairings for 'dinner party' dialogue exercises, satire, or alternate-history prompts. Teachers use the Historical and Icons filters for quick 1-minute biography warm-ups, debate personas, and research assignments.",
  },
  {
    question: "Is this random celebrity generator free and private?",
    answer:
      "Yes. It runs 100% locally in your browser with zero sign-up, zero AI latency, and a local shortlist saved directly in your browser's storage.",
  },
];

const CATEGORY_SUMMARY = CELEBRITY_CATEGORIES.map((category) => {
  const items = CELEBRITIES.filter((c) => c.category === category);
  return {
    category,
    count: items.length,
    examples: items
      .slice(0, 4)
      .map((c) => c.name)
      .join(", "),
  };
});

export default function RandomCelebrityGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Random Celebrity Generator"
      heading={["Random Celebrity Generator:", "160+ Free Famous People"]}
      intro={`Use this free online random celebrity generator to draw 1–10 instant picks from ${CELEBRITIES.length} curated Actors, Musicians, Athletes, Icons & Historical Figures—complete with era, bio, 1-click re-roll, and Charades/Pictionary tips. Zero signup.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>random celebrity generator</strong> picks 1–10 famous people per click
          from a hand-curated bank of {CELEBRITIES.length} global figures across{" "}
          {CELEBRITY_CATEGORIES.join(", ")}. Every card includes the person&apos;s era, representative
          field, concise biography, and optional Charades/Pictionary acting hint, plus No Repeats
          tracking, one-click copy, and single-card re-rolls.
        </>
      }
      related={[
        { href: "/charades-generator", label: "Charades generator" },
        { href: "/pictionary-word-generator", label: "Pictionary word generator" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/random-marvel-character-generator", label: "Random Marvel character generator" },
        { href: "/random-movie-generator", label: "Random movie generator" },
        { href: "/star-wars-name-generator", label: "Star Wars name generator" },
        { href: "/roman-name-generator", label: "Roman name generator" },
        { href: "/oscar-ballot", label: "2027 Oscar ballot & party scoreboard" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Best ways to play with a random celebrity picker</SectionTitle>
          <p>
            Whether you are hosting game night, breaking the ice in class, or looking for a fast
            writing spark, a clean deck of universally recognizable names keeps the pace moving
            without awkward obscure picks:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Celebrity Charades &amp; Celebrity Bowl (Fishbowl):</strong> Draw 10 names
              at once, click <em>Copy All</em>, and play three escalating rounds—describe with words,
              act silently, then use a single-word clue.
            </li>
            <li>
              <strong>Pictionary &amp; Quick Sketch:</strong> Set Count to 1 and use the era and
              field badges (plus the built-in game tip) to sketch iconic props like a moonwalk
              fedora, lightning bolt, or falling apple.
            </li>
            <li>
              <strong>&ldquo;Dream Dinner Party&rdquo; Writing &amp; Improv:</strong> Roll 4 random
              figures across all categories (say, <em>Marie Curie</em>, <em>Gordon Ramsay</em>,{" "}
              <em>Usain Bolt</em>, and <em>Hayao Miyazaki</em>) and write a 5-minute conversation
              scene.
            </li>
          </ul>

          <SectionTitle>Inside the {CELEBRITIES.length}-figure celebrity deck</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-celebrity-category-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Figures</th>
                  <th className="py-2">Sample Picks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CATEGORY_SUMMARY.map((row) => (
                  <tr key={row.category}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.category}
                    </td>
                    <td className="py-2 pr-3">{row.count}</td>
                    <td className="py-2">{row.examples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>More party game &amp; character randomizers</SectionTitle>
          <p>
            Running a full game night? Pair celebrity rounds with our{" "}
            <a href="/charades-generator" className={linkClass}>
              Charades generator
            </a>{" "}
            and{" "}
            <a href="/pictionary-word-generator" className={linkClass}>
              Pictionary word generator
            </a>
            , spin fictional rosters in the{" "}
            <a href="/random-marvel-character-generator" className={linkClass}>
              random Marvel character generator
            </a>{" "}
            or{" "}
            <a href="/random-character-generator" className={linkClass}>
              random character generator
            </a>
            , or pick a film night classic with the{" "}
            <a href="/random-movie-generator" className={linkClass}>
              random movie generator
            </a>
            .
          </p>
        </>
      }
    >
      <RandomCelebrityGenerator />
    </GeneratorPageShell>
  );
}

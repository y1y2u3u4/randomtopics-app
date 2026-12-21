/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomThingGenerator from "@/components/generators/RandomThingGenerator";
import {
  THING_CATEGORIES,
  getRandomThingComboCount,
  getRandomThingTotalItems,
} from "@/data/randomThings";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-thing-generator";
const UPDATED = "2026-12-20";
const TITLE = "Random Thing Generator — Everyday, Weird, Drawing & Party";
const DESCRIPTION =
  "Free random thing generator for drawing, writing, party games & brainstorming. Filter by Everyday Objects, Weird, Drawing, Writing & Party with copy & saves.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random Thing Generator with Everyday Objects, Weird, Drawing, Writing, and Party categories, batch count selector, prompt twists, and saved favorites",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random thing generator",
    "random things generator",
    "random thing to draw generator",
    "weird random thing generator",
    "random everyday object generator",
    "random writing prompt object",
    "party game thing generator",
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

const TOTAL_ITEMS = getRandomThingTotalItems();
const TOTAL_COMBOS = getRandomThingComboCount();

const FAQ = [
  {
    question: "How does this random thing generator work?",
    answer:
      "Pick a category (Everyday Objects, Weird, Drawing, Writing, Party, or All Categories), choose how many things to roll at once (1, 3, 6, 9, or 12), and click Generate Random Things. Keep Include Prompt Twist checked for an instant creative challenge, or uncheck it for clean object lists.",
  },
  {
    question: "What categories of random things can I generate?",
    answer: `The generator includes ${TOTAL_ITEMS} curated items across 5 distinct categories: Everyday Objects (common household and desk items), Weird (quirky and absurd novelties), Drawing (visual still-life and sketchbook subjects), Writing (story-hook artifacts), and Party (props for charades, improv, and game nights).`,
  },
  {
    question: "Can I generate multiple random things at once without repeats?",
    answer:
      "Yes. Use the How Many Things selector to generate 1, 3, 6, 9, or 12 items per click, and leave No repeats checked so you never draw the same thing twice during a session.",
  },
  {
    question: "How do artists and writers use a random thing generator?",
    answer:
      "Artists use the Drawing category for 5-minute warm-ups, inktober lists, and still-life studies. Writers use the Writing category to drop a mysterious prop into Chapter 1 and force a scene forward when writer's block hits.",
  },
  {
    question: "Can I use it for party games like Pictionary, Charades, or improv?",
    answer:
      "Yes. Pick the Party or Weird category, set the batch count to 6 or 12, and tap Copy All to paste a ready-to-play prompt list for Pictionary, Charades, Taboo, or classroom warm-ups.",
  },
  {
    question: "Can I save my favorite random things for later?",
    answer:
      "Yes. Click Save on any card to build a local shortlist stored in your browser, and copy your entire saved list in one click—100% free with no login required.",
  },
];

const CATEGORY_GUIDE = [
  {
    category: "Everyday Objects",
    bestFor: "Improv pitches, memory games, ESL vocabulary & design sprints",
    sample: "Ceramic coffee mug, Cast-iron skillet, Folding umbrella",
  },
  {
    category: "Weird",
    bestFor: "Comedy writing, absurd debates & laugh-out-loud party rounds",
    sample: "Disco ball helmet, Yodeling pickle, Clock running counterclockwise",
  },
  {
    category: "Drawing",
    bestFor: "Daily sketchbook warm-ups, still-life studies & illustration prompts",
    sample: "Cat curled in a ramen bowl, Antique typewriter sprouting wildflowers",
  },
  {
    category: "Writing",
    bestFor: "Short-story hooks, mystery clues & tabletop RPG loot",
    sample: "Train pass to a vanished station, Pocket watch stopped at 3:14 AM",
  },
  {
    category: "Party",
    bestFor: "Charades, Pictionary, icebreakers & team-building challenges",
    sample: "Confetti cannon, Giant Jenga tower, Karaoke microphone",
  },
];

export default function RandomThingGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Random Thing Generator"
      heading={["Random Thing", "Generator"]}
      intro={`Generate 1 to 12 random things in one click from ${TOTAL_ITEMS} curated items and ${TOTAL_COMBOS.toLocaleString("en-US")}+ prompt twists across ${THING_CATEGORIES.join(", ")} — with one-click copy and saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>random thing generator</strong> draws 1–12 non-repeating items per click
          across <strong>5 categories</strong> (Everyday Objects, Weird, Drawing, Writing, Party),
          complete with toggleable creative prompt twists, one-click copy, and browser-saved
          favorites.
        </>
      }
      related={[
        { href: "/random-bird-generator", label: "Random bird generator" },
        { href: "/random-object-generator", label: "Random object generator" },
        { href: "/art-prompt-generator", label: "Art prompt generator" },
        { href: "/random-idea-generator", label: "Random idea generator" },
        { href: "/story-prompt-generator", label: "Story prompt generator" },
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/drag-name-generator", label: "Drag name generator" },
        { href: "/italian-name-generator", label: "Italian name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>5 random thing categories compared</SectionTitle>
          <p>
            Different creative sessions need different kinds of sparks—a still-life sketch wants
            rich visual texture, while a game-night round wants something instantly recognizable or
            hilariously absurd:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-thing-categories-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Best Used For</th>
                  <th className="py-2">Sample Things</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CATEGORY_GUIDE.map((row) => (
                  <tr key={row.category}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.category}
                    </td>
                    <td className="py-2 pr-3">{row.bestFor}</td>
                    <td className="py-2">{row.sample}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>3 fast ways to spark ideas with random things</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>The 2-Thing Mashup:</strong> Roll a batch of 3 and combine any two unrelated
              items into a brand-new invention, sketch subject, or comedy prop.
            </li>
            <li>
              <strong>60-Second Sketch Sprint:</strong> Set Category to <strong>Drawing</strong>,
              roll 1 thing, and sketch it before a one-minute timer runs out to defeat blank-page
              hesitation.
            </li>
            <li>
              <strong>Scene-Starter Prop:</strong> Pick <strong>Writing</strong> with Prompt Twist
              enabled and drop the object into the opening paragraph of your story.
            </li>
          </ul>

          <SectionTitle>Keep brainstorming with more randomizers</SectionTitle>
          <p>
            Looking for a full drawing scene, a story premise, or character names to go with your
            prop? Try our{" "}
            <a href="/art-prompt-generator" className={linkClass}>
              art prompt generator
            </a>
            ,{" "}
            <a href="/random-idea-generator" className={linkClass}>
              random idea generator
            </a>
            ,{" "}
            <a href="/random-object-generator" className={linkClass}>
              random object generator
            </a>
            ,{" "}
            <a href="/random-name-generator" className={linkClass}>
              random name generator
            </a>
            , or return to the{" "}
            <a href="/" className={linkClass}>
              Random Topic Generator
            </a>
            .
          </p>
        </>
      }
    >
      <RandomThingGenerator />
    </GeneratorPageShell>
  );
}

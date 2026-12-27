import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import CharadesPartyGenerator from "@/components/generators/CharadesPartyGenerator";
import { CHARADES_GEN_CATEGORIES, CHARADES_GEN_WORDS } from "@/data/charadesGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/charades-generator";
const UPDATED = "2026-12-13";
const TITLE = "Charades Generator — Free Holiday, Movie & Party Words";
const DESCRIPTION =
  "Free charades generator with 270+ Christmas, movie, action, animal, kids & adult words, 60s/90s timer, Got It/Skip controls & Team A/B scoreboard.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free charades generator with Christmas, movie, action, animal, kids and adult categories, 60s/90s timer and team scoreboard",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "charades generator",
    "christmas charades generator",
    "charades word generator",
    "party charades ideas",
    "charades for kids",
    "hard charades for adults",
    "charades timer and scoreboard",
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
    question: "How many words and categories are in this charades generator?",
    answer: `This charades generator includes ${CHARADES_GEN_WORDS.length} curated, non-duplicate prompts across 6 party-ready categories: Christmas & Holiday, Movies, Actions, Animals, Easy for Kids, and Hard for Adults — plus Easy, Medium, and Hard difficulty filters.`,
  },
  {
    question: "Does it include a 60-second and 90-second charades timer?",
    answer:
      "Yes. Toggle between 60s (classic party pace) and 90s (great for kids or harder adult phrases), press Start, and use the Got It (+1) and Skip buttons to cycle words quickly while the countdown runs.",
  },
  {
    question: "How does the Team A / Team B scoreboard work?",
    answer:
      "Click Team A or Team B (or press Switch Turn) to set the active team. Every time you press Got It, the active team automatically scores +1 point and the word is logged in your Drawn Words History.",
  },
  {
    question: "Can I play Christmas & Holiday charades with family?",
    answer:
      "Yes! Select the Christmas & Holiday category for 45 festive prompts like Decorating the Christmas Tree, Santa Stuck in the Chimney, Untangling Christmas Lights, and White Elephant Steal — all family-friendly.",
  },
  {
    question: "Does the generator repeat words during a party?",
    answer:
      "No. Every word drawn is tracked in the no-repeat deck until all matching prompts in your current filter have been played, then the deck reshuffles automatically.",
  },
  {
    question: "What are the basic hand signals for charades?",
    answer:
      "Hold up fingers for the number of words, tap your forearm for syllables, crank an imaginary camera for Movies, cup your ear for 'sounds like', and wave toward yourself when teammates are getting close. No talking, mouthing words, or pointing at objects.",
  },
];

const CHARADES_SIGNALS = [
  { signal: "Hold up fingers (1, 2, 3…)", meaning: "Total number of words in the prompt (then which word you are acting)" },
  { signal: "Tap fingers on forearm", meaning: "Number of syllables in the current word" },
  { signal: "Crank an old film camera", meaning: "Movie title" },
  { signal: "Cup hand behind ear", meaning: "Sounds like / rhymes with" },
  { signal: "Pinch thumb & index finger", meaning: "Small word (a, an, the, of, in)" },
  { signal: "Pull hands apart wide", meaning: "Longer word or stretch it out" },
  { signal: "Wave hands toward yourself", meaning: "Keep guessing — you are getting warm!" },
];

export default function CharadesGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Charades Generator"
      heading={["Charades", "Generator"]}
      intro={`Instant party charades with ${CHARADES_GEN_WORDS.length} curated words across Christmas & Holiday, Movies, Actions, Animals, Easy for Kids, and Hard for Adults. Includes a 60s/90s countdown timer, Got It / Skip buttons, Team A vs. Team B scoreboard, and drawn-word history.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free charades generator delivers {CHARADES_GEN_WORDS.length} unique, actable prompts across 6 categories
          (Christmas &amp; Holiday, Movies, Actions, Animals, Easy for Kids, Hard for Adults) with Easy/Medium/Hard
          difficulty filtering, a built-in 60s/90s countdown timer, Got It &amp; Skip buttons, live Team A/B scoring,
          and no-repeat draw history.
        </>
      }
      related={[
        { href: "/charades/adults", label: "Funny charades for adults" },
        { href: "/charades/actions", label: "Two-step charades actions" },
        { href: "/imposter-game", label: "Imposter word game" },
        { href: "/random-celebrity-generator", label: "Random celebrity generator" },
        { href: "/wavelength-game", label: "Wavelength spectrum game" },
        { href: "/pictionary-word-generator", label: "Pictionary word generator" },
        { href: "/family-feud-game-maker", label: "Family Feud game maker" },
        { href: "/scattergories-list-generator", label: "Scattergories list generator" },
        { href: "/charades/christmas", label: "Christmas charades" },
        { href: "/icebreaker-questions", label: "Icebreaker questions generator" },
        { href: "/charades", label: "Classic charades deck" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>How to play charades in 60 seconds</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              <strong>Split into Team A and Team B</strong> (or use our{" "}
              <Link prefetch={false} href="/random-team-generator" className={linkClass}>
                random team generator
              </Link>{" "}
              for fair squads).
            </li>
            <li>
              <strong>Pick a category &amp; difficulty:</strong> Choose <em>Christmas &amp; Holiday</em> for festive
              gatherings, <em>Easy for Kids</em> for mixed-age family nights, or <em>Hard for Adults</em> for a party
              challenge.
            </li>
            <li>
              <strong>Read &amp; hide the word:</strong> Hand the phone to the actor, tap <em>Hide Word</em> if nearby
              players can see the screen, and press <em>Start</em> on the 60s or 90s timer.
            </li>
            <li>
              <strong>Act silently — no talking or mouthing words.</strong> Press <em>Got It</em> (+1 point) or{" "}
              <em>Skip</em> to keep the round moving until the buzzer hits 0:00.
            </li>
            <li>
              <strong>Switch turns</strong> and play to 10 or 15 points — every prompt is saved in your Drawn Words
              History with zero repeats.
            </li>
          </ol>

          <SectionTitle>Charades hand signals &amp; rules quick reference</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-charades-rules-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Hand Signal</th>
                  <th className="py-2">What It Means</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CHARADES_SIGNALS.map((row) => (
                  <tr key={row.signal}>
                    <td className="py-2 pr-3 font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.signal}
                    </td>
                    <td className="py-2">{row.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Sample charades prompts by category</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CHARADES_GEN_CATEGORIES.map((cat) => {
              const items = CHARADES_GEN_WORDS.filter((w) => w.category === cat.id);
              const sample = items.slice(0, 5).map((w) => w.word).join(", ");
              return (
                <div key={cat.id} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5">
                  <p className="font-bold text-[var(--text-primary)]">
                    {cat.emoji} {cat.label} ({items.length})
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{cat.blurb}</p>
                  <p className="text-sm mt-2">{sample}</p>
                </div>
              );
            })}
          </div>

          <SectionTitle>Keep game night going</SectionTitle>
          <p>
            Ready for the next party round? Sketch prompts with our{" "}
            <Link prefetch={false} href="/pictionary-word-generator" className={linkClass}>
              Pictionary word generator
            </Link>
            , host a survey showdown with the{" "}
            <Link prefetch={false} href="/family-feud-game-maker" className={linkClass}>
              Family Feud game maker
            </Link>
            , or roll a 20-sided letter die in the{" "}
            <Link prefetch={false} href="/scattergories-list-generator" className={linkClass}>
              Scattergories list generator
            </Link>
            . Want multi-round pass-and-play games on one phone? Try our{" "}
            <Link prefetch={false} href="/imposter-game" className={linkClass}>
              Imposter word game
            </Link>{" "}
            or{" "}
            <Link prefetch={false} href="/wavelength-game" className={linkClass}>
              Wavelength spectrum game
            </Link>
            .
          </p>
        </>
      }
    >
      <CharadesPartyGenerator />
    </GeneratorPageShell>
  );
}

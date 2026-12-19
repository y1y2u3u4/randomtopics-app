/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import PlanetNameGenerator from "@/components/generators/PlanetNameGenerator";
import { ALL_PLANETS, PLANET_STYLES } from "@/data/planetNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/planet-name-generator";
const UPDATED = "2026-12-14";
const TITLE = "Planet Name Generator — Sci-Fi, Fantasy & Alien Worlds";
const DESCRIPTION =
  "Free planet name generator for sci-fi, fantasy, gas giant, habitable & alien worlds. Generate 1–10 planets with atmosphere & biome tags, copy & favorite.";

const SOCIAL = generatorSocial({
  card: "fantasy-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Planet name generator for sci-fi, fantasy, gas giant, habitable, and alien worlds with atmosphere and biome tags",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "planet name generator",
    "sci fi planet name generator",
    "fantasy planet name generator",
    "alien planet name generator",
    "gas giant name generator",
    "habitable planet names",
    "random planet names",
    "worldbuilding planet generator",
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
    question: "How does this planet name generator work?",
    answer:
      `Choose a world style — Sci-Fi, Fantasy, Gas Giant, Habitable, Alien, or All (${ALL_PLANETS.length} handcrafted worlds) — pick 1 to 10 planets per batch, and click Generate Planets. Every world card includes atmosphere, gravity, biome, and moon tags plus a short lore summary, one-click copy, and a saved favorites shortlist.`,
  },
  {
    question: "What planet styles are included?",
    answer:
      "Five distinct styles: Sci-Fi (colony designations and star-sector hubs), Fantasy (mythic realms and floating skies), Gas Giant (storm-banded titans with shepherd moons), Habitable (breathable Earth-like garden worlds), and Alien (exotic non-terrestrial biospheres and atmospheres).",
  },
  {
    question: "Can I use these planet names for novels, D&D, Traveller, or video games?",
    answer:
      "Yes. All planet names, attribute tags, and summaries are original worldbuilding prompts free for fiction, tabletop sci-fi/fantasy campaigns, indie games, and classroom astronomy projects with no login or attribution required.",
  },
  {
    question: "How do the planet attribute tags help with worldbuilding?",
    answer:
      "Each card pairs its name with Atmosphere, Gravity, Biome, and Moon count tags so you immediately know how characters breathe, move, and travel on that world — for example, a 0.65g world with thick air naturally invites glider cities, while a 2.6g gas giant belongs in orbit around habitable moons.",
  },
  {
    question: "Does No Repeats keep track of worlds I already rolled?",
    answer:
      "Yes. With No repeats checked (enabled by default), every drawn planet is removed from your current session pool until all matching worlds have appeared, then the star map reshuffles automatically.",
  },
  {
    question: "Can I save favorite planets while building a whole star system?",
    answer:
      "Yes. Tap Save on any planet card to keep it in the Saved Planets shortlist below. Your favorites persist in local browser storage so you can assemble an entire galaxy sector and copy the whole list in one click.",
  },
];

const STYLE_SAMPLES = PLANET_STYLES.map((style) => {
  const picks = ALL_PLANETS.filter((p) => p.style === style).slice(0, 3);
  return {
    style,
    names: picks.map((p) => p.name).join(", "),
    sampleTags: `${picks[0].atmosphere} · ${picks[0].gravity} · ${picks[0].biome}`,
  };
});

export default function PlanetNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Planet Name Generator"
      heading={["Planet Name", "Generator"]}
      intro={`Generate evocative world names from ${ALL_PLANETS.length} handcrafted Sci-Fi, Fantasy, Gas Giant, Habitable, and Alien planets. Every world comes with atmosphere, gravity, biome, and moon tags, a concise story hook, instant copy, and a saved shortlist.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free planet name generator draws 1–10 original worlds per click from {ALL_PLANETS.length} handcrafted
          planets across 5 styles ({PLANET_STYLES.join(", ")}). Every planet includes atmosphere, gravity, biome, and
          moon attribute tags, a one-line lore hook, one-click copy, and local favorites — zero sign-up required.
        </>
      }
      related={[
        { href: "/fantasy-world-name-generator", label: "Fantasy world name generator" },
        { href: "/fantasy-city-name-generator", label: "Fantasy city name generator" },
        { href: "/fantasy-world-generator", label: "Fantasy world generator" },
        { href: "/star-wars-name-generator", label: "Star Wars name generator" },
        { href: "/city-name-generator", label: "City name generator" },
        { href: "/country-name-generator", label: "Country name generator" },
        { href: "/fantasy-map-maker", label: "Fantasy map maker" },
        { href: "/superhero-name-generator", label: "Superhero name generator" },
        { href: "/nickname-generator", label: "Nickname generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Five planet naming styles for sci-fi and fantasy worldbuilding</SectionTitle>
          <p>
            A convincing star system sounds layered: astronomical catalog names for outer colonies, lyrical vowel-rich
            names for mythic worlds, heavy Latinate titles for ringed gas giants, and crisp alien syllables for distant
            biospheres. Mixing two styles inside one sector instantly tells readers who discovered each planet first.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-planet-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Example Planets</th>
                  <th className="py-2">Sample Attribute Tags</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_SAMPLES.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">{row.style}</td>
                    <td className="py-2 pr-3">{row.names}</td>
                    <td className="py-2 text-[var(--text-muted)]">{row.sampleTags}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Quick checklist for naming planets in a star system</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Signal the genre in two syllables:</strong> Numerals and Roman numerals (<em>Kepler-442 Prime</em>,{" "}
              <em>Hyperion IX</em>) immediately cue hard sci-fi, while soft endings (<em>Eldoria</em>, <em>Valenmere</em>)
              signal high fantasy.
            </li>
            <li>
              <strong>Anchor a visual tag to the name:</strong> Pair your planet with one unforgettable detail — like
              liquid-methane seas, bioluminescent atolls, or a five-moon skyline — so readers remember it chapters later.
            </li>
            <li>
              <strong>Vary starting letters across your star chart:</strong> Save 4–6 favorites with distinct opening
              sounds so players never mix up two destinations mid-campaign.
            </li>
          </ul>

          <SectionTitle>Expand your world with matching generators</SectionTitle>
          <p>
            Turn a planet name into a complete setting with our{" "}
            <a href="/fantasy-world-generator" className={linkClass}>
              fantasy world generator
            </a>
            , sketch coastlines and continents in the{" "}
            <a href="/fantasy-map-maker" className={linkClass}>
              fantasy map maker
            </a>
            , name its capitals with the{" "}
            <a href="/city-name-generator" className={linkClass}>
              city name generator
            </a>{" "}
            and{" "}
            <a href="/country-name-generator" className={linkClass}>
              country name generator
            </a>
            , or populate its orbital stations with cosmic heroes from our{" "}
            <a href="/superhero-name-generator" className={linkClass}>
              superhero name generator
            </a>
            .
          </p>
        </>
      }
    >
      <PlanetNameGenerator />
    </GeneratorPageShell>
  );
}

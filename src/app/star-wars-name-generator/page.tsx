/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import StarWarsNameGenerator from "@/components/generators/StarWarsNameGenerator";
import {
  STAR_WARS_STYLES,
  getStarWarsPoolSize,
} from "@/data/starWarsNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/star-wars-name-generator";
const UPDATED = "2026-12-16";
const TITLE = "Star Wars Name Generator — Original Sci-Fi Galaxy Names";
const DESCRIPTION =
  "Unofficial fan-inspired sci-fi name generator for Jedi-style knights, smugglers, droids, bounty hunters & alien species with original lore. 100% free.";

const SOCIAL = generatorSocial({
  card: "character-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Unofficial fan-inspired Star Wars style sci-fi name generator creating original Jedi-inspired, smuggler, droid, bounty hunter, and alien species names with short lore",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "star wars name generator",
    "jedi name generator",
    "sci fi character name generator",
    "droid name generator",
    "bounty hunter name generator",
    "smuggler name generator",
    "alien species name generator",
    "original galaxy character names",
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

const TOTAL_COMBOS = getStarWarsPoolSize("all");

const FAQ = [
  {
    question: "Is this an official Star Wars tool or does it copy canon character names?",
    answer:
      "This is an unofficial fan-inspired sci-fi name generator and is not affiliated with, endorsed by, or sponsored by Lucasfilm or Disney. Every name is synthesized locally from original phonetic syllable tables and checked against a strict blocklist so copyrighted canon character names are never copied.",
  },
  {
    question: "How many original galaxy-style names can the syllable engine generate?",
    answer: `Across all five archetypes—${STAR_WARS_STYLES.join(", ")}—the combinatorial syllable and serial-code engine produces over ${TOTAL_COMBOS.toLocaleString("en-US")} distinct original sci-fi names, each paired with a randomized original homeworld, role, and one-sentence backstory.`,
  },
  {
    question: "What makes each sci-fi naming archetype sound different?",
    answer:
      "Jedi-inspired names favor resonant vowel-rich syllables paired with noble order surnames; Smuggler names combine punchy single-syllable first names with gritty frontier surnames; Droid designations generate alphanumeric chassis codes; Bounty Hunter names lean on sharp hard consonants and guild clan names; and Alien Species names use melodic apostrophe-split syllables.",
  },
  {
    question: "Can I use these generated sci-fi names in my tabletop RPG, game, or novel?",
    answer:
      "Yes. Because every generated name and short lore hook is freshly combined from original syllable pools with zero copyrighted franchise names, they are ideal for space-opera tabletop RPGs, fan fiction OCs, indie sci-fi stories, and gaming profiles.",
  },
  {
    question: "Can I generate multiple names at once and save my favorite crew members?",
    answer:
      "Yes. Set Count from 1 to 10, filter by any single archetype or All Styles, re-roll individual cards with one click, copy a single entry or the full batch, and save favorites directly to your browser's local storage.",
  },
  {
    question: "Does this generator require sign-up or external AI credits?",
    answer:
      "No. Everything runs instantly inside your browser using deterministic phonetic tables—free, private, and available offline once loaded.",
  },
];

const STYLE_OVERVIEW: { style: (typeof STAR_WARS_STYLES)[number]; pattern: string; sample: string; count: number }[] = [
  {
    style: "Jedi-inspired",
    pattern: "Resonant 2–3 syllable given name + noble order surname",
    sample: "Kaelen Voryn · Soraia Solen",
    count: getStarWarsPoolSize("Jedi-inspired"),
  },
  {
    style: "Smuggler",
    pattern: "Punchy 1–2 syllable frontier name + crisp rim surname",
    sample: "Jax Corran · Kira Vane",
    count: getStarWarsPoolSize("Smuggler"),
  },
  {
    style: "Droid",
    pattern: "Alphanumeric chassis prefix + unit serial code",
    sample: "KX-714 · M3-L8 · RX-902",
    count: getStarWarsPoolSize("Droid"),
  },
  {
    style: "Bounty Hunter",
    pattern: "Hard-consonant callsign + armored guild/clan name",
    sample: "Torv Krell · Zarek Drath",
    count: getStarWarsPoolSize("Bounty Hunter"),
  },
  {
    style: "Alien Species",
    pattern: "Exotic apostrophe/glottal syllables + star-system lineage",
    sample: "Zha'len Oru · T'kori Vel",
    count: getStarWarsPoolSize("Alien Species"),
  },
];

export default function StarWarsNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Star Wars Name Generator"
      heading={["Star Wars Name", "Generator"]}
      intro={`Unofficial fan-inspired galactic sci-fi name generator creating ${TOTAL_COMBOS.toLocaleString("en-US")}+ 100% original names across Jedi-inspired, Smuggler, Droid, Bounty Hunter & Alien Species styles — complete with original homeworlds and short lore.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This unofficial fan-inspired <strong>Star Wars name generator</strong> is an original
          galactic sci-fi syllable engine with over{" "}
          <strong>{TOTAL_COMBOS.toLocaleString("en-US")}</strong> unique combinations across{" "}
          {STAR_WARS_STYLES.join(", ")}. It generates 1–10 completely original sci-fi character
          names and short lore hooks per click—never copying copyrighted franchise character
          names—with one-click copy, individual re-rolls, and browser-saved favorites.
        </>
      }
      related={[
        { href: "/planet-name-generator", label: "Planet name generator" },
        { href: "/cyberpunk-name-generator", label: "Cyberpunk name generator" },
        { href: "/superhero-name-generator", label: "Superhero name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/roman-name-generator", label: "Roman name generator" },
        { href: "/random-celebrity-generator", label: "Random celebrity generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>How original galactic sci-fi naming works</SectionTitle>
          <p>
            Great space-opera names feel instantly evocative the moment you read them aloud—even
            when every single syllable is brand new. Instead of recycling trademarked movie
            characters, our <strong>unofficial fan-inspired sci-fi generator</strong> models the
            phonetic rhythm of classic galactic archetypes: flowing vowels for mystic knights,
            clipped frontier names for outer-rim pilots, crisp serial designations for droids,
            percussive consonants for armored trackers, and melodic apostrophe breaks for alien
            species.
          </p>

          <SectionTitle>Five galactic archetypes &amp; syllable structures</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-starwars-style-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Archetype</th>
                  <th className="py-2 pr-3">Phonetic Formula</th>
                  <th className="py-2 pr-3">Original Samples</th>
                  <th className="py-2">Combos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_OVERVIEW.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.style}
                    </td>
                    <td className="py-2 pr-3">{row.pattern}</td>
                    <td className="py-2 pr-3">{row.sample}</td>
                    <td className="py-2 whitespace-nowrap">{row.count.toLocaleString("en-US")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Build an entire original sci-fi universe</SectionTitle>
          <p>
            Need star systems, neon megacities, and rival factions to go with your new crew? Name
            their home sector in our{" "}
            <a href="/planet-name-generator" className={linkClass}>
              planet name generator
            </a>
            , roll gritty orbital hackers in the{" "}
            <a href="/cyberpunk-name-generator" className={linkClass}>
              cyberpunk name generator
            </a>
            , build comic-style champions in the{" "}
            <a href="/superhero-name-generator" className={linkClass}>
              superhero name generator
            </a>
            , or explore classical empires with the{" "}
            <a href="/roman-name-generator" className={linkClass}>
              Roman name generator
            </a>{" "}
            and{" "}
            <a href="/character-name-generator" className={linkClass}>
              character name generator
            </a>
            .
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            <strong>Disclaimer:</strong> RandomTopics provides this tool strictly as an unofficial
            fan-inspired original sci-fi name generator. It is not affiliated with, endorsed by, or
            connected to Lucasfilm Ltd. or The Walt Disney Company.
          </p>
        </>
      }
    >
      <StarWarsNameGenerator />
    </GeneratorPageShell>
  );
}

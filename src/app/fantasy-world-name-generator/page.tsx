/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import FantasyWorldNameGenerator from "@/components/generators/FantasyWorldNameGenerator";
import {
  WORLD_REGIONS,
  WORLD_STYLES,
  WORLD_SYLLABLES,
  getFantasyWorldComboCount,
} from "@/data/fantasyWorldNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/fantasy-world-name-generator";
const UPDATED = "2026-12-19";
const TITLE = "Fantasy World Name Generator — Continents, Kingdoms & Realms";
const DESCRIPTION =
  "Free fantasy world name generator for novels, D&D & worldbuilding. Filter by style, region (world, continent, kingdom) & syllables with lore hooks & copy.";

const SOCIAL = generatorSocial({
  card: "fantasy-map-maker",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Fantasy World Name Generator with style, region, and syllable filters for worlds, continents, kingdoms, empires, archipelagos, and realms",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "fantasy world name generator",
    "world name generator",
    "fantasy continent name generator",
    "fantasy kingdom name generator",
    "fantasy realm name generator",
    "dnd world name generator",
    "worldbuilding name generator",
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

const TOTAL_COMBOS = getFantasyWorldComboCount();

const FAQ = [
  {
    question: "What types of places can this fantasy world name generator create?",
    answer:
      "You can generate names for entire Worlds, Continents, Kingdoms, Empires, Archipelagos, and planar Realms—each paired with a matching climate, regional epithet, and one-sentence worldbuilding lore hook.",
  },
  {
    question: "Can I filter fantasy world names by syllable length and genre style?",
    answer:
      "Yes. Combine any of 6 styles (High Fantasy, Dark Fantasy, Mythic, Celestial, Norse, Arcane) with Short (2), Medium (3), or Epic (4+) syllable structures so every map label fits your setting's cadence.",
  },
  {
    question: "How many unique fantasy world names can it generate?",
    answer: `Across ${WORLD_STYLES.length} linguistic styles, ${WORLD_REGIONS.length} regional scales, and ${WORLD_SYLLABLES.length} syllable lengths, the root engine generates ${TOTAL_COMBOS.toLocaleString("en-US")}+ unique combinations with no-repeat tracking.`,
  },
  {
    question: "Can I turn off world epithets for clean map labels?",
    answer:
      "Yes. Uncheck Include World Epithet to copy just the bare world, continent, or kingdom name directly onto your map, campaign wiki, or novel outline.",
  },
  {
    question: "How do I save favorite world names for a D&D campaign or novel?",
    answer:
      "Click Save on any card to build a Saved World Atlas in your browser's local storage, then copy your entire shortlist in one click whenever you are ready.",
  },
  {
    question: "Are the generated fantasy world names free for commercial novels and games?",
    answer:
      "Yes. All names, epithets, and lore hooks are procedurally combined in your browser, 100% original, and free to use in novels, tabletop RPGs, video games, and streams.",
  },
];

const STYLE_GUIDE = [
  {
    style: "High Fantasy",
    cadence: "Flowing vowels & noble suffixes (-oria, -gard, -vale)",
    sample: "Aelenoria, Valdor, Sylenvale",
  },
  {
    style: "Dark Fantasy",
    cadence: "Hard stops & brooding roots (Mor-, Drak-, -scar, -mourn)",
    sample: "Morulscar, Drakmourn, Vexagoth",
  },
  {
    style: "Mythic",
    cadence: "Classical Mediterranean & bronze-age endings (-os, -adia, -eria)",
    sample: "Thyros, Olymadia, Aegeria",
  },
  {
    style: "Celestial",
    cadence: "Luminous, airy syllables (-ion, -ael, -elia)",
    sample: "Aurelion, Lumaethia, Caelis",
  },
  {
    style: "Norse",
    cadence: "Crisp northern roots & fjords (-heim, -gard, -fell, -vik)",
    sample: "Kaldheim, Skalagard, Hrimfell",
  },
  {
    style: "Arcane",
    cadence: "Crystalline, otherworldly consonants (-yx, -orium, -ethra)",
    sample: "Zyrixorium, Vaelix, Aethra",
  },
];

export default function FantasyWorldNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Fantasy World Name Generator"
      heading={["Fantasy World", "Name Generator"]}
      intro={`Generate ${TOTAL_COMBOS.toLocaleString("en-US")}+ original fantasy world, continent, kingdom, and empire names. Filter by style (${WORLD_STYLES.join(", ")}), region scale (${WORLD_REGIONS.join(", ")}), and syllable length — complete with climates, lore hooks, saved atlas, and one-click copy.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>fantasy world name generator</strong> combines{" "}
          <strong>6 genre styles</strong> (High Fantasy, Dark Fantasy, Mythic, Celestial, Norse,
          Arcane), <strong>6 geographic scales</strong> (World, Continent, Kingdom, Empire,
          Archipelago, Realm), and <strong>3 syllable lengths</strong> to produce map-ready names,
          epithets, climates, and lore hooks with one-click copy.
        </>
      }
      related={[
        { href: "/fantasy-world-generator", label: "Fantasy world generator" },
        { href: "/fantasy-city-name-generator", label: "Fantasy city name generator" },
        { href: "/fantasy-map-maker", label: "Fantasy map maker" },
        { href: "/planet-name-generator", label: "Planet name generator" },
        { href: "/country-name-generator", label: "Country name generator" },
        { href: "/demon-name-generator", label: "Demon name generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/town-name-generator", label: "Town name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>6 fantasy world naming styles compared</SectionTitle>
          <p>
            Consistent phonology makes a fantasy map feel real at a glance. Pick one linguistic
            family per continent or empire so readers and tabletop players instantly tell northern
            borderlands from mythic southern seas:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-world-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Phonetic Feel</th>
                  <th className="py-2">Sample World Names</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_GUIDE.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.style}
                    </td>
                    <td className="py-2 pr-3">{row.cadence}</td>
                    <td className="py-2">{row.sample}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Worldbuilding tips for naming continents &amp; kingdoms</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Reserve Epic (4+) names for ancient worlds &amp; empires:</strong> Longer
              names like <em>Aelenoria</em> or <em>Zyrixorium</em> carry mythic weight on a world
              map, while <strong>Short (2)</strong> names like <em>Kaldheim</em> or <em>Thyros</em>{" "}
              roll off the tongue in dialogue.
            </li>
            <li>
              <strong>Give each region its own phonetic signature:</strong> Use Norse roots for cold
              northern kingdoms, Mythic suffixes for island archipelagos, and Dark Fantasy stops for
              cursed border marches.
            </li>
            <li>
              <strong>Turn the epithet into a campaign hook:</strong> Every generated epithet and
              lore sentence gives you an instant conflict—like vanishing tide-charts or a moon-cycle
              monolith—before Session Zero even starts.
            </li>
          </ul>

          <SectionTitle>Complete your fantasy atlas</SectionTitle>
          <p>
            Once your world has a name, flesh out its full setting with our{" "}
            <a href="/fantasy-world-generator" className={linkClass}>
              fantasy world generator
            </a>
            , draw its coastline in the{" "}
            <a href="/fantasy-map-maker" className={linkClass}>
              fantasy map maker
            </a>
            , and populate its borders using our{" "}
            <a href="/fantasy-city-name-generator" className={linkClass}>
              fantasy city name generator
            </a>
            ,{" "}
            <a href="/town-name-generator" className={linkClass}>
              town name generator
            </a>
            ,{" "}
            <a href="/planet-name-generator" className={linkClass}>
              planet name generator
            </a>
            , and{" "}
            <a href="/demon-name-generator" className={linkClass}>
              demon name generator
            </a>
            .
          </p>
        </>
      }
    >
      <FantasyWorldNameGenerator />
    </GeneratorPageShell>
  );
}

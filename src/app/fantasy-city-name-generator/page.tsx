/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import FantasyCityNameGenerator from "@/components/generators/FantasyCityNameGenerator";
import {
  FANTASY_CITY_SCALES,
  FANTASY_CITY_STYLES,
  getFantasyCityPoolSize,
} from "@/data/fantasyCityNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/fantasy-city-name-generator";
const UPDATED = "2026-12-17";
const TITLE = "Fantasy City Name Generator — 6 Kingdom Styles & Lore";
const DESCRIPTION =
  "Free fantasy city name generator across High Fantasy, Dark, Elven, Dwarven, Coastal & Desert styles by Village, City & Capital — with lore hooks & copy.";

const SOCIAL = generatorSocial({
  card: "fantasy-map-maker",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Fantasy City Name Generator across High Fantasy, Dark, Elven, Dwarven, Coastal, and Desert kingdom styles by Village, City, and Capital with one-sentence lore hooks",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "fantasy city name generator",
    "dnd city name generator",
    "fantasy kingdom city names",
    "elven city name generator",
    "dwarven city name generator",
    "dark fantasy city names",
    "fantasy capital name generator",
    "desert fantasy city names",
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

const TOTAL_COMBOS = getFantasyCityPoolSize("all", "all");

const STYLE_OVERVIEW = [
  {
    style: "High Fantasy",
    vibe: "Sun-lit spires, knightly strongholds, royal river kingdoms",
    samples: "Silvercrown, Dawnbridge, Aurehaven",
    combos: getFantasyCityPoolSize("High Fantasy", "all").toLocaleString("en-US"),
  },
  {
    style: "Dark",
    vibe: "Volcanic fortresses, cursed moorlands, obsidian capitals",
    samples: "Cinderscar, Grimhollow, Dreadspire",
    combos: getFantasyCityPoolSize("Dark", "all").toLocaleString("en-US"),
  },
  {
    style: "Elven",
    vibe: "Lyrical woodland canopies, starlit mirror-lakes, timeless courts",
    samples: "Aelthalas, Sylglade, Lyrveth",
    combos: getFantasyCityPoolSize("Elven", "all").toLocaleString("en-US"),
  },
  {
    style: "Dwarven",
    vibe: "Under-mountain holds, magma foundries, rune-carved vaults",
    samples: "Khaz-Forge, Kar-Barak, Grumdelve",
    combos: getFantasyCityPoolSize("Dwarven", "all").toLocaleString("en-US"),
  },
  {
    style: "Coastal",
    vibe: "Free ports, sea-stack villages, merchant archipelago republics",
    samples: "Saltcove, Stormport, Pearlharbor",
    combos: getFantasyCityPoolSize("Coastal", "all").toLocaleString("en-US"),
  },
  {
    style: "Desert",
    vibe: "Oasis trade-cities, sandstone citadels, star-gazing bazaars",
    samples: "Qarmar, Sahr-Well, Zafspire",
    combos: getFantasyCityPoolSize("Desert", "all").toLocaleString("en-US"),
  },
];

const FAQ = [
  {
    question: "How does this fantasy city name generator avoid repetitive gibberish?",
    answer: `Every kingdom style uses its own culturally coherent prefix bank, scale-matched suffixes (Village, City, or Capital), and optional regional titles—yielding ${TOTAL_COMBOS.toLocaleString("en-US")} distinct non-repeating combinations with automatic boundary smoothing so names stay crisp and pronounceable at the tabletop.`,
  },
  {
    question: "What changes when I switch between Village, City, and Capital?",
    answer:
      "Changing the scale adjusts four elements together: the place-name suffix (such as -brook/-cove for villages vs. -spire/-citadel/-dum for capitals), the population estimate, the signature landmark, and the one-sentence city lore hook.",
  },
  {
    question: "Which six kingdom styles are supported?",
    answer:
      "You can filter by High Fantasy, Dark, Elven, Dwarven, Coastal, and Desert—or leave All Styles selected to roll a balanced sampler across every biome in a single batch.",
  },
  {
    question: "Can I use these fantasy city names in D&D, Pathfinder, novels, or indie games?",
    answer:
      "Yes. All generated city names, landmarks, and one-sentence lore hooks are 100% original and free to use in commercial or personal fiction, tabletop RPG campaigns, maps, and video games with no sign-up or attribution needed.",
  },
  {
    question: "How do I keep track of favorite city names while building a whole map?",
    answer:
      "Tap Save on any city card to store it in your Saved Fantasy Cities shortlist inside your browser's local storage. You can re-roll individual cards, keep rolling new regions with No repeats enabled, and copy your whole atlas shortlist in one click.",
  },
  {
    question: "How is this different from the general City Name Generator?",
    answer:
      "This page focuses exclusively on fantasy worldbuilding with dedicated Elven, Dwarven, High Fantasy, Dark, Coastal, and Desert root engines plus scale-tailored landmarks and lore hooks. If you also need sci-fi or real-world European city styles, pair it with our general City Name Generator.",
  },
];

export default function FantasyCityNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Fantasy City Name Generator"
      heading={["Fantasy City Name", "Generator"]}
      intro={`Roll ${TOTAL_COMBOS.toLocaleString("en-US")} non-repeating fantasy city names across ${FANTASY_CITY_STYLES.length} kingdom styles (High Fantasy, Dark, Elven, Dwarven, Coastal & Desert) and ${FANTASY_CITY_SCALES.length} settlement scales (Village, City & Capital) — each paired with a landmark, population, and one-sentence lore hook.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>fantasy city name generator</strong> blends culturally consistent roots
          and scale-matched endings across <strong>6 kingdom styles</strong> (High Fantasy, Dark,
          Elven, Dwarven, Coastal, Desert) and <strong>3 scales</strong> (Village, City, Capital)
          for {TOTAL_COMBOS.toLocaleString("en-US")} unique combinations. Every card includes a
          one-sentence city background hook, landmark, population, single-card re-roll, one-click
          copy, and browser-saved favorites—100% instant and free.
        </>
      }
      related={[
        { href: "/fantasy-world-name-generator", label: "Fantasy world name generator" },
        { href: "/city-name-generator", label: "City name generator" },
        { href: "/town-name-generator", label: "Town name generator" },
        { href: "/village-name-generator", label: "Village name generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/fantasy-world-generator", label: "Fantasy world generator" },
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/planet-name-generator", label: "Planet name generator" },
        { href: "/otp-prompt-generator", label: "OTP prompt generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>6 fantasy kingdom styles at a glance</SectionTitle>
          <p>
            Cohesive maps make a fictional continent feel real before a single scene begins. By
            keeping prefixes and suffixes locked to one linguistic culture—lyrical vowels for Elven
            sanctuaries, hard stone consonants for Dwarven holds, salt-and-tide roots for Coastal
            ports—every settlement in a province naturally sounds like it shares the same history:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-fcity-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Kingdom Style</th>
                  <th className="py-2 pr-3">Atmosphere &amp; Terrain</th>
                  <th className="py-2 pr-3">Sample Names</th>
                  <th className="py-2">Combinations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_OVERVIEW.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.style}
                    </td>
                    <td className="py-2 pr-3">{row.vibe}</td>
                    <td className="py-2 pr-3">{row.samples}</td>
                    <td className="py-2 whitespace-nowrap">{row.combos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How to match city names to your map scale</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Villages (140–1,450 residents):</strong> Keep names grounded in local terrain
              (<em>-brook, -cove, -glade, -well, -delve</em>). A single vivid detail—like a mossy
              gate or a geothermal tavern—makes an opening RPG stop unforgettable.
            </li>
            <li>
              <strong>Cities (8,500–74,000 citizens):</strong> Favor defensive or commercial endings
              (<em>-bridge, -port, -forge, -hold, -mar</em>) and tie the lore hook to a trade guild,
              chokepoint, or competing faction.
            </li>
            <li>
              <strong>Capitals (115,000–580,000 inhabitants):</strong> Give royal seats unmistakable
              weight (<em>-crown, -spire, -thalas, -barak, -citadel</em>) so players remember the
              realm&apos;s political center after hearing it once.
            </li>
          </ul>

          <SectionTitle>Build out the rest of your fantasy realm</SectionTitle>
          <p>
            Once your capitals and borderlands are named, populate the streets with characters from
            our{" "}
            <a href="/fantasy-name-generator" className={linkClass}>
              fantasy name generator
            </a>{" "}
            or{" "}
            <a href="/random-name-generator" className={linkClass}>
              random name generator
            </a>
            , generate a full magic system and faction conflict in the{" "}
            <a href="/fantasy-world-generator" className={linkClass}>
              fantasy world generator
            </a>
            , fill rural roads with the{" "}
            <a href="/town-name-generator" className={linkClass}>
              town name generator
            </a>{" "}
            and{" "}
            <a href="/village-name-generator" className={linkClass}>
              village name generator
            </a>
            , or compare broader sci-fi and real-world templates in the{" "}
            <a href="/city-name-generator" className={linkClass}>
              city name generator
            </a>
            .
          </p>
        </>
      }
    >
      <FantasyCityNameGenerator />
    </GeneratorPageShell>
  );
}

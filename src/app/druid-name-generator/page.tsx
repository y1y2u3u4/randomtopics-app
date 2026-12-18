/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import DruidNameGenerator from "@/components/generators/DruidNameGenerator";
import {
  DRUID_ELEMENTS,
  DRUID_RACES,
  DRUID_TRADITIONS,
  getDruidComboCount,
} from "@/data/druidNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/druid-name-generator";
const UPDATED = "2026-12-18";
const TITLE = "Druid Name Generator — D&D, WoW, Celtic & Nature Names";
const DESCRIPTION =
  "Free druid name generator for D&D 5e, WoW & fantasy RPGs. Filter by race, tradition (Celtic, Nature, Primal) & gender for names + titles. One-click copy.";

const SOCIAL = generatorSocial({
  card: "dnd-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Druid Name Generator for D&D 5e, WoW, Celtic, Nature, and Primal fantasy druids with race, element, gender filters, druidic titles, circles, and spirit totems",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "druid name generator",
    "dnd druid name generator",
    "wow druid name generator",
    "celtic druid names",
    "elf druid name generator",
    "tauren druid names",
    "firbolg druid names",
    "fantasy nature names",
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

const TOTAL_COMBOS = getDruidComboCount();

const FAQ = [
  {
    question: "Which games and lore settings does this druid name generator support?",
    answer:
      "You can generate names tailored for D&D 5e (Circle of the Moon, Land, Stars, Spores, Wildfire, Dreams), World of Warcraft (Night Elf, Tauren, Worgen, Cenarion Circle), historical Celtic-inspired orders, classic Nature fantasy, and Primal shapeshifters.",
  },
  {
    question: "Can I filter druid names by fantasy race and nature element?",
    answer:
      "Yes. Combine any of 6 races (Elf, Human, Tauren, Firbolg, Worgen, Halfling) with 6 nature elements (Forest, Moon, Storm, Wildfire, Earth, Tide) and Feminine, Masculine, or Neutral gender options.",
  },
  {
    question: "What are Druidic Titles and can I turn them off?",
    answer:
      "Each druid rolls an elemental epithet such as Keeper of the Emerald Bough or Seer of the Silver Crescent, plus a suggested Circle and Wild Shape totem. Uncheck Include Druidic Title if you want just the character's name for a character sheet or MMO nameplate.",
  },
  {
    question: "How many unique druid name combinations can it generate?",
    answer: `Across all ${DRUID_RACES.length} races, ${DRUID_TRADITIONS.length} lore traditions, and ${DRUID_ELEMENTS.length} elements, the engine produces ${TOTAL_COMBOS.toLocaleString("en-US")}+ distinct first-and-surname combinations before even counting druidic titles.`,
  },
  {
    question: "Can I save multiple druid names for an RPG campaign or guild?",
    answer:
      "Yes. Click Save on any card to build a Saved Druid Roster stored locally in your browser, then copy the full roster with circles and spirit totems in one click.",
  },
  {
    question: "Are these druid names free to use in D&D, novels, or streaming?",
    answer:
      "Yes. Every generated name, title, and lore line is 100% original and free for tabletop campaigns, MMO characters, novels, and indie games—no sign-up required.",
  },
];

const TRADITION_GUIDE = [
  {
    tradition: "D&D 5e",
    circles: "Circle of the Moon, Stars, Spores, Wildfire, Land",
    sample: "Thalor Mosswhisper, Pippa Tidebrook",
  },
  {
    tradition: "WoW",
    circles: "Cenarion Circle, Druids of the Claw & Talon",
    sample: "Hamuul Stormtotem, Sylvara Moonclaw",
  },
  {
    tradition: "Celtic",
    circles: "Order of the Oaken Bough, Standing Stones",
    sample: "Brynna Moonmoor, Cernunnos Thornvale",
  },
  {
    tradition: "Nature",
    circles: "Verdant Conclave, Living Seed, Sunleaf",
    sample: "Rowan Emberbloom, Elowen Fernleaf",
  },
  {
    tradition: "Primal",
    circles: "Pack of the First Fang, Bloodmoon Kin",
    sample: "Vespera Stonefang, Fenrir Stormhowl",
  },
];

export default function DruidNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Druid Name Generator"
      heading={["Druid Name", "Generator"]}
      intro={`Generate ${TOTAL_COMBOS.toLocaleString("en-US")}+ fantasy druid names with druidic titles, circles, and Wild Shape totems. Filter by setting (${DRUID_TRADITIONS.join(", ")}), race (${DRUID_RACES.join(", ")}), nature element (${DRUID_ELEMENTS.join(", ")}), and gender — with one-click copy and saved roster.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>druid name generator</strong> blends{" "}
          <strong>6 fantasy races</strong> (Elf, Human, Tauren, Firbolg, Worgen, Halfling),{" "}
          <strong>5 lore traditions</strong> (D&amp;D 5e, WoW, Celtic, Nature, Primal), and{" "}
          <strong>6 nature elements</strong> (Forest, Moon, Storm, Wildfire, Earth, Tide) to create
          distinct druid names, optional druidic titles, circles, and spirit totems with one-click
          copy.
        </>
      }
      related={[
        { href: "/dnd-name-generator", label: "D&D name generator" },
        { href: "/elf-name-generator", label: "Elf name generator" },
        { href: "/paladin-name-generator", label: "Paladin name generator" },
        { href: "/wizard-name-generator", label: "Wizard name generator" },
        { href: "/witch-name-generator", label: "Witch name generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/dnd-character-generator", label: "D&D character generator" },
        { href: "/middle-name-generator", label: "Middle name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>5 druid naming traditions compared</SectionTitle>
          <p>
            A druid&apos;s name immediately signals their bond with the wild—whether they are a
            soft-spoken Firbolg tending mossy ruins, a Night Elf archdruid of the stars, or a
            Celtic-inspired keeper of standing stones:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-druid-traditions-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Tradition</th>
                  <th className="py-2 pr-3">Signature Circles</th>
                  <th className="py-2">Sample Druid Names</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {TRADITION_GUIDE.map((row) => (
                  <tr key={row.tradition}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.tradition}
                    </td>
                    <td className="py-2 pr-3">{row.circles}</td>
                    <td className="py-2">{row.sample}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How to pick a memorable tabletop or MMO druid name</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Anchor the surname to your Circle:</strong> Circle of Wildfire druids shine
              with ash-and-ember roots (<em>Emberbloom, Cinderbough</em>), while Circle of the Moon
              shapeshifters fit silver and nocturnal endings (<em>Moonweaver, Nightclaw</em>).
            </li>
            <li>
              <strong>Match syllables to your race:</strong> Flowing multi-syllable given names suit
              Elves (<em>Aelindra, Sylvara</em>), while earthy, grounded names fit Firbolgs and
              Halflings (<em>Bramble, Pippa, Moss</em>).
            </li>
            <li>
              <strong>Save the title for roleplay introductions:</strong> Use the short name for
              combat and voice chat, and reveal the full epithet (<em>Speaker of the Living
              Root</em>) when meeting archdruids or rival factions.
            </li>
          </ul>

          <SectionTitle>Build the rest of your RPG party</SectionTitle>
          <p>
            Naming a whole tabletop party? Pair your druid with our{" "}
            <a href="/dnd-name-generator" className={linkClass}>
              D&amp;D name generator
            </a>
            ,{" "}
            <a href="/elf-name-generator" className={linkClass}>
              elf name generator
            </a>
            ,{" "}
            <a href="/paladin-name-generator" className={linkClass}>
              paladin name generator
            </a>
            ,{" "}
            <a href="/wizard-name-generator" className={linkClass}>
              wizard name generator
            </a>
            , or{" "}
            <a href="/witch-name-generator" className={linkClass}>
              witch name generator
            </a>
            , and roll full character backstories with the{" "}
            <a href="/dnd-character-generator" className={linkClass}>
              D&amp;D character generator
            </a>
            .
          </p>
        </>
      }
    >
      <DruidNameGenerator />
    </GeneratorPageShell>
  );
}

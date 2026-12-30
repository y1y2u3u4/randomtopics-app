/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import DemonNameGenerator from "@/components/generators/DemonNameGenerator";
import {
  DEMON_FACTIONS,
  DEMON_STYLES,
  DEMON_TONES,
  getDemonComboCount,
} from "@/data/demonNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/demon-name-generator";
const UPDATED = "2026-12-19";
const TITLE = "Demon Name Generator — D&D, Fantasy & Villain Demon Names";
const DESCRIPTION =
  "Free demon name generator for D&D, novels & dark fantasy. Filter by style (Abyssal, Infernal, Gothic), faction & tone with demonic titles & one-click copy.";

const SOCIAL = generatorSocial({
  card: "dnd-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Demon Name Generator for D&D fiends, dark fantasy villains, and warlock patrons with style, faction, and tone filters plus demonic titles",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "demon name generator",
    "dnd demon name generator",
    "female demon name generator",
    "male demon name generator",
    "abyssal name generator",
    "infernal name generator",
    "fantasy villain name generator",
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

const TOTAL_COMBOS = getDemonComboCount();

const FAQ = [
  {
    question: "What styles of demon names can this generator create?",
    answer:
      "Choose from 6 distinct dark-fantasy styles: Abyssal (chaotic, jagged), Infernal (fiery, hierarchical), D&D Fiend (tabletop bosses & warlock patrons), Gothic (aristocratic & eerie), Ancient (mythic bronze-age cadence), and Shadow (slick & sibilant).",
  },
  {
    question: "Can I filter by demonic faction and voice tone?",
    answer:
      "Yes. Pair any style with 6 factions (Blood Legion, Obsidian Court, Void Cult, Cinder Pact, Archfiend House, Blight Swarm) and Masculine, Feminine, or Eldritch naming tones.",
  },
  {
    question: "Do generated demon names include titles and domains?",
    answer:
      "Every card rolls a faction-matched demonic epithet (such as Sovereign of Ashen Forges or Duchess of the Glass Throne) and an infernal domain. Uncheck Include Demonic Title if you only want the bare true-name.",
  },
  {
    question: "How many unique demon names can this tool produce?",
    answer: `Across ${DEMON_STYLES.length} styles, ${DEMON_FACTIONS.length} factions, and ${DEMON_TONES.length} tones, the syllable engine generates ${TOTAL_COMBOS.toLocaleString("en-US")}+ unique non-repeating combinations.`,
  },
  {
    question: "Can I save a shortlist of demon names for my D&D campaign or novel?",
    answer:
      "Yes. Click Save on any card to build a Saved Demon Grimoire stored locally in your browser, and copy the entire list with titles in a single click.",
  },
  {
    question: "Are these demon names free to use in books, games, and streams?",
    answer:
      "Yes. All generated names and titles are 100% original fantasy creations and free for tabletop RPGs, fiction, indie games, and livestreams—no account required.",
  },
];

const STYLE_GUIDE = [
  {
    style: "Abyssal",
    vibe: "Harsh guttural consonants for chaotic demon lords & rifts",
    sample: "Azr'thoth, Khorak, Gorgul",
  },
  {
    style: "Infernal",
    vibe: "Fiery, regal syllables for pact-makers & nine-circle tyrants",
    sample: "Malakor, Belara, Asmodor",
  },
  {
    style: "D&D Fiend",
    vibe: "Classic tabletop boss, warlock patron & Blood War general cadence",
    sample: "Khorath, Grazeth, Mephiston",
  },
  {
    style: "Gothic",
    vibe: "Velvet, aristocratic dark-fantasy names for courtly fiends",
    sample: "Vespara, Noctis, Corvian",
  },
  {
    style: "Ancient",
    vibe: "Mythic desert-storm & sealed-temple invocations",
    sample: "Pazuul, Nergoth, Azaziel",
  },
  {
    style: "Shadow",
    vibe: "Whispering, sibilant names for assassins & void-stalkers",
    sample: "Nyxelis, Vexara, Oblioth",
  },
];

export default function DemonNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Demon Name Generator"
      heading={["Demon Name", "Generator"]}
      intro={`Generate ${TOTAL_COMBOS.toLocaleString("en-US")}+ original demon names with faction titles and infernal domains for D&D, novels, and dark fantasy. Filter by style (${DEMON_STYLES.join(", ")}), faction (${DEMON_FACTIONS.join(", ")}), and tone (${DEMON_TONES.join(", ")}) — with saved grimoire and one-click copy.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>demon name generator</strong> blends{" "}
          <strong>6 dark-fantasy styles</strong> (Abyssal, Infernal, D&amp;D Fiend, Gothic, Ancient,
          Shadow), <strong>6 demonic factions</strong>, and <strong>3 tones</strong> (Masculine,
          Feminine, Eldritch) to generate original demon true-names, titles, and domains with
          one-click copy.
        </>
      }
      related={[
        { href: "/tiefling-name-generator", label: "Tiefling name generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
        { href: "/vampire-name-generator", label: "Vampire name generator" },
        { href: "/dragon-name-generator", label: "Dragon name generator" },
        { href: "/god-name-generator", label: "God name generator" },
        { href: "/orc-name-generator", label: "Orc name generator" },
        { href: "/witch-name-generator", label: "Witch name generator" },
        { href: "/fantasy-world-name-generator", label: "Fantasy world name generator" },
        { href: "/dnd-character-generator", label: "D&D character generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>6 demon naming styles compared</SectionTitle>
          <p>
            A demon&apos;s name tells your players or readers how to fear it before it even speaks—a
            velvet-tongued Obsidian Court schemer sounds completely different from a jagged Abyssal
            warlord:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-demon-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Best Used For</th>
                  <th className="py-2">Sample Demon Names</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_GUIDE.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.style}
                    </td>
                    <td className="py-2 pr-3">{row.vibe}</td>
                    <td className="py-2">{row.sample}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How to craft an unforgettable demon villain or patron</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Separate the public title from the true-name:</strong> In folklore and D&amp;D,
              mortals whisper epithets like <em>Sovereign of Ashen Forges</em> while the bare
              true-name (<em>Malakor</em>) is a closely guarded weakness.
            </li>
            <li>
              <strong>Match tone to role:</strong> Choose <strong>Eldritch</strong> for alien cosmic
              fiends, <strong>Gothic</strong> or <strong>Shadow</strong> for seductive pact-brokers,
              and <strong>Abyssal</strong> for relentless dungeon bosses.
            </li>
            <li>
              <strong>Anchor them to a domain:</strong> Mentioning a fiend&apos;s seat of power
              (<em>Hall of Gilded Contracts</em> or <em>The Brimstone Crucible</em>) immediately
              gives warlock players and heroes a destination.
            </li>
          </ul>

          <SectionTitle>Build the rest of your dark fantasy cast</SectionTitle>
          <p>
            Populating a whole campaign or novel? Pair your fiends with our{" "}
            <a href="/dnd-name-generator" className={linkClass}>
              D&amp;D name generator
            </a>
            ,{" "}
            <a href="/vampire-name-generator" className={linkClass}>
              vampire name generator
            </a>
            ,{" "}
            <a href="/dragon-name-generator" className={linkClass}>
              dragon name generator
            </a>
            ,{" "}
            <a href="/god-name-generator" className={linkClass}>
              god name generator
            </a>
            , or{" "}
            <a href="/witch-name-generator" className={linkClass}>
              witch name generator
            </a>
            , and name the realm they threaten with the{" "}
            <a href="/fantasy-world-name-generator" className={linkClass}>
              fantasy world name generator
            </a>
            .
          </p>
        </>
      }
    >
      <DemonNameGenerator />
    </GeneratorPageShell>
  );
}

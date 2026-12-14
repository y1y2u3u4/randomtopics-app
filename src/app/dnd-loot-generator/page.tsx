/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import DndLootGenerator from "@/components/generators/DndLootGenerator";
import { ART_OBJECTS, GEMSTONES, MAGIC_ITEMS } from "@/data/dndLoot";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/dnd-loot-generator";
const UPDATED = "2026-12-14";
const TITLE = "D&D 5e Loot Generator — CR Treasure Hoards & Magic Items";
const DESCRIPTION =
  "Free D&D 5e loot generator by Challenge Rating (CR 0–17+). Roll Individual Treasure or Hoards with coins, gems, art, magic items & gp totals.";

const SOCIAL = generatorSocial({
  card: "dnd-character-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "D&D 5e loot generator for Challenge Rating 0-4, 5-10, 11-16, and 17+ treasure hoards, coins, gems, art objects, and magic items",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "dnd loot generator",
    "d&d 5e loot generator",
    "dnd 5e treasure generator",
    "dnd treasure hoard generator",
    "5e individual treasure generator",
    "dnd magic item generator",
    "random dnd loot by cr",
    "dungeon master loot roller",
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
    question: "What is the difference between Individual Treasure and a Treasure Hoard in D&D 5e?",
    answer:
      "Individual Treasure represents the loose coins and occasional pocket valuables carried by a single defeated monster or NPC. A Treasure Hoard represents a dungeon vault, boss chest, or dragon lair packed with piles of coins, gemstones, art objects, and multiple magic items scaled to the encounter's Challenge Rating.",
  },
  {
    question: "How does Challenge Rating (CR) scale loot in this D&D loot generator?",
    answer:
      "Loot scales across the four standard 5e tiers of play: CR 0–4 (copper/silver/gold, 10–50 gp gems, Common–Uncommon items), CR 5–10 (hundreds to thousands of gp, 50–100 gp gems, 250 gp art, Uncommon–Rare items), CR 11–16 (thousands of gp and platinum, 500–1,000 gp gems, Rare–Very Rare items), and CR 17+ (massive gold/platinum vaults, 5,000 gp gems, and Legendary magic items).",
  },
  {
    question: "How is the Total Value (gp) calculated?",
    answer:
      "Coins convert at standard 5e exchange rates (1 pp = 10 gp, 1 gp = 1 gp, 1 ep = 0.5 gp, 1 sp = 0.1 gp, 1 cp = 0.01 gp). Liquid Treasure sums coins, gemstones, and art objects, and divides evenly by your chosen Party Split (1–8 players). Total Value adds the estimated market value of any rolled magic items.",
  },
  {
    question: "How many gemstones, art objects, and magic items are included?",
    answer:
      `The generator pulls from ${GEMSTONES.length} gemstones (10 gp to 5,000 gp), ${ART_OBJECTS.length} art objects (25 gp to 7,500 gp), and ${MAGIC_ITEMS.length} magic items spanning Common, Uncommon, Rare, Very Rare, and Legendary rarities — each with item type, attunement status, and a concise tabletop effect.`,
  },
  {
    question: "Can I copy and save loot chests before my D&D session?",
    answer:
      "Yes. Click Copy Loot List to copy a clean breakdown ready for Discord, Roll20, Foundry VTT, or Notion, or click Save Hoard to store prepared encounter chests locally in your browser.",
  },
  {
    question: "Is this D&D loot generator free and affiliated with Wizards of the Coast?",
    answer:
      "It is 100% free, runs locally in your browser with no account required, and is an unofficial fan tabletop utility not affiliated with Wizards of the Coast.",
  },
];

const CR_GUIDE_ROWS = [
  {
    tier: "CR 0–4 (Tier 1)",
    coins: "cp, sp & gp (tens to hundreds of gp)",
    valuables: "10–50 gp gems · 25 gp art objects",
    magic: "Common & Uncommon potions, scrolls, +1 starter gear",
  },
  {
    tier: "CR 5–10 (Tier 2)",
    coins: "Hundreds of gp + tens of pp",
    valuables: "50–100 gp gems · 250 gp art objects",
    magic: "Uncommon & Rare weapons, rings, cloaks & wands",
  },
  {
    tier: "CR 11–16 (Tier 3)",
    coins: "Thousands of gp + hundreds of pp",
    valuables: "500–1,000 gp gems · 750–2,500 gp art objects",
    magic: "Rare & Very Rare staves, +2/+3 gear & planar items",
  },
  {
    tier: "CR 17+ (Tier 4)",
    coins: "Tens of thousands of gp & pp",
    valuables: "1,000–5,000 gp gems · 2,500–7,500 gp art objects",
    magic: "Very Rare & Legendary artifacts, Vorpal & Wish rings",
  },
];

export default function DndLootGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="D&D Loot Generator"
      heading={["D&D 5e Loot", "Generator"]}
      intro="Roll balanced D&D 5e Individual Treasure or full Treasure Hoards by Challenge Rating (CR 0–4, 5–10, 11–16, 17+) with coins, gemstones, art objects, magic items, automatic gp totals, and one-click copy."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free D&amp;D 5e loot generator rolls Individual Treasure or full Treasure Hoards across four Challenge
          Rating brackets (CR 0–4, CR 5–10, CR 11–16, and CR 17+). Every roll calculates coins, gemstones, art objects,
          and magic items (with rarity, attunement, and tabletop effects), converts total value into gold pieces (gp)
          with an instant party split, and copies cleanly for Discord or VTT notes.
        </>
      }
      related={[
        { href: "/dnd-character-generator", label: "D&D character generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
        { href: "/point-buy-calculator-5e", label: "Point buy calculator 5e" },
        { href: "/dice-roller", label: "Dice roller" },
        { href: "/fantasy-world-generator", label: "Fantasy world generator" },
        { href: "/paladin-name-generator", label: "Paladin name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>D&amp;D 5e Treasure Tiers by Challenge Rating</SectionTitle>
          <p>
            Matching treasure to your party&apos;s tier of play keeps the campaign economy exciting without breaking
            bounded accuracy too early. Use the quick reference below when picking a Challenge Rating bracket:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-dnd-cr-table="true">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">CR Tier</th>
                  <th className="py-2 pr-3">Typical Coins</th>
                  <th className="py-2 pr-3">Gems &amp; Art</th>
                  <th className="py-2">Magic Item Rarity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CR_GUIDE_ROWS.map((row) => (
                  <tr key={row.tier}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.tier}
                    </td>
                    <td className="py-2 pr-3">{row.coins}</td>
                    <td className="py-2 pr-3 text-[var(--text-muted)]">{row.valuables}</td>
                    <td className="py-2 text-[var(--text-muted)]">{row.magic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Three quick DM tips for handing out tabletop loot</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Pre-roll 3 hoards before session night:</strong> Click <em>Save Hoard</em> on a low-tier
              ambush pouch, a mid-tier dungeon chest, and a boss vault so you never slow combat down to look up tables.
            </li>
            <li>
              <strong>Let villains use the magic items first:</strong> If the hoard includes a{" "}
              <em>Wand of Fireballs</em> or <em>Cloak of Displacement</em>, let the boss wield it during the fight —
              your players will immediately know how awesome their reward is.
            </li>
            <li>
              <strong>Use art objects as plot hooks:</strong> A <em>Gold dragon comb</em> or{" "}
              <em>Masterpiece oil painting</em> can double as a clue pointing back to a noble house, guild rival, or
              lost kingdom.
            </li>
          </ul>

          <SectionTitle>Build the rest of your D&amp;D 5e session</SectionTitle>
          <p>
            Need adventurers to claim this hoard? Roll a complete level-1 sheet or party of four in our{" "}
            <a href="/dnd-character-generator" className={linkClass}>
              D&amp;D character generator
            </a>
            , name your NPCs and villains with the{" "}
            <a href="/dnd-name-generator" className={linkClass}>
              D&amp;D name generator
            </a>
            , balance stats in the{" "}
            <a href="/point-buy-calculator-5e" className={linkClass}>
              5e point buy calculator
            </a>
            , roll d4–d100 online with our{" "}
            <a href="/dice-roller" className={linkClass}>
              dice roller
            </a>
            , or return to the{" "}
            <a href="/" className={linkClass}>
              Random Topic Generator
            </a>{" "}
            homepage for more free tools.
          </p>
        </>
      }
    >
      <DndLootGenerator />
    </GeneratorPageShell>
  );
}

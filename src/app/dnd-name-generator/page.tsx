import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import DndNameGenerator from "@/components/generators/DndNameGenerator";
import { DND_FIRST, DND_FAMILY, RACES } from "@/lib/generators/dnd";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { dndGenerator } from "@/lib/generators/dnd";

const PATH = "/dnd-name-generator";
const TITLE = `D&D Name Generator: ${DND_FIRST.length + DND_FAMILY.length}+ D&D Names by Race & Gender (Free)`;
const DESCRIPTION = `Free D&D name generator with ${DND_FIRST.length}+ first & ${DND_FAMILY.length}+ clan names for elves, dwarves, tieflings, dragonborn & more. Filter by race & gender, no signup.`;

const SOCIAL = generatorSocial({ card: "dnd-name-generator", title: TITLE, description: DESCRIPTION, alt: "D&D Name Generator — fantasy party of adventurers" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["dnd name generator", "d&d name generator", "dungeons and dragons name generator", "elf name generator", "dwarf name generator", "tiefling name generator", "dragonborn name generator", "fantasy name generator"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

// Real output from the generator with fixed seeds.
const EXAMPLES = [
  { label: "Elf", results: dndGenerator.generate({ race: ["elf"] }, 4, [], 41).results },
  { label: "Dwarf", results: dndGenerator.generate({ race: ["dwarf"] }, 4, [], 42).results },
  { label: "Tiefling", results: dndGenerator.generate({ race: ["tiefling"] }, 4, [], 43).results },
];

const FAQ = [
  {
    question: "How does this D&D name generator work?",
    answer: `Pick one or more races and genders, then press Generate. Each result pairs a first name with a family, clan or tribe name that fits the same race, plus a short note on how the name feels. There are ${DND_FIRST.length}+ first names, and none repeats until you've seen every name that matches your filters.`,
  },
  {
    question: "Which races are included?",
    answer: `${RACES.map((r) => r.label).join(", ")}. Each race has its own naming style — flowing, vowel-rich elven names, hard-consonant dwarven names, cosy halfling names, guttural half-orc names, infernal or virtue names for tieflings and draconic clan names for dragonborn.`,
  },
  {
    question: "Are these the official names from the Player's Handbook?",
    answer:
      "No. Every name here is original, written in the style of each race so you can use it freely at your table, in a novel or in a video game. That also means your character is less likely to share a name with every other elf at the convention.",
  },
  {
    question: "How do I choose a good name for my character?",
    answer:
      "Say it aloud at the table — names that are easy to pronounce get used; hard ones get nicknamed. Think about what the name says about your character's background, and keep a short version for combat. Generate ten at once and shortlist two or three.",
  },
  {
    question: "Can I use it for NPCs on the fly?",
    answer:
      "Yes — that is what most Dungeon Masters use it for. Keep the tab open, filter to the race of the town you're in and generate twenty names at once. Copy results gives you a plain list to paste into your session notes.",
  },
];

export default function DndNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="D&D Name Generator"
      heading={["D&D Name", "Generator"]}
      intro={`${DND_FIRST.length}+ original fantasy names for ${RACES.length} races, each with a fitting family or clan name. Filter by race and gender, generate up to 20 at a time.`}
      description={DESCRIPTION}
      hero={{ src: "/generators/hero/dnd.webp", alt: "A fantasy adventuring party — elf archer, dwarf, wizard and halfling — looking toward a distant castle" }}
      updated="2026-10-10"
      faq={FAQ}
      related={[
        { href: "/tiefling-name-generator", label: "Tiefling name generator" },
        { href: "/wow-name-generator", label: "WoW name generator" },
        { href: "/demon-name-generator", label: "Demon name generator" },
        { href: "/druid-name-generator", label: "Druid name generator" },
        { href: "/dnd-loot-generator", label: "D&D loot generator" },
        { href: "/paladin-name-generator", label: "Paladin name generator" },
        { href: "/dnd-character-generator", label: "D&D character generator" },
        { href: "/viking-name-generator", label: "Viking name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/writing", label: "Writing prompts" },
        { href: "/point-buy-calculator-5e", label: "Point buy calculator 5e" },
        { href: "/dragonborn-name-generator", label: "Dragonborn name generator" },
        { href: "/dwarf-name-generator", label: "Dwarf name generator" },
      ]}
      content={
        <>
          <SectionTitle>A name that sounds like it belongs</SectionTitle>
          <p>
            Every Dungeons &amp; Dragons race has a naming voice. Elves get long, musical names; dwarves get names you could carve in stone;
            halflings sound like they own a good pantry. This <strong>D&amp;D name generator</strong> keeps those voices separate, so a dwarf
            never comes out sounding like an elf — and every first name comes with a family, clan or tribe name from the same culture.
          </p>
          <p>Need a playable sheet? Roll stats, class and a backstory with the <Link prefetch={false} href="/dnd-character-generator" className={linkClass}>D&amp;D character generator</Link>.</p>
          <SectionTitle>Naming styles by race</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Elves</strong> — soft consonants and long vowels, with house names drawn from nature and starlight.</li>
            <li><strong>Dwarves &amp; gnomes</strong> — sturdy dwarven names with clan names of stone and steel; playful gnome names full of tinkering.</li>
            <li><strong>Halflings</strong> — friendly, short names and homely family names.</li>
            <li><strong>Half-orcs &amp; dragonborn</strong> — strong, guttural names; dragonborn carry their clan name first in honour.</li>
            <li><strong>Tieflings &amp; aasimar</strong> — infernal or celestial-sounding names, plus virtue names like Reverie or Ash.</li>
          </ul>
          <SectionTitle>For players and Dungeon Masters</SectionTitle>
          <p>
            Players can shortlist a name before session zero; DMs can generate a tavern full of NPCs in a click. Need more than a name? The{" "}
            <Link prefetch={false} href="/random-character-generator" className={linkClass}>random character generator</Link> adds a personality, a motivation
            and a secret, and the <Link prefetch={false} href="/viking-name-generator" className={linkClass}>Viking name generator</Link> covers Norse-flavoured
            campaigns. For eastern-fantasy settings try the <Link prefetch={false} href="/japanese-name-generator" className={linkClass}>Japanese name generator</Link>, and pair any first name with a surname from the <Link prefetch={false} href="/last-name-generator" className={linkClass}>last name generator</Link>.
          </p>
          <SectionTitle>Examples</SectionTitle>
          <GeneratorExamples note={"A party’s worth of names for three races, with what each part of the name suggests:"} sets={EXAMPLES} />
        </>
      }
    >
      <DndNameGenerator />
    </GeneratorPageShell>
  );
}

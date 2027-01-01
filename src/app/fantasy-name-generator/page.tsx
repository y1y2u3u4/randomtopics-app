import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import FantasyNameGenerator from "@/components/generators/FantasyNameGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/fantasy-name-generator";
// Old title (rollback, 2026-11-06): "Fantasy Name Generator — Elf, Dwarf, Orc, Dragonborn & More"
// Rollback 2026-12-17 (Item #1678 Wave-11):
// old title (53): "Fantasy Name Generator: 1,000+ Elf, Dwarf & Orc Names"
// old desc  (150): "Generate 1,000+ fantasy names with surnames & meanings for elves, dwarves, orcs & more. Built for D&D characters and fantasy writing. Free, no signup."
const TITLE = "Fantasy Name Generator: Elf, Dwarf, Orc & D&D RPG (Free)";
const DESCRIPTION =
  "Free fantasy name generator for D&D & RPG characters: 1,000+ Elf, Dwarf, Orc & 14-race names with surnames, meanings & 1-click copy. No login.";

const SOCIAL = generatorSocial({ card: "fantasy-name-generator", title: TITLE, description: DESCRIPTION, alt: "Fantasy Name Generator — a dragon and a spellbook" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["fantasy name generator", "fantasy names", "random fantasy name generator", "fantasy character name generator", "dnd name generator", "rpg name generator", "elf dwarf orc names"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How does the fantasy name generator work?",
    answer:
      "Each result is a first name from a hand-built list for one race or culture, paired with a surname, house name or epithet from that same culture. Choosing a race keeps the names consistent, so a dwarf never gets an elven house name. Filters also narrow by gender.",
  },
  {
    question: "Which fantasy races are included?",
    answer: "High elf, wood elf, dark elf and sea elf, dwarf, halfling, gnome, orc, tiefling, dragonborn, human, half-elf, aasimar and Old Norse (Viking). Select several to mix them, or none for the whole pool.",
  },
  {
    question: "Do the names have meanings?",
    answer: "Yes. Under each result you will see what the first name and the surname suggest, such as a trait, a craft or an element, which is useful when you need to justify a name in a backstory.",
  },
  {
    question: "Can I use the names for my D&D character, novel or game?",
    answer: "Yes. Names are short words and combinations, free to use in tabletop campaigns, stories, video games and worldbuilding. Check that a result is not already a famous character if you are publishing.",
  },
  {
    question: "Can I get a first name without the surname?",
    answer: "Choose 'First name only' under Name style. That is best for pets, ships, spells and one-name NPCs.",
  },
  {
    question: "Is there a version for just one race?",
    answer: "Yes — for deeper lists use the elf, D&D, Viking, gnome, vampire or pirate name generators linked below. This page is the quick way to browse every race in one place.",
  },
  {
    question: "Can I copy and share fantasy character names in 1 click without logging in?",
    answer:
      "Yes. Roll 1, 5, 10, or 20 fantasy names at once, then hit Copy results to paste straight into your D&D character sheet, RPG notes, or story draft, or Copy share link to send your batch to your party — completely free with no login.",
  },
  {
    question: "How do I filter Elf, Dwarf, Orc, and D&D RPG character names?",
    answer:
      "Select one or more of the 14 race chips (High Elf, Wood Elf, Dark Elf, Sea Elf, Dwarf, Orc, Tiefling, Dragonborn, Halfling, Gnome, Human, Half-Elf, Aasimar, or Norse), choose Male, Female, or Neutral gender, and pick First name + surname or First name only.",
  },
];

export default function FantasyNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Fantasy Name Generator"
      heading={["Fantasy Name Generator:", "Elf, Dwarf, Orc & RPG Names"]}
      intro="Generate 1,000+ fantasy character names for D&D, RPGs & stories — 14 races (Elf, Dwarf, Orc, Dragonborn & more) with surnames, meanings & 1-click copy. Free, no login."
      description={DESCRIPTION}
      updated="2026-12-17"
      faq={FAQ}
      inShort="Pick one or more races, choose a gender if you care, and press Generate. Every result pairs a first name with a surname or house from the same culture and explains what both parts suggest. The pool holds more than a thousand first names across 14 races and cultures, and results can be copied or shared by link."
      related={[
        { href: "/fantasy-city-name-generator", label: "Fantasy city name generator" },
        { href: "/country-name-generator", label: "Country name generator" },
        { href: "/elf-name-generator", label: "Elf name generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
        { href: "/viking-name-generator", label: "Viking name generator" },
        { href: "/old-english-translator", label: "Old English translator" },
        { href: "/old-norse-translator", label: "Old Norse translator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/orc-name-generator", label: "Orc name generator" },
        { href: "/dwarf-name-generator", label: "Dwarf name generator" },
        { href: "/dragonborn-name-generator", label: "Dragonborn name generator" },
        { href: "/god-name-generator", label: "God name generator" },
        { href: "/wizard-name-generator", label: "Wizard name generator" },
        { href: "/random-superpower-generator", label: "Random superpower generator" },
        { href: "/xbox-username-generator", label: "Xbox username generator" },
      ]}
      content={
        <>
          <SectionTitle>Choosing a race or culture</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Elves</strong> — high elves sound formal and musical, wood elves earthy, dark elves sharp, sea elves fluid. Each kind has its own houses.</li>
            <li><strong>Dwarves</strong> — short, hard consonants and clan names tied to stone, forge and mountain.</li>
            <li><strong>Halflings and gnomes</strong> — friendly, rounded names for small folk; gnome names lean playful and inventive.</li>
            <li><strong>Orcs, tieflings and dragonborn</strong> — heavier, harsher or more dramatic sounds, with surnames that read like titles or virtues.</li>
            <li><strong>Humans and half-elves</strong> — familiar, adaptable names for ordinary heroes and travellers between worlds.</li>
            <li><strong>Norse</strong> — Old Norse first names with bynames such as &lsquo;Fairhair&rsquo; or &lsquo;Skull-splitter&rsquo;.</li>
          </ul>
          <SectionTitle>Tips for picking the right name</SectionTitle>
          <p>
            Say it aloud: the best fantasy names are easy to pronounce and hard to confuse with the rest of the cast. Keep first letters different across a party, shorten long names
            into nicknames players will actually use, and let the meaning hint at a flaw or a secret. A character whose name means &lsquo;keeper of ash&rsquo; has questions to answer.
          </p>
          <SectionTitle>Go deeper</SectionTitle>
          <p>For one-word names with optional titles, try the <Link prefetch={false} href="/poe2-name-generator" className={linkClass}>PoE2 name generator</Link>.</p>
          <p>For a family of merchants, pair a fantasy first name with a trade or place name from the <Link prefetch={false} href="/last-name-generator" className={linkClass}>last name generator</Link>.</p>
          <p>
            For a single race with longer lists use the <Link prefetch={false} href="/elf-name-generator" className={linkClass}>elf name generator</Link>,
            the <Link prefetch={false} href="/dnd-name-generator" className={linkClass}>D&amp;D name generator</Link> the <Link prefetch={false} href="/viking-name-generator" className={linkClass}>Viking name generator</Link>,
            the <Link prefetch={false} href="/dwarf-name-generator" className={linkClass}>dwarf name generator</Link> or the <Link prefetch={false} href="/dragonborn-name-generator" className={linkClass}>dragonborn name generator</Link>; for a pantheon, the <Link prefetch={false} href="/god-name-generator" className={linkClass}>god name generator</Link>.
            Building the world itself? The <Link prefetch={false} href="/fantasy-map-maker" className={linkClass}>fantasy map maker</Link> and the <Link prefetch={false} href="/city-name-generator" className={linkClass}>city name generator</Link> name your kingdoms and towns, while our <Link prefetch={false} href="/old-english-translator" className={linkClass}>Old English translator</Link> and <Link prefetch={false} href="/old-norse-translator" className={linkClass}>Old Norse translator</Link> help craft authentic historical mottoes and lore inscriptions.
          </p>
        </>
      }
    >
      <FantasyNameGenerator />
    </GeneratorPageShell>
  );
}

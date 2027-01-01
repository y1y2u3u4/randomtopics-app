import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import LoreHero from "@/components/generators/LoreHero";
import WowNameGenerator from "@/components/generators/WowNameGenerator";
import { races } from "@/data/loreNames/wow";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/wow-name-generator";
const TITLE = "WoW Name Generator: First & Last Names by Race (Free)";
const DESCRIPTION = "Free WoW name generator for 18 races. Get first + last names for WoW Forever or single names for Retail and Classic, 12 letters or fewer. No sign-up.";
const image = { url: `/images${PATH}/og.webp`, width: 1200, height: 630, alt: "WoW Name Generator", type: "image/webp" };

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH,
    siteName: "Random Topics", type: "website", images: [image],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [image] },
};

const FAQ = [
  {
    question: "Does this work for WoW Forever last names?",
    answer: "Yes. Keep the format on “First + last”. Each race has its own surname list, so an orc gets a deed and a gnome gets a gadget.",
  },
  {
    question: "What are the WoW character name rules?",
    answer: "A name has 2 to 12 letters. Spaces, numbers, hyphens and apostrophes are not allowed, and the same letter can’t appear three times in a row. Every name here follows those rules.",
  },
  {
    question: "Can two WoW Forever players share a first name?",
    answer: "Yes. Blizzard says the full name has to be unique in your region. If a first name you like is popular, pair it with a different last name.",
  },
  {
    question: "Can you tell me if a name is taken?",
    answer: "No. We don’t connect to the game. Star three or four names here and try them at character creation.",
  },
  {
    question: "Is this an official Blizzard tool?",
    answer: "No. It is a free fan-made tool. The names are our own combinations, and we filter out well-known lore characters.",
  },
];

export default function WowNamePage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="WoW Name Generator"
      heading={["WoW Name", "Generator"]}
      intro="First and last names for 18 races, Alliance or Horde. Every part fits the 12-letter limit."
      description={DESCRIPTION}
      updated="2026-12-31"
      renderHero={hero => (
        <LoreHero {...hero} src={`/images${PATH}/hero.webp`}
          wash="bg-[linear-gradient(to_right,#131c2c_0%,#131c2ce0_40%,transparent_85%)]"
          text="text-[#e9eef7]" accent="text-[#ffc95f]" />
      )}
      inShort={<>Pick a race, a gender and a format. WoW Forever characters need a first and a last name, so that is the default. Switch to first name only for Retail and Classic. Each name uses letters only, with 2 to 12 letters per part.</>}
      faqHeading="FAQ"
      faq={FAQ}
      disclaimer="Unofficial fan-made tool. Not affiliated with or endorsed by Blizzard Entertainment. World of Warcraft and Warcraft are trademarks of Blizzard Entertainment, Inc."
      related={[
        { href: "/medieval-name-generator", label: "Medieval name generator" },
        { href: "/tiefling-name-generator", label: "Tiefling name generator" },
        { href: "/greek-name-generator", label: "Greek name generator" },
        { href: "/orc-name-generator", label: "Orc name generator" },
        { href: "/elf-name-generator", label: "Elf name generator" },
        { href: "/dwarf-name-generator", label: "Dwarf name generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
      ]}
      content={
        <>
          <SectionTitle>WoW Names by Race</SectionTitle>
          <p>
            A good name tells other players your race before they see your model. These are the sound
            rules behind each list, with one sample built from it.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr>{["Race", "Side", "How the names sound", "Sample"].map(label =>
                <th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
              <tbody>
                {races.map(r => (
                  <tr key={r.race} className="border-t border-current/20">
                    <th scope="row" className="p-2 whitespace-nowrap">{r.race}</th>
                    <td className="p-2">{r.faction}</td>
                    <td className="p-2">{r.sound}</td>
                    <td className="p-2 whitespace-nowrap">{r.starts[1]}{r.Female[1]} {r.lastA[2]}{r.lastB[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <SectionTitle>WoW Forever First and Last Names</SectionTitle>
          <p>
            WoW Forever dropped realms and gave every character two names. Your full name must be
            unique across your region, but either half can be shared. That changes how you should
            choose. Spend the first name on sound, because friends will say it on voice chat. Spend the
            last name on story.
          </p>
          <p>
            It also makes matching sets easy. Star one last name and reuse it for all your alts, or
            share it with your guild so the whole group reads as one clan.
            WoW Forever has fewer playable races than Retail, so check that yours is available there.
          </p>
          <p>For Path of Exile 2, pick a class in the <Link prefetch={false} href="/poe2-name-generator" className={linkClass}>PoE2 name generator</Link>.</p>
          <SectionTitle>Names for Retail and Classic</SectionTitle>
          <p>
            Retail and Classic use a single name, and short ones went years ago. Choose “First name
            only” and look for seven to nine letters. The letter count sits under each name.
          </p>
          <SectionTitle>How to Pick a Name You Won’t Regret</SectionTitle>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Say it out loud twice. A healer’s name gets shouted a lot.</li>
            <li>Check the first four letters. That is what people will shorten it to.</li>
            <li>Skip lore heroes and swapped letters. The filter may block them, and other players can report them.</li>
            <li>On a roleplay ruleset, stay with a name that would fit a fantasy village.</li>
          </ol>
          <p>
            Playing at a table instead? The <Link prefetch={false} href="/dnd-name-generator" className={linkClass}>D&amp;D name generator</Link> covers
            tabletop races.
          </p>
        </>
      }
    >
      <WowNameGenerator />
    </GeneratorPageShell>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import LoreHero from "@/components/generators/LoreHero";
import TieflingNameGenerator from "@/components/generators/TieflingNameGenerator";
import { endings, legacies, virtues } from "@/data/loreNames/tiefling";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/tiefling-name-generator";
const TITLE = "Tiefling Name Generator: Infernal & Virtue Names (Free)";
const DESCRIPTION = "Free tiefling name generator for D&D. Get infernal-style birth names, virtue names or both, by fiendish legacy, with a meaning and a character hook. No sign-up.";
const image = { url: `/images${PATH}/og.webp`, width: 1200, height: 630, alt: "Tiefling Name Generator", type: "image/webp" };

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
    question: "What is a tiefling virtue name?",
    answer: "It is a word a tiefling picks as a name, usually for an idea they want to live up to or push against. It doesn’t have to be a good one. Folly and Havoc work as well as Mercy.",
  },
  {
    question: "Are the infernal names official D&D names?",
    answer: "No. We build them from our own set of name parts, so you won’t get a copy of the example list in the rulebook. The meanings are ours too.",
  },
  {
    question: "Do tieflings have last names?",
    answer: "Many players skip it. If your table wants one, use a birth name with a virtue as the second name, or give the family name of the parents who raised the character.",
  },
  {
    question: "What are the three tiefling legacies?",
    answer: "The 2024 rules list Infernal, Abyssal and Chthonic. Infernal links to the Nine Hells, Abyssal to the Abyss, and Chthonic to the gloomier lower planes such as Hades.",
  },
  {
    question: "Can I use these for Baldur’s Gate 3?",
    answer: "Yes. They suit a custom tiefling in any D&D-based game. A short birth name reads best in dialogue.",
  },
];

export default function TieflingNamePage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Tiefling Name Generator"
      heading={["Tiefling Name", "Generator"]}
      intro="Infernal-style names, virtue names, or both, each with a meaning and a character hook."
      description={DESCRIPTION}
      updated="2026-12-31"
      renderHero={hero => (
        <LoreHero {...hero} src={`/images${PATH}/hero.webp`}
          wash="bg-[linear-gradient(to_right,#1a0c17_0%,#1a0c17cc_40%,transparent_80%)]"
          text="text-[#f6e6ea]" accent="text-[#ff854f]" />
      )}
      inShort={<>Tieflings usually go by an infernal-sounding birth name or by a virtue name, a plain word such as Solace or Reckoning. This tool makes both. Set a fiendish legacy to change the sound: Infernal, Abyssal or Chthonic.</>}
      faqHeading="FAQ"
      faq={FAQ}
      disclaimer="Unofficial fan-made tool for tabletop players. Not affiliated with or endorsed by Wizards of the Coast. Dungeons & Dragons is a trademark of Wizards of the Coast LLC."
      related={[
        { href: "/wow-name-generator", label: "WoW name generator" },
        { href: "/medieval-name-generator", label: "Medieval name generator" },
        { href: "/greek-name-generator", label: "Greek name generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
        { href: "/demon-name-generator", label: "Demon name generator" },
        { href: "/dragonborn-name-generator", label: "Dragonborn name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
      ]}
      content={
        <>
          <SectionTitle>Tiefling Virtue Names</SectionTitle>
          <p>
            A virtue name is a choice, so it needs a reason. Each one below comes with a reason you can
            steal. Change it until it annoys another character in the party.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr>{["Virtue name", "Why they chose it"].map(label =>
                <th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
              <tbody>
                {virtues.slice(0, 15).map(([word, why]) => (
                  <tr key={word} className="border-t border-current/20">
                    <th scope="row" className="p-2">{word}</th>
                    <td className="p-2">{why[0].toUpperCase() + why.slice(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <SectionTitle>Names by Fiendish Legacy</SectionTitle>
          <dl className="space-y-3">
            {legacies.map(l => (
              <div key={l.legacy}>
                <dt className="font-semibold">{l.legacy}</dt>
                <dd>{l.feel}. Name parts include {l.starts.slice(0, 5).map(([t, s]) => `${t} (${s})`).join(", ")}.</dd>
              </div>
            ))}
          </dl>
          <SectionTitle>How the Infernal-Style Names Are Built</SectionTitle>
          <p>
            Every birth name joins two parts from a small word list we wrote. {legacies[0].starts[0][0]} means{" "}
            {legacies[0].starts[0][1]} and {endings.Male[0][0]} means {endings.Male[0][1]}, so{" "}
            <strong>{legacies[0].starts[0][0]}{endings.Male[0][0]}</strong> is a “{legacies[0].starts[0][1]} {endings.Male[0][1]}”.
            Ask your DM if your parents knew what it meant when they picked it.
          </p>
          <SectionTitle>Birth Name or Virtue Name?</SectionTitle>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>Birth name:</strong> the character grew up with other tieflings, or a parent was proud of the bloodline.</li>
            <li><strong>Virtue name:</strong> the character left something behind and wanted a clean start.</li>
            <li><strong>Both:</strong> strangers get the virtue. Only two people still use the birth name, and one of them is trouble.</li>
          </ul>
          <p>
            Building the rest of the party? The <Link prefetch={false} href="/dnd-name-generator" className={linkClass}>D&amp;D name generator</Link> covers
            the other races.
          </p>
        </>
      }
    >
      <TieflingNameGenerator />
    </GeneratorPageShell>
  );
}

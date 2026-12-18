import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import PaladinNameGenerator from "@/components/generators/PaladinNameGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import GeneratorGuideTable from "@/components/generators/GeneratorGuideTable";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { OATHS, paladinGenerator } from "@/lib/generators/paladinNames";

const PATH = "/paladin-name-generator";
const TITLE = "Paladin Name Generator: Holy Knight Names, Titles & Oaths";
const DESCRIPTION = "Generate oath-themed paladin names by race and gender. Each knight gets an order name, epithet, motto and original story hook.";
const SOCIAL = generatorSocial({ card: "paladin-name-generator", title: TITLE, description: DESCRIPTION, alt: "Paladin Name Generator" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const EXAMPLES = OATHS.map((oath, i) => ({
  label: oath.label,
  results: paladinGenerator.generate({ style: [oath.id] }, 3, [], 1206 + i).results,
}));

const FAQ = [
  { question: "What does each result include?", answer: "Each card has a given name, order surname, epithet, oath, race, one motto and a short story hook." },
  { question: "Can I generate paladin names by race?", answer: "Yes. Choose one or more races and the tool draws names from their respective name pools." },
  { question: "How do I name a fallen paladin?", answer: "Try Oathbreaker for damaged seals, surrendered badges and titles that leave room for a past allegiance." },
  { question: "Can I mix oaths and genders?", answer: "Yes. Select several values within a group and narrow the results by combining them with other groups. Leave a group empty for all values." },
  { question: "How can I save a good result?", answer: "Lock a card to keep it during generation. Copy its text or use the share link to reopen the current results." },
];

export default function PaladinNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Paladin Name Generator"
      heading={["Paladin Name", "Generator"]}
      intro="Choose an oath and race, then roll holy knight names with mottos and lore."
      description={DESCRIPTION}
      updated="2026-12-06"
      compactHeroOnMobile
      faq={FAQ}
      related={[
        { href: "/druid-name-generator", label: "Druid name generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
        { href: "/dnd-character-generator", label: "D&D character generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/elf-name-generator", label: "Elf name generator" },
      ]}
      inShort="A paladin name pairs a race-inspired given name with an order name and a title that hints at the knight’s oath."
      content={
        <>
          <SectionTitle>Paladin oaths and naming ideas</SectionTitle>
          <GeneratorGuideTable columns={["Oath", "Naming feel", "Example"]} rows={OATHS.map((oath, i) => [oath.label, oath.feel, EXAMPLES[i].results[0].title])} />
          <SectionTitle>How to build a paladin name</SectionTitle>
          <p>Start with a given name that suits the character’s upbringing. Add a title like Ser to show rank. Give the knight an order surname that can double as a badge or banner. Finish with an epithet earned through one specific deed.</p>
          <p>Read the motto aloud as a promise. Use the lore hook to decide who might still be counting on the knight to keep it.</p>
          <SectionTitle>Paladin name examples</SectionTitle>
          <GeneratorExamples sets={EXAMPLES} />
          <p className="text-sm">Unofficial fan tool; not affiliated with Wizards of the Coast.</p>
        </>
      }
    >
      <PaladinNameGenerator />
    </GeneratorPageShell>
  );
}

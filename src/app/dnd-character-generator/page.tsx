import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import DndCharacterGenerator from "@/components/generators/DndCharacterGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import GeneratorGuideTable from "@/components/generators/GeneratorGuideTable";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { CLASSES, METHODS, generateCharacter, type StatMethod } from "@/lib/generators/dndCharacter";

const PATH = "/dnd-character-generator";
const TITLE = "D&D Character Generator: Random 5e Stats, Class & Backstory";
const DESCRIPTION = "Generate a level-1 D&D 5e character with stats, class, gear and backstory. Lock and reroll fields, roll a party of four, share or print.";
const SOCIAL = generatorSocial({ card: "dnd-character-generator", title: TITLE, description: DESCRIPTION, alt: "D&D Character Generator" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const EXAMPLES = (Object.keys(METHODS) as StatMethod[]).map((method, i) => {
  const c = generateCharacter(1206 + i, { method });
  return { label: METHODS[method], results: [{ key: method, title: c.name, subtitle: `${c.race.label} · ${c.job}`, detail: c.backstory }] };
});

const FAQ = [
  { question: "What is included on the sheet?", answer: "You get a name, race, class, background, alignment, scores and modifiers, HP, estimated AC, proficiency, gear and four roleplaying prompts." },
  { question: "How are hit points calculated?", answer: "Level-1 HP uses the class hit die maximum plus the Constitution modifier, with a minimum of 1." },
  { question: "Do ability scores include racial bonuses?", answer: "The six scores are base scores. Apply table-specific ancestry adjustments and recalculate modifiers with your group if needed." },
  { question: "How does locking work?", answer: "Tick a field to keep it during a full reroll. Use the adjacent Reroll button to redraw an individual unlocked field. Derived values update with the sheet." },
  { question: "Can I generate a whole party?", answer: "Select Party of four before generating. Race and class filters apply to each roll." },
  { question: "How do I save the character?", answer: "Copy the sheet as text, copy a share link with the generation seeds, or choose Print sheet and select your printer or Save as PDF." },
];

export default function DndCharacterGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="D&D Character Generator"
      heading={["D&D Character", "Generator"]}
      intro="Roll a level-1 character or a party of four, then lock the details you want to keep."
      description={DESCRIPTION}
      updated="2026-12-06"
      compactHeroOnMobile
      faq={FAQ}
      related={[
        { href: "/superhero-character-builder", label: "Superhero character builder" },
        { href: "/dnd-loot-generator", label: "D&D loot generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
        { href: "/point-buy-calculator-5e", label: "Point buy calculator 5e" },
        { href: "/paladin-name-generator", label: "Paladin name generator" },
        { href: "/random-character-generator", label: "Random character generator" },
      ]}
      inShort="Generate a level-1 D&D 5e character with a race, class, six ability scores, starting gear and a backstory."
      content={
        <>
          <SectionTitle>How ability scores are rolled</SectionTitle>
          <GeneratorGuideTable columns={["Method", "How it works"]} rows={[
            ["4d6 drop lowest", "Roll four six-sided dice for each ability. The sheet shows all four dice and sums the highest three."],
            ["Standard array", "Assign 15, 14, 13, 12, 10 and 8 in class priority order."],
            ["27-point buy", "Choose a legal 27-point distribution and assign its highest scores to class priorities."],
          ]} />
          <SectionTitle>Class quick guide</SectionTitle>
          <GeneratorGuideTable columns={["Class", "Hit die", "Primary ability", "Plays like"]} rows={CLASSES.map(([job, die, priority, , , role]) => [job, `d${die}`, priority.split(" ")[0], role])} />
          <SectionTitle>Example character hooks</SectionTitle>
          <GeneratorExamples sets={EXAMPLES} />
          <p>AC estimates reflect the listed starter armor or class defense. Check the sheet with your GM and add ancestry traits, skill choices and spells for your table.</p>
          <p className="text-sm">Unofficial fan tool; not affiliated with Wizards of the Coast.</p>
        </>
      }
    >
      <DndCharacterGenerator />
    </GeneratorPageShell>
  );
}

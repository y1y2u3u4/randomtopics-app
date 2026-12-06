import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import CyberpunkNameGenerator from "@/components/generators/CyberpunkNameGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { CYBERPUNK_STYLES, cyberpunkGenerator } from "@/lib/generators/cyberpunkNames";

const PATH = "/cyberpunk-name-generator";
const TITLE = "Cyberpunk Name Generator: Hacker Handles, Corpo & Street Names";
const DESCRIPTION = "Generate cyberpunk names and one-word handles for seven archetypes, with gender filters and original character hooks.";
const SOCIAL = generatorSocial({ card: "cyberpunk-name-generator", title: TITLE, description: DESCRIPTION, alt: "Cyberpunk Name Generator" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const EXAMPLES = CYBERPUNK_STYLES.map(({ id, label }, index) => ({
  label,
  results: cyberpunkGenerator.generate({ style: [id] }, 3, [], 1204 + index).results,
}));

const FAQ = [
  { question: "What is a cyberpunk name?", answer: "It can be a street alias, a digital handle or a legal name paired with an alias. Choose a name that suggests how the person earns a living or who knows them." },
  { question: "Can the generator make hacker handles?", answer: "Yes. Choose Netrunner / hacker and Handle only for aliases drawn from network and signal vocabulary." },
  { question: "How do I generate a name for my character's gender?", answer: "Choose All, Female, Male or Neutral to change the first-name pool. Surnames and archetypes are shared across all options. Handle only works independently of first names." },
  { question: "Why do some handles contain a number?", answer: "Some results substitute one letter with a visually similar digit. The first and last names stay unchanged." },
  { question: "Can I share the exact names and backstories?", answer: "Use Copy share link after generating. The link restores the selected filters and results, including the original hooks." },
];

export default function CyberpunkNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Cyberpunk Name Generator"
      heading={["Cyberpunk Name", "Generator"]}
      intro="Build a street alias, a hacker handle or a full name with a backstory hook."
      description={DESCRIPTION}
      updated="2026-12-04"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/megacorp-name-generator", label: "Megacorp name generator" },
        { href: "/username-generator", label: "Username generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/oc-name-generator", label: "Oc name generator" },
      ]}
      inShort="Generate cyberpunk names and one-word handles for seven archetypes, with gender filters and original character hooks."
      content={
        <>
          <SectionTitle>Cyberpunk archetypes and example names</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr><th className="p-2">Archetype</th><th className="p-2">Example</th><th className="p-2">Vibe</th></tr></thead>
              <tbody>{CYBERPUNK_STYLES.map(({ id, label, vibe }, index) => (
                <tr key={id} className="border-t border-white/10"><td className="p-2">{label}</td><td className="p-2">{EXAMPLES[index].results[0].title}</td><td className="p-2">{vibe}</td></tr>
              ))}</tbody>
            </table>
          </div>
          <SectionTitle>How cyberpunk handles are built</SectionTitle>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>Image + action:</strong> GhostStep suggests someone who moves through a crowded city unnoticed.</li>
            <li><strong>Signal + tool:</strong> NullGate pairs a missing value with a point of entry, a natural fit for a netrunner.</li>
            <li><strong>Material + institution:</strong> IvoryLedger sounds polished enough for a boardroom and specific enough for an alias.</li>
            <li><strong>Place + motion:</strong> DustDrift could be a convoy radio name earned on a route outside the city.</li>
            <li><strong>Leetspeak:</strong> A one-digit substitution such as Gh0stWire gives a handle the feel of an old forum login.</li>
          </ul>
          <p>Try a full name for a character dossier and the corresponding handle for radio chatter or chat logs. Read the alias out loud to see whether it works in dialogue. Use the hook as a story prompt and decide who in the city already knows that detail.</p>
          <SectionTitle>Examples from the generator</SectionTitle>
          <GeneratorExamples note="Fixed-seed examples for each archetype" sets={EXAMPLES} />
        </>
      }
    >
      <CyberpunkNameGenerator />
    </GeneratorPageShell>
  );
}

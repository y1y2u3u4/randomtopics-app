import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import CyberpunkNameGenerator from "@/components/generators/CyberpunkNameGenerator";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import {
  CYBERPUNK_FIRST,
  CYBERPUNK_LAST,
  CYBERPUNK_STYLES,
  cyberpunkGenerator,
} from "@/lib/generators/cyberpunkNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/cyberpunk-name-generator";
const TITLE = "Cyberpunk Name Generator: Hacker, Corp & Street Names";
const DESCRIPTION =
  "Free cyberpunk name generator: create edgy hacker handles, megacorp names, street mercs & fixer aliases for RPGs, sci-fi stories & games. No sign-up.";

const SOCIAL = generatorSocial({
  card: "character-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Cyberpunk Name Generator — street mercs, netrunner handles, megacorps and fixer aliases",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "cyberpunk name generator",
    "cyberpunk character name generator",
    "hacker name generator",
    "netrunner name generator",
    "megacorp name generator",
    "cyberpunk street name generator",
    "sci-fi name generator",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const COMBOS = CYBERPUNK_STYLES.reduce(
  (n, s) =>
    n +
    CYBERPUNK_FIRST.filter((f) => f.style === s.id).length *
      CYBERPUNK_LAST.filter((l) => l.style === s.id).length,
  0,
);

const EXAMPLES = [
  { label: "Street Mercs", results: cyberpunkGenerator.generate({ style: ["street"] }, 4, [], 301).results },
  { label: "Netrunner / Hacker Handles", results: cyberpunkGenerator.generate({ style: ["hacker"] }, 4, [], 302).results },
  { label: "Megacorps & Fixers", results: cyberpunkGenerator.generate({ style: ["corp", "fixer"] }, 4, [], 303).results },
];

const FAQ = [
  {
    question: "How does the cyberpunk name generator work?",
    answer: `Choose one or more categories — Street Merc, Netrunner / Hacker, Megacorp or Fixer Alias — and click Generate. Each roll pairs curated cyberpunk prefixes and surnames or tags from the same category, offering ${COMBOS.toLocaleString("en-US")} unique combinations with no repeats.`,
  },
  {
    question: "What makes a good cyberpunk character name?",
    answer: "Great cyberpunk names are punchy, sharp and easy to say over comms. Street mercs often use a short first name with a gritty surname (Vex Vance, Kira Voss), while netrunners favor tech slang, hex prefixes or file extensions (0xCipher, Glitch_exe).",
  },
  {
    question: "Can I use these names for Cyberpunk RED, Shadowrun or Cyberpunk 2077?",
    answer: "Yes. Every name is original and works out of the box for tabletop RPGs like Cyberpunk RED and Shadowrun, video game characters, sci-fi fiction, Discord servers and gamer tags.",
  },
  {
    question: "Does it generate megacorp and syndicate names too?",
    answer: "Yes — select the Megacorp filter to generate dystopian corporate names like Helion Biotech, Kurosawa Dynamics or Neuro Robotics for your campaign setting.",
  },
  {
    question: "Is it free to use for commercial stories or games?",
    answer: "Completely free with no sign-up required. You can use any generated name in your tabletop campaigns, novels, indie games or streams.",
  },
];

export default function CyberpunkNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Cyberpunk Name Generator"
      heading={["Cyberpunk Name", "Generator"]}
      intro={`${COMBOS.toLocaleString("en-US")} street mercs, netrunner handles, megacorps and fixer aliases — filter by role and generate instantly.`}
      description={DESCRIPTION}
      updated="2026-12-04"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/free-fire-name-generator", label: "Free Fire name generator" },
        { href: "/discord-name-generator", label: "Discord name generator" },
        { href: "/star-wars-name-generator", label: "Star Wars name generator" },
        { href: "/oc-name-generator", label: "OC name generator" },
        { href: "/username-generator", label: "Username generator" },
        { href: "/aesthetic-username-generator", label: "Aesthetic username generator" },
      ]}
      inShort={
        <>
          A cyberpunk name generator creates neon-noir character names, hacker handles, fixer aliases and megacorp names such as{" "}
          <strong>Vex Vance</strong>, <strong>0xCipher</strong> or <strong>Helion Biotech</strong>. Pick your role above to roll{" "}
          {COMBOS.toLocaleString("en-US")} combinations for tabletop RPGs, sci-fi writing and gaming.
        </>
      }
      content={
        <>
          <SectionTitle>Four cyberpunk name styles</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Example</th>
                  <th className="py-2">Best for</th>
                </tr>
              </thead>
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                {CYBERPUNK_STYLES.map((s) => {
                  const sample = cyberpunkGenerator.generate({ style: [s.id] }, 1, [], 400 + s.id.length).results[0];
                  return (
                    <tr key={s.id}>
                      <td className="whitespace-nowrap">{s.label}</td>
                      <td className="text-[var(--text-primary)]">{sample?.title}</td>
                      <td className="text-[var(--text-secondary)]">{s.use}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>Tips for naming cyberpunk characters &amp; corps</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Street mercs</strong> — keep first names one or two syllables so teammates can bark them mid-firefight.</li>
            <li><strong>Netrunners</strong> — lean on code terms, hex prefixes (0x) or system suffixes (.sys, _exe).</li>
            <li><strong>Megacorps</strong> — blend a classical or Japanese root with a cold industrial noun (Dynamics, Biotech, Holdings).</li>
            <li><strong>Fixers</strong> — combine a material or color (Chrome, Velvet, Acid) with an animal or title.</li>
          </ul>
          <p>
            Building a full cast? Pair this with the{" "}
            <Link prefetch={false} href="/character-name-generator" className={linkClass}>character name generator</Link>,{" "}
            <Link prefetch={false} href="/oc-name-generator" className={linkClass}>OC name generator</Link> or{" "}
            <Link prefetch={false} href="/username-generator" className={linkClass}>username generator</Link>.
          </p>

          <SectionTitle>Examples</SectionTitle>
          <GeneratorExamples note="Real output from the cyberpunk generator:" sets={EXAMPLES} />
        </>
      }
    >
      <CyberpunkNameGenerator />
    </GeneratorPageShell>
  );
}

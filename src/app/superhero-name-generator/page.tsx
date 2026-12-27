/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import SuperheroNameGenerator from "@/components/generators/SuperheroNameGenerator";
import {
  COMIC_ERAS,
  CURATED_SUPERHEROES,
  SUPERHERO_ALIGNMENTS,
  SUPERHERO_POWERS,
} from "@/data/superheroNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/superhero-name-generator";
const UPDATED = "2026-12-14";
const TITLE = "Superhero Name Generator — Hero, Villain & Anti-Hero Names";
const DESCRIPTION =
  "Free superhero name generator for heroes, villains & anti-heroes. Filter by power & comic era, generate 1–10 names with origins, copy & save favorites.";

const SOCIAL = generatorSocial({
  card: "random-marvel-character-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Superhero name generator with hero, villain, and anti-hero filters, power types, comic eras, and origin one-liners",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "superhero name generator",
    "hero name generator",
    "supervillain name generator",
    "anti-hero name generator",
    "comic book name generator",
    "superhero alias generator",
    "random superhero names",
    "oc superhero name ideas",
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
    question: "How does this superhero name generator work?",
    answer:
      "Pick an alignment (Hero, Villain, or Anti-Hero), optionally narrow by power type (Elemental, Cosmic, Tech, Psychic, Shadow, Strength, or Speed) and comic era (Golden Age through Cyberpunk), choose 1 to 10 names, and click Generate. Every name includes a tailored origin one-liner, one-click copy, and a local favorites shortlist.",
  },
  {
    question: "Can I generate supervillain and anti-hero names too?",
    answer:
      "Yes. Use the alignment pills at the top to switch cleanly between Hero, Villain, Anti-Hero, or All. Each alignment draws from its own naming style and backstory voice — noble protectors for Heroes, dramatic masterminds for Villains, and gritty vigilantes for Anti-Heroes.",
  },
  {
    question: "How do the Comic Era styles change the names?",
    answer:
      "Golden Age favors classic 1940s titles like Captain, Doctor, and Baron; Silver Age leans atomic and cosmic; Bronze Age feels grounded and street-level; Modern uses sharp single or two-word codenames; and Cyberpunk blends neon, chrome, and netrunner tech motifs.",
  },
  {
    question: "Are the generated superhero names free to use for stories, games, or comics?",
    answer:
      "Yes. All names and origin lines are original brainstorming prompts created for writers, tabletop RPG groups, game developers, and OC artists. We do not check trademark databases, so search your final choice before publishing commercially.",
  },
  {
    question: "How does the saved favorites shortlist work?",
    answer:
      "Tap Save on any card to pin it to the Saved Favorites box directly underneath the generator. Your shortlist stays stored locally in your browser so you can keep rolling new batches, compare candidates, and copy the entire list in one click.",
  },
  {
    question: "Does this superhero name generator require sign-up or AI credits?",
    answer:
      "No. It runs 100% locally in your browser with instant generation, zero login walls, zero AI latency, and no-repeat tracking.",
  },
];

const ERA_EXAMPLES = COMIC_ERAS.map((era) => {
  const hero = CURATED_SUPERHEROES.find((h) => h.era === era && h.alignment === "Hero");
  const villain = CURATED_SUPERHEROES.find((h) => h.era === era && h.alignment === "Villain");
  const anti = CURATED_SUPERHEROES.find((h) => h.era === era && h.alignment === "Anti-Hero");
  return { era, hero: hero?.name ?? "", villain: villain?.name ?? "", anti: anti?.name ?? "" };
});

export default function SuperheroNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Superhero Name Generator"
      heading={["Superhero Name", "Generator"]}
      intro={`Create iconic comic-book codenames from ${CURATED_SUPERHEROES.length}+ curated Hero, Villain, and Anti-Hero identities. Filter by ${SUPERHERO_POWERS.length} power types and ${COMIC_ERAS.length} comic eras, generate 1–10 names with origin one-liners, copy in one click, and save your favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free superhero name generator creates 1–10 original Hero, Villain, or Anti-Hero codenames per click
          across {SUPERHERO_POWERS.length} power types ({SUPERHERO_POWERS.join(", ")}) and {COMIC_ERAS.length} comic
          eras ({COMIC_ERAS.join(", ")}). Every result includes an origin one-liner, instant copy, and a browser-saved
          favorites shortlist — free with no sign-up.
        </>
      }
      related={[
        { href: "/superhero-character-builder", label: "Superhero character builder" },
        { href: "/random-superpower-generator", label: "Random superpower generator" },
        { href: "/random-marvel-character-generator", label: "Random Marvel character generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/oc-name-generator", label: "OC name generator" },
        { href: "/planet-name-generator", label: "Planet name generator" },
        { href: "/star-wars-name-generator", label: "Star Wars name generator" },
        { href: "/nickname-generator", label: "Nickname generator" },
        { href: "/catchphrase-generator", label: "Catchphrase generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>How to craft a memorable superhero or supervillain codename</SectionTitle>
          <p>
            A standout comic codename tells the reader three things in two words: what the character can do, which side
            of the law they walk, and what era of comics they belong to. Pairing a sharp power noun (<em>Solaris</em>,{" "}
            <em>Circuit</em>, <em>Obsidian</em>) with a role or title (<em>Prime</em>, <em>Baron</em>, <em>Drifter</em>)
            gives your hero, villain, or anti-hero an instant silhouette on the page.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Heroes ({SUPERHERO_ALIGNMENTS[0]}):</strong> Bright, protective titles and energetic power cues
              that sound bold on a front-page headline or team roster.
            </li>
            <li>
              <strong>Villains ({SUPERHERO_ALIGNMENTS[1]}):</strong> Commanding honorifics (<em>Doctor</em>,{" "}
              <em>Baron</em>, <em>Overlord</em>) paired with ominous forces like shadow, gravity, or rogue machines.
            </li>
            <li>
              <strong>Anti-Heroes ({SUPERHERO_ALIGNMENTS[2]}):</strong> Gritty, street-level call signs (<em>Nightveil</em>,{" "}
              <em>Ash Drifter</em>, <em>Ghost Circuit</em>) suited for reluctant vigilantes and noir arcs.
            </li>
          </ul>

          <SectionTitle>Superhero name styles across 5 comic eras</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-hero-era-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Comic Era</th>
                  <th className="py-2 pr-3">Hero Sample</th>
                  <th className="py-2 pr-3">Villain Sample</th>
                  <th className="py-2">Anti-Hero Sample</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {ERA_EXAMPLES.map((row) => (
                  <tr key={row.era}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">{row.era}</td>
                    <td className="py-2 pr-3">{row.hero}</td>
                    <td className="py-2 pr-3">{row.villain}</td>
                    <td className="py-2">{row.anti}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Build out the rest of your superhero universe</SectionTitle>
          <p>
            Once you have locked in your favorite codename and origin one-liner, roll a signature ability and balancing
            weakness in our{" "}
            <a href="/random-superpower-generator" className={linkClass}>
              random superpower generator
            </a>
            , pick a secret civilian identity with the{" "}
            <a href="/character-name-generator" className={linkClass}>
              character name generator
            </a>
            , or spin a homeworld for cosmic arcs in the{" "}
            <a href="/planet-name-generator" className={linkClass}>
              planet name generator
            </a>
            . Need team banter or a casual call sign? Try the{" "}
            <a href="/nickname-generator" className={linkClass}>
              nickname generator
            </a>{" "}
            or explore comic archetypes with the{" "}
            <a href="/random-marvel-character-generator" className={linkClass}>
              random Marvel character generator
            </a>
            .
          </p>
        </>
      }
    >
      <SuperheroNameGenerator />
    </GeneratorPageShell>
  );
}

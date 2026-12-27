/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import SuperheroCharacterBuilder from "@/components/generators/SuperheroCharacterBuilder";
import {
  ALIGNMENTS,
  EMBLEMS,
  NEMESES,
  ORIGIN_CATEGORIES,
  ORIGINS,
  POWER_DOMAINS,
  POWERS,
  SUIT_PALETTES,
  WEAKNESSES,
} from "@/data/superheroBuilder";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/superhero-character-builder";
const TITLE = "Superhero Character Builder: Random Superhero & OC Creator";
const DESCRIPTION =
  "Free superhero character builder & random superhero generator: roll powers, weaknesses, origins, alignment & suit colors, lock fields & export PNG cards.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "superhero character builder",
    "random superhero generator",
    "superhero oc maker",
    "original superhero creator",
    "mcu style character builder",
    "superhero power weakness generator",
    "superhero character card maker",
    "comic book character builder",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const FAQ = [
  {
    question: "How does the Superhero Character Builder work?",
    answer: `Press Randomize Hero or choose a quick archetype preset to assemble an original superhero dossier from ${POWERS.length} powers, ${WEAKNESSES.length} weaknesses, ${ORIGINS.length} origin stories, ${ALIGNMENTS.length} alignments, ${SUIT_PALETTES.length} suit color palettes, and ${EMBLEMS.length} vector chest emblems. Lock any field you love and reroll the rest individually, edit the codename or secret identity inline, and download a 1080×1350 PNG trading card right in your browser.`,
  },
  {
    question: "Can I use this as an MCU-style character builder for original heroes?",
    answer:
      "Yes. Pick the Cinematic Street Hero, Armored Tech Genius, Cosmic Defender, or Mystic Anti-Hero preset to build an original movie-style superhero OC with grounded secret identities, balanced 6-axis power grids, signature moves, and comic-book rivalries. Every generated concept is 100% original—this is an unofficial fan tool not affiliated with Marvel, DC, or Disney.",
  },
  {
    question: "How do locking and single-field rerolling work?",
    answer:
      "Every module—Identity, Primary Power, Fatal Weakness, Alignment & Faction, Origin Story, Suit Palette & Emblem, and Arch-Nemesis—has its own Lock button and Reroll button. Tap Lock to keep a great power or suit palette, then hit Randomize Unlocked (or press R on desktop) to spin only the remaining traits.",
  },
  {
    question: "How do I download the PNG superhero character card?",
    answer:
      "Choose Comic Issue #1, Collector Foil, or Silver Age Print at the bottom of the builder and click Export PNG Card. Your browser renders a crisp 1080×1350 collector card locally on an HTML5 Canvas with your custom vector chest crest, suit color swatches, origin, power, weakness, 6-axis stat bars, and nemesis—with zero AI wait and zero server uploads.",
  },
  {
    question: "Are my saved heroes and share links private?",
    answer:
      "Yes. Your saved roster (up to 24 heroes) lives only in your own browser's localStorage, and Share Link encodes the build directly into the URL so friends can inspect and remix your hero without any login or account.",
  },
  {
    question: "What if I want to pick an existing Marvel comic hero instead of building an original one?",
    answer:
      "This builder creates 100% original superhero OCs for comics, stories, drawing challenges, and tabletop RPGs. If you want to spin a wheel of existing Marvel Comics heroes and villains, head over to our Random Marvel Character Generator.",
  },
];

const BUILDER_MODULES = [
  {
    module: "Identity & Day Job",
    pool: "1,000+ original codename combos",
    role: "Pairs an alignment-matched comic alias with a grounded civilian name and day job.",
  },
  {
    module: "Primary Power & Grid",
    pool: `${POWERS.length} powers × ${POWER_DOMAINS.length} domains`,
    role: "Adds a signature move, power scale (Street to Cosmic), and balanced 6-axis stat bars.",
  },
  {
    module: "Fatal Weakness",
    pool: `${WEAKNESSES.length} tactical weaknesses`,
    role: "Gives your character real story tension and clear counterplay instead of unbeatable stats.",
  },
  {
    module: "Origin Story",
    pool: `${ORIGINS.length} origins across ${ORIGIN_CATEGORIES.length} classes`,
    role: "Covers Lab Accidents, Cosmic Artifacts, Born Enhanced, Tech Geniuses, Mystic Pacts & Secret Experiments.",
  },
  {
    module: "Alignment & Faction",
    pool: `${ALIGNMENTS.length} alignments · 30 factions`,
    role: "Places your OC as a Hero, Anti-Hero, Villain, Street Vigilante, or Cosmic Neutral with a team hook.",
  },
  {
    module: "Suit Colors & Crest",
    pool: `${SUIT_PALETTES.length} palettes · ${EMBLEMS.length} emblems + custom pickers`,
    role: "Updates the live SVG chest emblem and carries your exact hex colors onto the 1080×1350 PNG card.",
  },
  {
    module: "Arch-Nemesis & Hook",
    pool: `${NEMESES.length} original rivals & catchphrases`,
    role: "Supplies an instant Issue #1 plot hook and signature one-liner.",
  },
];

export default function SuperheroCharacterBuilderPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Superhero Character Builder"
      heading={["Superhero Character", "Builder"]}
      intro={`Build an original superhero OC in one click or craft every detail—${POWERS.length} powers, ${WEAKNESSES.length} weaknesses, ${ORIGINS.length} origins, alignments, custom suit colors & vector crests. Lock favorites, reroll the rest, and export a 1080×1350 PNG card.`}
      description={DESCRIPTION}
      updated="2026-12-27"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          A free, zero-AI <strong>superhero character builder &amp; random superhero generator</strong> running 100% locally in your browser.
          Roll or customize an original hero across <strong>{POWERS.length} powers</strong>,{" "}
          <strong>{WEAKNESSES.length} balancing weaknesses</strong>, <strong>{ORIGINS.length} origin stories</strong>,{" "}
          <strong>{ALIGNMENTS.length} alignments</strong>, <strong>{SUIT_PALETTES.length} suit color palettes</strong> (plus live color pickers), and{" "}
          <strong>{EMBLEMS.length} vector chest emblems</strong>. Lock any section while rerolling the rest, save a local roster, and export a 1080×1350 PNG character card with no login.
        </>
      }
      related={[
        { href: "/mcu-team-generator", label: "Random MCU team generator" },
        { href: "/random-marvel-character-generator", label: "Random Marvel character generator" },
        { href: "/superhero-name-generator", label: "Superhero name generator" },
        { href: "/random-superpower-generator", label: "Random superpower generator" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/dnd-character-generator", label: "D&D character generator" },
        { href: "/oc-name-generator", label: "OC name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/art-prompt-generator", label: "Art prompt generator" },
      ]}
      content={
        <>
          <SectionTitle>What makes a memorable original superhero build</SectionTitle>
          <p>
            Great comic-book and cinematic heroes click because their <strong>power</strong>, <strong>weakness</strong>,{" "}
            <strong>origin</strong>, and <strong>visual silhouette</strong> reinforce each other. A speedster who burns
            calories too fast creates natural tension; an armored whistleblower who relies on garage-built hardware
            immediately suggests a gritty palette and a rival contractor. Instead of spitting out a flat wall of text,
            this superhero character builder breaks your hero into seven lockable modules so you can iterate like a
            comic-book editor until every piece clicks.
          </p>

          <SectionTitle>Inside the 7 lockable character modules</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Module</th>
                  <th className="py-2 pr-3">Built-in Pool</th>
                  <th className="py-2">How it shapes your character</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {BUILDER_MODULES.map((m) => (
                  <tr key={m.module}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">{m.module}</td>
                    <td className="py-2 pr-3 whitespace-nowrap text-[var(--neon-cyan)]">{m.pool}</td>
                    <td className="py-2">{m.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Build an original cinematic or MCU-style superhero OC</SectionTitle>
          <p>
            Designing an original character for fan fiction, a tabletop campaign, or a drawing challenge? Use the{" "}
            <strong>Quick Archetype Presets</strong> at the top of the tool to dial in the exact genre lane you want:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Cinematic Street Hero:</strong> Grounded day jobs, neighborhood stakes, tactical gadgets, and
              human-scale weaknesses that feel at home on a rainy city rooftop.
            </li>
            <li>
              <strong>Armored Tech Genius:</strong> High-intellect engineers, custom exo-suits, drone swarms, and modular
              gear with crisp metallic color schemes.
            </li>
            <li>
              <strong>Cosmic Defender:</strong> Starlight relics, gravity manipulation, orbital scale stats, and
              interdimensional threats.
            </li>
            <li>
              <strong>Mystic Anti-Hero &amp; Mastermind Villain:</strong> Morally grey pacts, dramatic rivals, and
              ambitious factions ready for an Issue #1 showdown.
            </li>
          </ul>
          <p className="text-xs text-[var(--text-muted)]">
            Unofficial original character creator — not affiliated with, endorsed, or sponsored by Marvel, DC Comics, or
            Disney. All generated names, powers, factions, and storylines are 100% original creative prompts.
          </p>

          <SectionTitle>Pair your hero with more character &amp; comic tools</SectionTitle>
          <p>
            Want to spin existing comic icons for a matchup or drawing prompt? Try our{" "}
            <a href="/random-marvel-character-generator" className={linkClass}>
              random Marvel character generator
            </a>{" "}
            with its built-in wheel spinner and daily guess. Need extra alias ideas, powers, or worldbuilding? Explore the{" "}
            <a href="/superhero-name-generator" className={linkClass}>
              superhero name generator
            </a>
            , roll standalone abilities with the{" "}
            <a href="/random-superpower-generator" className={linkClass}>
              random superpower generator
            </a>
            , flesh out supporting cast members in the{" "}
            <a href="/random-character-generator" className={linkClass}>
              random character generator
            </a>{" "}
            or{" "}
            <a href="/dnd-character-generator" className={linkClass}>
              D&amp;D character generator
            </a>
            , and generate scene lighting ideas in the{" "}
            <a href="/art-prompt-generator" className={linkClass}>
              art prompt generator
            </a>
            .
          </p>
        </>
      }
    >
      <SuperheroCharacterBuilder />
    </GeneratorPageShell>
  );
}

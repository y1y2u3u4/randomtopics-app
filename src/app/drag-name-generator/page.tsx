/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import DragNameGenerator from "@/components/generators/DragNameGenerator";
import {
  DRAG_PERSONAS,
  DRAG_STYLES,
  getDragNameComboCount,
} from "@/data/dragNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/drag-name-generator";
const UPDATED = "2026-12-20";
const TITLE = "Drag Name Generator — Drag Queen, King, Camp & Punny Names";
const DESCRIPTION =
  "Free drag name generator for Drag Queens & Kings. Filter by Camp, Glamour, Punny, Edgy & Pageant styles with Haus names, one-click copy & saved favorites.";

const SOCIAL = generatorSocial({
  card: "character-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Drag Name Generator for Drag Queens, Drag Kings, and Drag Royalty across Camp, Glamour, Punny, Edgy, and Pageant styles",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "drag name generator",
    "drag queen name generator",
    "drag king name generator",
    "funny drag name generator",
    "camp drag names",
    "glamour drag queen names",
    "punny drag names",
    "stage name generator",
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

const TOTAL_COMBOS = getDragNameComboCount();

const FAQ = [
  {
    question: "How does this drag name generator work?",
    answer:
      "Pick a Drag Persona (Queen, King, Royalty, or All), choose a style (Camp, Glamour, Punny, Edgy, or Pageant), select 6–12 results, and click Generate Drag Names. Every card pairs a stage-ready first and last name with an optional Haus/House affiliation and stage vibe.",
  },
  {
    question: "Can I generate both Drag Queen and Drag King names?",
    answer:
      "Yes. Use the Drag Persona dropdown to switch between Drag Queen, Drag King, and gender-neutral Drag Royalty—or leave it on All Personas to mix every style in one batch.",
  },
  {
    question: "What drag name styles are included?",
    answer:
      "You can filter across five iconic drag aesthetics: Camp (bold, theatrical comedy), Glamour (old-Hollywood and high-fashion couture), Punny (clever wordplay and double-entendres), Edgy (punk, club-kid, and alt-drag), and Pageant (classic crowned ballroom polish).",
  },
  {
    question: "What is a Drag Haus or House name?",
    answer:
      "In ballroom and drag culture, a House (or Haus) is a chosen family and performance collective that shares an aesthetic and legacy. Keep Include Haus / House checked to pair each stage name with a matching house, or uncheck it for clean two-word stage names.",
  },
  {
    question: "Can I save and copy my favorite drag names?",
    answer:
      "Yes. Tap Save on any card to build a local shortlist in your browser, copy individual names in one click, or use Copy All / Copy Shortlist to paste your top picks into notes, social bios, or party invites.",
  },
  {
    question: "Are these drag names free to use for performances, parties, and characters?",
    answer:
      "Yes. The generator runs 100% locally in your browser with no signup or paywall, and every generated name is free to use for debut shows, themed parties, fiction, RPG characters, and social profiles.",
  },
];

const STYLE_GUIDE = [
  {
    style: "Camp",
    vibe: "Big comedy energy, bright props & theatrical reveals",
    sample: "Trixie Boom-Boom, Johnny Kaboom, Peaches Sprinkles",
  },
  {
    style: "Glamour",
    vibe: "Old-Hollywood gowns, couture polish & ballroom allure",
    sample: "Valentina DeVille, Lorenzo Delacroix, Lumiere St. James",
  },
  {
    style: "Punny",
    vibe: "Sharp wordplay, brunch-host banter & instant crowd laughs",
    sample: "Anita Napp, Justin Drama, Paige Turner",
  },
  {
    style: "Edgy",
    vibe: "Punk leather, alt-drag silhouettes & midnight club vibes",
    sample: "Raven Nightshade, Axel Vicious, Onyx Hexx",
  },
  {
    style: "Pageant",
    vibe: "Classic crowned poise, dynasty surnames & main-stage presence",
    sample: "Dominique Dupree, Donovan O'Hara, Majesty Royale",
  },
];

export default function DragNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Drag Name Generator"
      heading={["Drag Name", "Generator"]}
      intro={`Roll ${TOTAL_COMBOS.toLocaleString("en-US")}+ stage-ready drag names across ${DRAG_PERSONAS.join(", ")} personas and ${DRAG_STYLES.join(", ")} styles — complete with Haus names, one-click copy, and saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>drag name generator</strong> creates instant{" "}
          <strong>Drag Queen</strong>, <strong>Drag King</strong>, and <strong>Drag Royalty</strong>{" "}
          stage names across <strong>5 styles</strong> (Camp, Glamour, Punny, Edgy, Pageant) with
          optional Haus affiliations, one-click copy, and a browser-saved shortlist.
        </>
      }
      related={[
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/nickname-generator", label: "Nickname generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/aesthetic-username-generator", label: "Aesthetic username generator" },
        { href: "/band-name-generator", label: "Band name generator" },
        { href: "/italian-name-generator", label: "Italian name generator" },
        { href: "/random-thing-generator", label: "Random thing generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>5 drag naming styles compared</SectionTitle>
          <p>
            The best drag name announces your persona before the spotlight even hits the stage.
            Compare all five styles below to lock in the right energy for your debut, themed party,
            or character:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-drag-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Stage Energy</th>
                  <th className="py-2">Sample Drag Names</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_GUIDE.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.style}
                    </td>
                    <td className="py-2 pr-3">{row.vibe}</td>
                    <td className="py-2">{row.sample}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Tips for picking a memorable drag name</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Say it out loud like an emcee:</strong> Picture a host shouting{" "}
              <em>&ldquo;Welcome to the stage…&rdquo;</em> — crisp consonants and punchy rhythm
              carry best over club speakers.
            </li>
            <li>
              <strong>Mix high and low contrast:</strong> Pairing a glamorous first name with a
              camp or punny surname (or vice versa) makes your persona instantly unforgettable.
            </li>
            <li>
              <strong>Check handle availability early:</strong> Shortlist 3–5 favorites using the
              Save button above so you can claim matching social handles before your first show.
            </li>
          </ul>

          <SectionTitle>Explore more name &amp; persona generators</SectionTitle>
          <p>
            Need a matching alias, cast list, or party icebreaker? Try our{" "}
            <a href="/random-name-generator" className={linkClass}>
              random name generator
            </a>
            ,{" "}
            <a href="/nickname-generator" className={linkClass}>
              nickname generator
            </a>
            ,{" "}
            <a href="/character-name-generator" className={linkClass}>
              character name generator
            </a>
            ,{" "}
            <a href="/italian-name-generator" className={linkClass}>
              Italian name generator
            </a>
            , or roll unexpected props with the{" "}
            <a href="/random-thing-generator" className={linkClass}>
              random thing generator
            </a>
            .
          </p>
        </>
      }
    >
      <DragNameGenerator />
    </GeneratorPageShell>
  );
}

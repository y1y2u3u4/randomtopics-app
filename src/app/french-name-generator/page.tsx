/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import FrenchNameGenerator from "@/components/generators/FrenchNameGenerator";
import {
  FRENCH_GENDERS,
  FRENCH_GIVEN_NAMES,
  FRENCH_STYLES,
  FRENCH_SURNAMES,
} from "@/data/frenchNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/french-name-generator";
const UPDATED = "2026-12-15";
const TITLE = "French Name Generator — Male, Female & Noble French Names";
const DESCRIPTION =
  "Free French name generator for male, female & unisex names across classic, modern & noble styles. Includes meanings, pronunciation tips & saved favorites.";

const SOCIAL = generatorSocial({
  card: "character-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "French name generator with male, female, and unisex options, classic/modern/noble styles, meanings, and pronunciation guides",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "french name generator",
    "random french name generator",
    "french male names",
    "french female names",
    "french unisex names",
    "noble french names",
    "french surname generator",
    "french names with meanings and pronunciation",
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
    question: "How does this French name generator work?",
    answer:
      "Choose a gender filter (Male, Female, Unisex, or All), select a naming style (Classic, Modern, or Noble with authentic particule surnames like de Beaumont and d'Aubigné), switch between Full Name or First Name Only, pick 1 to 10 results, and click Generate. Every card shows proper French accents, a phonetic pronunciation tip, and meanings for both the given name and surname.",
  },
  {
    question: "What are popular French unisex (gender-neutral) names?",
    answer:
      "France has a rich tradition of epicene names shared across genders. Classic picks include Camille, Dominique, Claude, and Maxime; modern favorites include Sacha, Lou, Eden, Noa, Swann, and Morgan; and historic noble options include Alix, Céleste, and Ange.",
  },
  {
    question: "What does 'de', 'du', or 'd'' mean in a noble French surname?",
    answer:
      "In French, 'de', 'du', 'de la', and 'd'' mean 'of' or 'from' and historically linked aristocratic families to their ancestral estate or domain—such as de Montclair ('of the bright mountain') or de Valois ('of the Valois valley'). Select the Noble style to generate authentic aristocratic combinations.",
  },
  {
    question: "How do I pronounce French names accurately?",
    answer:
      "Every generated card includes an English-friendly phonetic hint. Three quick rules cover most French names: final consonants like 's', 't', 'd', and 'x' are usually silent (Lucas = loo-KAH, Margaux = mahr-GOH); 'ch' sounds like soft 'sh' (Chloé = kloh-AY, Charlotte); and 'j' or soft 'g' sounds like 'zh' (Julien = zhoo-LYEN, Geneviève = zhuhn-VYEV).",
  },
  {
    question: "Are the accents and spellings authentic French?",
    answer:
      "Yes. Every first name and surname keeps genuine French diacritics (é, è, ê, ë, î, ï, ç) and authentic regional pairings—from Parisian and Norman staples to Breton and Provençal favorites.",
  },
  {
    question: "Can I save and copy my favorite French names?",
    answer:
      "Yes. Click Save on any card to build a persistent shortlist in your browser's local storage, or click Copy / Copy All to grab the names together with their pronunciation guides and meanings.",
  },
];

const STYLE_SAMPLES = FRENCH_STYLES.map((style) => {
  const male = FRENCH_GIVEN_NAMES.find((n) => n.style === style && n.gender === "Male");
  const female = FRENCH_GIVEN_NAMES.find((n) => n.style === style && n.gender === "Female");
  const unisex = FRENCH_GIVEN_NAMES.find((n) => n.style === style && n.gender === "Unisex");
  const surname = FRENCH_SURNAMES.find((s) => s.style === style);
  return {
    style,
    male: male ? `${male.name} (${male.pronunciation})` : "",
    female: female ? `${female.name} (${female.pronunciation})` : "",
    unisex: unisex ? `${unisex.name} (${unisex.pronunciation})` : "",
    surname: surname?.surname ?? "",
  };
});

export default function FrenchNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="French Name Generator"
      heading={["French Name", "Generator"]}
      intro={`Generate authentic French names from ${FRENCH_GIVEN_NAMES.length} curated ${FRENCH_GENDERS.join(", ").toLowerCase()} first names and ${FRENCH_SURNAMES.length} French surnames across ${FRENCH_STYLES.join(", ")} styles — complete with meanings, pronunciation tips, one-click copy, and saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free French name generator creates 1–10 authentic Male, Female, or Unisex French names
          per click across Classic, Modern, and Noble styles (including aristocratic &ldquo;de&rdquo;
          and &ldquo;d&apos;&rdquo; surnames). Every card displays accurate French accents, phonetic
          pronunciation guides, name meanings, instant copy, and a browser-saved shortlist.
        </>
      }
      related={[
        { href: "/italian-name-generator", label: "Italian name generator" },
        { href: "/surname-generator", label: "Surname generator" },
        { href: "/roman-name-generator", label: "Roman name generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/german-name-generator", label: "German name generator" },
        { href: "/english-name-generator", label: "English name generator" },
        { href: "/western-baby-name-generator", label: "Western baby name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Choosing the right French naming style</SectionTitle>
          <p>
            French names immediately signal a character&apos;s era, region, and social background. A modern
            Parisian student named <em>Léo Vidal</em> or <em>Jade Delorme</em> evokes a completely different
            world from an 18th-century salon figure named <em>Armand de Valois</em> or{" "}
            <em>Aliénor de Beaumont</em>. Use the Style filter to lock in the exact register you need:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Classic:</strong> Timeless French favorites (<em>Henri</em>, <em>Claire</em>,{" "}
              <em>Camille</em>) paired with France&apos;s iconic everyday surnames (<em>Martin</em>,{" "}
              <em>Dubois</em>, <em>Moreau</em>, <em>Fontaine</em>).
            </li>
            <li>
              <strong>Modern:</strong> Current top charts across Paris, Lyon, and Brittany (<em>Gabriel</em>,{" "}
              <em>Chloé</em>, <em>Sacha</em>, <em>Maëlle</em>, <em>Lou</em>) with sleek contemporary surnames.
            </li>
            <li>
              <strong>Noble:</strong> Aristocratic court and literary names (<em>Gaspard</em>,{" "}
              <em>Joséphine</em>, <em>Alix</em>, <em>Céleste</em>) paired with historic particule surnames
              (<em>de Montclair</em>, <em>d&apos;Aubigné</em>, <em>de la Roche</em>).
            </li>
          </ul>

          <SectionTitle>French name styles &amp; pronunciation cheat sheet</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-french-style-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Male Sample</th>
                  <th className="py-2 pr-3">Female Sample</th>
                  <th className="py-2 pr-3">Unisex Sample</th>
                  <th className="py-2">Surname</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_SAMPLES.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.style}
                    </td>
                    <td className="py-2 pr-3">{row.male}</td>
                    <td className="py-2 pr-3">{row.female}</td>
                    <td className="py-2 pr-3">{row.unisex}</td>
                    <td className="py-2">{row.surname}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Explore more European &amp; global name generators</SectionTitle>
          <p>
            Building an international cast or searching for baby name inspiration? Browse more authentic family
            names in our{" "}
            <a href="/surname-generator" className={linkClass}>
              surname generator
            </a>
            , roll neighboring European identities with the{" "}
            <a href="/german-name-generator" className={linkClass}>
              German name generator
            </a>{" "}
            and{" "}
            <a href="/english-name-generator" className={linkClass}>
              English name generator
            </a>
            , or compare timeless picks in the{" "}
            <a href="/western-baby-name-generator" className={linkClass}>
              Western baby name generator
            </a>{" "}
            and{" "}
            <a href="/last-name-generator" className={linkClass}>
              last name generator
            </a>
            .
          </p>
        </>
      }
    >
      <FrenchNameGenerator />
    </GeneratorPageShell>
  );
}

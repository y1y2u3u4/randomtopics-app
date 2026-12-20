/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import ItalianNameGenerator from "@/components/generators/ItalianNameGenerator";
import {
  ITALIAN_GENDERS,
  ITALIAN_GIVEN_NAMES,
  ITALIAN_REGIONS,
  ITALIAN_STYLES,
  ITALIAN_SURNAMES,
  getItalianNameComboCount,
} from "@/data/italianNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/italian-name-generator";
const UPDATED = "2026-12-20";
const TITLE = "Italian Name Generator — Male, Female, Neutral & Surnames";
const DESCRIPTION =
  "Free Italian name generator for male, female & neutral names plus authentic Italian surnames. Filter by Classic, Modern & regional styles with meanings & copy.";

const SOCIAL = generatorSocial({
  card: "character-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Italian Name Generator with Male, Female, and Neutral options, Classic, Modern, Regional, and Aristocratic styles, Italian surnames, and meanings",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "italian name generator",
    "random italian name generator",
    "italian male names",
    "italian female names",
    "italian neutral names",
    "italian surname generator",
    "italian last name generator",
    "italian names with meanings",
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

const TOTAL_COMBOS = getItalianNameComboCount();

const FAQ = [
  {
    question: "How does this Italian name generator work?",
    answer:
      "Select a gender (Male, Female, Neutral, or All), pick a naming style (Classic, Modern, Regional, or Aristocratic), optionally filter by Italian region (Tuscany, Lombardy, Sicily, Veneto, Lazio, Campania), choose Full Name, First Name Only, or Italian Surname Only, and click Generate Italian Names.",
  },
  {
    question: "Can I generate authentic Italian surnames by themselves?",
    answer:
      "Yes. Switch Name Format to Italian Surname Only to roll from curated Italian family names—from classic staples like Rossi, Ferrari, and Bianchi to regional and aristocratic surnames like Messina, Fiorentino, Visconti, and Medici—each with pronunciation and etymology.",
  },
  {
    question: "What are some popular gender-neutral Italian names?",
    answer:
      "Classic and modern Italian neutral or cross-gender choices include Andrea, Celeste, Felice, Sole, Luce, Elia, Mattia, Fiore, and Diamante. Filter Gender to Neutral to browse them with meanings and pronunciation guides.",
  },
  {
    question: "How do Italian regional naming traditions differ?",
    answer:
      "Italian names often carry strong regional roots: Sicily favors names like Salvatore, Rosalia, and surnames like Messina or Caruso; Campania is home to Gennaro, Esposito, and Napolitano; Tuscany reflects Renaissance heritage with Lorenzo, Ginevra, Cosimo, and Medici; and Veneto features Alvise, Bellini, and Trevisan.",
  },
  {
    question: "How do I pronounce Italian names correctly?",
    answer:
      "Every generated card includes an English-friendly phonetic pronunciation guide. Three quick rules cover most Italian names: 'c' before 'i' or 'e' sounds like 'ch' (Chiara is KYAH-rah because 'ch' is hard 'k', while Lucia is loo-CHEE-ah), 'g' before 'i' or 'e' sounds like 'j' (Giulia = JOO-lyah), and double consonants are held slightly longer.",
  },
  {
    question: "Can I save and copy my favorite Italian names?",
    answer:
      "Yes. Click Save on any result card to keep a persistent shortlist in your browser's local storage, or use Copy / Copy All to grab the names with their pronunciation tips and meanings in one click.",
  },
];

const STYLE_SAMPLES = ITALIAN_STYLES.map((style) => {
  const male = ITALIAN_GIVEN_NAMES.find((n) => n.style === style && n.gender === "Male");
  const female = ITALIAN_GIVEN_NAMES.find((n) => n.style === style && n.gender === "Female");
  const neutral = ITALIAN_GIVEN_NAMES.find((n) => n.style === style && n.gender === "Neutral");
  const surname = ITALIAN_SURNAMES.find((s) => s.style === style);
  return {
    style,
    male: male ? `${male.name} (${male.pronunciation})` : "",
    female: female ? `${female.name} (${female.pronunciation})` : "",
    neutral: neutral ? `${neutral.name} (${neutral.pronunciation})` : "",
    surname: surname?.surname ?? "",
  };
});

export default function ItalianNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Italian Name Generator"
      heading={["Italian Name", "Generator"]}
      intro={`Generate ${TOTAL_COMBOS.toLocaleString("en-US")}+ authentic Italian name combinations from ${ITALIAN_GIVEN_NAMES.length} ${ITALIAN_GENDERS.join(", ").toLowerCase()} given names and ${ITALIAN_SURNAMES.length} Italian surnames across ${ITALIAN_STYLES.join(", ")} styles and ${ITALIAN_REGIONS.length} regions — with meanings, pronunciation tips, and saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>Italian name generator</strong> creates authentic{" "}
          <strong>Male</strong>, <strong>Female</strong>, and <strong>Neutral</strong> Italian names
          plus standalone <strong>Italian surnames</strong> across Classic, Modern, Regional, and
          Aristocratic styles—each with etymology, phonetic pronunciation, one-click copy, and
          saved favorites.
        </>
      }
      related={[
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/french-name-generator", label: "French name generator" },
        { href: "/roman-name-generator", label: "Roman name generator" },
        { href: "/surname-generator", label: "Surname generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/drag-name-generator", label: "Drag name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Italian naming styles &amp; pronunciation cheat sheet</SectionTitle>
          <p>
            Whether you are naming a Renaissance noble in Florence, a modern Milanese designer, or
            searching for an authentic Italian baby name, matching the style and region makes every
            name ring true:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-italian-style-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Male Sample</th>
                  <th className="py-2 pr-3">Female Sample</th>
                  <th className="py-2 pr-3">Neutral Sample</th>
                  <th className="py-2">Italian Surname</th>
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
                    <td className="py-2 pr-3">{row.neutral}</td>
                    <td className="py-2">{row.surname}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Regional flavor across Italy</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Tuscany &amp; Lazio:</strong> Timeless literary and classical cadence (
              <em>Lorenzo</em>, <em>Chiara</em>, <em>Ginevra</em>, <em>Bianchi</em>,{" "}
              <em>Romano</em>).
            </li>
            <li>
              <strong>Lombardy &amp; Veneto:</strong> Northern elegance and historic noble lineages (
              <em>Alessandro</em>, <em>Sofia</em>, <em>Alvise</em>, <em>Visconti</em>,{" "}
              <em>Bellini</em>).
            </li>
            <li>
              <strong>Sicily &amp; Campania:</strong> Warm southern heritage with iconic patron
              names and port-city surnames (<em>Salvatore</em>, <em>Rosalia</em>, <em>Gennaro</em>,{" "}
              <em>Messina</em>, <em>Esposito</em>).
            </li>
          </ul>

          <SectionTitle>Explore more European &amp; global name generators</SectionTitle>
          <p>
            Building an international cast or exploring family-name roots? Pair this tool with our{" "}
            <a href="/random-name-generator" className={linkClass}>
              random name generator
            </a>
            ,{" "}
            <a href="/french-name-generator" className={linkClass}>
              French name generator
            </a>
            ,{" "}
            <a href="/roman-name-generator" className={linkClass}>
              Roman name generator
            </a>
            , and{" "}
            <a href="/surname-generator" className={linkClass}>
              surname generator
            </a>
            .
          </p>
        </>
      }
    >
      <ItalianNameGenerator />
    </GeneratorPageShell>
  );
}

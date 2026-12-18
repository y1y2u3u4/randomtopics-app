/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import MiddleNameGenerator from "@/components/generators/MiddleNameGenerator";
import {
  MIDDLE_NAME_CATALOG,
  MIDDLE_NAME_STYLES,
} from "@/data/middleNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/middle-name-generator";
const UPDATED = "2026-12-18";
const TITLE = "Middle Name Generator — By Gender, Syllables & Last Name";
const DESCRIPTION =
  "Free middle name generator with 250+ classic, vintage & modern middle names. Filter by gender, syllable count, style & last-name initial, copy & save.";

const SOCIAL = generatorSocial({
  card: "western-baby-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Middle Name Generator filtered by gender, syllable count, classic/vintage/modern style, and last-name initial with live full-name preview and favorites",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "middle name generator",
    "random middle name generator",
    "girl middle name generator",
    "boy middle name generator",
    "gender neutral middle names",
    "middle name ideas by last name",
    "one syllable middle names",
    "vintage middle names",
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
    question: "How does this middle name generator match my last name?",
    answer:
      "Type your optional first and last name (or pick a Last Name Initial A–Z) and the generator automatically previews full-name flow, monogram initials, and filters out clashing ending-to-starting consonant sounds so every combination reads smoothly aloud.",
  },
  {
    question: "How many syllables should a middle name have?",
    answer:
      "A classic naming cadence balances syllable counts across the full name: pair a 2- or 3-syllable first name with a crisp 1-syllable middle name (such as Elena Mae Bennett or Oliver James Brooks), or pair a short 1-syllable first name with a lyrical 2- or 3-syllable middle name (such as Claire Genevieve Hayes).",
  },
  {
    question: "What middle name styles are included?",
    answer:
      "You can filter across five curated styles: Classic (Grace, James, Elizabeth), Vintage (Mae, Clara, Arthur, Theodore), Modern (Sloane, Jude, Kai, Maren), Nature (Willow, Rowan, Jade, Silas), and Literary (Blythe, Atticus, Austen, Arden).",
  },
  {
    question: "Can I generate gender-neutral middle names?",
    answer:
      "Yes. Choose Gender-Neutral in the Gender filter to browse 80+ unisex middle names across 1, 2, and 3+ syllables—including Quinn, Sage, Rowan, Avery, Wren, Morgan, and Bellamy.",
  },
  {
    question: "How do I save and compare my favorite middle names?",
    answer:
      "Click Save on any card to pin it to your Saved Middle Names shortlist. Your picks stay stored locally in your browser with your live first-and-last name preview, and you can copy the entire shortlist in one click.",
  },
  {
    question: "Is this middle name generator free with no sign-up?",
    answer:
      "Yes. It runs 100% in your browser with instant generation, no-repeat tracking, zero sign-up, and no usage limits.",
  },
];

const STYLE_OVERVIEW = MIDDLE_NAME_STYLES.map((style) => {
  const items = MIDDLE_NAME_CATALOG.filter((m) => m.style === style);
  const girl = items.find((m) => m.gender === "Girl")?.name ?? "";
  const boy = items.find((m) => m.gender === "Boy")?.name ?? "";
  const neutral = items.find((m) => m.gender === "Gender-Neutral")?.name ?? "";
  return { style, count: items.length, girl, boy, neutral };
});

export default function MiddleNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Middle Name Generator"
      heading={["Middle Name", "Generator"]}
      intro={`Explore ${MIDDLE_NAME_CATALOG.length}+ curated middle names for girls, boys, and gender-neutral rosters. Filter by gender, syllable count (1, 2, or 3+), style (Classic, Vintage, Modern, Nature & Literary), and last-name initial flow — with live full-name preview, one-click copy, and saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>middle name generator</strong> searches{" "}
          <strong>{MIDDLE_NAME_CATALOG.length}+ curated middle names</strong> by gender, syllable
          count (1, 2, or 3+), style (Classic, Vintage, Modern, Nature, Literary), and last-name
          initial flow. Enter an optional first and last name to check full-name cadence and
          monograms live, copy in one click, and save favorites in your browser.
        </>
      }
      related={[
        { href: "/western-baby-name-generator", label: "Baby name generator" },
        { href: "/surname-generator", label: "Surname generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/random-name-generator", label: "Random full name generator" },
        { href: "/english-name-generator", label: "English name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/french-name-generator", label: "French name generator" },
        { href: "/druid-name-generator", label: "Druid name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>5 middle name styles at a glance</SectionTitle>
          <p>
            Whether you are naming a baby, balancing a novel protagonist&apos;s full name, or
            testing monogram rhythm, picking a clear style narrows the field immediately:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-middle-name-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Girl Example</th>
                  <th className="py-2 pr-3">Boy Example</th>
                  <th className="py-2 pr-3">Gender-Neutral</th>
                  <th className="py-2">Pool</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_OVERVIEW.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.style}
                    </td>
                    <td className="py-2 pr-3">{row.girl}</td>
                    <td className="py-2 pr-3">{row.boy}</td>
                    <td className="py-2 pr-3">{row.neutral}</td>
                    <td className="py-2 whitespace-nowrap">{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Three quick rules for great middle name cadence</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Vary the syllable rhythm:</strong> A 3-1-2 pattern (<em>Eleanor Grace
              Bennett</em>) or 1-3-2 pattern (<em>Luke Nathaniel Brooks</em>) almost always sounds
              more musical than three names with the exact same syllable length.
            </li>
            <li>
              <strong>Avoid colliding boundary consonants:</strong> When a middle name ends on the
              same sound that starts the last name (like <em>James Smith</em> or <em>Grace
              Sanders</em>), the two words blur together. Choosing a Last Name Initial above filters
              those collisions out automatically.
            </li>
            <li>
              <strong>Check the 3-letter monogram:</strong> Entering your first and last name in the
              preview boxes shows the live <code>F.M.L.</code> initials right under each card so you
              spot awkward acronyms before falling in love with a combo.
            </li>
          </ul>

          <SectionTitle>Complete the full name with related generators</SectionTitle>
          <p>
            Still picking a first or family name? Pair this tool with our{" "}
            <a href="/western-baby-name-generator" className={linkClass}>
              baby name generator
            </a>
            ,{" "}
            <a href="/surname-generator" className={linkClass}>
              surname generator
            </a>
            , or{" "}
            <a href="/last-name-generator" className={linkClass}>
              last name generator
            </a>
            . Writing fiction? Try the{" "}
            <a href="/character-name-generator" className={linkClass}>
              character name generator
            </a>
            ,{" "}
            <a href="/english-name-generator" className={linkClass}>
              English name generator
            </a>
            , or{" "}
            <a href="/random-name-generator" className={linkClass}>
              random name generator
            </a>
            .
          </p>
        </>
      }
    >
      <MiddleNameGenerator />
    </GeneratorPageShell>
  );
}

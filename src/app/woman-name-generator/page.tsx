/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import WomanNameGenerator from "@/components/generators/WomanNameGenerator";
import { WOMAN_NAMES, WOMAN_ORIGINS, womanGenerator } from "@/lib/generators/womanNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import GeneratorExamples from "@/components/generators/GeneratorExamples";

const PATH = "/woman-name-generator";
// Rollback 2026-12-17 (Item #1678 Wave-11):
// old title (56): "Woman Name Generator: 237 Female Names & Meanings (Free)"
// old desc  (141): "Generate 237 real female first names from 15 cultures with origins, meanings, and matching surnames. Filter by era or style. Free, no signup."
// Rollback 2026-12-18 (Item #1753 Wave-21):
// old title (52): "Random Girl & Woman Name Generator: 237 Names (Free)"
// old desc  (143): "Free random girl & woman name generator: 237 real female names from 15 cultures with meanings, surnames & 1-click copy. Filter by era. No login."
// Rollback 2026-12-19 (Item #1796 Wave-31):
// old title (55): "Random Girl Name Generator: 237 Real Woman Names (Free)"
// old desc  (147): "Free random girl name generator with 237 real female & woman names from 15 cultures, meanings, surnames & 1-click copy. Draw 1–20 by era, no login."
// Rollback 2026-12-19 (Item #1814 Wave-33):
// old title (58): "Random Girl Name Generator: 237 Woman Names (Free 1-Click)"
// old desc  (146): "Free random girl name generator: draw 1–20 from 237 real female & woman names across 15 cultures with meanings, surnames & 1-click copy. No login."
// Rollback 2026-12-19 (Item #1875 pre-Wave-40):
// old title (56): "Random Girl & Woman Name Generator: 237 Names & Meanings"
// old desc  (146): "Free random girl & woman name generator: draw 1–20 of 237 real female names across 15 cultures with meanings, surnames & 1-click copy. No login."
// Old title (rollback, 2026-12-29 pre-Batch-4, 54 chars): "Random Girl Name Generator: 237 Woman Names & Meanings"
// Old desc  (rollback, 2026-12-29 pre-Batch-4, 145 chars): "Free random girl name generator: roll 1–20 of 237 real female & woman names across 15 cultures with meanings, surnames & 1-click copy. No login."
const TITLE = "Woman Name Generator: 237 Girl Names — Free, No Sign-Up";
const DESCRIPTION =
  "Free woman & girl name generator: roll 237 real female names across 15 cultures with meanings, surnames, shortlist & 1080×1350 PNG. No sign-up.";

const SOCIAL = generatorSocial({ card: "character-name-generator", title: TITLE, description: DESCRIPTION, alt: "Random Girl Name Generator — 237 real woman names with origin and meaning" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["random girl name generator", "girl name generator", "random girl & woman name generator", "woman name generator", "female name generator", "random female name generator", "female names with meanings"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const EXAMPLES = [
  { label: "Classic English", results: womanGenerator.generate({ origin: ["english"], style: ["classic", "vintage"] }, 4, [], 51).results },
  { label: "Japanese", results: womanGenerator.generate({ origin: ["japanese"] }, 4, [], 52).results },
  { label: "Rare names, any culture", results: womanGenerator.generate({ style: ["rare"] }, 4, [], 53).results },
];

const FAQ = [
  { question: "What does a woman name generator do?", answer: "It picks real female first names at random and pairs each with a surname from the same culture. Here you also get the origin and the meaning of the first name, so you can choose a name for a reason rather than only for the sound." },
  { question: "Are these real names or made-up ones?", answer: "They are real given names used by women in their cultures. The surnames are common real surnames from the same region, joined at random, so a full name is plausible but is not a specific person." },
  { question: "Can I use these names for characters in a story or game?", answer: "Yes. Pick the culture that fits the character's family, then choose an era: vintage for an older woman or a historical piece, classic for a timeless feel, modern for a young adult, and rare when you want a memorable name." },
  { question: "Is this the same as a girl name generator?", answer: "The names are for women and adults, not a baby-name list. Many are also used for girls, so you can use the tool as a female or girl name generator, but the results are chosen for characters and general use, not for choosing a name for a newborn." },
  { question: "Why do Japanese, Chinese and Korean results put the surname first?", answer: "In those cultures the family name is normally written before the given name, so the tool follows that order and marks it. Swap the two if your story or form uses Western order." },
  { question: "How accurate are the meanings?", answer: "Only meanings that are widely agreed are included. For Chinese names the meaning depends on the character used, so those entries say so, and Korean names are given with the pure Korean word they come from." },
  { question: "How do I use this random girl name generator for characters or stories?", answer: "Pick one or more of the 15 cultures (English, Spanish, Japanese, Arabic, Nordic, African and more), choose Classic, Modern, Vintage, or Rare era, and roll 1, 5, 10, or 20 random girl and woman names at once — each paired with a surname, origin, and meaning." },
  { question: "Can I copy random girl and woman names in 1 click without logging in?", answer: "Yes. Generate up to 20 random girl or woman names in one click, then hit Copy results to paste your shortlist into story notes, RPG sheets, or character profiles, or Copy share link to save the batch — completely free with no login." },
  { question: "How many random girl and woman name combinations can this generator make?", answer: `The bank pairs ${WOMAN_NAMES.length} real female first names across ${WOMAN_ORIGINS.length} cultures with 10 matching surnames per culture — ${womanGenerator.poolSize({}).toLocaleString()} authentic full-name combinations across Classic, Modern, Vintage, and Rare eras, all with origins and meanings.` },
  { question: "Can I generate a random girl name with a matching last name and meaning by culture?", answer: `Yes. Every draw pairs one of ${WOMAN_NAMES.length} real girl and woman first names with a matching surname from the same region across ${WOMAN_ORIGINS.length} cultures, displaying both origin and meaning so you can pick believable female character names in one click.` },
];

export default function WomanNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Girl & Woman Name Generator"
      heading={["Random Girl Name Generator:", "237 Real Woman Names & Meanings (15 Cultures)"]}
      intro={`Tap Generate to roll 1–20 random girl & woman names in 1 click from ${WOMAN_NAMES.length} real female names across ${WOMAN_ORIGINS.length} cultures—each paired with its origin, meaning, and a matching surname. Filter by Classic, Modern, Vintage, or Rare era and copy free, no login.`}
      description={DESCRIPTION}
      updated="2026-12-29"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random girl name generator picks from {WOMAN_NAMES.length} real female and woman first names across{" "}
          {WOMAN_ORIGINS.length} cultures ({womanGenerator.poolSize({}).toLocaleString()} full-name combinations) — from English and Spanish to
          Japanese, Arabic, Nordic, and African — complete with origin, meaning, and a matching surname. Filter by Classic, Modern, Vintage,
          or Rare era and draw 1–20 names with 1-click copy and zero login.
        </>
      }
      related={[
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/nickname-generator", label: "Nickname generator" },
        { href: "/middle-name-generator", label: "Middle name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/oc-name-generator", label: "OC name generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/surname-generator", label: "Surname generator" },
        { href: "/english-name-generator", label: "English name generator" },
        { href: "/french-name-generator", label: "French name generator" },
        { href: "/japanese-name-generator", label: "Japanese name generator" },
        { href: "/random-person-generator", label: "Random person generator" },
        { href: "/fake-name-generator", label: "Fake name generator" },
      ]}
      content={
        <>
          <SectionTitle>Female names with a reason behind them</SectionTitle>
          <p>
            A <strong>woman name generator</strong> is most useful when the name fits the person. Each result shows where the name comes
            from and what it means: Astrid is Old Norse for &quot;divinely beautiful&quot;, Naledi is Sotho and Tswana for
            &quot;star&quot;, Amélie is Germanic for &quot;work&quot;. That makes it easy to justify a character&apos;s name, or to pick one
            you like for a better reason than its sound.
          </p>
          <SectionTitle>Four eras of names</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Classic</strong> — names that have stayed in use for generations, like Charlotte, Sofía and Anastasia.</li>
            <li><strong>Modern</strong> — names that feel current or young, like Hazel, Luna and Saoirse.</li>
            <li><strong>Vintage</strong> — names that feel older, like Edith, Odette and Ludmila, good for grandmothers and historical roles.</li>
            <li><strong>Rare</strong> — less common names, like Paloma, Embla and Calliope, for characters who should be remembered.</li>
          </ul>
          <SectionTitle>Where to use them</SectionTitle>
          <p>
            For fiction, pick a culture and an era to match a character&apos;s age and background, or build out a full profile in our{" "}
            <a href="/random-person-generator" className={linkClass}>random person generator</a> and{" "}
            <a href="/oc-name-generator" className={linkClass}>OC name generator</a>. For forms, mock-ups and test data, the
            names are plausible full names; for a whole identity with address and email, use the{" "}
            <a href="/fake-name-generator" className={linkClass}>fake name generator</a>. Looking for any gender or
            more variety? Try the{" "}
            <a href="/random-name-generator" className={linkClass}>random name generator</a>, add a middle name or pet name via the{" "}
            <a href="/middle-name-generator" className={linkClass}>middle name generator</a> and{" "}
            <a href="/nickname-generator" className={linkClass}>nickname generator</a>, or pair a fresh surname
            with the <a href="/last-name-generator" className={linkClass}>last name generator</a>. For fantasy,
            sci-fi and invented worlds, the{" "}
            <a href="/character-name-generator" className={linkClass}>character name generator</a> is a better fit.
          </p>
          <SectionTitle>Examples</SectionTitle>
          <GeneratorExamples note={"Real output for three searches:"} sets={EXAMPLES} />
        </>
      }
    >
      <WomanNameGenerator />
    </GeneratorPageShell>
  );
}

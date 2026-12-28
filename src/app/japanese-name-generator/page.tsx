import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import JapaneseNameGenerator from "@/components/generators/JapaneseNameGenerator";
import { JP_FAMILY, JP_GIVEN } from "@/lib/generators/japanese";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import RankBoost, { faqForSchema } from "@/components/RankBoost";
import type { BoostSection } from "@/components/RankBoost";
import { JAPANESE_BOOST } from "@/data/rankBoost";
import AnswerFirst from "@/components/AnswerFirst";
import { spreadPick } from "@/data/popularGenerators";

const PATH = "/japanese-name-generator";
const TITLE = "Japanese Name Generator: Random Names, Surnames & Kanji";
const DESCRIPTION =
  "Free random Japanese name generator: real male, female & neutral first and last names with kanji, romaji, meanings & audio. Story & fake names, free.";

const SOCIAL = generatorSocial({ card: "japanese-name-generator", title: TITLE, description: DESCRIPTION, alt: "Japanese Name Generator — cherry blossoms, torii gate and Mount Fuji" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["japanese name generator", "random japanese name", "japanese names with meanings", "japanese girl names", "japanese boy names", "anime name generator", "japanese surname generator"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const PICK_GIVEN = spreadPick(JP_GIVEN, 5, 2);
const PICK_FAMILY = spreadPick(JP_FAMILY, 5, 7);
const GIRL = JP_GIVEN.filter((g) => g.gender === "female");
const BOY = JP_GIVEN.filter((g) => g.gender === "male");
const PICK_NAMES = PICK_GIVEN.map((g, i) => `${g.romaji} ${PICK_FAMILY[i].romaji} (${g.kanji} = ${g.meaning})`);

const FAQ = [
  {
    question: "Can you give me a random Japanese girl or boy name?",
    answer: `Yes. Set Gender to Female or Male and press Generate. For example, ${GIRL[5].romaji} (${GIRL[5].kanji}) means ${GIRL[5].meaning}, and ${BOY[5].romaji} (${BOY[5].kanji}) means ${BOY[5].meaning}. Each name comes with its kanji, hiragana and meaning.`,
  },
  {
    question: "Can I get a random Japanese surname?",
    answer: `Yes. Every result includes a family name from a list of ${JP_FAMILY.length}+ real Japanese surnames, such as ${JP_FAMILY[2].romaji} (${JP_FAMILY[2].meaning}) and ${JP_FAMILY[4].romaji} (${JP_FAMILY[4].meaning}). For surnames from other countries, use the last name generator.`,
  },
  {
    question: "Are these real Japanese names?",
    answer: `Yes. All ${JP_GIVEN.length}+ given names and ${JP_FAMILY.length}+ family names are names used in Japan — from today's most popular baby names like Haruto, Yui and Himari to classic names like Hiroshi and Keiko, and surnames from Sato and Suzuki to Kurosawa. Each is shown with one common kanji spelling and its hiragana reading.`,
  },
  {
    question: "Why does one name have several possible kanji?",
    answer:
      "Japanese parents choose the kanji separately from the sound, so a name like Haruto can be written many ways, each with a different meaning. The generator shows one common spelling and the meaning of those characters; if you need a particular meaning, look up other kanji with the same reading.",
  },
  {
    question: "Which order should I use: Haruto Tanaka or Tanaka Haruto?",
    answer:
      "In Japan the family name comes first (Tanaka Haruto), and since 2020 the Japanese government recommends that order in English too. Many books, games and anime still use Western order. Switch the Name order filter to match your story.",
  },
  {
    question: "Can I get only girl or boy names?",
    answer:
      "Yes — choose Female, Male or Gender-neutral. Neutral names such as Hikaru, Makoto or Ren are used for any gender, which is handy for characters whose gender you haven't decided yet.",
  },
  {
    question: "Can I use these names for anime, manga or game characters?",
    answer:
      "Absolutely. Pair a name's meaning with your character's personality — Sora (sky) for a dreamer, Ren (lotus) for someone calm — and use the character name generator or random character generator for the rest of the cast.",
  },
  {
    question: "Can I hear how the name is pronounced?",
    answer:
      "Yes. Click the Listen button under any generated Japanese name to hear its hiragana reading spoken aloud in Japanese (ja-JP) using your browser's speech synthesis. You can also download a 1080×1350 PNG share card with the kanji, hiragana, romaji and meanings.",
  },
];

const SAMPLE_COUNT = 6;
const givenRows = (gender: "male" | "female" | "neutral") =>
  JP_GIVEN.filter((g) => g.gender === gender).slice(0, SAMPLE_COUNT).map((g) => [`${g.romaji} (${g.kanji})`, g.kana, g.meaning]);

const SAMPLE_SECTION: BoostSection = {
  h2: "Japanese Name Examples With Meanings",
  id: "name-examples",
  blocks: [
    { t: "p", x: `These are sample names from the generator's list of ${JP_GIVEN.length}+ given names, shown with the kanji, the hiragana reading and the meaning of the characters. Press Generate above for more.` },
    { t: "h3", x: "Japanese girl names" },
    { t: "table", head: ["Name", "Reading", "Meaning"], rows: givenRows("female") },
    { t: "h3", x: "Japanese boy names" },
    { t: "table", head: ["Name", "Reading", "Meaning"], rows: givenRows("male") },
    { t: "h3", x: "Gender-neutral Japanese names" },
    { t: "table", head: ["Name", "Reading", "Meaning"], rows: givenRows("neutral") },
    { t: "h3", x: "Common Japanese surnames" },
    { t: "table", head: ["Surname", "Reading", "Meaning"], rows: JP_FAMILY.slice(0, 8).map((f) => [`${f.romaji} (${f.kanji})`, f.kana, f.meaning]) },
  ],
};

const ANSWER = (
  <AnswerFirst
    path={PATH}
    question="Give me a random Japanese name"
    answer={`Here are five random Japanese names: ${PICK_NAMES.join("; ")}. Press Generate above for more. Every name comes from ${JP_GIVEN.length}+ real first names and ${JP_FAMILY.length}+ surnames, written in kanji, hiragana and romaji with the meaning.`}
    table={{
      caption: "Which filter to use",
      head: ["You want", "Use", "Example"],
      rows: [
        ["A girl's name", "Gender: Female", `${GIRL[3].romaji} (${GIRL[3].kanji}) — ${GIRL[3].meaning}`],
        ["A boy's name", "Gender: Male", `${BOY[3].romaji} (${BOY[3].kanji}) — ${BOY[3].meaning}`],
        ["A surname only", "Read the family name in each result", `${JP_FAMILY[1].romaji} (${JP_FAMILY[1].kanji}) — ${JP_FAMILY[1].meaning}`],
        ["Japan-style order", "Name order: Family + given", `${JP_FAMILY[0].romaji} ${BOY[0].romaji}`],
      ],
    }}
  />
);

export default function JapaneseNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Japanese Name Generator"
      heading={["Japanese Name Generator:", "Random Names & Kanji"]}
      intro={`Roll random Japanese first names and surnames in 1 click: ${JP_GIVEN.length}+ real male, female & neutral given names and ${JP_FAMILY.length}+ family names with kanji, hiragana, romaji, audio & meanings. Free, no signup.`}
      description={DESCRIPTION}
      hero={{ src: "/generators/hero/japanese.webp", alt: "Cherry blossom branches, a red torii gate by a lake and Mount Fuji" }}
      updated="2026-12-28"
      faq={[...FAQ, ...faqForSchema(JAPANESE_BOOST.faq)]}
      afterTool={ANSWER}
      related={[
        { href: "/japanese-name-converter", label: "Japanese name converter (your name in katakana)" },
        { href: "/chinese-name-generator", label: "Chinese name generator" },
        { href: "/korean-name-generator", label: "Korean name generator" },
        { href: "/western-baby-name-generator", label: "Western baby name generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/fake-name-generator", label: "Fake name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
        { href: "/ja/kyukyoku-no-nitaku", label: "究極の二択（日本語ランダム出題）" },
        { href: "/ja/gesture-game-odai", label: "ジェスチャーゲーム お題（日本語）" },
      ]}
      content={
        <>
          <SectionTitle>A full Japanese name, and what it means</SectionTitle>
          <p>
            Most Japanese name generators give you a romanized sound and nothing else. This <strong>Japanese name generator</strong> shows the
            full name the way it would be written in Japan — kanji (漢字), the hiragana reading (ひらがな) and the romaji — plus the meaning of
            each kanji, so you know that Hinata means &quot;sunny place&quot; before you give it to a character.
          </p>
          <SectionTitle>How Japanese names work</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Family name first</strong> — Tanaka Haruto is Haruto of the Tanaka family. Use the Name order filter to switch.</li>
            <li><strong>Kanji carry meaning</strong> — 陽 (sun), 翔 (soar), 花 (flower); the same sound can be written with different kanji.</li>
            <li><strong>Surnames often describe places</strong> — Yamamoto (base of the mountain), Tanaka (middle of the rice field), Inoue (above the well).</li>
            <li><strong>Gender clues</strong> — endings like -ko, -mi and -na are common for girls, -to, -ta and -suke for boys, but many modern names are neutral.</li>
          </ul>
          <SectionTitle>Who uses it</SectionTitle>
          <p>
            Writers and manga artists naming a cast, gamers creating characters, learners practising kanji readings, and anyone curious about
            what common Japanese names mean. For surnames from other cultures use the{" "}
            <Link prefetch={false} href="/last-name-generator" className={linkClass}>last name generator</Link>; for fantasy or sci-fi casts try the{" "}
            <Link prefetch={false} href="/character-name-generator" className={linkClass}>character name generator</Link>. Want your own English name written in Japanese instead? The{" "}
            <Link prefetch={false} href="/japanese-name-converter" className={linkClass}>Japanese name converter</Link> gives the katakana, romaji
            and kanji spellings with meanings.
          </p>
          <RankBoost variant="inline" sections={[SAMPLE_SECTION, ...JAPANESE_BOOST.sections]} />
        </>
      }
    >
      <JapaneseNameGenerator />
    </GeneratorPageShell>
  );
}

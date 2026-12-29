/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import LastNameGenerator from "@/components/generators/LastNameGenerator";
import { LAST_NAMES, ORIGIN_LABELS } from "@/lib/generators/lastNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import RankBoost, { faqForSchema } from "@/components/RankBoost";
import type { BoostSection } from "@/components/RankBoost";
import { LASTNAME_BOOST } from "@/data/rankBoost";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { lastNameGenerator } from "@/lib/generators/lastNames";
import AnswerFirst from "@/components/AnswerFirst";
import { spreadPick } from "@/data/popularGenerators";

const PATH = "/last-name-generator";
// Old title (rollback, 2026-12-11, 56 chars): "Last Name Generator: Random Surnames by Origin & Meaning"
// Old desc  (rollback, 2026-12-11, 151 chars): "Random last name & surname generator: filter by origin/culture for real surnames with meanings, up to 20 per click, free no signup for stories & games."
// Old title (rollback, 2026-12-16 #1616, 58 chars): "Last Name Generator: 485+ Free Surnames (Origin & Meaning)"
// Old desc  (rollback, 2026-12-16 #1616, 149 chars): "Free instant last name & surname generator: roll 485+ real surnames from 22 origins with meanings, up to 20 per click for stories & games. No signup."
// Old title (rollback, 2026-12-17 #1641 Wave-7, 58 chars): "Last Name Generator: 485+ Random Surnames (Free, No Login)"
// Old desc  (rollback, 2026-12-17 #1641 Wave-7, 149 chars): "Roll 1–20 random last names in 1 click! 485+ real surnames from 22 origins with meanings for characters, stories & games. Instant copy, free, no login."
// Old title (rollback, 2026-12-17 pre-holiday-ctr, 55 chars): "Last Name Generator: 485+ Free Surnames (Filter & Copy)"
// Old desc  (rollback, 2026-12-17 pre-holiday-ctr, 146 chars): "Instant random last name generator: filter 485+ real surnames across 22 origins with meanings. Roll 1–20, 1-click copy & share — free, no sign-up."
// Old title (rollback, 2026-12-18 pre-Wave-19, 58 chars): "Last Name Generator: 485+ Real Surnames (22 Origins, Free)"
// Old desc  (rollback, 2026-12-18 pre-Wave-19, 148 chars): "Free random last name generator: roll 1–20 real surnames from 485+ across 22 origins with meanings. Filter Irish, Italian, Japanese & more, no login."
// Old title (rollback, 2026-12-18 #1746 Wave-19, 57 chars): "Last Name Generator: 485+ Real Surnames & Meanings (Free)"
// Old desc  (rollback, 2026-12-18 #1746 Wave-19, 147 chars): "Free random last name generator: roll 1–20 of 485+ real surnames with meanings across 22 origins (Irish, Italian, Japanese & more). Copy, no login."
// Old title (rollback, 2026-12-18 #1754 Wave-22, 58 chars): "Random Last Name Generator: 485+ Real Surnames (No Signup)"
// Old desc  (rollback, 2026-12-18 #1754 Wave-22, 146 chars): "Instant random last name generator: roll 1–20 of 485+ realistic surnames with meanings across 22 origins (Irish, Italian, Japanese)—free, no signup."
// Old title (rollback, 2026-12-19 #1835 pre-Wave-34, 56 chars): "Last Name Generator: 485+ Real Surnames by Origin (Free)"
// Old desc  (rollback, 2026-12-19 #1835 pre-Wave-34, 146 chars): "Free random last name generator: roll 1–20 of 485+ real surnames with meanings across 22 origins (Irish, Italian, Japanese)—1-click copy, no login."
// Old title (rollback, 2026-12-19 #1835 Wave-34, 57 chars): "Last Name Generator: 485+ Real Surnames in 1 Click (Free)"
// Old desc  (rollback, 2026-12-19 #1835 Wave-34, 146 chars): "Generate & copy 1–20 random last names in 1 click: 485+ real surnames with meanings across 22 origins (Irish, Italian, Japanese). Free, no signup."
// Old title (rollback, 2026-12-19 #1859 Wave-38, 56 chars): "Last Name Generator: 485+ Surnames (Filter & Batch Copy)"
// Old desc  (rollback, 2026-12-19 #1859 Wave-38, 144 chars): "Filter 485+ real last names by 22 origins & style, roll 1–20 for writing or characters, and batch copy with meanings in 1 click. Free, no login."
// Old title (rollback, 2026-12-20 #1913 Wave-44, 58 chars): "Last Name Generator: Free Instant 485+ Surnames (No Login)"
// Old desc  (rollback, 2026-12-20 #1913 Wave-44, 144 chars): "Generate 1–20 random last names in 1 click from 485+ real surnames across 22 origins with meanings—ideal for stories, RPGs & characters. No login."
// Old title (rollback, 2026-12-22 Wave-46 #1987, 56 chars): "Last Name Generator: Free 485+ Random Surnames (1-Click)"
// Old desc  (rollback, 2026-12-22 Wave-46 #1987, 141 chars): "Free last name generator: roll 1–20 of 485+ real random surnames across 22 origins with meanings & 1-click copy for stories & RPGs. No login."
// Old title (rollback, 2026-12-29 pre-Batch-4, 56 chars): "Last Name Generator: 485 Real Surnames & Meanings (Free)"
// Old desc  (rollback, 2026-12-29 pre-Batch-4, 147 chars): "Free last name generator: roll 1–20 of 485 real surnames across 22 origins (Irish, Italian, Japanese & more) with meanings & 1-click copy. No login."
const TITLE = "Last Name Generator: 485 Real Surnames (Free, No Sign-Up)";
const DESCRIPTION =
  "Free last name generator: roll 485 real surnames across 22 origins with meanings. Save favorites, 1-click copy & 1080×1350 PNG card. No sign-up.";

const SOCIAL = generatorSocial({ card: "last-name-generator", title: TITLE, description: DESCRIPTION, alt: "Last Name Generator — 485+ real surnames by origin and meaning" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["last name generator", "surname generator", "random last name generator", "random surname", "last names with meanings", "family name generator", "irish last name generator", "japanese last name generator"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

// Real output from the generator with fixed seeds.
const EXAMPLES = [
  { label: "Irish", results: lastNameGenerator("en").generate({ origin: ["irish"] }, 4, [], 71).results },
  { label: "Italian", results: lastNameGenerator("en").generate({ origin: ["italian"] }, 4, [], 72).results },
  { label: "Japanese", results: lastNameGenerator("en").generate({ origin: ["japanese"] }, 4, [], 73).results },
];

const PICK_LAST = spreadPick(LAST_NAMES, 5, 4);
const byOrigin = (o: string) => LAST_NAMES.find((n) => n.origin === o);

const FAQ = [
  {
    question: "Can you give me a random surname?",
    answer: `Yes. Press Generate for one, or switch to 5, 10 or 20 at a time; names do not repeat until the list runs out. For example: ${PICK_LAST[1].name} or ${PICK_LAST[3].name}. Use the origin filter if you need a surname from one country.`,
  },
  {
    question: "How does the last name generator work?",
    answer: `Choose one or more origins (or leave it on All) and press Generate. You get real surnames drawn at random from a list of ${LAST_NAMES.length}+, each with where it comes from and what it originally meant. Names do not repeat until you have seen every name that matches your filters.`,
  },
  {
    question: "Are these real last names?",
    answer:
      "Yes. Every surname is a real family name in use today, from very common ones like Smith, García and Kim to rarer names that work well for fictional characters. Meanings follow the most widely accepted etymology; where scholars disagree the meaning says 'possibly'.",
  },
  {
    question: "Is a surname generator different from a last name generator?",
    answer:
      "No — surname, last name and family name mean the same thing. In many cultures, such as Japanese, Chinese, Korean and Hungarian, the family name is traditionally written first, but it is still the surname.",
  },
  {
    question: "How do I pick a good last name for a character?",
    answer:
      "Match the origin to your character's background, check the meaning for a hidden hint (a 'Smith' who forges, a 'Fox' who schemes), and say the full name aloud with the first name. Our character name generator pairs first and last names for you.",
  },
  {
    question: "Can I share or save the names I generated?",
    answer:
      "Yes. Copy results gives you the names with their meanings as text, and Copy share link creates a URL that shows exactly the same names to anyone who opens it.",
  },
  {
    question: "Can I generate a full first and last name together?",
    answer:
      "Yes. Use this tool when you already have a first name and want to browse real surnames by origin, or open our Random Full Name Generator and Character Name Generator below to roll complete first-and-last pairs in one click.",
  },
  {
    question: "Does this last name generator work for rare, story, or RPG surnames?",
    answer:
      "Yes. Each of the 22 origin pools blends familiar family names with distinctive, less common surnames that work cleanly for novels, tabletop RPGs, and character sheets. For A–Z browsing or rarity filters, pair it with our Surname Generator.",
  },
  {
    question: "Can I filter random last names by origin and copy them without signing up?",
    answer: `Yes. Pick any combination of ${Object.keys(ORIGIN_LABELS).length} origins (Irish, Italian, Japanese, English, Spanish, German, and more), roll 1 to 20 non-repeating surnames with meanings, and copy the full list or a shareable link in one click — completely free with no sign-up.`,
  },
  {
    question: "Which nationalities and origins are included in this random last name generator?",
    answer: `All ${LAST_NAMES.length}+ real surnames span ${Object.keys(ORIGIN_LABELS).length} cultures—including English, Irish, Scottish, Italian, Spanish, French, German, Japanese, Chinese, Korean, Russian, Polish, Greek, Arabic, Indian, and more—each paired with its origin and meaning for instant 1-click copy with no login.`,
  },
  {
    question: "Can I copy random last names with their origins and meanings in one click?",
    answer: `Yes. Choose any of the ${Object.keys(ORIGIN_LABELS).length} origins, generate 1 to 20 non-repeating surnames from all ${LAST_NAMES.length}+ real family names, and hit Copy results or Copy share link to export every surname alongside its origin and meaning — 100% free with no login.`,
  },
  {
    question: "Are these realistic surnames or fantasy last names, and is it free with no signup?",
    answer: `Every result in this instant random last name generator is a realistic, real-world surname drawn from ${LAST_NAMES.length}+ family names across ${Object.keys(ORIGIN_LABELS).length} origins—ideal for modern fiction, historical stories, and tabletop RPGs, 100% free with no signup. Need invented fantasy or D&D surnames too? Open our Fantasy Name Generator or D&D Name Generator below.`,
  },
  {
    question: "What makes this free last name generator better for writers and RPG characters?",
    answer: `Unlike generic random name lists, this last name generator draws from ${LAST_NAMES.length}+ real surnames across ${Object.keys(ORIGIN_LABELS).length} origins—showing each surname's culture and etymology alongside non-repeating 1–20 batch rolls and 1-click copy or share links, completely free with no login.`,
  },
];

const USE_CASES = [
  { use: "Fiction & Novels", pick: "Mix 2–3 origins for a realistic cast", tool: "Pair with Character Name Generator" },
  { use: "Tabletop RPGs & D&D", pick: "Filter Scottish, Irish, Japanese or Norse roots", tool: "Pair with Fantasy & D&D Name Generators" },
  { use: "Games & Usernames", pick: "Roll 10–20 short surnames for handles or clans", tool: "Pair with Username & Nickname Generators" },
  { use: "Classrooms & Mock Data", pick: "Copy 20 non-repeating surnames in 1 click", tool: "Pair with Random Full Name Generator" },
] as const;

const ORIGIN_SECTION: BoostSection = {
  h2: `Last Names by Origin: ${LAST_NAMES.length} Surnames From ${Object.keys(ORIGIN_LABELS).length} Cultures`,
  id: "surnames-by-origin",
  blocks: [
    { t: "p", x: "Every origin in the filter has its own pool of real surnames. This table shows how many each contains and a few examples; press Generate for the full meaning of each." },
    {
      t: "table",
      head: ["Origin", "Surnames", "Examples"],
      rows: Object.entries(ORIGIN_LABELS).map(([id, label]) => {
        const l = LAST_NAMES.filter((n) => n.origin === id);
        return [label.en, String(l.length), l.slice(0, 5).map((n) => n.name).join(", ")];
      }),
    },
  ],
};

const ANSWER = (
  <AnswerFirst
    path={PATH}
    question="Give me a random last name"
    answer={`Here are five random last names: ${PICK_LAST.map((n) => `${n.name} (${ORIGIN_LABELS[n.origin]?.en ?? n.origin}, "${n.meaning.en}")`).join(", ")}. Press Generate above for more. All ${LAST_NAMES.length}+ are real surnames from ${Object.keys(ORIGIN_LABELS).length} cultures, each with its origin and meaning.`}
    table={{
      caption: "Example surnames by origin",
      head: ["Origin", "Example surname", "Meaning"],
      rows: ["english", "irish", "italian", "spanish", "german", "chinese"]
        .map((o) => byOrigin(o))
        .filter((n): n is NonNullable<typeof n> => Boolean(n))
        .map((n) => [ORIGIN_LABELS[n.origin]?.en ?? n.origin, n.name, n.meaning.en]),
    }}
  />
);

export default function LastNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Last Name Generator"
      heading={["Last Name Generator:", "Free 485+ Random Surnames by Origin & Meaning"]}
      intro={`Roll 1–20 real random last names in 1 click from ${LAST_NAMES.length}+ surnames across ${Object.keys(ORIGIN_LABELS).length} origins—filter by culture, view meanings & copy instantly for stories, RPGs, or characters. Free, no login.`}
      description={DESCRIPTION}
      updated="2026-12-29"
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>last name generator</strong> (and{" "}
          <strong>random surname generator</strong>) draws 1 to 20
          non-repeating real surnames from{" "}
          <strong>{LAST_NAMES.length}+ family names</strong> across{" "}
          <strong>{Object.keys(ORIGIN_LABELS).length} origins</strong>—complete
          with etymology and 1-click copy, free with no login. Pair realistic
          surnames with our{" "}
          <a href="/character-name-generator" className={linkClass}>
            Character Name Generator
          </a>
          ,{" "}
          <a href="/middle-name-generator" className={linkClass}>
            Middle Name Generator
          </a>
          , or{" "}
          <a href="/random-name-generator" className={linkClass}>
            Random Full Name Generator
          </a>
          , or jump to our{" "}
          <a href="/fantasy-name-generator" className={linkClass}>
            Fantasy Name Generator
          </a>{" "}
          and{" "}
          <a href="/dnd-name-generator" className={linkClass}>
            D&amp;D Name Generator
          </a>{" "}
          for invented fantasy surnames.
        </>
      }
      faq={[...FAQ, ...faqForSchema(LASTNAME_BOOST.faq)]}
      afterTool={ANSWER}
      related={[
        { href: "/surname-generator", label: "Surname generator (origin, A–Z & rarity)" },
        { href: "/random-name-generator", label: "Random full name generator (first + last)" },
        { href: "/middle-name-generator", label: "Middle name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
        { href: "/paladin-name-generator", label: "Paladin name generator" },
        { href: "/druid-name-generator", label: "Druid name generator" },
        { href: "/woman-name-generator", label: "Random girl & woman name generator" },
        { href: "/nickname-generator", label: "Nickname generator" },
        { href: "/username-generator", label: "Username generator" },
        { href: "/discord-name-generator", label: "Discord name generator" },
        { href: "/random-person-generator", label: "Random person generator" },
        { href: "/french-name-generator", label: "French name generator" },
        { href: "/italian-name-generator", label: "Italian name generator" },
        { href: "/japanese-name-generator", label: "Japanese name generator" },
        { href: "/chinese-name-generator", label: "Chinese name generator" },
        { href: "/korean-name-generator", label: "Korean name generator" },
        { href: "/german-name-generator", label: "German name generator" },
        { href: "/english-name-generator", label: "English name generator" },
        { href: "/roman-name-generator", label: "Roman name generator" },
        { href: "/viking-name-generator", label: "Viking name generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/western-baby-name-generator", label: "Western baby name generator" },
        { href: "/fake-name-generator", label: "Fake name generator" },
        { href: "/writing", label: "Writing prompt generator" },
        { href: "/writing-topic-generator", label: "Writing topic generator" },
        { href: "/topics/writing-prompts-for-kids", label: "Writing prompts for kids" },
      ]}
      content={
        <>
          <SectionTitle>Real surnames, with the story behind them</SectionTitle>
          <p>
            A last name carries a little history: the job an ancestor did (Miller, Schmidt, Ferrari), the place they lived (Hill, Yamamoto,
            Costa), their father&apos;s name (Johnson, Fernández, O&apos;Brien) or a nickname that stuck (Reid for red hair, Russo for the same).
            This <strong>last name generator</strong> shows that story next to every name, so you are not just picking a sound — you are
            picking a background.
          </p>
          <SectionTitle>Surnames by origin</SectionTitle>
          <p>
            Filter by {Object.values(ORIGIN_LABELS).slice(0, 12).map((o) => o.en).join(", ")} and more. Select several origins at once for a
            mixed-heritage family, or leave it on All for a surprise. Each list mixes very common surnames with distinctive ones that are less
            likely to clash with famous people.
          </p>
          <SectionTitle>Who uses a surname generator?</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Writers</strong> naming a cast — combine with the <a href="/writing" className={linkClass}>writing prompt generator</a> or <a href="/character-name-generator" className={linkClass}>character name generator</a>.</li>
            <li><strong>Gamers and role-players</strong> who need believable modern or historical surnames — or try the <a href="/fantasy-name-generator" className={linkClass}>fantasy name generator</a> for original realms.</li>
            <li><strong>Teachers</strong> creating example names for worksheets, word problems and mock trials.</li>
            <li><strong>Curious people</strong> looking up what common surnames actually mean, or browsing A–Z pools on the <a href="/surname-generator" className={linkClass}>surname generator</a>.</li>
          </ul>
          <SectionTitle>Quick use-case guide</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Use Case</th>
                  <th className="py-2 pr-3">How to Filter</th>
                  <th className="py-2">Best Companion Tool</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {USE_CASES.map((row) => (
                  <tr key={row.use}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">{row.use}</td>
                    <td className="py-2 pr-3">{row.pick}</td>
                    <td className="py-2 text-[var(--text-muted)]">{row.tool}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <SectionTitle>Tips for choosing</SectionTitle>
          <p>
            Read the full name aloud — a two-syllable first name often pairs best with a longer surname and vice versa. Avoid alliteration
            unless you want a comic-book feel (Peter Parker). Search the full name once to make sure it is not already a well-known person.
          </p>
          <SectionTitle>Examples</SectionTitle>
          <GeneratorExamples note={"Four surnames from three origins, each with its meaning:"} sets={EXAMPLES} />
          <RankBoost variant="inline" sections={[ORIGIN_SECTION, ...LASTNAME_BOOST.sections]} />
        </>
      }
    >
      <LastNameGenerator locale="en" />
    </GeneratorPageShell>
  );
}

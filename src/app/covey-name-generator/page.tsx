import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import CoveyNameGenerator from "@/components/generators/CoveyNameGenerator";
import CoveyBirthday from "@/components/generators/CoveyBirthday";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { BALLAD_COUNT, CANON, COLORS, DAY_COLORS, MONTH_NAMES, MONTHS, coveyGenerator } from "@/lib/generators/covey";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/covey-name-generator";
const TITLE = "Covey Name Generator: Ballad + Color Names (Hunger Games)";
const DESCRIPTION = `Get your Covey name from The Ballad of Songbirds and Snakes: a folk-ballad first name plus a color, like Barb Azure. ${BALLAD_COUNT} ballads, ${COLORS.length} colors, free.`;
const SOCIAL = generatorSocial({ card: "character-name-generator", title: TITLE, description: DESCRIPTION, alt: "Covey Name Generator — ballad and color names" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["covey name generator", "Hunger Games names", "Lucy Gray", "Covey names"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const EXAMPLES = [
  { label: "Blues and greens", results: coveyGenerator.generate({ family: ["blue", "green"] }, 4, [], 61).results },
  { label: "Neutral first names", results: coveyGenerator.generate({ gender: ["neutral"] }, 4, [], 62).results },
  { label: "Lucy Gray style", results: coveyGenerator.generate({ style: ["on"] }, 4, [], 63).results },
];

const FAQ = [
  {
    question: "What is a Covey name?",
    answer: "It’s a two-part first name. In Barb Azure, Barb comes from the ballad Barbara Allen and Azure is a shade of blue.",
  },
  {
    question: "Who are the Covey?",
    answer: "The Covey are a group of traveling musicians in Suzanne Collins’s The Ballad of Songbirds and Snakes. Lucy Gray Baird is one of their singers.",
  },
  {
    question: "Why do the Covey use colors and ballads?",
    answer: "Lucy Gray describes it as a Covey naming tradition. They take the first part from a ballad and the second from a color. The book gives no separate rule for what each color means.",
  },
  {
    question: "Where does Lucy Gray’s name come from?",
    answer: "Both words come from William Wordsworth’s poem Lucy Gray. Gray doubles as her color.",
  },
  {
    question: "Can I use these names for fan fiction or roleplay?",
    answer: "Yes. Use the names for your own characters. This fan tool is not affiliated with Suzanne Collins, Scholastic or Lionsgate.",
  },
  {
    question: "How do I pick a masculine or feminine name?",
    answer: "Choose Masculine or Feminine under Gender, then press Generate. The filter applies to the first word. You can pair it with any color family or choose Neutral for a unisex first name.",
  },
];

const tableClass = "w-full text-left text-sm [&_th]:py-2 [&_td]:py-2 [&_td]:pr-2 [&_tr]:border-b [&_tr]:border-white/10";

export default function CoveyNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Covey Name Generator"
      heading={["Covey Name", "Generator"]}
      intro="Pair a name from a ballad with a color in this Hunger Games fan tool."
      description={DESCRIPTION}
      updated="2026-12-14"
      faq={FAQ}
      related={[
        { href: "/hunger-games-name-generator", label: "Hunger Games name generator" },
        { href: "/warrior-cat-name-generator", label: "Warrior Cat name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/dragon-name-generator", label: "Dragon name generator" },
      ]}
      content={
        <>
          <SectionTitle>How Covey names work</SectionTitle>
          <p>
            In <em>The Ballad of Songbirds and Snakes</em> (chapters 26–27), Lucy Gray explains how the Covey name their children.
            A ballad gives them the first word and a color gives them the second. Both belong to the first name.
            Lucy Gray is the exception because both words come from the same poem.
          </p>
          <table className={tableClass}>
            <thead><tr><th>Name</th><th>Ballad</th><th>Source</th></tr></thead>
            <tbody>{CANON.map(([name, ballad, source]) => (
              <tr key={name}><th scope="row">{name}</th><td>{ballad}</td><td>{source}</td></tr>
            ))}</tbody>
          </table>
          <p>
            Lenore Dove appears in <em>Sunrise on the Reaping</em>. The books leave the ballads for Clerk Carmine and Billy Taupe unspecified.
            The generator leaves out all seven names and draws on ballads, folk songs and poems. Turn on Lucy Gray style to take both words from one title.
          </p>
          <SectionTitle>Find your Covey name from your birthday</SectionTitle>
          <p>For this fan game, your birth month picks the first word and the day picks the color. No birth year needed.</p>
          <CoveyBirthday />
          <details>
            <summary className="cursor-pointer font-semibold">Look up your month and day by hand</summary>
            <table className={tableClass}>
              <thead><tr><th>Month</th><th>Name</th><th>Day → color</th></tr></thead>
              <tbody>{MONTHS.map((month, i) => (
                <tr key={month}>
                  <th scope="row">{month}</th><td>{MONTH_NAMES[i]}</td>
                  <td>{DAY_COLORS.filter((_, j) => j % 12 === i).map((color, j) => `${i + 1 + j * 12} · ${color}`).join(", ")}</td>
                </tr>
              ))}</tbody>
            </table>
          </details>
          <SectionTitle>Covey name examples</SectionTitle>
          <GeneratorExamples sets={EXAMPLES} />
        </>
      }
    >
      <CoveyNameGenerator />
    </GeneratorPageShell>
  );
}

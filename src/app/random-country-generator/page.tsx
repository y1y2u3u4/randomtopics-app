import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RandomCountryGenerator from "@/components/generators/RandomCountryGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import { COUNTRIES, CONTINENTS } from "@/data/geo/countries";

const PATH = "/random-country-generator";
// Old title (rollback, 2026-11-06): "Random Country Generator — Pick a Country with Flag & Capital"
// Old title (rollback, 2026-11-30, 77 chars): "Random Country Generator: Pick a Random Country from All 195 (Flag & Capital)"
// Old title (rollback, 2026-12-05, 58 chars): "Random Country Generator: All 195 Countries & Flags (Free)"
// Old title (rollback, 2026-12-08, 54 chars): "Random Country Generator — Pick 1–20 with Flags (Free)"
// Old desc  (rollback, 2026-12-08, 154 chars): "Pick 1 to 20 random countries in 1 click from all 195 UN nations—with flags, capitals & continents. Filter by region or size, no repeats. Free, no signup."
// Old title (rollback, 2026-12-12, 57 chars): "Random Country Generator: 195 Countries, Flags & Capitals"
// Old desc  (rollback, 2026-12-12, 145 chars): "Pick 1–20 random countries from all 195 UN nations with flags & capitals. Filter by continent or size, no repeats, 1-click copy. Free, no signup."
// Old title (rollback, 2026-12-12, 57 chars): "Random Country Generator: Free 1-Click Picker (195 Flags)"
// Old desc  (rollback, 2026-12-12, 146 chars): "Pick 1–20 random countries instantly from 195 nations with flags & capitals. Filter by continent or size, no repeats, 1-click copy. Free, no signup."
const TITLE = "Random Country Generator: Instant Free 195 Countries/Flags";
const DESCRIPTION =
  "Free random country generator: pick 1–20 countries instantly from 195 nations with flags & capitals. Filter by continent, no repeats, no signup.";

const SOCIAL = generatorSocial({ card: "random-country-generator", title: TITLE, description: DESCRIPTION, alt: "Random Country Generator — world flags" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["random country generator", "random country", "random country picker", "country picker", "pick a random country", "random country with flag", "random country generator by continent"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How many countries does the random country generator include?",
    answer:
      "195: the 193 member states of the United Nations plus the two UN observer states, Vatican City and Palestine. Territories and partially recognised places (such as Taiwan, Kosovo or Greenland) are not in the list, so every result is a country that sits in the UN system.",
  },
  {
    question: "Can I get a random country from one continent?",
    answer:
      "Yes. Select one or more continents (Africa has 54 countries, Asia 47, Europe 45, North America 23, Oceania 14 and South America 12 in this list) and press Generate. Transcontinental countries appear under the continent they are most commonly grouped with.",
  },
  {
    question: "What are the population bands?",
    answer:
      "Rounded 2024 estimates in five groups: under 1 million, 1–10 million, 10–50 million, 50–100 million and over 100 million. Bands are meant for filtering, for example to find small countries you might not know, and are not exact counts.",
  },
  {
    question: "Does it show the flag and the capital?",
    answer: "Every result shows the flag emoji, the capital city and the continent. Where a country has more than one capital in practice, such as Bolivia, the note says so.",
  },
  {
    question: "Will the same country come up twice?",
    answer: "Not until every country in your current filter has been shown, which is like drawing names from a hat. Change the filters or reload the page to start the pool again.",
  },
  {
    question: "How do I get a list of random countries?",
    answer: "Set the count to 5, 10 or 20 and press the button: you get that many random countries in one list, each with its flag, capital and continent, and no country appears twice. Filter by continent first if you only want random countries from Europe, Asia or Africa.",
  },
  {
    question: "Can I draw multiple random countries at once?",
    answer: "Yes. Choose 1, 5, 10 or 20 countries per click, combine continent and population filters, and copy the whole list or share a link with one tap.",
  },
  {
    question: "What can I use it for?",
    answer: "Choosing a destination for a holiday daydream, geography quizzes and classroom 'country of the day' routines, picking a country for a research project, or deciding which cuisine to cook this weekend.",
  },
];

export default function RandomCountryGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Country Generator"
      heading={["Random Country", "Generator"]}
      intro="Pick 1 to 20 random countries instantly from all 195 nations with flags, capitals & continents — filter by region or size, no repeats. Free, no signup."
      description={DESCRIPTION}
      updated="2026-12-13"
      faq={FAQ}
      inShort="Click Generate to pick 1, 5, 10, or 20 random real countries instantly from all 195 UN nations, complete with flag, capital, and continent. Filter by continent or population band with no repeats, then copy the list or share a link — free and no signup."
      related={[
        { href: "/random-city-generator", label: "Random city generator" },
        { href: "/random-state-generator", label: "Random state generator" },
        { href: "/random-date-generator", label: "Random date generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/scattergories-list-generator", label: "Scattergories list generator" },
        { href: "/country-name-generator", label: "Fictional country names" },
        { href: "/random-food-generator", label: "Random food generator" },
      ]}
      content={
        <>
          <SectionTitle>Random country picker by continent, flag &amp; capital</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Flag</strong> — shown as an emoji, so it works on phones and projectors without loading images.</li>
            <li><strong>Capital</strong> — handy for quick quizzes (&lsquo;Can you name the capital before you press again?&rsquo;).</li>
            <li><strong>Continent</strong> — six groupings: Africa, Asia, Europe, North America, South America and Oceania.</li>
            <li><strong>Population band</strong> — from under one million to over one hundred million, to spot the giants and the micro-states.</li>
          </ul>
          <SectionTitle>Random countries: pick 5, 10 or 20 at once</SectionTitle>
          <p>Need several random countries instead of one? Choose how many per click and you get a list of random countries with no repeats — handy for a geography quiz round, a travel bucket list, a world-cuisine month or splitting a class into country projects. Copy the list or share a link so everyone sees the same random countries.</p>
          <SectionTitle>Ways to use a random country</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Geography class</strong> — a &lsquo;country of the day&rsquo; warm-up: find it on the map, name two neighbours, say one thing you know.</li>
            <li><strong>Travel inspiration</strong> — filter to a continent you have never visited and use the result as the start of a research rabbit hole.</li>
            <li><strong>Cook the world</strong> — draw a country each week and cook a dish from it; the <Link prefetch={false} href="/random-food-generator" className={linkClass}>random food generator</Link> has ideas.</li>
            <li><strong>Quiz nights</strong> — ask for 10 countries, read out the flags and let teams guess the capitals.</li>
            <li><strong>Writing and worldbuilding</strong> — set a story in the country you draw, or pick two for a cultural contrast.</li>
          </ul>
          <SectionTitle>Real countries or invented ones?</SectionTitle>
          <p>
            This page draws from the world as it is. For made-up nations, kingdoms and republics, use the <Link prefetch={false} href="/country-name-generator" className={linkClass}>country name generator</Link>.
            To pick a town instead, try the <Link prefetch={false} href="/random-city-generator" className={linkClass}>random city generator</Link>, or stay within the United States with the
            {" "}<Link prefetch={false} href="/random-state-generator" className={linkClass}>random state generator</Link>.
          </p>
          <SectionTitle>{`All ${COUNTRIES.length} countries in the generator, by continent`}</SectionTitle>
          <p>Every country the generator can pick, with its capital. Handy as an answer key for quizzes or to see what is in the pool.</p>
          {CONTINENTS.map((continent) => {
            const list = COUNTRIES.filter((c) => c.continent === continent).sort((a, b) => a.name.localeCompare(b.name, "en"));
            return (
              <div key={continent}>
                <h3 className="text-base font-semibold text-[var(--text-primary)] pt-2">{continent} ({list.length})</h3>
                <p>{list.map((c) => `${c.name} (${c.capital})`).join(", ")}.</p>
              </div>
            );
          })}
          <p>Facts such as capitals and populations change over time; treat the bands as approximate and check an official source for anything you publish.</p>
        </>
      }
    >
      <RandomCountryGenerator />
    </GeneratorPageShell>
  );
}

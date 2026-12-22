/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import type { Metadata } from "next";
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
// Old title (rollback, 2026-12-14, 58 chars): "Random Country Generator: Instant Free 195 Countries/Flags"
// Old desc  (rollback, 2026-12-14, 143 chars): "Free random country generator: pick 1–20 countries instantly from 195 nations with flags & capitals. Filter by continent, no repeats, no signup."
// Old title (rollback, 2026-12-14 #1486, 55 chars): "Random Country Generator With Flag & Map (Free Instant)"
// Old desc  (rollback, 2026-12-14 #1486, 143 chars): "Free instant random country generator with flag, capital & map link for all 195 UN nations (2026). Pick 1–20 by continent, no repeats, no signup."
// Old title (rollback, 2026-12-15 #1538, 54 chars): "Random Country Generator: Flag, Map & Continent Filter"
// Old desc  (rollback, 2026-12-15 #1538, 143 chars): "Free instant random country generator with flag, capital, 1-click map & continent filter for all 195 nations. Pick 1–20, no repeats, no signup."
// Old title (rollback, 2026-12-16 #1603, 58 chars): "Random Country Generator: Pick Flag & Map (Free, No Login)"
// Old desc  (rollback, 2026-12-16 #1603, 146 chars): "Pick 1–20 random countries instantly from all 195 UN nations with flag, capital, 1-click world map & continent filter. No repeats, free, no login."
// Old title (rollback, 2026-12-17 #1644 Wave-8, 57 chars): "Random Country Generator: 195 Flags & Map (Free, 1-Click)"
// Old desc  (rollback, 2026-12-17 #1644 Wave-8, 145 chars): "Free instant random country generator: 1-click pick 1–20 of 195 nations with flag, capital, world map & continent filter. No repeats, no signup."
// Old title (rollback, 2026-12-18 #1737 Wave-18, 56 chars): "Random Country Generator: Free Flag, Capital & Map (195)"
// Old desc  (rollback, 2026-12-18 #1737 Wave-18, 146 chars): "Free random country generator: pick 1–20 of 195 nations in 1 tap—instant flag, capital, world map & continent filter. No repeats, copy, no signup."
// Old title (rollback, 2026-12-19 #1839 pre-Wave-35, 58 chars): "Random Country Generator: Pick 1–20 With Flag & Map (Free)"
// Old desc  (rollback, 2026-12-19 #1839 pre-Wave-35, 148 chars): "Pick 1–20 random countries in 1 click from all 195 UN nations—instant flag, capital, world map link & continent filter. No repeats, free, no signup."
// Old title (rollback, 2026-12-20 #1876 pre-Wave-41, 58 chars): "Random Country Generator: 195 Flags & Map (No Login, 2026)"
// Old desc  (rollback, 2026-12-20 #1876 pre-Wave-41, 145 chars): "Free 2026 random country generator: pick 1–20 of 195 UN nations in 1 click with flag, capital, world map & continent filter. No repeats, no login."
// Old title (rollback, 2026-12-20 #1876 Wave-41, 58 chars): "Random Country Generator: 195 Countries + Continent Filter"
// Old desc  (rollback, 2026-12-20 #1876 Wave-41, 145 chars): "Free instant random country generator: pick 1–20 of all 195 nations in 1 click—filter by continent with flag, capital & map. No repeats, no login."
// Old title (rollback, 2026-12-20 #1913 Wave-44, 58 chars): "Random Country Generator: 195 Flags & Map (Free, No Login)"
// Old desc  (rollback, 2026-12-20 #1913 Wave-44, 143 chars): "Pick 1–20 random countries in 1 click from all 195 UN nations—instant flag, capital, world map & continent filter. No repeats, free, no login."
// Old title (rollback, 2026-12-22 Wave-46 #1987, 57 chars): "Random Country Generator: Free 195 Countries, Flags & Map"
// Old desc  (rollback, 2026-12-22 Wave-46 #1987, 146 chars): "Free random country generator: pick 1–20 of all 195 UN countries in 1 click with flag, capital, world map & continent filter. No repeats, no login."
const TITLE = "Random Country Generator: Pick 1–20 of 195 Flags (Free)";
const DESCRIPTION =
  "Free random country generator: pick 1–20 of 195 UN countries in 1 click with flag, capital, world map & 6-continent filter. No repeats, no login.";

const SOCIAL = generatorSocial({ card: "random-country-generator", title: TITLE, description: DESCRIPTION, alt: "Random Country Generator With Flag & Map — world flags" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["random country generator", "random country generator with flag and map", "random country generator map", "random country", "random country picker", "country picker", "pick a random country", "random country with flag", "random country generator by continent"],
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
    question: "Does it show the flag, capital, and map?",
    answer: "Yes. Every result shows the flag emoji, the capital city, the continent, and a one-tap View on Map button so you can see where the country sits on the world map. Where a country has more than one capital in practice, such as Bolivia, the note says so.",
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
  {
    question: "Is this random country generator free with no signup?",
    answer: "Yes. Generate 1, 5, 10, or 20 random countries in 1 click from all 195 UN nations (2026 list), filter by continent or population band, open any pick on the world map, and copy the list completely free with no login or signup.",
  },
  {
    question: "Can I pick a random country with its flag, capital, and map in 1 tap?",
    answer: "Yes. Tap Generate at the top of the page to pick 1, 5, 10, or 20 random countries from all 195 UN nations—each card includes the flag, capital city, continent, population band, and a 1-tap View on Map link with no repeats and no login.",
  },
  {
    question: "Can I pick a random country from Europe, Asia, or Africa only?",
    answer: "Yes. Select Europe (45), Asia (47), Africa (54), North America (23), Oceania (14), or South America (12) in the continent filter—or combine multiple continents and population bands—then pick 1, 5, 10, or 20 countries with flags, capitals, and 1-tap map links. Free, no signup.",
  },
];

export default function RandomCountryGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Country Generator"
      heading={["Random Country Generator:", "Pick 1–20 of 195 Countries, Flags & Map"]}
      compactHeroOnMobile
      intro="Pick 1 to 20 random countries in 1 click from all 195 UN nations—filter by continent or population, see each flag, capital & 1-tap world map with no repeats. Free, no login."
      description={DESCRIPTION}
      updated="2026-12-21"
      faq={FAQ}
      inShort="Pick 1, 5, 10, or 20 random real countries in 1 click from all 195 UN nations—filter by continent (Africa, Asia, Europe, North America, South America, Oceania) or population band, complete with instant flag, capital, and a 1-tap View on Map link. No repeats, 100% free, no login."
      related={[
        { href: "/random-city-generator", label: "Random city generator" },
        { href: "/random-state-generator", label: "Random state generator" },
        { href: "/random-date-generator", label: "Random date generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/spin-the-wheel", label: "Spin the wheel" },
        { href: "/random-number-generator", label: "Random number generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/trivia-questions", label: "Trivia questions" },
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/scattergories-list-generator", label: "Scattergories list generator" },
        { href: "/country-name-generator", label: "Fictional country names" },
        { href: "/fantasy-city-name-generator", label: "Fantasy city name generator" },
        { href: "/random-food-generator", label: "Random food generator" },
        { href: "/speech", label: "Speech topic generator" },
      ]}
      content={
        <>
          <SectionTitle>Random country picker with flag, capital &amp; map</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Flag</strong> — shown as an emoji, so it works on phones and projectors without loading images.</li>
            <li><strong>Map link</strong> — tap View on Map on any country to open its location directly on the world map.</li>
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
            <li><strong>Cook the world</strong> — draw a country each week and cook a dish from it; the <a href="/random-food-generator" className={linkClass}>random food generator</a> has ideas.</li>
            <li><strong>Quiz nights</strong> — ask for 10 countries, read out the flags and let teams guess the capitals.</li>
            <li><strong>Writing and worldbuilding</strong> — set a story in the country you draw, or pick two for a cultural contrast.</li>
          </ul>
          <SectionTitle>Real countries or invented ones?</SectionTitle>
          <p>
            This page draws from the world as it is. For made-up nations, kingdoms and republics, use the <a href="/country-name-generator" className={linkClass}>country name generator</a>.
            To pick a town instead, try the <a href="/random-city-generator" className={linkClass}>random city generator</a>, stay within the United States with the
            {" "}<a href="/random-state-generator" className={linkClass}>random state generator</a>, turn picks into a quiz round with our{" "}
            <a href="/trivia-questions" className={linkClass}>trivia questions</a>, or spin custom country lists on the{" "}
            <a href="/wheel-of-names" className={linkClass}>wheel of names</a>.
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

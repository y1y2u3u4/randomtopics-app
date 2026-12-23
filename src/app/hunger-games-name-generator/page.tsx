import type { Metadata } from "next";
import Image from "next/image";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import HungerGamesNameGenerator from "@/components/generators/HungerGamesNameGenerator";
import { capitol, districts, surnames } from "@/data/hungerGamesNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/hunger-games-name-generator";
const TITLE = "Hunger Games Name Generator: District, Capitol & Tribute Names";
const DESCRIPTION = "Generate Hunger Games names by district (1–13), gender and style — Capitol, district or tribute. Each name comes with a district, trade and arena skill. Free, no sign-up.";
const image = { url: `/images${PATH}/og.webp`, alt: "Hunger Games Name Generator", type: "image/webp" };

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH,
    siteName: "Random Topics", type: "website", images: [image],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [image] },
};

const FAQ = [
  {
    question: "Is this an official Hunger Games tool?",
    answer: "No. This is an unofficial fan tool, not affiliated with Lionsgate, Scholastic or Suzanne Collins.",
  },
  {
    question: "How are district names different from Capitol names?",
    answer: "District names borrow from local work, plants and terrain. Capitol names pair longer, Roman-inspired first names with showy surnames.",
  },
  {
    question: "Can I use these names in my fanfic or roleplay?",
    answer: "Yes. Copy a name into your character sheet or adapt it to fit your story. You can also save a shortlist on this device.",
  },
  {
    question: "Does it include District 13?",
    answer: "Yes. Select District 13 for names inspired by graphite and nuclear power, with skills such as mapping tunnels.",
  },
  {
    question: "Are the names from the books or movies?",
    answer: "No. All names are original combinations from our own word lists. We screen those lists for known character names.",
  },
];

export default function HungerGamesNamePage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Hunger Games Name Generator"
      heading={["Hunger Games", "Name Generator"]}
      intro="Pick a district, gender and style. Get 10 Panem-ready names, each with a one-line backstory."
      description={DESCRIPTION}
      updated="2026-12-21"
      renderHero={({ breadcrumb, heading, intro }) => (
        <header className="relative isolate mx-auto min-h-[180px] max-w-4xl overflow-hidden bg-[#141110] sm:min-h-[220px] sm:rounded-t-2xl">
          <Image
            src="/images/hunger-games-name-generator/hero.webp"
            alt=""
            fill
            unoptimized
            loading="eager"
            className="object-cover object-right opacity-100"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_right,#141110_0%,#141110e6_38%,transparent_100%)]" />
          <div className="relative pb-4 sm:pb-6 [&_nav]:pt-3 sm:[&_nav]:pt-6 [&_nav_ol]:text-[#CDBFA6] [&_nav_span]:text-[#F3E3C3]">
            {breadcrumb}
            <div className="mt-3 px-4 sm:mt-5 sm:px-6">
              <h1 className="section-heading text-[1.75rem] leading-[1.05] font-extrabold text-[#F3E3C3] sm:text-5xl">
                {heading[0]} <span className="block text-[#FF7A2F]">{heading[1]}</span>
              </h1>
              <p className="mt-3 max-w-[75%] text-sm leading-5 text-[#CDBFA6] sm:max-w-md sm:text-base">{intro}</p>
            </div>
          </div>
        </header>
      )}
      faqHeading="FAQ"
      faq={FAQ}
      disclaimer="Unofficial fan-made tool. Not affiliated with or endorsed by Lionsgate, Scholastic or Suzanne Collins. The Hunger Games is a trademark of its respective owners."
      related={[
        { href: "/hunger-games-district-quiz", label: "Which Hunger Games district are you? Take the quiz" },
        { href: "/covey-name-generator", label: "Covey name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/oc-name-generator", label: "OC name generator" },
      ]}
      content={
        <>
          <SectionTitle>District Name Generator</SectionTitle>
          <p>
            Imagine what a family sees from the kitchen window. A fishing family might name a child
            after a sheltered bay. A family above a textile mill might hear a loom click out the
            rhythm of a name. Use the table to find a sound that fits your character’s home.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr>{["District", "Industry", "Name style", "Examples"].map(label =>
                <th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
              <tbody>
                {districts.map((d, i) => (
                  <tr key={d.industry} className="border-t border-current/20">
                    <th scope="row" className="p-2">{i + 1}</th>
                    <td className="p-2">{d.industry}</td>
                    <td className="p-2">{d.flavor}</td>
                    <td className="whitespace-nowrap p-2">{d.Female[0]} {surnames[i]}<br />{d.Male[1]} {surnames[i + 13]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <SectionTitle>Capitol Name Generator</SectionTitle>
          <p>
            Try announcing Aurelian Vesk at a live interview. The long first name gives the host
            room to build suspense before the surname lands. Choose a district to assign your
            Capitol character to its delegation. The ticket pairs a job with a signature detail,
            like a stylist’s glass-beaded capes.
          </p>
          <SectionTitle>Tribute Name Generator</SectionTitle>
          <p>
            Tribute mode draws short first names from the same district lists. Picture a teammate
            shouting “Skiff!” across a river. A skill like reading tides gives you a reason for
            the team to wait for Skiff before crossing.
          </p>
          <p>
            For a simulator, choose Reaping mode. It skips the filters and draws one female and
            one male tribute from each of Districts 1–12. Copy all 24 to get one entry per line.
          </p>
          <SectionTitle>Victor &amp; Mentor Names</SectionTitle>
          <p>
            Give a victor a district name for home and a Capitol name for the cameras.
            In District 4, <strong>{districts[3].Female[1]} {surnames[3]}</strong> teaches
            new tributes to read a current by watching which way the reeds bend.
            On the interview stage she goes by <strong>{capitol.Female[0]} {capitol.surnames[1]}</strong>.
            Only her students know why she always wears a reed pin.
          </p>
          <SectionTitle>How to Pick a Name for Your Hunger Games OC / Fanfic</SectionTitle>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Pick the job your character learned at home. Decide who taught them their ticket skill.</li>
            <li>Read the name in two voices, a friend calling from a doorway and an escort reading a slip.</li>
            <li>Give a skill a limit. A strong swimmer might still panic in deep water at night.</li>
            <li>Star three names and copy them next to your cast list. Avoid matching initials in fast scenes.</li>
          </ol>
        </>
      }
    >
      <HungerGamesNameGenerator />
    </GeneratorPageShell>
  );
}

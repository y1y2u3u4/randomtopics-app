import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import LoreHero from "@/components/generators/LoreHero";
import MedievalNameGenerator from "@/components/generators/MedievalNameGenerator";
import { bynames, regions, trades } from "@/data/loreNames/medieval";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/medieval-name-generator";
const TITLE = "Medieval Name Generator: Names with Meanings (Free)";
const DESCRIPTION = "Free medieval name generator with real first names from England, France, Germany, Italy and Iberia. Pick a rank and see what each name means. No sign-up.";
const image = { url: `/images${PATH}/og.webp`, width: 1200, height: 630, alt: "Medieval Name Generator", type: "image/webp" };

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
    question: "Are these real medieval names?",
    answer: "The first names are real and were used in medieval Europe. The trades and bynames follow real patterns too. The full combinations, and some of the place names, are made up for fiction.",
  },
  {
    question: "Did medieval people have last names?",
    answer: "Many did not, at least not fixed ones. A byname described one person, such as a job or a home. In England these slowly became inherited family names between about the 12th and 15th centuries.",
  },
  {
    question: "What does “atte” mean in a medieval name?",
    answer: "It means “at the”. John atte Well was the John who lived by the well. The surname Atwell comes from the same phrase.",
  },
  {
    question: "What were common medieval names for women?",
    answer: "In England, Alice, Agnes, Matilda, Joan and Emma were all common. Set the region to England and the gender to Female to see them with meanings.",
  },
  {
    question: "Can I use the names in a book or a game?",
    answer: "Yes. They are free to use. Two or three names from one region will make a village feel more real than a mix of all five.",
  },
];

export default function MedievalNamePage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Medieval Name Generator"
      heading={["Medieval Name", "Generator"]}
      intro="Real first names from five regions, a byname to match the rank, and what both mean."
      description={DESCRIPTION}
      updated="2026-12-31"
      renderHero={hero => (
        <LoreHero {...hero} src={`/images${PATH}/hero.webp`}
          wash="bg-[linear-gradient(to_right,#f0e3c6e6_0%,#f0e3c6b3_45%,transparent_65%)]"
          text="text-[#2a1d10]" accent="text-[#a83220]" />
      )}
      inShort={<>Choose a region, a rank and a gender. The first names were used in medieval Europe. The second part follows the way people were told apart back then: by land, by trade, by where they lived or by what neighbors called them.</>}
      faqHeading="FAQ"
      faq={FAQ}
      related={[
        { href: "/wow-name-generator", label: "WoW name generator" },
        { href: "/tiefling-name-generator", label: "Tiefling name generator" },
        { href: "/greek-name-generator", label: "Greek name generator" },
        { href: "/roman-name-generator", label: "Roman name generator" },
        { href: "/viking-name-generator", label: "Viking name generator" },
        { href: "/english-name-generator", label: "English name generator" },
        { href: "/village-name-generator", label: "Village name generator" },
      ]}
      content={
        <>
          <SectionTitle>Medieval Names by Rank</SectionTitle>
          <p>
            Picture a tax collector with three Johns on the list. He needs a second word to tell them
            apart, and rank decided which word it was.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>Nobles</strong> were known by land. The small word changes by region: “of” in English, “de” in French and Spanish, “von” in German, “da” in Italian.</li>
            <li><strong>Knights</strong> here carry an epithet, like the Bold or the Lame, with a hook for how they earned it.</li>
            <li><strong>Craftspeople</strong> were called by their trade.</li>
            <li><strong>Peasants</strong> got a landmark or a nickname. Not all nicknames were kind.</li>
            <li><strong>Clergy</strong> were often known by the place of their house.</li>
          </ul>
          <SectionTitle>English Trade Surnames and What They Mean</SectionTitle>
          <p>Many of these are still in the phone book, long after the trade disappeared.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr>{["Surname", "What the person did"].map(label =>
                <th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
              <tbody>
                {trades.map(([trade, did]) => (
                  <tr key={trade} className="border-t border-current/20">
                    <th scope="row" className="p-2">{trade}</th>
                    <td className="p-2">{did[0].toUpperCase() + did.slice(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <SectionTitle>Medieval First Names by Region</SectionTitle>
          <dl className="space-y-3">
            {regions.map(r => (
              <div key={r.region}>
                <dt className="font-semibold">{r.region}</dt>
                <dd>Women: {r.Female.slice(0, 6).map(n => n[0]).join(", ")}. Men: {r.Male.slice(0, 6).map(n => n[0]).join(", ")}.</dd>
              </div>
            ))}
          </dl>
          <SectionTitle>Nicknames That Became Surnames</SectionTitle>
          <p>
            {bynames.filter(([n]) => !n.startsWith("atte")).slice(1, 6).map(([n]) => n).join(", ")} all began as a
            description of one person. They work well for side characters, because the name does the
            introduction for you.
          </p>
          <SectionTitle>Naming a Whole Village</SectionTitle>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Set one region and keep it for everyone born there.</li>
            <li>Draw one noble, two craftspeople and five peasants.</li>
            <li>Repeat a first name once. Real villages did, and it gives you a reason to use bynames.</li>
            <li>Give the outsider a name from another region. Readers will notice before anyone says it.</li>
          </ol>
        </>
      }
    >
      <MedievalNameGenerator />
    </GeneratorPageShell>
  );
}

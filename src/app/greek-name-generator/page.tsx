import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import LoreHero from "@/components/generators/LoreHero";
import GreekNameGenerator from "@/components/generators/GreekNameGenerator";
import { ancient, modern, surnames } from "@/data/loreNames/greek";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/greek-name-generator";
const TITLE = "Greek Name Generator: Greek Letters & Meanings (Free)";
const DESCRIPTION = "Free Greek name generator with ancient and modern names, written in Greek letters with meanings. Surnames change for men and women, as in Greece. No sign-up.";
const image = { url: `/images${PATH}/og.webp`, width: 1200, height: 630, alt: "Greek Name Generator", type: "image/webp" };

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
    question: "Why do Greek surnames change for women?",
    answer: "Most women’s surnames are in the genitive case. A man is Papadopoulos and his sister is Papadopoulou. This tool picks the right form for you.",
  },
  {
    question: "Did ancient Greeks have last names?",
    answer: "No. A person had one name. To be specific, people added the father’s name or a home city, as in Diokles of Corinth. That is why the ancient names here end with a city.",
  },
  {
    question: "What does the ending -opoulos mean?",
    answer: "It means “child of” or “descendant of”. Angelopoulos is the child of Angelos. The ending -idis has a similar sense, and -akis is a Cretan ending that began as “little”.",
  },
  {
    question: "Are these real Greek names?",
    answer: "Yes. The first names and surnames are real, and each is written in Greek. The pairings are random, so a result may match a real person by chance.",
  },
  {
    question: "Can I get names of Greek gods?",
    answer: "This page is for human characters. For gods, goddesses and their domains, use our god name generator, linked below.",
  },
];

export default function GreekNamePage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Greek Name Generator"
      heading={["Greek Name", "Generator"]}
      intro="Ancient and modern names in Greek letters, with what each one means."
      description={DESCRIPTION}
      updated="2026-12-31"
      renderHero={hero => (
        <LoreHero {...hero} src={`/images${PATH}/hero.webp`}
          wash="bg-[linear-gradient(to_right,#de6c2800_0%,#de6c28cc_12%,#de6c28b3_45%,transparent_62%)] sm:hidden"
          text="text-[#1c100a]" accent="text-[#fff0dc]" />
      )}
      inShort={<>Choose ancient or modern, a gender, and full name or first name only. Each result shows the name in Latin and Greek letters with its meaning. Ancient names use a home city, and modern names use a real Greek surname in the right male or female form.</>}
      faqHeading="FAQ"
      faq={FAQ}
      related={[
        { href: "/wow-name-generator", label: "WoW name generator" },
        { href: "/medieval-name-generator", label: "Medieval name generator" },
        { href: "/tiefling-name-generator", label: "Tiefling name generator" },
        { href: "/god-name-generator", label: "God and goddess name generator" },
        { href: "/roman-name-generator", label: "Roman name generator" },
        { href: "/italian-name-generator", label: "Italian name generator" },
        { href: "/last-name-generator", label: "Last name generator" },
      ]}
      content={
        <>
          <SectionTitle>Ancient Greek Names and Meanings</SectionTitle>
          <p>
            Ancient names were often two words pressed together, and parents used them like a wish.
            Learn five building blocks and you can read hundreds of names.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr>{["Building block", "Meaning", "Example"].map(label =>
                <th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
              <tbody>
                {[
                  ["nik-", "victory", ancient.Male[2]],
                  ["-ippos", "horse", ancient.Male[5]],
                  ["-kles", "glory", ancient.Male[9]],
                  ["theo-", "god", ancient.Male[8]],
                  ["phil-", "love, fondness", ancient.Female[10]],
                ].map(([block, sense, name]) => (
                  <tr key={String(block)} className="border-t border-current/20">
                    <th scope="row" className="p-2">{block}</th>
                    <td className="p-2">{sense}</td>
                    <td className="p-2">{name[0]} (<span lang="el">{name[1]}</span>), {name[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <SectionTitle>Modern Greek Names</SectionTitle>
          <p>
            Many Greeks are named after a grandparent, so the same names come back every second
            generation. The formal version and the everyday version can differ. A man baptized
            Konstantinos is Kostas to his friends. Try {modern.Female.slice(1, 5).map(n => n[0]).join(", ")} for women
            and {modern.Male.slice(0, 4).map(n => n[0]).join(", ")} for men.
          </p>
          <SectionTitle>Greek Last Names for Men and Women</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr>{["Men", "Women", "Meaning"].map(label =>
                <th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
              <tbody>
                {surnames.slice(0, 12).map(s => (
                  <tr key={s.Male[0]} className="border-t border-current/20">
                    <th scope="row" className="p-2">{s.Male[0]}<br /><span lang="el" className="font-normal">{s.Male[1]}</span></th>
                    <td className="p-2">{s.Female[0]}<br /><span lang="el">{s.Female[1]}</span></td>
                    <td className="p-2">{s.meaning[0].toUpperCase() + s.meaning.slice(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <SectionTitle>Choosing a Greek Name for a Character</SectionTitle>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Settle the century first. Perikles in a phone shop is a joke, unless his grandfather insisted.</li>
            <li>For a family, share the surname and switch the ending for the women.</li>
            <li>Use the short form in dialogue and the full form on documents.</li>
            <li>Writing myth instead? Take a mortal from here and a patron from the <Link prefetch={false} href="/god-name-generator" className={linkClass}>god name generator</Link>.</li>
          </ol>
        </>
      }
    >
      <GreekNameGenerator />
    </GeneratorPageShell>
  );
}

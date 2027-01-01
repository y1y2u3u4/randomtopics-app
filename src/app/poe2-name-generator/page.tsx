import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import LoreHero from "@/components/generators/LoreHero";
import Poe2NameGenerator from "@/components/generators/Poe2NameGenerator";
import { classes } from "@/data/loreNames/poe2";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/poe2-name-generator";
const TITLE = "PoE2 Name Generator: Free, No Sign-Up";
const DESCRIPTION = "Get Path of Exile 2 character names by class and style. Copy, save or reroll as many as you like. Free, no sign-up.";
const image = { url: `/images${PATH}/og.webp`, width: 1200, height: 630, alt: "Path of Exile 2 Name Generator", type: "image/webp" };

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

const about = "https://pathofexile2.com/about";
const forum = "https://www.pathofexile.com/forum/view-thread/1714189";
const rules = [
  ["Maximum length", "23 characters in the first game."],
  ["Spaces and numbers", "Neither is allowed in the first game."],
  ["Minimum length", "We did not find an official rule. This tool starts at four letters."],
  ["Underscores", "We did not find an official rule. This tool leaves them out."],
  ["Unique names", "We did not find an official rule. Players report a “name already exists” error."],
];
const FAQ = [
  { question: "Can I use this as a Path of Exile name generator for the first game?",
    answer: "Yes. As a PoE name generator it uses letters only and keeps every suggestion within the first game’s 23-character limit." },
  { question: "How long can a PoE2 name be?",
    answer: "We found no newer official PoE2 statement. This tool uses 4 to 23 letters and counts the title too." },
  { question: "Can I use spaces or numbers?",
    answer: "The first game’s support answer rules out both. Our PoE 2 name generator joins the name and title into one word." },
  { question: "Can you check if a name is taken?",
    answer: "No. We can’t check availability. Try your saved names in the game." },
  { question: "Is it free? Do I need to sign up?",
    answer: "It’s free, with no sign-up. You can reroll as often as you like and save favorites in this browser." },
  { question: "Is this an official tool?",
    answer: "No. Fans made this tool using original word parts." },
];

export default function Poe2NamePage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Path of Exile 2 Name Generator"
      heading={["Path of Exile 2 Name", "Generator"]}
      intro="Pick a class for ten names."
      description={DESCRIPTION}
      updated="2027-01-02"
      renderHero={hero => (
        <LoreHero {...hero} compact src={`/images${PATH}/hero.webp`} alt={image.alt}
          wash="bg-[linear-gradient(to_right,#17191a_0%,#17191ae0_40%,transparent_85%)]" text="text-[#ebe3d2]" accent="text-[#ffa37a]" />
      )}
      inShort={<>This PoE2 name generator is free, with no sign-up. Choose from 10 classes and four styles. Each name fits within 23 characters, including its title.</>}
      faqHeading="FAQ"
      faq={FAQ}
      disclaimer="Unofficial fan-made tool. Not affiliated with or endorsed by Grinding Gear Games. Path of Exile is a trademark of Grinding Gear Games."
      related={[
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/wow-name-generator", label: "WoW name generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
      ]}
      content={
        <>
          <SectionTitle>PoE2 Names by Class</SectionTitle>
          <p>We gave each of the <a className={linkClass} href={about}>10 playable classes</a> a different sound. Try saying the samples aloud.</p>
          <table className="w-full text-left text-sm">
            <thead><tr>{["Class", "How the names sound", "Sample"].map(label =>
              <th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
            <tbody>{classes.map(c => (
              <tr key={c.name} className="border-t border-current/20">
                <th scope="row" className="p-2">{c.name}</th>
                <td className="p-2">{c.sound}</td>
                <td className="p-2 break-words">{c.sample}</td>
              </tr>
            ))}</tbody>
          </table>
          <SectionTitle>Path of Exile 2 Character Name Rules</SectionTitle>
          <p>Grinding Gear Games support answered a question about the first game on 24 August 2016. We found no newer official PoE2 statement when we checked on 2 January 2027.</p>
          <table className="w-full text-left text-sm">
            <thead><tr>{["Rule", "What we found", "Official source"].map(label =>
              <th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
            <tbody>{rules.map(([rule, finding]) => (
              <tr key={rule} className="border-t border-current/20">
                <th scope="row" className="p-2">{rule}</th>
                <td className="p-2">{finding}</td>
                <td className="p-2">{finding.startsWith("We did not") ? "None found" : <a className={linkClass} href={forum}>Staff reply</a>}</td>
              </tr>
            ))}</tbody>
          </table>
          <SectionTitle>What to Do If Your Name Is Taken</SectionTitle>
          <p>Keep the first few letters and swap the ending with one from another tag. Or choose “With title” and reroll. If the result still feels off, try another favorite.</p>
          <SectionTitle>How to Pick</SectionTitle>
          <p>Start with a short name and say it twice. If you like the sound, keep its first letter under “Starts with” and try a longer version. Star three before you copy one.</p>
        </>
      }
    >
      <Poe2NameGenerator />
    </GeneratorPageShell>
  );
}

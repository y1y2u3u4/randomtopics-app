import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import HieroglyphicsTranslator from "@/components/generators/HieroglyphicsTranslator";
import AnswerFirst from "@/components/AnswerFirst";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import { signs, toHieroglyphs } from "@/lib/generators/hieroglyphs";
import "./hieroglyphs.css";

const PATH = "/hieroglyphics-translator";
const TITLE = "Hieroglyphics Translator — Write Your Name in Hieroglyphs";
const DESCRIPTION = "Spell your name in Egyptian hieroglyphs by sound, read signs as letters, and download a cartouche PNG. Explore the symbol keyboard and pronunciation guide.";
const INTRO = "This spells names by sound (transliteration); it is not a true translation of ancient Egyptian.";
const SOCIAL = generatorSocial({ card: "hieroglyphics-translator", title: TITLE, description: DESCRIPTION, alt: "Cleopatra spelled in a gold cartouche" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["hieroglyphics translator", "egyptian hieroglyphics translator", "name in hieroglyphics", "english to hieroglyphics"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "Is this a real translation?", answer: "No. This tool matches letters and common sound pairs to signs. Egyptian writing also used signs for whole words, groups of consonants and clues to meaning. Reading an inscription takes grammar and context." },
  { question: "How do I write my name in hieroglyphics?", answer: "Type your name as it sounds. For example, try Sindi for Cindy because C here always sounds like K. Leave out silent letters or tap a sign to put it directly into the name." },
  { question: "Can I download a cartouche?", answer: "Yes. Choose a layout and a color, then tap Download PNG below the ring. Share link lets someone reopen your design with the same input and settings." },
  { question: "Why don’t hieroglyphs show on my phone?", answer: "Your phone may lack an Egyptian font. This page loads a small Noto font for the signs in the chart. Copied signs may still appear as boxes in other apps. Send the PNG to preserve their appearance." },
  { question: "Which direction do hieroglyphs read?", answer: "Start at the end the people or animals face. If they face right, read from right to left. Vertical columns generally read from top to bottom. Here, follow your input order from the left or from the top." },
  { question: "Are there letters for every sound?", answer: "No. Ancient Egyptian usually left vowels unwritten. This modern chart borrows signs for vowels and other sounds, so E and I share a reed, O, U and W share a chick, and V shares the viper with F." },
];

export default function HieroglyphicsTranslatorPage() {
  return (
    <GeneratorPageShell
      locale="en" path={PATH} name="Egyptian Hieroglyphics Translator"
      heading={["Egyptian Hieroglyphics", "Translator"]}
      intro={INTRO} compactHeroOnMobile description={DESCRIPTION} updated="2026-12-26" faq={FAQ}
      afterTool={<AnswerFirst path={PATH} question="How do I go from English to hieroglyphics?"
        answer="Type a name, then look inside the oval. For Sam you’ll see a folded cloth, a vulture and an owl. Choose Vertical to stack the signs or Horizontal to read across. Copy the characters as text or save the whole ring as a picture." />}
      inShort={INTRO}
      related={[
        { href: "/wingding-translator", label: "Wingdings translator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/weird-text-generator", label: "Weird text generator" },
        { href: "/glitch-text-generator", label: "Glitch text generator" },
      ]}
      content={
        <div className="egyptian space-y-4">
          <SectionTitle>How it works</SectionTitle>
          <p>A cartouche is a loop of rope around a royal name. The bar marks the tied end. Try typing SH, then S H with a space. SH gives one pool sign, while S H gives a folded cloth and a shelter. CH and KH also take priority over single letters.</p>
          <p>Switch to Signs → Letters to read the first letter group listed for each sign. A basket reads K even if you typed C. X becomes K plus S and comes back as KS. Spaces, punctuation and unknown signs pass through unchanged.</p>
          <SectionTitle>Name examples</SectionTitle>
          <p>Cleopatra and Alexander both appear in historical cartouches. Compare these modern spellings with the royal names. Here the O in Cleopatra gets a quail chick and the X in Alexander takes two signs. Ancient scribes could use different signs and group them to fit the ring.</p>
          {["CLEOPATRA", "ALEXANDER"].map(name => <figure key={name}>
            <figcaption className="text-xs tracking-widest">{name}</figcaption>
            <div className="text-2xl break-all">{toHieroglyphs(name)}</div>
          </figure>)}
          <SectionTitle>Sign pronunciation table</SectionTitle>
          <p>Gardiner numbers identify the pictures. The sound hints are approximations for spelling names today. A uniliteral sign stands for one consonant.</p>
          <div className="max-h-[65svh] overflow-auto" tabIndex={0} role="region" aria-label="Sign pronunciation">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="sticky top-0 bg-[var(--bg-secondary)]"><tr>
                {["Sign", "Gardiner", "Picture", "Letter", "Pronunciation"].map(label => <th scope="col" key={label} className="py-2 pr-2">{label}</th>)}
              </tr></thead>
              <tbody>{signs.map(s => <tr key={s.code} className="border-t border-white/10">
                <td className="text-2xl py-2">{s.glyph}</td><td>{s.code}</td><td>{s.description}</td><td>{s.letters}</td><td>{s.sound}</td>
              </tr>)}</tbody>
            </table>
          </div>
        </div>
      }
    >
      <HieroglyphicsTranslator />
    </GeneratorPageShell>
  );
}

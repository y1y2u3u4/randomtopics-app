import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import FreeFireNameGenerator, { FreeFireSymbols } from "@/components/generators/FreeFireNameGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/free-fire-name-generator";
const TITLE = "Free Fire Name Generator — Stylish FF Names & Symbols (Copy & Paste)";
const DESCRIPTION = "Create Free Fire names with stylish fonts and symbols. Preview your nickname in a lobby card, use the 12-character check and try one-tap copy for any style.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "How do I change my Free Fire name?", answer: "Open your profile and tap your nickname in the Gallery. Paste the new name, check how it looks and review the cost before confirming." },
  { question: "Why do some symbols show up as boxes?", answer: "Your device or the game may lack a font for those characters. Try a simpler style or remove the symbol that appears as a box." },
  { question: "Is there a 12-character limit?", answer: "Free Fire nicknames are commonly limited to 12 characters — check in-game before paying for a name change. The counter estimates visible characters, including decorations." },
  { question: "Are these names free?", answer: "Yes. Generating and copying names here is free. Changing your nickname in the game may cost diamonds." },
  { question: "Is this generator affiliated with Garena?", answer: "No. This is a fan-made tool and is not affiliated with Garena." },
];

export default function FreeFirePage() {
  return (
    <GeneratorPageShell
      locale="en" path={PATH} name="Free Fire Name Generator" heading={["Free Fire", "Name Generator"]}
      intro="Try seven styles, preview your nickname and copy your favorite."
      compactHeroOnMobile description={DESCRIPTION} updated="2026-12-14" faq={FAQ}
      related={[
        { href: "/roblox-font-generator", label: "Roblox font generator" },
        { href: "/character-name-generator", label: "Character name generator" },
      ]}
      content={
        <>
          <SectionTitle>How to style your Free Fire name</SectionTitle>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Enter your name or choose Get ideas for a starting point.</li>
            <li>Pick a style and tap a result to preview it. Shuffle to try new decorations.</li>
            <li>Check the count, tap Copy and paste the name into your Free Fire profile.</li>
          </ol>
          <SectionTitle>Free Fire symbols to copy</SectionTitle>
          <FreeFireSymbols locale="en" />
        </>
      }
    >
      <FreeFireNameGenerator locale="en" />
    </GeneratorPageShell>
  );
}

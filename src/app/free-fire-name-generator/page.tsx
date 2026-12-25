/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import FreeFireNameGenerator, { FreeFireSymbols } from "@/components/generators/FreeFireNameGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/free-fire-name-generator";
// Old title (rollback, 2026-12-22 Item #2006, 69 chars): "Free Fire Name Generator — Stylish FF Names & Symbols (Copy & Paste)"
// Old desc  (rollback, 2026-12-22 Item #2006, 161 chars): "Create Free Fire names with stylish fonts and symbols. Preview your nickname in a lobby card, use the 12-character check and try one-tap copy for any style."
const TITLE = "Free Fire Name Generator: Stylish FF Symbols (Copy Paste)";
const DESCRIPTION = "Free Fire name generator with 24+ stylish FF fonts & symbols (꧁༒...༒꧂, ★, ツ). Preview in a lobby card, check the 12-char limit & copy in 1 tap.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["free fire name generator", "ff name generator", "free fire stylish name", "free fire symbols", "ff nickname copy paste", "stylish name for free fire"],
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

const STYLE_GUIDE = [
  { style: "Pro", sample: "꧁༒𝗦𝗵𝗮𝗱𝗼𝘄༒꧂", note: "Iconic wing borders, bold sans glyphs & tournament tags for ranked squads." },
  { style: "Clan", sample: "ᵀᴹＡｐｅｘ亗", note: "Matching guild prefixes, 么 dividers & clean tags built for 4-player squads." },
  { style: "Girl", sample: "♡𝓛𝓾𝓷𝓪✿", note: "Cursive Unicode letters with hearts, petals, stars & soft aesthetic frames." },
  { style: "Boy", sample: "★𝔚𝔬𝔩𝔣ツ", note: "Sharp fraktur/bold fonts paired with ★, ツ, ⚡ & skull or slash marks." },
  { style: "Sweaty", sample: "×͜×𝙊𝙣𝙚𝙏𝙖𝙥亗", note: "Tryhard clash-squad tags featuring ×͜×, ᴹⱽᴾ, 〆 & compact 12-char setups." },
];

export default function FreeFirePage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Free Fire Name Generator"
      heading={["Free Fire", "Name Generator"]}
      intro="Type your nickname or roll random ideas across Pro, Clan, Girl, Boy & Sweaty styles with Unicode borders (꧁༒...༒꧂, ★, ツ, 么), one-tap copy, and a saved shortlist."
      compactHeroOnMobile
      description={DESCRIPTION}
      updated="2026-12-22"
      faq={FAQ}
      inShort="Type any name or tap Random FF name to generate 24 stylish Free Fire nicknames with Unicode fonts and borders like ꧁༒...༒꧂, ★, ツ, and 么 across Pro, Clan, Girl, Boy, and Sweaty styles. Check the 12-character counter, pin favorites locally, and copy in one tap."
      related={[
        { href: "/es/nombres-de-free-fire", label: "Nombres para Free Fire (Español)" },
        { href: "/stylish-name-generator", label: "Stylish name generator" },
        { href: "/discord-name-generator", label: "Discord name generator" },
        { href: "/cyberpunk-name-generator", label: "Cyberpunk name generator" },
        { href: "/roblox-font-generator", label: "Roblox font generator" },
        { href: "/roll-a-username-codes", label: "Roll a Username codes" },
        { href: "/nickname-generator", label: "Nickname generator" },
        { href: "/username-generator", label: "Username generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/aesthetic-username-generator", label: "Aesthetic username generator" },
        { href: "/character-name-generator", label: "Character name generator" },
      ]}
      content={
        <>
          <SectionTitle>How to style your Free Fire name</SectionTitle>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Enter your custom nickname or tap <strong>Random FF name</strong> for an instant style-matched idea.</li>
            <li>Pick a style filter (<strong>Pro</strong>, <strong>Clan</strong>, <strong>Girl</strong>, <strong>Boy</strong>, <strong>Sweaty</strong>, and more) and tap any result to preview it in the lobby card.</li>
            <li>Tap <strong>☆</strong> to build your saved favorites list, check the <strong>12-character</strong> badge, then tap <strong>Copy</strong> and paste straight into your Free Fire profile.</li>
          </ol>

          <SectionTitle>Free Fire symbols to copy</SectionTitle>
          <FreeFireSymbols locale="en" />

          <SectionTitle>Popular Free Fire nickname styles (Pro, Clan, Girl, Boy &amp; Sweaty)</SectionTitle>
          <p>
            Choosing the right Unicode border makes your ign stand out in the kill feed without overflowing Free Fire&apos;s
            12-character nickname limit. Use this quick style breakdown to pick the best preset for your squad:
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {STYLE_GUIDE.map((item) => (
              <div key={item.style} className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">{item.style}</p>
                <p className="mt-1 text-base font-bold text-white">{item.sample}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{item.note}</p>
              </div>
            ))}
          </div>

          <SectionTitle>More gaming names &amp; Unicode text tools</SectionTitle>
          <p>
            Looking for a fresh handle outside Free Fire? Try our{" "}
            <a href="/nickname-generator" className={linkClass}>nickname generator</a>,{" "}
            <a href="/username-generator" className={linkClass}>username generator</a>,{" "}
            <a href="/roblox-font-generator" className={linkClass}>Roblox font generator</a>, or{" "}
            <a href="/fancy-text-generator" className={linkClass}>fancy text generator</a> for bios and Discord tags, or try the{" "}
            <a href="/stylish-name-generator" className={linkClass}>stylish name generator</a> for 44 framed gaming &amp; clan combos.
            Spanish players can also switch directly to{" "}
            <a href="/es/nombres-de-free-fire" className={linkClass}>Nombres para Free Fire</a>.
          </p>
        </>
      }
    >
      <FreeFireNameGenerator locale="en" />
    </GeneratorPageShell>
  );
}

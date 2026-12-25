/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import StylishNameGenerator from "@/components/generators/StylishNameGenerator";
import { generateStylishNames } from "@/lib/generators/stylishNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/stylish-name-generator";
const TITLE = "Stylish Name Generator: 40+ Cool Fonts & Symbols (Copy)";
const DESCRIPTION =
  "Free stylish name generator with 40+ cool fonts, symbols & borders for Free Fire, PUBG, BGMI, Instagram & clans. Check limits & copy in 1 tap.";

const SOCIAL = generatorSocial({
  card: "adopt-me-font-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Stylish Name Generator — 40+ cool Unicode fonts, decorative symbols and clan frames to copy and paste",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "stylish name generator",
    "stylish name",
    "cool name generator",
    "stylish name for free fire",
    "stylish name for instagram",
    "ff stylish name",
    "bgmi stylish name generator",
    "pubg stylish name",
    "stylish font symbols copy paste",
    "clan name generator with symbols",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
    images: SOCIAL.images,
  },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How do I use this stylish name generator?",
    answer:
      "Type your nickname into the box or tap Random Idea. Choose a category (Gaming & Pro, Free Fire & BGMI, Instagram Bio, Aesthetic & Cute, Minimal & Clean, or Clan & Squad), optionally swap the symbol frame or add a clan tag, then tap Copy on any of the 44 combos.",
  },
  {
    question: "Do these stylish names work in Free Fire, PUBG, and BGMI?",
    answer:
      "Yes. All styles use standard Unicode characters and common gaming symbols such as ꧁༒...༒꧂, ★彡...彡★, 『...』, 亗, and ツ. Use the live FF 12-char and PUBG 14-char badges to make sure your nickname fits before confirming an in-game rename.",
  },
  {
    question: "Can I use stylish fonts for my Instagram name and bio?",
    answer:
      "Yes. Paste any style into your Instagram Display Name (up to 30 characters), Bio, Highlight titles, or captions. Instagram restricts @handles to plain ASCII letters, numbers, periods, and underscores.",
  },
  {
    question: "How do I add a clan or guild tag to every style?",
    answer:
      "Pick a preset tag like ᵀᴹ, ᴹⱽᴾ, ᴳᴳ, 亗, or PRO inside the Symbol Frame Picker — or type your own custom tag up to 8 characters — and toggle the slot between Prefix and Suffix.",
  },
  {
    question: "Why do some symbols show up as empty boxes on my phone?",
    answer:
      "Older Android versions or custom game fonts may lack glyphs for certain decorative borders. If a box appears, pick a cleaner style from the Minimal & Clean tab or switch the frame to 『…』, 【…】, or Plain.",
  },
  {
    question: "Is this stylish name generator free and private?",
    answer:
      "Yes. It is 100% free with zero AI calls, zero sign-up, and no server uploads. Saved favorites stay exclusively in your browser via localStorage.",
  },
];

const LIMIT_ROWS = [
  { platform: "Free Fire", limit: "12 characters", tip: "Keep frames compact (e.g., 么 or ツ) so your name fits without truncating." },
  { platform: "PUBG / BGMI", limit: "14 characters", tip: "Short clan prefixes like ᵀᴹ or ᴳᴳ fit cleanly next to 5–7 letter names." },
  { platform: "Instagram Display Name", limit: "30 characters", tip: "Cursive, Bold Serif, Small Caps & Sparkle frames look crisp on mobile." },
  { platform: "Instagram Bio", limit: "150 characters", tip: "Pair one styled headline line with plain readable text below." },
  { platform: "TikTok Display Name", limit: "30 characters", tip: "Avoid heavy combining marks so your name stays easy to read in comments." },
  { platform: "Discord Display Name", limit: "32 characters", tip: "Almost every Unicode font and bracket frame renders cleanly on desktop & mobile." },
];

const SHOWCASE_SAMPLES = generateStylishNames({ input: "Shadow", category: "all" }).slice(0, 12);

export default function StylishNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Stylish Name Generator"
      heading={["Stylish Name", "Generator"]}
      intro="Generate 44 copy-and-paste stylish names with Unicode fonts, symmetrical symbol borders (꧁༒…༒꧂, ★彡…彡★, 『…』), and clan tags — with live Free Fire, PUBG & Instagram limits."
      description={DESCRIPTION}
      updated="2026-12-25"
      faq={FAQ}
      compactHeroOnMobile
      schemaType="SoftwareApplication"
      inShort={
        <>
          This free <strong>stylish name generator</strong> turns any nickname into 44 copy-and-paste combos using Unicode fonts,
          decorative borders, and optional clan tags for Free Fire, PUBG/BGMI, Instagram, and squads. Every result checks platform
          character limits live (12, 14, and 30 chars), runs 100% in your browser, and lets you save favorites locally.
        </>
      }
      related={[
        { href: "/free-fire-name-generator", label: "Free Fire name generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/instagram-font-generator", label: "Instagram font generator" },
        { href: "/discord-name-generator", label: "Discord name generator" },
        { href: "/cyberpunk-name-generator", label: "Cyberpunk name generator" },
        { href: "/", label: "Random Topics home" },
      ]}
      content={
        <>
          <SectionTitle>Platform character limits quick check</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/15 text-left">
                  <th className="py-2 pr-3">Platform</th>
                  <th className="py-2 pr-3">Limit</th>
                  <th className="py-2">Best styling tip</th>
                </tr>
              </thead>
              <tbody>
                {LIMIT_ROWS.map((row) => (
                  <tr key={row.platform} className="border-b border-white/10 align-top">
                    <td className="py-2 pr-3 font-medium text-white">{row.platform}</td>
                    <td className="py-2 pr-3 font-mono text-cyan-200">{row.limit}</td>
                    <td className="py-2 text-slate-300">{row.tip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Popular stylish name examples (copy &amp; paste)</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/15 text-left">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Example output</th>
                  <th className="py-2">Length</th>
                </tr>
              </thead>
              <tbody>
                {SHOWCASE_SAMPLES.map((sample) => (
                  <tr key={sample.id} className="border-b border-white/10 align-top">
                    <td className="py-2 pr-3 font-medium text-slate-200">{sample.label}</td>
                    <td className="py-2 pr-3 text-base text-white">{sample.text}</td>
                    <td className="py-2 font-mono text-xs text-slate-300">{sample.length} chars</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How to stand out without breaking readability</SectionTitle>
          <p>
            Unlike a plain font converter that only swaps letters, a true stylish name combines a legible Unicode typeface with a
            balanced frame and a short squad tag. For competitive shooters like Free Fire and BGMI, compact borders such as{" "}
            <span className="font-mono text-white">『…』</span> or <span className="font-mono text-white">么…么</span> stay visible in
            the kill feed without hitting the 12–14 character cap. For Instagram bios and aesthetic profiles, softer accents like{" "}
            <span className="font-mono text-white">✿…✿</span>, <span className="font-mono text-white">♡…♡</span>, or{" "}
            <span className="font-mono text-white">✧･ﾟ…･ﾟ✧</span> keep your display name memorable and easy to read.
          </p>

          <SectionTitle>More name &amp; font generators</SectionTitle>
          <p>
            Want a dedicated lobby preview for Free Fire? Open the{" "}
            <a href="/free-fire-name-generator" className={linkClass}>Free Fire name generator</a>.
            Need plain Unicode fonts without decorative borders? Try our{" "}
            <a href="/fancy-text-generator" className={linkClass}>fancy text generator</a> or{" "}
            <a href="/instagram-font-generator" className={linkClass}>Instagram font generator</a>.
            Building a server or sci-fi persona? Jump to the{" "}
            <a href="/discord-name-generator" className={linkClass}>Discord name generator</a>,{" "}
            <a href="/cyberpunk-name-generator" className={linkClass}>cyberpunk name generator</a>, or head back to{" "}
            <a href="/" className={linkClass}>Random Topics home</a>.
          </p>
        </>
      }
    >
      <StylishNameGenerator />
    </GeneratorPageShell>
  );
}

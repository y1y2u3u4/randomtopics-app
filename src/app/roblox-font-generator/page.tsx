/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RobloxFontGenerator from "@/components/generators/RobloxFontGenerator";
import { FONT_STYLES, convert, decorateRoblox } from "@/lib/generators/robloxFont";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/roblox-font-generator";
const TITLE = "Roblox Font Generator: Copy & Paste Display Fonts";
const DESCRIPTION = `Free Roblox font generator: type a display name or bio, copy ${FONT_STYLES.length} cool, preppy & bubble Unicode fonts in one tap, with optional symbol frames. No sign-up.`;

const SOCIAL = generatorSocial({
  card: "adopt-me-font-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Roblox font generator — cool, preppy and bubble copy-paste Unicode fonts for Roblox bios and display names",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "roblox font generator",
    "roblox fonts copy and paste",
    "roblox display name font",
    "roblox bio font generator",
    "cool roblox fonts",
    "preppy roblox font",
    "unicode font generator roblox",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const STYLE_COUNT = FONT_STYLES.length;

const EXAMPLES: { use: string; input: string; style: string; deco: string }[] = [
  { use: "Roblox bio / About", input: "Obby Pro", style: "small-caps", deco: "stars" },
  { use: "Preppy profile", input: "Preppy Vibes", style: "preppy", deco: "sparkle" },
  { use: "Gamer tag / Discord", input: "Blox King", style: "bold", deco: "crown" },
  { use: "Group description", input: "Trading Only", style: "bubble", deco: "brackets" },
  { use: "Clans & squads", input: "Shadow Squad", style: "gothic", deco: "swords" },
  { use: "Cute bio line", input: "afk grinding", style: "cursive", deco: "bow" },
];

const FAQ = [
  {
    question: "How do I use the Roblox font generator?",
    answer: `Type your text in the box above, pick an optional symbol frame like ₊˚⊹♡ or 『 』, and tap any of the ${STYLE_COUNT} Unicode font rows to copy it instantly. Paste the result into your Roblox About bio, group description, Discord server or TikTok profile.`,
  },
  {
    question: "Can I use fancy fonts in my Roblox username or display name?",
    answer: "Roblox usernames and display names only accept standard letters (A–Z), numbers and underscores, so Unicode fonts cannot be saved directly as a username or display name. However, they work great in your Roblox About bio, group descriptions, game descriptions, Discord nicknames and TikTok bios.",
  },
  {
    question: "Why do some Roblox fonts turn into hashtags (####)?",
    answer: "Roblox runs all profile bios and chat messages through its automated text filter. Unusual symbols or certain Unicode blocks can occasionally trigger #### tags. If a style gets filtered, switch to Small Caps, Bold, or Bubble letters, which are the cleanest and most reliable.",
  },
  {
    question: "What are the best preppy and aesthetic Roblox fonts?",
    answer: "Preppy (¢σρу style), Small Caps, Bold Script and Bubble letters are the most popular for Adopt Me, Dress to Impress and Brookhaven profiles. Pairing them with a sparkle (₊˚⊹♡) or bow (ʚ ɞ) frame gives the classic aesthetic Roblox bio look.",
  },
  {
    question: "Is this Roblox font generator free?",
    answer: "Yes — 100% free, with no sign-up and no limits. Everything converts locally in your browser so your text is never sent to a server.",
  },
];

export default function RobloxFontGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Roblox Font Generator"
      heading={["Roblox Font", "Generator"]}
      intro={`Type any text and copy ${STYLE_COUNT} cool, preppy, gothic and bubble Unicode fonts for Roblox bios, groups, Discord and TikTok — free, one-tap copy.`}
      description={DESCRIPTION}
      updated="2026-12-04"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/freaky-font-generator", label: "Freaky font generator" },
        { href: "/instagram-font-generator", label: "Instagram font generator" },
        { href: "/adopt-me-font-generator", label: "Adopt Me font generator" },
        { href: "/aesthetic-bio-maker", label: "Aesthetic bio maker" },
        { href: "/aesthetic-username-generator", label: "Aesthetic username generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/roll-a-username-codes", label: "Roll a Username codes" },
      ]}
      inShort={
        <>
          This free Roblox font generator converts plain text into {STYLE_COUNT} copy-and-paste Unicode styles — including preppy, small caps,
          bubble, bold, cursive and gothic — with optional symbol frames for Roblox About bios, group descriptions, Discord and TikTok.
        </>
      }
      content={
        <>
          <SectionTitle>Roblox font examples (copy &amp; paste)</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]">
                  <th className="py-2 pr-3 font-semibold">Best for</th>
                  <th className="py-2 pr-3 font-semibold">You type</th>
                  <th className="py-2 font-semibold">You get</th>
                </tr>
              </thead>
              <tbody>
                {EXAMPLES.map((e) => (
                  <tr key={`${e.input}-${e.style}`} className="border-t border-white/10">
                    <td className="py-2 pr-3 text-[var(--text-secondary)]">{e.use}</td>
                    <td className="py-2 pr-3">{e.input}</td>
                    <td className="py-2 text-lg">{decorateRoblox(convert(e.input, e.style), e.deco)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Where Roblox Unicode fonts work</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Roblox About / Bio</strong> — works for most styles; Small Caps and Bold are least likely to be filtered.</li>
            <li><strong>Roblox Groups &amp; Game Descriptions</strong> — great for headers, rules and clan tags.</li>
            <li><strong>Discord, TikTok, Instagram &amp; YouTube</strong> — all {STYLE_COUNT} styles and symbol frames paste cleanly.</li>
            <li><strong>Roblox Username &amp; Display Name</strong> — restricted by Roblox to plain A–Z, 0–9 and underscores.</li>
          </ul>

          <SectionTitle>More tools for your Roblox profile</SectionTitle>
          <p>
            Need bubble-letter PNGs for thumbnails? Try the{" "}
            <Link prefetch={false} href="/adopt-me-font-generator" className={linkClass}>Adopt Me font generator</Link>. Building a full profile
            description? Use the{" "}
            <Link prefetch={false} href="/aesthetic-bio-maker" className={linkClass}>aesthetic bio maker</Link> or find a matching handle with the{" "}
            <Link prefetch={false} href="/aesthetic-username-generator" className={linkClass}>aesthetic username generator</Link>. Playing Roblox
            name-rolling games? Grab active Luck Tickets and Daily Spins on our{" "}
            <a href="/roll-a-username-codes" className={linkClass}>Roll a Username codes</a> page.
          </p>
        </>
      }
    >
      <RobloxFontGenerator />
    </GeneratorPageShell>
  );
}

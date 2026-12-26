/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import AdoptMeFontGenerator from "@/components/generators/AdoptMeFontGenerator";
import { FONT_STYLES, convert, decorate } from "@/lib/generators/adoptMeFont";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/adopt-me-font-generator";
const TITLE = "Adopt Me Font Generator: Copy & Paste + Bubble PNG (Free)";
const DESCRIPTION = `Free Adopt Me font generator: type a pet name or bio, copy ${FONT_STYLES.length} preppy & bubble Unicode fonts in one tap, or download Adopt Me style bubble letters as a PNG.`;

const SOCIAL = generatorSocial({ card: "adopt-me-font-generator", title: TITLE, description: DESCRIPTION, alt: "Adopt Me font generator — pastel bubble letters and preppy copy-paste text" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["adopt me font generator", "adopt me font", "adopt me font copy and paste", "adopt me text generator", "roblox adopt me font", "preppy font", "bubble font generator"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const STYLE_COUNT = FONT_STYLES.length;

// Real output of the converter, so the examples always match the tool.
const EXAMPLES: { use: string; input: string; style: string; deco: string }[] = [
  { use: "Pet name", input: "Shadow Dragon", style: "script", deco: "none" },
  { use: "Pet name", input: "Frost Fury", style: "preppy", deco: "sparkle" },
  { use: "Roblox / Discord bio", input: "trading only", style: "small-caps", deco: "bow" },
  { use: "Trade server post", input: "LF Mega Neon", style: "bold", deco: "stars" },
  { use: "Username idea", input: "cutie pie", style: "bubble", deco: "heart" },
  { use: "TikTok caption", input: "adopt me", style: "cursive", deco: "paws" },
];

const FAQ = [
  {
    question: "What font does Adopt Me use?",
    answer: "The Adopt Me! logo is custom bubble lettering — thick rounded letters, a dark outline, a white inner rim and a glossy gradient. It isn't a font you can install. Rounded display fonts get close; this tool's image mode uses Fredoka (free, SIL Open Font License) and adds the outline, rim, gloss and bouncy letters for you.",
  },
  {
    question: "How do I copy and paste the Adopt Me font?",
    answer: `Type your text in the box, then tap any row in "Copy & paste fonts" — it's copied instantly. Paste it into a bio, a Discord or TikTok post, or a trade server. There are ${STYLE_COUNT} styles, including the preppy ¢σρу look, bubble ⓐⓑⓒ, small caps and script, plus optional cute frames like ʚ ɞ and ₊˚⊹♡.`,
  },
  {
    question: "Can I use these fonts for Adopt Me pet names?",
    answer: "Sometimes. Roblox runs every pet name and chat message through its text filter, and fancy Unicode characters are often blocked, shown as #### or turned into boxes. Small caps and bubble letters are worth a try; if a style won't stick, keep the pet name in plain letters and use the PNG for thumbnails, Discord or your trade posts instead.",
  },
  {
    question: "Can I put a fancy font in my Roblox username?",
    answer: "No. Roblox usernames only accept plain letters (A–Z), numbers and one underscore, so Unicode fonts won't save there. Use them in places that accept any text — your Roblox About section (it may still be filtered), Discord, TikTok, Instagram, YouTube or group chats.",
  },
  {
    question: "How do I get Adopt Me bubble letters as an image?",
    answer: "Scroll to \"Bubble-letter image\", pick a look (Sky bubble, Candy rainbow, Legendary gold, Neon glow or Frost), choose a transparent, sky or pink background, then press Download PNG. The transparent PNG drops straight onto YouTube thumbnails, edits and stream overlays.",
  },
  {
    question: "Is this the official Adopt Me font generator?",
    answer: "No. It's an unofficial fan tool made by randomtopics.app and isn't affiliated with, endorsed by or connected to Roblox Corporation or Uplift Games. It doesn't use the Adopt Me! logo or any game artwork — every style is original.",
  },
  {
    question: "Is it free? Do I need to sign up?",
    answer: "Completely free, no sign-up, no watermark. Everything runs in your browser — your text never leaves your device.",
  },
];

export default function AdoptMeFontGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Adopt Me Font Generator"
      heading={["Adopt Me Font", "Generator"]}
      intro="Type a pet name, username or bio and copy it in preppy, bubble and cute Unicode fonts — or download Adopt Me style bubble letters as a transparent PNG."
      description={DESCRIPTION}
      updated="2026-12-01"
      faq={FAQ}
      related={[
        { href: "/aesthetic-bio-maker", label: "Aesthetic bio maker" },
        { href: "/roblox-font-generator", label: "Roblox font generator" },
        { href: "/roll-a-username-codes", label: "Roll a Username codes" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/random-animal-generator", label: "Random animal generator" },
        { href: "/band-name-generator", label: "Band name generator" },
      ]}
      inShort={
        <>
          This free Adopt Me font generator turns any text into {STYLE_COUNT} copy-and-paste Unicode styles (preppy ¢σρу, bubble ⓐⓑⓒ, small caps,
          script and more) with optional cute frames, and also draws Adopt Me style bubble letters you can download as a PNG.
          It&apos;s an unofficial fan tool.
        </>
      }
      content={
        <>
          <SectionTitle>Two ways to get the Adopt Me look</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Copy &amp; paste text</strong> — {STYLE_COUNT} Unicode styles that paste anywhere text goes: bios, Discord, TikTok,
              trade servers. Add a frame such as ʚ ɞ, ₊˚⊹♡ or 🐾 for the preppy Adopt Me aesthetic.
            </li>
            <li>
              <strong>Bubble-letter PNG</strong> — chunky rounded letters with a dark outline, white rim and glossy gradient, the style
              players associate with the game&apos;s logo. Five original color looks, transparent background, ready for thumbnails.
            </li>
          </ul>

          <SectionTitle>Adopt Me font examples (copy &amp; paste)</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]">
                  <th className="py-2 pr-3 font-semibold">Use</th>
                  <th className="py-2 pr-3 font-semibold">You type</th>
                  <th className="py-2 font-semibold">You get</th>
                </tr>
              </thead>
              <tbody>
                {EXAMPLES.map((e) => (
                  <tr key={`${e.input}-${e.style}`} className="border-t border-white/10">
                    <td className="py-2 pr-3 text-[var(--text-secondary)]">{e.use}</td>
                    <td className="py-2 pr-3">{e.input}</td>
                    <td className="py-2 text-lg">{decorate(convert(e.input, e.style), e.deco)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Where Adopt Me fonts work</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Discord, TikTok, Instagram, YouTube</strong> — all styles paste fine. Great for trade server posts and profile bios.</li>
            <li><strong>Roblox About / bio</strong> — may be filtered. Try small caps or bubble letters first.</li>
            <li><strong>Adopt Me pet names &amp; chat</strong> — Roblox&apos;s filter often blocks fancy characters (####). Keep plain letters if it won&apos;t save.</li>
            <li><strong>Roblox username</strong> — plain letters, numbers and one underscore only, so fonts won&apos;t work there.</li>
            <li><strong>Thumbnails, edits, overlays</strong> — use the bubble-letter PNG with a transparent background.</li>
          </ul>

          <SectionTitle>Pet name ideas to try</SectionTitle>
          <p>
            Short names look best in bubble letters. Try a pet&apos;s rarity plus a vibe — <em>Mega Neon Mochi</em>, <em>Frost Fury</em>,
            <em> Shadow Bean</em>, <em>Lil Bat</em>, <em>Queen Owl</em> — then add a frame like ʚ ɞ for a preppy pet tag. Need more ideas?
            Try the <Link prefetch={false} href="/character-name-generator" className={linkClass}>character name generator</Link>, pick a
            creature with the <Link prefetch={false} href="/random-animal-generator" className={linkClass}>random animal generator</Link>, or check
            working Roblox rewards on our <a href="/roll-a-username-codes" className={linkClass}>Roll a Username codes</a> page.
          </p>

          <p className="text-xs text-[var(--text-muted)]">
            Unofficial fan tool. Not affiliated with or endorsed by Roblox Corporation, Uplift Games or Adopt Me!. No game logos or artwork are
            used; all letter styles are original. Roblox and Adopt Me! are trademarks of their respective owners.
          </p>
        </>
      }
    >
      <AdoptMeFontGenerator />
    </GeneratorPageShell>
  );
}

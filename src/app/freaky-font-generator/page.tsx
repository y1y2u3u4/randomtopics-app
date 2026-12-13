import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import SocialFontGenerator from "@/components/generators/SocialFontGenerator";
import { SOCIAL_FONT_STYLES, convertSocialFont } from "@/lib/generators/socialFonts";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/freaky-font-generator";
const TITLE = "Freaky Font Generator: Copy & Paste Cursive & Gothic";
const DESCRIPTION =
  "Free freaky font generator with 24+ copy-and-paste Unicode styles — viral cursive, gothic, fraktur, bubble & sparkle fonts for TikTok, IG & bios.";

const SOCIAL = generatorSocial({
  card: "adopt-me-font-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Freaky Font Generator — copy and paste viral cursive, gothic, fraktur and bubble Unicode fonts",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "freaky font generator",
    "freaky text generator",
    "freaky font copy and paste",
    "freaky cursive font",
    "tiktok freaky font",
    "papyrus freaky font",
    "gothic font copy and paste",
    "unicode font generator",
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

const EXAMPLES = [
  { label: "Viral Freaky Cursive", input: "Freaky Mode", styleId: "freaky-cursive" },
  { label: "Bold Gothic / Fraktur", input: "Stay Weird", styleId: "gothic" },
  { label: "Old English Fraktur", input: "Midnight Vibes", styleId: "fraktur" },
  { label: "Sparkle Script", input: "Chaos Energy", styleId: "sparkle" },
  { label: "Upside Down", input: "No Sleep", styleId: "upside-down" },
  { label: "Bubble Letters", input: "Main Character", styleId: "bubble" },
];

const FAQ = [
  {
    question: "What is the viral 'freaky font' on TikTok and Instagram?",
    answer:
      "The viral 'freaky font' is Unicode Mathematical Bold Script (𝓕𝓻𝓮𝓪𝓴𝔂), which renders as dramatic, curly cursive letters that you can copy and paste directly into TikTok comments, Instagram bios, X/Twitter posts, and Discord nicknames.",
  },
  {
    question: "How do I use this freaky font generator?",
    answer: `Type any word or phrase in the input box above, optionally filter by Bio, Username, or Captions or add a symbol frame, then tap any of the ${SOCIAL_FONT_STYLES.length} Unicode font rows to copy it instantly with a 'Copied!' confirmation.`,
  },
  {
    question: "Where can I paste freaky Unicode fonts?",
    answer:
      "Because these styles use real Unicode characters rather than image files, they paste cleanly into Instagram bios and captions, TikTok profiles and comments, Discord servers, YouTube comments, WhatsApp, and iMessage.",
  },
  {
    question: "Why do some apps not allow freaky fonts in usernames?",
    answer:
      "Most platforms restrict login handles (@usernames) to plain A–Z letters, numbers, and underscores, but allow Unicode fonts in your Display Name, Bio, Captions, and Comments.",
  },
  {
    question: "Is this freaky font generator free and private?",
    answer:
      "Yes — 100% free with no sign-up and no daily limits. Every letter converts locally in your browser so your text is never uploaded to a server.",
  },
];

const yes = <span className="text-[var(--neon-cyan)]">Yes</span>;
const no = <span className="text-[var(--text-muted)]">No</span>;
const COMPARE: [string, React.ReactNode, React.ReactNode][] = [
  [`${SOCIAL_FONT_STYLES.length} live Unicode styles including viral Freaky Cursive & Gothic`, yes, "5–10 styles"],
  ["Category filters for Bio, Username & Captions", yes, no],
  ["Optional aesthetic symbol frames (Sparkle, Wings, Fire, Moon)", yes, no],
  ["One-tap Copy with instant 'Copied!' feedback", yes, "Manual highlight & copy"],
  ["100% browser-side, instant preview, zero sign-up", yes, "Heavy popups"],
];

export default function FreakyFontGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Freaky Font Generator"
      heading={["Freaky Font", "Generator"]}
      intro={`Type any text and instantly copy ${SOCIAL_FONT_STYLES.length} freaky cursive, gothic, fraktur, bubble, and sparkle Unicode fonts for TikTok, Instagram, and Discord.`}
      description={DESCRIPTION}
      updated="2026-12-13"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>freaky font generator</strong> turns plain text into {SOCIAL_FONT_STYLES.length} copy-and-paste Unicode
          styles — led by the viral TikTok bold cursive (𝓕𝓻𝓮𝓪𝓴𝔂), Gothic, Fraktur, Bubble, Small Caps, and Sparkle scripts — with
          Bio/Username/Captions filters and one-tap copy.
        </>
      }
      related={[
        { href: "/instagram-font-generator", label: "Instagram font generator" },
        { href: "/random-aesthetic-generator", label: "Random aesthetic generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/cursed-text-generator", label: "Cursed text generator" },
        { href: "/glitch-text-generator", label: "Glitch text generator" },
        { href: "/roblox-font-generator", label: "Roblox font generator" },
      ]}
      content={
        <>
          <SectionTitle>Freaky font examples (copy &amp; paste)</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Plain text</th>
                  <th className="py-2">Freaky output</th>
                </tr>
              </thead>
              <tbody>
                {EXAMPLES.map((ex) => (
                  <tr key={ex.styleId} className="border-b border-white/10 align-top">
                    <td className="py-2 pr-3 font-medium">{ex.label}</td>
                    <td className="py-2 pr-3">{ex.input}</td>
                    <td className="py-2 text-base">{convertSocialFont(ex.input, ex.styleId)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How this freaky font generator compares</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15">
                  <th className="py-2 pr-3">Feature</th>
                  <th className="py-2 pr-3">RandomTopics</th>
                  <th className="py-2 pr-3">Typical font tools</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([feat, us, them]) => (
                  <tr key={feat} className="border-b border-white/10 align-top">
                    <td className="py-2 pr-3">{feat}</td>
                    <td className="py-2 pr-3">{us}</td>
                    <td className="py-2 pr-3">{them}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>More copy-and-paste text generators</SectionTitle>
          <p>
            Styling your Instagram profile? Open the{" "}
            <Link prefetch={false} href="/instagram-font-generator" className={linkClass}>
              Instagram font generator
            </Link>
            , roll a matching vibe with the{" "}
            <Link prefetch={false} href="/random-aesthetic-generator" className={linkClass}>
              random aesthetic generator
            </Link>
            , or try the{" "}
            <Link prefetch={false} href="/aesthetic-bio-maker" className={linkClass}>
              aesthetic bio maker
            </Link>
            . Want even creepier Zalgo effects? Try the{" "}
            <Link prefetch={false} href="/cursed-text-generator" className={linkClass}>
              cursed text generator
            </Link>{" "}
            or{" "}
            <Link prefetch={false} href="/glitch-text-generator" className={linkClass}>
              glitch text generator
            </Link>
            .
          </p>
        </>
      }
    >
      <SocialFontGenerator mode="freaky" />
    </GeneratorPageShell>
  );
}

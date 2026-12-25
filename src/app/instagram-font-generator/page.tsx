/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import SocialFontGenerator from "@/components/generators/SocialFontGenerator";
import { SOCIAL_FONT_STYLES, convertSocialFont } from "@/lib/generators/socialFonts";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/instagram-font-generator";
const TITLE = "Instagram Font Generator: 24+ Copy & Paste Bio Fonts";
const DESCRIPTION =
  "Type any text to get 24+ copy-and-paste Instagram fonts for bios, usernames & captions — cursive, bold serif, small caps, bubble & sparkle.";

const SOCIAL = generatorSocial({
  card: "adopt-me-font-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Instagram Font Generator — 24+ copy and paste Unicode fonts for Instagram bios, usernames and captions",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "instagram font generator",
    "ig font generator",
    "instagram fonts copy and paste",
    "instagram bio fonts",
    "aesthetic instagram fonts",
    "cursive instagram font",
    "cool fonts for instagram",
    "unicode instagram fonts",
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
  { label: "Classic Cursive (Bio)", input: "living my best life", styleId: "cursive" },
  { label: "Bold Serif (Headline)", input: "Creator Studio", styleId: "bold-serif" },
  { label: "Small Caps (Clean Bio)", input: "link in bio", styleId: "small-caps" },
  { label: "Aesthetic Wide (Captions)", input: "good vibes only", styleId: "aesthetic-wide" },
  { label: "Bubble Letters (Highlights)", input: "travel", styleId: "bubble" },
  { label: "Sparkle Script (Display Name)", input: "dreamer", styleId: "sparkle" },
];

const FAQ = [
  {
    question: "How do I change my font on Instagram?",
    answer: `Type your bio, name, or caption in the box above, filter by Bio, Username, or Captions if you want a curated view, then tap any of the ${SOCIAL_FONT_STYLES.length} font rows to copy it. Open Instagram, tap Edit Profile, and paste the styled text straight into your Name or Bio field.`,
  },
  {
    question: "Do these Instagram fonts work on both iPhone and Android?",
    answer:
      "Yes. All 24 styles use standard Unicode characters supported by iOS, Android, and desktop browsers — including Bold Serif, Cursive, Small Caps, Bubble, Gothic, Monospace, and Aesthetic Wide.",
  },
  {
    question: "Can I use custom fonts in my Instagram @username?",
    answer:
      "Instagram restricts your @handle to plain letters, numbers, periods, and underscores. However, you can paste Unicode fonts into your Instagram Name field (the bold line at the top of your profile), your Bio, Story text, Highlight titles, and post Captions.",
  },
  {
    question: "Which Instagram fonts are easiest to read for accessibility?",
    answer:
      "Bold Serif, Bold Sans, Small Caps, and Monospace are the cleanest and easiest to read at small mobile sizes. For best accessibility, use decorative fonts on short headlines or one bio line rather than entire multi-paragraph captions.",
  },
  {
    question: "Is this Instagram font generator free?",
    answer:
      "Yes — 100% free, unlimited, and runs entirely in your browser with no sign-up or app download needed.",
  },
];

const yes = <span className="text-[var(--neon-cyan)]">Yes</span>;
const no = <span className="text-[var(--text-muted)]">No</span>;
const COMPARE: [string, React.ReactNode, React.ReactNode][] = [
  [`${SOCIAL_FONT_STYLES.length} curated Unicode fonts (Cursive, Bold Serif, Small Caps, Bubble & more)`, yes, "Cluttered random symbols"],
  ["Filter by Bio, Username, or Captions", yes, no],
  ["One-tap aesthetic frames (Sparkles, Stars, Brackets, Hearts)", yes, no],
  ["Instant one-click Copy + 'Copied!' confirmation", yes, "Manual select & copy"],
  ["Fast mobile layout with zero sign-up", yes, "Slow ad-heavy pages"],
];

export default function InstagramFontGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Instagram Font Generator"
      heading={["Instagram Font", "Generator"]}
      intro={`Type any bio, display name, or caption and copy ${SOCIAL_FONT_STYLES.length} aesthetic Unicode fonts for Instagram — cursive, bold serif, small caps, gothic, bubble, and sparkle.`}
      description={DESCRIPTION}
      updated="2026-12-13"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>Instagram font generator</strong> converts plain text into {SOCIAL_FONT_STYLES.length} copy-and-paste Unicode
          fonts — including Cursive, Bold Serif, Small Caps, Bubble, Gothic, and Aesthetic Wide — with Bio, Username, and Captions filters
          plus one-tap copy.
        </>
      }
      related={[
        { href: "/stylish-name-generator", label: "Stylish name generator" },
        { href: "/instagram-giveaway-picker", label: "Instagram giveaway picker" },
        { href: "/freaky-font-generator", label: "Freaky font generator" },
        { href: "/random-aesthetic-generator", label: "Random aesthetic generator" },
        { href: "/aesthetic-bio-maker", label: "Aesthetic bio maker" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/small-caps-generator", label: "Small caps generator" },
        { href: "/roblox-font-generator", label: "Roblox font generator" },
      ]}
      content={
        <>
          <SectionTitle>Popular Instagram font styles (copy &amp; paste)</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15">
                  <th className="py-2 pr-3">Best for</th>
                  <th className="py-2 pr-3">You type</th>
                  <th className="py-2">Instagram output</th>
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

          <SectionTitle>How this Instagram font generator compares</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15">
                  <th className="py-2 pr-3">Feature</th>
                  <th className="py-2 pr-3">RandomTopics</th>
                  <th className="py-2 pr-3">Typical IG font sites</th>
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

          <SectionTitle>More social bio &amp; font tools</SectionTitle>
          <p>
            Looking for the viral TikTok curly cursive look? Try the{" "}
            <Link prefetch={false} href="/freaky-font-generator" className={linkClass}>
              freaky font generator
            </Link>
            . Building a complete multi-line bio layout? Open the{" "}
            <Link prefetch={false} href="/aesthetic-bio-maker" className={linkClass}>
              aesthetic bio maker
            </Link>
            , roll a color palette with the{" "}
            <Link prefetch={false} href="/random-aesthetic-generator" className={linkClass}>
              random aesthetic generator
            </Link>
            , or try the{" "}
            <Link prefetch={false} href="/aesthetic-username-generator" className={linkClass}>
              aesthetic username generator
            </Link>
            . Want framed gaming or clan nicknames with symbols? Open the{" "}
            <a href="/stylish-name-generator" className={linkClass}>
              stylish name generator
            </a>
            . Hosting a contest on your feed? Draw fair comment winners with zero login using our{" "}
            <a href="/instagram-giveaway-picker" className={linkClass}>
              Instagram giveaway picker
            </a>
            .
          </p>
        </>
      }
    >
      <SocialFontGenerator mode="instagram" />
    </GeneratorPageShell>
  );
}

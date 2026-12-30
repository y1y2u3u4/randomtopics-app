/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import ArtPromptGenerator from "@/components/generators/ArtPromptGenerator";
import {
  ART_DIFFICULTIES,
  ART_LIGHTINGS,
  ART_MEDIA,
  ART_THEMES,
  getArtPromptComboCount,
} from "@/data/artPrompts";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/art-prompt-generator";
const UPDATED = "2026-12-19";
const TITLE = "Art Prompt Generator — Drawing, Character & Scene Ideas";
const DESCRIPTION =
  "Free art prompt generator for illustrators & sketchbooks. Filter by theme, medium, lighting & difficulty with color palettes, composition tips & 1-click copy.";

const SOCIAL = generatorSocial({
  card: "character-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Art Prompt Generator for drawing, illustration, characters, landscapes, and creatures with medium, lighting, and difficulty filters",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "art prompt generator",
    "random art prompt generator",
    "drawing prompt generator",
    "illustration prompt generator",
    "character art prompt generator",
    "daily art prompts",
    "art ideas generator",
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

const TOTAL_COMBOS = getArtPromptComboCount();

const FAQ = [
  {
    question: "What subjects and themes are included in this art prompt generator?",
    answer:
      "You can generate art prompts across 6 core themes: Character, Landscape, Creature, Architecture, Still Life, and Sci-Fi & Cyberpunk—each combined with specific lighting, medium guidance, and scope.",
  },
  {
    question: "Can I filter art prompts by medium, lighting, and session length?",
    answer:
      "Yes. Mix any of 6 media (Digital Painting, Watercolor, Ink & Lineart, Oil Paint, Charcoal Sketch, Pixel Art), 6 lighting moods (Golden Hour, Neon Noir, Moonlit, Chiaroscuro, Overcast Soft, Bioluminescent), and 3 difficulty tiers (15m Quick Sketch, 1h Study, Portfolio Piece).",
  },
  {
    question: "Why does each art prompt include a color palette and composition tip?",
    answer:
      "Blank-page paralysis usually comes from too many open decisions. A ready-made 4-color palette and camera/framing tip let you start sketching immediately—or uncheck Show Palette & Composition Tip if you prefer a minimal brief.",
  },
  {
    question: "How many unique art prompt combinations can it generate?",
    answer: `Across ${ART_THEMES.length} themes, ${ART_MEDIA.length} media, ${ART_LIGHTINGS.length} lighting setups, and ${ART_DIFFICULTIES.length} difficulty levels, the combinator produces ${TOTAL_COMBOS.toLocaleString("en-US")}+ distinct briefs with no-repeat tracking.`,
  },
  {
    question: "Can I save art prompts for a 30-day sketchbook challenge or classroom?",
    answer:
      "Yes. Tap Save on any prompt card to build a Saved Sketchbook queue in your browser, then copy your whole list in one click for daily challenges, art clubs, or assignments.",
  },
  {
    question: "Is this art prompt generator free and usable for both traditional and digital artists?",
    answer:
      "Yes. It runs 100% free in your browser with no sign-up and supports both traditional media (watercolor, ink, oil, charcoal) and digital workflows (digital painting, pixel art).",
  },
];

const THEME_GUIDE = [
  {
    theme: "Character",
    focus: "Costume storytelling, props, posture & expression",
    bestPairing: "Golden Hour / Chiaroscuro + Digital Painting or Ink",
  },
  {
    theme: "Landscape",
    focus: "Atmospheric depth, scale cues & sky-to-ground value balance",
    bestPairing: "Overcast Soft / Moonlit + Watercolor or Oil Paint",
  },
  {
    theme: "Creature",
    focus: "Silhouette readability, anatomy mashups & surface textures",
    bestPairing: "Bioluminescent / Moonlit + Digital Painting or Charcoal",
  },
  {
    theme: "Architecture",
    focus: "Perspective grids, light shafts & lived-in structural detail",
    bestPairing: "Chiaroscuro / Golden Hour + Ink & Lineart",
  },
  {
    theme: "Still Life",
    focus: "Material contrast (glass, brass, cloth, organic) & core shadows",
    bestPairing: "Chiaroscuro / Overcast Soft + Oil Paint or Charcoal",
  },
  {
    theme: "Sci-Fi & Cyberpunk",
    focus: "Wet reflections, signage typography & foreground-to-megastructure scale",
    bestPairing: "Neon Noir + Pixel Art or Digital Painting",
  },
];

export default function ArtPromptGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Art Prompt Generator"
      heading={["Art Prompt", "Generator"]}
      intro={`Beat art block with ${TOTAL_COMBOS.toLocaleString("en-US")}+ structured drawing and illustration prompts. Filter by theme (${ART_THEMES.join(", ")}), medium (${ART_MEDIA.join(", ")}), lighting (${ART_LIGHTINGS.join(", ")}), and difficulty — complete with curated color palettes, composition tips, and saved sketchbook queue.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>art prompt generator</strong> pairs{" "}
          <strong>6 art themes</strong> (Character, Landscape, Creature, Architecture, Still Life,
          Sci-Fi &amp; Cyberpunk) with <strong>6 media</strong>,{" "}
          <strong>6 lighting moods</strong>, and <strong>3 session lengths</strong>—plus color
          palettes, composition tips, and one-click copy.
        </>
      }
      related={[
        { href: "/random-bird-generator", label: "Random bird generator" },
        { href: "/random-job-generator", label: "Random job generator" },
        { href: "/random-thing-generator", label: "Random thing generator" },
        { href: "/random-drawing-generator", label: "Random drawing generator" },
        { href: "/story-prompt-generator", label: "Story prompt generator" },
        { href: "/otp-prompt-generator", label: "OTP prompt generator" },
        { href: "/ai-prompt-generator", label: "AI prompt generator" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/fantasy-world-name-generator", label: "Fantasy world name generator" },
        { href: "/journal-prompts", label: "Journal prompts" },
        { href: "/demon-name-generator", label: "Demon name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>6 art prompt themes &amp; best medium pairings</SectionTitle>
          <p>
            Matching subject, lighting, and medium turns a generic drawing idea into a focused
            skill-building study. Use this quick reference to plan your next warm-up or portfolio
            piece:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-art-themes-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Theme</th>
                  <th className="py-2 pr-3">Core Skill Focus</th>
                  <th className="py-2">Suggested Pairing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {THEME_GUIDE.map((row) => (
                  <tr key={row.theme}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.theme}
                    </td>
                    <td className="py-2 pr-3">{row.focus}</td>
                    <td className="py-2">{row.bestPairing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How to beat art block in 15 minutes</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Start with Quick Sketch (15m):</strong> Limit yourself to 3 value groups
              (light, midtone, shadow) and a clean silhouette before committing to a full painting.
            </li>
            <li>
              <strong>Lock one variable and randomize the rest:</strong> Keep your favorite medium
              (like <em>Watercolor</em> or <em>Pixel Art</em>) selected while letting Lighting and
              Theme surprise you.
            </li>
            <li>
              <strong>Batch a week of prompts at once:</strong> Set Batch to 8, save your favorite 7
              to your Sketchbook queue, and copy them into your notes for a stress-free 7-day
              drawing streak.
            </li>
          </ul>

          <SectionTitle>More creative &amp; visual inspiration tools</SectionTitle>
          <p>
            Need a fast doodle warmup, character backstory, or writing angle to pair with your
            illustration? Try our{" "}
            <a href="/random-drawing-generator" className={linkClass}>
              random drawing generator
            </a>
            ,{" "}
            <a href="/random-character-generator" className={linkClass}>
              random character generator
            </a>
            ,{" "}
            <a href="/story-prompt-generator" className={linkClass}>
              story prompt generator
            </a>
            ,{" "}
            <a href="/otp-prompt-generator" className={linkClass}>
              OTP prompt generator
            </a>
            , or{" "}
            <a href="/ai-prompt-generator" className={linkClass}>
              AI prompt generator
            </a>
            , or roll distinctive costumes and props with the{" "}
            <a href="/random-job-generator" className={linkClass}>
              random job generator
            </a>
            .
          </p>
        </>
      }
    >
      <ArtPromptGenerator />
    </GeneratorPageShell>
  );
}

/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import PodcastNameGenerator from "@/components/generators/PodcastNameGenerator";
import {
  PODCAST_STYLES,
  PODCAST_TOPICS,
  getPodcastNameComboCount,
} from "@/data/podcastNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/podcast-name-generator";
const UPDATED = "2026-12-21";
const TITLE = "Podcast Name Generator (No AI) — Catchy Titles & Taglines";
const DESCRIPTION =
  "Free podcast name generator with no AI required. Filter by 10 topics, 5 styles, length & optional keyword. Includes taglines, copy & saved favorites.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Podcast Name Generator (No AI) with 10 topics, 5 naming styles, length filter, optional keyword, taglines, and saved favorites",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "podcast name generator",
    "podcast name generator no ai",
    "free podcast name generator",
    "catchy podcast names",
    "podcast title generator",
    "podcast naming tool",
    "podcast name ideas",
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

const TOTAL_COMBOS = getPodcastNameComboCount();

const FAQ = [
  {
    question: "Does this podcast name generator use AI?",
    answer:
      "No. This is a 100% no-AI podcast name generator powered by deterministic human-written templates and curated niche word banks. It runs instantly in your browser with zero wait times, zero accounts, and zero AI clichés.",
  },
  {
    question: "How do I filter podcast names by topic, style, and length?",
    answer: `Pick one of ${PODCAST_TOPICS.length} topics (True Crime, Comedy, Tech & AI, Business & Money, Health & Wellness, Sports, Pop Culture, History & Science, Self-Improvement, or Storytelling), choose a style (${PODCAST_STYLES.join(", ")}), and set your preferred length (Short, Medium, or Descriptive).`,
  },
  {
    question: "Can I add my own keyword to the podcast title?",
    answer:
      "Yes. Type any word—like Marathon, Coffee, Books, or Startups—into the Optional Keyword field and the generator slots it straight into proven podcast title patterns while pairing it with a matching subtitle.",
  },
  {
    question: "Are the generated podcast names paired with taglines?",
    answer:
      "Yes. Leave Include Tagline checked to get a ready-to-use title and subtitle pairing for your Apple Podcasts, Spotify, or YouTube cover art. Uncheck it if you only want clean titles.",
  },
  {
    question: "How do I check if a podcast name is already taken?",
    answer:
      "Save your top 3–5 favorites using Save ☆, copy the shortlist, and search each title on Apple Podcasts, Spotify, YouTube, and a domain registrar before locking in your show branding.",
  },
  {
    question: "How many unique podcast name combinations are available?",
    answer: `Across all 10 niches, 5 styles, and 3 length tiers, the curated templates unlock ${TOTAL_COMBOS.toLocaleString("en-US")}+ title combinations before even adding your own custom keyword.`,
  },
];

const STYLE_GUIDE = [
  {
    style: "Catchy",
    bestFor: "General audience shows, pop culture, and community-driven series",
    example: "Silent Alibi · The Signal Show",
  },
  {
    style: "Minimalist",
    bestFor: "Design-forward brands, audio essays, and quiet authority",
    example: "On Rhythm · Just Margin Today",
  },
  {
    style: "Clever & Punny",
    bestFor: "Comedy, banter, side-project podcasts, and memorable wordplay",
    example: "Hold My Chaos · Plot Twist: Credits",
  },
  {
    style: "Professional",
    bestFor: "B2B, finance, tech briefings, and founder interviews",
    example: "Margin Brief · The Signal Briefing",
  },
  {
    style: "Bold & Edgy",
    bestFor: "Unfiltered commentary, true crime, and strong-opinion shows",
    example: "Raw Verdict · After Dark Footnote",
  },
];

export default function PodcastNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Podcast Name Generator"
      heading={["Podcast Name", "Generator"]}
      intro={`Generate catchy podcast titles and subtitles in one click—100% no AI required. Mix ${TOTAL_COMBOS.toLocaleString("en-US")}+ curated combinations across ${PODCAST_TOPICS.length} niches, 5 styles, and 3 title lengths, with optional keyword pairing, copy & saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>no-AI podcast name generator</strong> creates instant, punchy podcast
          titles paired with matching taglines across <strong>10 topics</strong>,{" "}
          <strong>5 styles</strong>, and <strong>3 length tiers</strong>—with an optional custom
          keyword box, one-click copy, and browser-saved favorites.
        </>
      }
      related={[
        { href: "/business-name-generator", label: "Business name generator" },
        { href: "/band-name-generator", label: "Band name generator" },
        { href: "/team-name-generator", label: "Team name generator" },
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/random-idea-generator", label: "Random idea generator" },
        { href: "/random-bird-generator", label: "Random bird generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>5 podcast naming styles compared</SectionTitle>
          <p>
            A great podcast title tells listeners both the topic and the tone in under two seconds.
            Choose the style that matches how your show sounds:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-podcast-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Best Used For</th>
                  <th className="py-2">Sample Titles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_GUIDE.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.style}
                    </td>
                    <td className="py-2 pr-3">{row.bestFor}</td>
                    <td className="py-2">{row.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Quick checklist before picking your show name</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Pass the Out-Loud Test:</strong> Say the title three times fast—if listeners
              can spell it after hearing it once, it is sticky enough for word of mouth.
            </li>
            <li>
              <strong>Pair Clever With Clear:</strong> If your title is short or punny, keep the
              subtitle descriptive so new listeners immediately know what the show covers.
            </li>
            <li>
              <strong>Check Directory Conflicts:</strong> Before designing cover art, verify your
              shortlist across Apple Podcasts, Spotify, YouTube, and matching social handles.
            </li>
          </ul>

          <SectionTitle>More free name &amp; idea generators</SectionTitle>
          <p>
            Still brainstorming your brand, project, or next episode? Try our{" "}
            <a href="/business-name-generator" className={linkClass}>
              business name generator
            </a>
            ,{" "}
            <a href="/band-name-generator" className={linkClass}>
              band name generator
            </a>
            ,{" "}
            <a href="/team-name-generator" className={linkClass}>
              team name generator
            </a>
            ,{" "}
            <a href="/random-idea-generator" className={linkClass}>
              random idea generator
            </a>
            , or return to the{" "}
            <a href="/" className={linkClass}>
              Random Topic Generator
            </a>
            .
          </p>
        </>
      }
    >
      <PodcastNameGenerator />
    </GeneratorPageShell>
  );
}

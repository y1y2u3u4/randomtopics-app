/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomWebsiteGenerator from "@/components/generators/RandomWebsiteGenerator";
import {
  CURATED_WEBSITES,
  WEBSITE_CATEGORIES,
} from "@/data/randomWebsites";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-website-generator";
const UPDATED = "2026-12-22";
// Rollback 2026-12-22 (Item #1978 Wave-48):
// Old title (rollback, 2026-12-22, 56 chars): "Random Website Generator — Safe Fun, Science & Art Sites"
// Old desc  (rollback, 2026-12-22, 148 chars): "Discover 75 hand-picked safe websites across Fun, Science, Art, Games & Relax. Roll a random site, preview its description first, then visit. 100% SFW."
const TITLE = "Random Website Generator: 75 Safe, Fun Sites (No Popups)";
const DESCRIPTION =
  "Free random website generator: roll 75 hand-picked fun, science, art & game sites. Preview each random website first—100% safe, no popups, no login.";

const SOCIAL = generatorSocial({
  card: "decision-maker",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random website generator featuring 75 curated safe websites across Fun, Science, Art, Games, and Relax with preview-before-visit cards",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random website",
    "random website generator",
    "find a random website",
    "random websites to visit",
    "random fun websites",
    "interesting websites to visit when bored",
    "cool websites generator",
    "safe random website picker",
    "useless web alternative",
    "science and art websites",
    "relaxing websites",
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
    question: "How does this random website generator keep browsing safe?",
    answer:
      "Every single destination is hand-curated into a strict HTTPS whitelist of 75 established educational, creative, interactive, and relaxing websites. We strictly exclude NSFW content, gambling, spam traps, malware, and broken links—and we always show you the site's name, domain, category, and full summary before you choose to click out.",
  },
  {
    question: "Does it automatically redirect me to a random site?",
    answer:
      "No. Unlike blind redirect buttons that immediately pop open mystery tabs, this generator shows a rich preview card first so you know exactly what the website is and how long it takes before opening it in a new tab.",
  },
  {
    question: "What categories of websites can I filter by?",
    answer:
      "You can roll across all 75 sites or narrow by 5 focused moods: Fun (interactive toys & trivia), Science (live space, weather & playable simulations), Art (museums, generative drawing & music toys), Games (free browser puzzles & sandboxes), and Relax (ambient soundscapes, wildlife cams & breathing resets).",
  },
  {
    question: "Do any of these websites require an account or paid subscription?",
    answer:
      "Every site on our whitelist offers immediate, free browser enjoyment with zero sign-up walls required to explore its core experience.",
  },
  {
    question: "Can I bookmark websites I like and avoid repeats?",
    answer:
      "Yes. No Repeats is enabled by default so you never see the same pick twice until you finish the category deck. Tap Save on any spotlight card to build a local bookmark list right inside your browser.",
  },
  {
    question: "How often is the safe website whitelist verified?",
    answer:
      "Every URL in our whitelist is verified for active HTTPS availability and clean editorial standards, focusing on enduring internet classics like NASA APOD, Neal.fun, Radio Garden, Chrome Music Lab, PhET Simulations, and Monterey Bay Aquarium Live Cams.",
  },
  {
    question: "What is the safest way to find a random website when bored?",
    answer: `Use a preview-first random website generator backed by a verified HTTPS whitelist. Here you can roll any of ${CURATED_WEBSITES.length} hand-picked Fun, Science, Art, Games, and Relax sites, read what each random website does first, and open it in a new tab only when you want to—100% SFW with no popups or blind redirects.`,
  },
];

const CATEGORY_PREVIEW = WEBSITE_CATEGORIES.map((category) => {
  const sites = CURATED_WEBSITES.filter((s) => s.category === category);
  return {
    category,
    count: sites.length,
    samples: sites.slice(0, 3).map((s) => s.name).join(", "),
  };
});

export default function RandomWebsiteGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Website Generator"
      heading={["Random Website Generator:", `${CURATED_WEBSITES.length} Safe, Fun Sites to Visit`]}
      intro={`Find a random website safely in 1 click: roll from ${CURATED_WEBSITES.length} hand-reviewed HTTPS sites across ${WEBSITE_CATEGORIES.join(", ")}. Preview each random website's description before opening — 100% SFW, zero popups, zero blind redirects.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random website generator curates {CURATED_WEBSITES.length} verified HTTPS websites
          across 5 moods ({WEBSITE_CATEGORIES.join(", ")}). Each click deals a random website preview card with
          the site&apos;s domain, summary, and session length before you choose to visit — 100% SFW,
          no popups, no blind redirects, and browser-saved bookmarks.
        </>
      }
      related={[
        { href: "/random-idea-generator", label: "Random idea generator" },
        { href: "/random-learning-topic-generator", label: "Random learning topic generator" },
        { href: "/random-object-generator", label: "Random object generator" },
        { href: "/random-movie-generator", label: "Random movie generator" },
        { href: "/random-album-generator", label: "Random album generator" },
        { href: "/random-quote-generator", label: "Random quote generator" },
        { href: "/surname-generator", label: "Surname generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Why preview-first random web discovery is better</SectionTitle>
          <p>
            Classic &ldquo;bored button&rdquo; sites drop you straight onto an unknown URL without warning—often
            hitting broken pages, autoplay blasts, or sketchy redirects. Our{" "}
            <strong>random website generator</strong> flips that experience: every click deals a hand-vetted
            preview card showing the exact domain, category, interaction type, and a plain-English summary so
            you decide whether to jump in or roll again.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Strict Safe Whitelist:</strong> 100% HTTPS destinations from trusted creators, universities,
              museums, and independent web artists. Zero NSFW, zero gambling, zero clickbait farms.
            </li>
            <li>
              <strong>Mood-Matched Discovery:</strong> Looking for a 2-minute laugh, a 10-minute physics toy,
              or ambient rain while you study? Pick a single mood pill to stay in flow.
            </li>
            <li>
              <strong>Zero Auto-Redirects or Popups:</strong> Nothing opens until you explicitly click the
              verified external link button.
            </li>
          </ul>

          <SectionTitle>What is inside the 5 curated categories</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-website-category-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Curated Sites</th>
                  <th className="py-2">Featured Highlights</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CATEGORY_PREVIEW.map((row) => (
                  <tr key={row.category}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.category}
                    </td>
                    <td className="py-2 pr-3">{row.count}</td>
                    <td className="py-2">{row.samples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>More rabbit holes &amp; boredom busters</SectionTitle>
          <p>
            Still hunting for a fresh spark? Spin a creative rabbit hole in our{" "}
            <a href="/random-learning-topic-generator" className={linkClass}>
              random learning topic generator
            </a>{" "}
            or{" "}
            <a href="/random-idea-generator" className={linkClass}>
              random idea generator
            </a>
            , pick tonight&apos;s watch with the{" "}
            <a href="/random-movie-generator" className={linkClass}>
              random movie generator
            </a>
            , discover a classic record in the{" "}
            <a href="/random-album-generator" className={linkClass}>
              random album generator
            </a>
            , or spark a brainstorm with the{" "}
            <a href="/random-object-generator" className={linkClass}>
              random object generator
            </a>
            .
          </p>
        </>
      }
    >
      <RandomWebsiteGenerator />
    </GeneratorPageShell>
  );
}

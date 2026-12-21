import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import TeamNameGenerator from "@/components/generators/TeamNameGenerator";
import { TEAM_NAME_CATEGORIES, TEAM_NAMES } from "@/data/teamNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/team-name-generator";
const UPDATED = "2026-12-13";
const TITLE = "Team Name Generator — Work, Trivia, Sports & Gaming";
const DESCRIPTION =
  "Free team name generator with 252+ work, trivia, sports, gaming, funny & holiday names plus custom keyword blending. Draw 1, 5 or 10 & copy.";

const SOCIAL = generatorSocial({
  card: "random-team-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free team name generator for work offsites, trivia night, fantasy sports, gaming squads, funny puns and holiday parties",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "team name generator",
    "random team name generator",
    "funny team name generator",
    "work team name generator",
    "trivia team name generator",
    "fantasy sports team name generator",
    "gaming team name generator",
    "christmas party team names",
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
    question: "How many team names are included in this team name generator?",
    answer: `This free team name generator includes ${TEAM_NAMES.length} curated, non-duplicate team names across 6 categories (Work & Office, Trivia & Quiz Night, Sports & Fantasy, Gaming & Esports, Funny & Puns, and Holiday & Party), plus 96 instant custom keyword-blended combinations for any word you enter.`,
  },
  {
    question: "How does the custom keyword team name blender work?",
    answer:
      "Type any single keyword — such as your city, company product, last name, or mascot — into the optional Keyword box. The generator immediately weaves your word into category-specific templates (for example, 'Austin Velocity' for Work, 'Quizzly Austin' for Trivia, or 'Austin Esports' for Gaming) right in your browser.",
  },
  {
    question: "Can I generate 5 or 10 team names at once to vote with my group?",
    answer:
      "Yes. Switch the Draw selector between 1 Name, 5 Names, and 10 Names, then click Copy List to paste a clean numbered shortlist into Slack, Microsoft Teams, Discord, or group text so everyone can vote.",
  },
  {
    question: "Does the generator repeat team names when I reroll?",
    answer:
      "No. Every generated name is tracked in your session's no-repeat deck and History tab until you have seen all names in your active category or keyword pool, then it automatically reshuffles (or you can tap Reset Deck anytime).",
  },
  {
    question: "Are the Work & Office and Holiday & Party names workplace-safe?",
    answer:
      "Yes. Work & Office and Holiday & Party names are written to be inclusive, HR-friendly, and ready for company hackathons, Zoom offsites, sales kickoffs, Secret Santa games, and Christmas socials.",
  },
  {
    question: "Is this team name generator free with no sign-up?",
    answer:
      "Yes — 100% free, instant in-browser generation with zero sign-up, zero AI wait time, local favorites saving, and one-click copy.",
  },
];

export default function TeamNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Team Name Generator"
      heading={["Team Name", "Generator"]}
      intro={`Generate creative team names from ${TEAM_NAMES.length} curated ideas across Work & Office, Trivia & Quiz Night, Sports & Fantasy, Gaming & Esports, Funny & Puns, and Holiday & Party — or add 1 custom keyword (city, product, or last name) to blend personalized names instantly.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free team name generator offers {TEAM_NAMES.length} curated names across 6 categories (Work &amp; Office,
          Trivia &amp; Quiz Night, Sports &amp; Fantasy, Gaming &amp; Esports, Funny &amp; Puns, and Holiday &amp;
          Party) plus live custom keyword blending. Draw 1, 5, or 10 non-repeating names at once, star favorites, and
          copy your team shortlist in one click.
        </>
      }
      related={[
        { href: "/podcast-name-generator", label: "Podcast Name Generator" },
        { href: "/icebreaker-questions", label: "Icebreaker Questions" },
        { href: "/family-feud-game-maker", label: "Family Feud Game Maker" },
        { href: "/random-nfl-team-generator", label: "Random NFL Team Generator" },
        { href: "/random-nba-team-generator", label: "Random NBA Team Generator" },
        { href: "/random-team-generator", label: "Random Team Maker" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Team name category comparison table</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-team-name-category-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2 pr-3">Tone</th>
                  <th className="py-2">Sample Names</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {TEAM_NAME_CATEGORIES.map((cat) => {
                  const samples = TEAM_NAMES.filter((t) => t.category === cat.id)
                    .slice(0, 2)
                    .map((t) => t.name)
                    .join(", ");
                  return (
                    <tr key={cat.id}>
                      <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {cat.emoji} {cat.label}
                      </td>
                      <td className="py-2 pr-3">{cat.bestFor}</td>
                      <td className="py-2 pr-3 text-[var(--neon-cyan)] whitespace-nowrap">{cat.tone}</td>
                      <td className="py-2">{samples}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>Sample team names by category</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TEAM_NAME_CATEGORIES.map((cat) => {
              const items = TEAM_NAMES.filter((t) => t.category === cat.id);
              const samples = items.slice(0, 4);
              return (
                <div key={cat.id} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5">
                  <p className="font-bold text-[var(--text-primary)]">
                    {cat.emoji} {cat.label} ({items.length})
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{cat.blurb}</p>
                  <ul className="mt-2 space-y-1 text-xs sm:text-sm list-disc pl-4">
                    {samples.map((s) => (
                      <li key={s.id}>{s.name}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <SectionTitle>How to pick a winning team name in 60 seconds</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              <strong>Start with the setting:</strong> Pick <em>Work &amp; Office</em> for hackathons and offsites,{" "}
              <em>Trivia &amp; Quiz Night</em> for bar trivia, or <em>Sports &amp; Fantasy</em> for leagues and
              brackets.
            </li>
            <li>
              <strong>Add a personal hook:</strong> Drop your city, company product, or team captain&apos;s last name
              into the optional Keyword box to get instant custom mashups.
            </li>
            <li>
              <strong>Shortlist 5 names and vote:</strong> Star your top 3–5 favorites, click{" "}
              <em>Copy Favorites</em>, and run a 30-second emoji poll in Slack, Discord, or group chat.
            </li>
          </ol>

          <SectionTitle>Kick off your event, game night, or draft</SectionTitle>
          <p>
            Got your team names locked in? Warm up the room with{" "}
            <Link prefetch={false} href="/icebreaker-questions" className={linkClass}>
              Icebreaker Questions
            </Link>
            , run a head-to-head showdown in the{" "}
            <Link prefetch={false} href="/family-feud-game-maker" className={linkClass}>
              Family Feud Game Maker
            </Link>
            , or roll pro franchises with our{" "}
            <Link prefetch={false} href="/random-nfl-team-generator" className={linkClass}>
              Random NFL Team Generator
            </Link>{" "}
            and{" "}
            <Link prefetch={false} href="/random-nba-team-generator" className={linkClass}>
              Random NBA Team Generator
            </Link>
            . Need to split players into balanced squads first? Try the{" "}
            <Link prefetch={false} href="/random-team-generator" className={linkClass}>
              Random Team Maker
            </Link>{" "}
            or browse all tools on the{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topic Generator
            </Link>
            .
          </p>
        </>
      }
    >
      <TeamNameGenerator />
    </GeneratorPageShell>
  );
}

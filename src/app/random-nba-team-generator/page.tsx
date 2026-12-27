import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RandomNbaTeamGenerator from "@/components/generators/RandomNbaTeamGenerator";
import { ALL_NBA_TEAMS, NBA_DIVISIONS } from "@/data/nbaTeams";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-nba-team-generator";
const UPDATED = "2026-12-13";
const TITLE = "Random NBA Team Generator — All 30 Teams & 2K Matchups";
const DESCRIPTION =
  "Free random NBA team generator covering all 30 franchises. Filter by Eastern or Western conference and 6 divisions, draw 1–8 teams or 2K matchups.";

const SOCIAL = generatorSocial({
  card: "random-nba-player-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random NBA team generator covering all 30 franchises with conference and division filters",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random nba team generator",
    "nba team picker",
    "random basketball team generator",
    "nba 2k random team generator",
    "random nba matchup generator",
    "all 30 nba teams randomizer",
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
    question: "Does this random NBA team generator include all 30 NBA teams?",
    answer: `Yes. All ${ALL_NBA_TEAMS.length} active NBA franchises are included — 15 in the Eastern Conference (Atlantic, Central, Southeast) and 15 in the Western Conference (Northwest, Pacific, Southwest).`,
  },
  {
    question: "How do I generate a random NBA 2K matchup?",
    answer:
      "Click the NBA 2K Matchup (1v1) tab at the top of the tool and press Roll 2K Matchup. It draws two distinct teams (Away vs. Home) with no duplicates and lets you copy the matchup in one click.",
  },
  {
    question: "Can I filter by Eastern or Western Conference and specific divisions?",
    answer:
      "Yes. Use the Conference dropdown to narrow draws to Eastern (15 teams) or Western (15 teams), or pick any of the 6 divisions (Atlantic, Central, Southeast, Northwest, Pacific, Southwest) to draw from its 5 franchises.",
  },
  {
    question: "How does the no-repeat history mode work?",
    answer:
      "With No repeats enabled (on by default), every franchise drawn is removed from the remaining pool until all matching teams have been picked, then the pool resets automatically. Recent draws appear in the history log below the cards.",
  },
  {
    question: "Can I draw multiple NBA teams for a fantasy league or party bracket?",
    answer:
      "Yes. Switch to Fantasy / Party Order or set Teams per draw from 1 to 8 to assign franchises to friends, run a random draft order, or seed a tournament bracket.",
  },
  {
    question: "Is this NBA team picker free and private?",
    answer:
      "Yes — 100% free with no signup, no download, and instant client-side shuffling right in your browser.",
  },
];

export default function RandomNbaTeamGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random NBA Team Generator"
      heading={["Random NBA Team", "Generator"]}
      intro={`Pick random NBA franchises from all ${ALL_NBA_TEAMS.length} active teams. Filter by Eastern or Western Conference and all 6 divisions, roll NBA 2K 1v1 matchups, draw 1–8 teams with no repeats, and copy results in one click — free, no signup.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random NBA team generator draws from all {ALL_NBA_TEAMS.length} current NBA franchises across both
          conferences (15 Eastern, 15 Western) and all 6 divisions. Switch between Single/Multi Draw (1–8 teams), NBA 2K
          Matchup (Away vs. Home), and Fantasy/Party Order with no-repeat tracking, draw history, and one-click copy.
        </>
      }
      related={[
        { href: "/march-madness-bracket-generator", label: "2027 March Madness bracket generator" },
        { href: "/random-nfl-team-generator", label: "Random NFL team generator" },
        { href: "/random-nhl-team-generator", label: "Random NHL team generator" },
        { href: "/random-mlb-team-generator", label: "Random MLB team generator" },
        { href: "/random-nba-player-generator", label: "Random NBA player generator" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/bracket-maker", label: "Tournament bracket maker" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/family-feud-game-maker", label: "Family Feud game maker" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Popular ways to use a random NBA team picker</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>NBA 2K Play Now &amp; MyNBA:</strong> Use <em>NBA 2K Matchup (1v1)</em> to settle who plays which
              squad without endless scrolling through the team select screen.
            </li>
            <li>
              <strong>Fantasy basketball &amp; rebuild challenges:</strong> Draw a random franchise for a 5-year rebuild
              challenge, or draw 4–8 teams to assign league divisions.
            </li>
            <li>
              <strong>Watch-party &amp; trivia nights:</strong> Pick a random team, then pair it with our{" "}
              <Link prefetch={false} href="/random-nba-player-generator" className={linkClass}>
                random NBA player generator
              </Link>{" "}
              or build a knockout tournament with the{" "}
              <Link prefetch={false} href="/bracket-maker" className={linkClass}>
                bracket maker
              </Link>
              .
            </li>
          </ul>

          <SectionTitle>All 30 NBA teams by conference &amp; division</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-nba-divisions-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Conference</th>
                  <th className="py-2 pr-3">Division</th>
                  <th className="py-2">5 Teams</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {NBA_DIVISIONS.map((d) => {
                  const teams = ALL_NBA_TEAMS.filter((t) => t.division === d.division);
                  return (
                    <tr key={d.division}>
                      <td className="py-2 pr-3 whitespace-nowrap font-medium text-[var(--text-primary)]">
                        {d.conference}
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap text-[var(--neon-cyan)] font-semibold">
                        {d.division}
                      </td>
                      <td className="py-2">{teams.map((t) => t.name).join(", ")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>More sports &amp; party randomizers</SectionTitle>
          <p>
            Switching leagues? Try our{" "}
            <Link prefetch={false} href="/random-mlb-team-generator" className={linkClass}>
              random MLB team generator
            </Link>{" "}
            for all 30 baseball clubs, spin all 32 hockey teams on the{" "}
            <Link prefetch={false} href="/random-nhl-team-generator" className={linkClass}>
              random NHL team generator
            </Link>
            , pull legends and active stars with the{" "}
            <Link prefetch={false} href="/random-nba-player-generator" className={linkClass}>
              random NBA player generator
            </Link>
            , or split friends into fair pickup squads using the{" "}
            <Link prefetch={false} href="/random-team-generator" className={linkClass}>
              random team generator
            </Link>
            .
          </p>
        </>
      }
    >
      <RandomNbaTeamGenerator />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-4 print:hidden">
        <p className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <b className="text-[var(--text-secondary)]">Unofficial fan tool.</b> Not affiliated with, endorsed by, or
          sponsored by the National Basketball Association (NBA) or any member franchise. Team names and abbreviations
          are used strictly for identification.
        </p>
      </div>
    </GeneratorPageShell>
  );
}

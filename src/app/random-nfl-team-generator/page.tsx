import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RandomNflTeamGenerator from "@/components/generators/RandomNflTeamGenerator";
import { ALL_NFL_TEAMS, NFL_DIVISIONS } from "@/data/nflTeams";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-nfl-team-generator";
const UPDATED = "2026-12-13";
const TITLE = "Random NFL Team Generator — All 32 Teams & Madden 1v1";
const DESCRIPTION =
  "Free random NFL team generator with all 32 franchises. Filter AFC/NFC & 8 divisions, roll Madden 1v1 matchups or multi-team draws with no repeats.";

const SOCIAL = generatorSocial({
  card: "random-team-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random NFL team generator covering all 32 franchises with AFC/NFC conference and 8 division filters",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random nfl team generator",
    "nfl team picker",
    "random football team generator",
    "madden random team generator",
    "madden 1v1 matchup generator",
    "all 32 nfl teams randomizer",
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
    question: "Does this random NFL team generator include all 32 NFL teams?",
    answer: `Yes. All ${ALL_NFL_TEAMS.length} active NFL franchises are included — 16 in the AFC (East, North, South, West) and 16 in the NFC (East, North, South, West), with 4 teams in each division.`,
  },
  {
    question: "How do I generate a random Madden 1v1 matchup?",
    answer:
      "Click the Madden 1v1 Matchup tab at the top of the tool and press Roll Madden 1v1. It draws two distinct NFL franchises (Away @ Home) with no duplicates and lets you copy the matchup in one click.",
  },
  {
    question: "Can I filter by AFC or NFC conference and all 8 NFL divisions?",
    answer:
      "Yes. Use the Conference dropdown to limit draws to AFC (16 teams) or NFC (16 teams), or select any of the 8 divisions (AFC East, AFC North, AFC South, AFC West, NFC East, NFC North, NFC South, NFC West) to draw from its 4 franchises.",
  },
  {
    question: "How does the no-repeat draw history work?",
    answer:
      "With No repeats enabled (on by default), every NFL franchise drawn is removed from the remaining pool until all matching teams have been picked, then the pool reshuffles automatically. Recent draws are saved in the history list below.",
  },
  {
    question: "Can I draw multiple NFL teams for playoff pools or fantasy leagues?",
    answer:
      "Yes. Switch to Playoff / Fantasy Order or choose 2 to 8 teams per draw to assign franchises for NFL playoff watch parties, fantasy draft orders, Madden franchise rebuilds, or tournament brackets.",
  },
  {
    question: "Is this NFL team randomizer free with no signup?",
    answer:
      "Yes — 100% free, instant in-browser shuffling with no account, no download, and one-click copy.",
  },
];

export default function RandomNflTeamGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random NFL Team Generator"
      heading={["Random NFL Team", "Generator"]}
      intro={`Pick random NFL franchises from all ${ALL_NFL_TEAMS.length} active teams. Filter by AFC or NFC and all 8 divisions, roll Madden 1v1 matchups, draw 1–8 teams with no repeats, and copy results in one click — free, no signup.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random NFL team generator draws from all {ALL_NFL_TEAMS.length} active NFL franchises across both
          conferences (16 AFC, 16 NFC) and all 8 divisions. Switch between Single/Multi Draw (1–8 teams), Madden 1v1
          Matchup (Away @ Home), and Playoff/Fantasy Order with no-repeat tracking, draw history, and one-click copy.
        </>
      }
      related={[
        { href: "/march-madness-bracket-generator", label: "2027 March Madness bracket generator" },
        { href: "/random-nhl-team-generator", label: "Random NHL team generator" },
        { href: "/random-nba-team-generator", label: "Random NBA team generator" },
        { href: "/random-mlb-team-generator", label: "Random MLB team generator" },
        { href: "/super-bowl-squares", label: "Super Bowl squares" },
        { href: "/bracket-maker", label: "Tournament bracket maker" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/team-name-generator", label: "Team name generator" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Popular ways to use a random NFL team picker</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Madden NFL Play Now &amp; Franchise Mode:</strong> Use <em>Madden 1v1 Matchup</em> to pick fair
              head-to-head teams in seconds or draw a random franchise for a rebuild challenge.
            </li>
            <li>
              <strong>NFL Playoff &amp; Watch-Party Pools:</strong> Draw 4–8 teams with no repeats to assign rooting
              interests for Wild Card weekend, Divisional Round watch parties, or pair with our{" "}
              <Link prefetch={false} href="/super-bowl-squares" className={linkClass}>
                Super Bowl squares board
              </Link>
              .
            </li>
            <li>
              <strong>Fantasy Football Drafts &amp; Brackets:</strong> Set <em>Playoff / Fantasy Order</em> to randomize
              team themes or seed a knockout bracket with the{" "}
              <Link prefetch={false} href="/bracket-maker" className={linkClass}>
                tournament bracket maker
              </Link>
              .
            </li>
          </ul>

          <SectionTitle>All 32 NFL teams by conference &amp; division</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-nfl-divisions-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Conference</th>
                  <th className="py-2 pr-3">Division</th>
                  <th className="py-2">4 Teams</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {NFL_DIVISIONS.map((d) => {
                  const teams = ALL_NFL_TEAMS.filter((t) => t.division === d.division);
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

          <SectionTitle>Complete US pro sports randomizer loop</SectionTitle>
          <p>
            Playing across leagues? Roll basketball squads with our{" "}
            <Link prefetch={false} href="/random-nba-team-generator" className={linkClass}>
              random NBA team generator
            </Link>
            , pick baseball franchises with the{" "}
            <Link prefetch={false} href="/random-mlb-team-generator" className={linkClass}>
              random MLB team generator
            </Link>
            , spin hockey teams on our{" "}
            <Link prefetch={false} href="/random-nhl-team-generator" className={linkClass}>
              random NHL team generator
            </Link>
            , or host a full game-day party with{" "}
            <Link prefetch={false} href="/super-bowl-squares" className={linkClass}>
              Super Bowl squares
            </Link>{" "}
            and{" "}
            <Link prefetch={false} href="/charades-generator" className={linkClass}>
              charades generator
            </Link>
            .
          </p>
        </>
      }
    >
      <RandomNflTeamGenerator />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-4 print:hidden">
        <p className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <b className="text-[var(--text-secondary)]">Unofficial fan tool.</b> Not affiliated with, endorsed by, or
          sponsored by the National Football League (NFL) or any member franchise. Team names and abbreviations are
          used strictly for identification.
        </p>
      </div>
    </GeneratorPageShell>
  );
}

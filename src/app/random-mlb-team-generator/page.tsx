import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RandomMlbTeamGenerator from "@/components/generators/RandomMlbTeamGenerator";
import { ALL_MLB_TEAMS, MLB_DIVISIONS } from "@/data/mlbTeams";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-mlb-team-generator";
const UPDATED = "2026-12-13";
const TITLE = "Random MLB Team Generator — All 30 Teams, AL/NL & Show";
const DESCRIPTION =
  "Free random MLB team generator with all 30 franchises. Filter by AL or NL league and 6 divisions, draw 1–8 teams, MLB The Show matchups or fantasy.";

const SOCIAL = generatorSocial({
  card: "random-team-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random MLB team generator covering all 30 baseball franchises across AL and NL divisions",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random mlb team generator",
    "mlb team picker",
    "random baseball team generator",
    "mlb the show random team generator",
    "random mlb matchup generator",
    "all 30 mlb teams randomizer",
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
    question: "Does this random MLB team generator cover all 30 MLB franchises?",
    answer: `Yes. All ${ALL_MLB_TEAMS.length} current Major League Baseball clubs are included — 15 American League (AL East, AL Central, AL West) and 15 National League (NL East, NL Central, NL West) teams.`,
  },
  {
    question: "How do I pick a random matchup for MLB The Show?",
    answer:
      "Select the MLB The Show Matchup tab and click Roll The Show Matchup. The generator picks two different teams (Away @ Home) so you can jump straight into Play Now, Franchise, or Diamond Dynasty challenges.",
  },
  {
    question: "Can I filter by American League (AL), National League (NL), or division?",
    answer:
      "Yes. Use the League dropdown to draw only from AL (15 clubs) or NL (15 clubs), or choose any of the 6 divisions (AL East, AL Central, AL West, NL East, NL Central, NL West) to spin among its 5 teams.",
  },
  {
    question: "Will the generator repeat teams during a session?",
    answer:
      "No — No repeats is enabled by default, keeping track of every team drawn in your current pool and logging recent draws in the history list below. Click Reset any time to start fresh.",
  },
  {
    question: "Can I draw multiple MLB teams at once for fantasy baseball?",
    answer:
      "Yes. Switch to Fantasy / Franchise Draft or choose 1 to 8 teams per draw, then click Copy Result to paste the numbered list into Discord, group chat, or your league spreadsheet.",
  },
  {
    question: "Is this MLB team randomizer free with no account?",
    answer:
      "Yes — 100% free, runs instantly in your browser with no login, no app install, and no AI latency.",
  },
];

export default function RandomMlbTeamGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random MLB Team Generator"
      heading={["Random MLB Team", "Generator"]}
      intro={`Draw random baseball franchises from all ${ALL_MLB_TEAMS.length} active MLB clubs. Filter by AL or NL and all 6 divisions, roll MLB The Show Away @ Home matchups, pick 1–8 teams with no repeats, and copy results in one click — free, no signup.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random MLB team generator covers all {ALL_MLB_TEAMS.length} Major League Baseball franchises across
          the American League (15 teams) and National League (15 teams) and all 6 divisions. Use Single/Multi Draw (1–8
          clubs), MLB The Show Matchup (Away @ Home), or Fantasy Draft mode with no-repeat tracking, history, and
          one-click copy.
        </>
      }
      related={[
        { href: "/random-nfl-team-generator", label: "Random NFL team generator" },
        { href: "/random-nhl-team-generator", label: "Random NHL team generator" },
        { href: "/random-nba-team-generator", label: "Random NBA team generator" },
        { href: "/random-nba-player-generator", label: "Random NBA player generator" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/bracket-maker", label: "Tournament bracket maker" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/family-feud-game-maker", label: "Family Feud game maker" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Best ways to use a random MLB team picker</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>MLB The Show Franchise &amp; March to October:</strong> Let the wheel decide your next rebuild
              franchise, or roll an instant <em>Away @ Home</em> exhibition matchup.
            </li>
            <li>
              <strong>Fantasy baseball &amp; watch-party pools:</strong> Draw 4–8 clubs at once with no repeats to
              assign home-run derbies, Opening Day watch challenges, or fantasy draft themes.
            </li>
            <li>
              <strong>Cross-sport game nights:</strong> Pair a baseball draw with our{" "}
              <Link prefetch={false} href="/random-nba-team-generator" className={linkClass}>
                random NBA team generator
              </Link>{" "}
              or seed a knockout bracket in the{" "}
              <Link prefetch={false} href="/bracket-maker" className={linkClass}>
                bracket maker
              </Link>
              .
            </li>
          </ul>

          <SectionTitle>All 30 MLB teams by league &amp; division</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-mlb-divisions-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">League</th>
                  <th className="py-2 pr-3">Division</th>
                  <th className="py-2">5 Teams</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {MLB_DIVISIONS.map((d) => {
                  const teams = ALL_MLB_TEAMS.filter((t) => t.division === d.division);
                  return (
                    <tr key={d.division}>
                      <td className="py-2 pr-3 whitespace-nowrap font-medium text-[var(--text-primary)]">
                        {d.league === "AL" ? "American League" : "National League"}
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

          <SectionTitle>More sports &amp; group randomizers</SectionTitle>
          <p>
            Keep rolling with our{" "}
            <Link prefetch={false} href="/random-nba-team-generator" className={linkClass}>
              random NBA team generator
            </Link>
            , pick hockey franchises with the{" "}
            <Link prefetch={false} href="/random-nhl-team-generator" className={linkClass}>
              random NHL team generator
            </Link>
            , browse legends in the{" "}
            <Link prefetch={false} href="/random-nba-player-generator" className={linkClass}>
              random NBA player generator
            </Link>
            , spin custom entries on the{" "}
            <Link prefetch={false} href="/wheel-of-names" className={linkClass}>
              Wheel of Names
            </Link>
            , or host a game night with the{" "}
            <Link prefetch={false} href="/family-feud-game-maker" className={linkClass}>
              Family Feud game maker
            </Link>
            .
          </p>
        </>
      }
    >
      <RandomMlbTeamGenerator />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-4 print:hidden">
        <p className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <b className="text-[var(--text-secondary)]">Unofficial fan tool.</b> Not affiliated with, endorsed by, or
          sponsored by Major League Baseball (MLB) or any MLB club. Franchise names and abbreviations are used strictly
          for identification.
        </p>
      </div>
    </GeneratorPageShell>
  );
}

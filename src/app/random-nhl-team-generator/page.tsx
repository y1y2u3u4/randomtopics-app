import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomNhlTeamGenerator from "@/components/generators/RandomNhlTeamGenerator";
import { ALL_NHL_TEAMS, NHL_DIVISIONS } from "@/data/nhlTeams";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-nhl-team-generator";
const UPDATED = "2026-12-14";
const TITLE = "Random NHL Team Generator — All 32 Teams & 1v1 Matchups";
const DESCRIPTION =
  "Free random NHL team generator with all 32 teams (incl. Utah & Kraken). Filter Eastern/Western & 4 divisions, spin 1–4 teams or 1v1, no repeats.";

const SOCIAL = generatorSocial({
  card: "random-team-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random NHL team generator covering all 32 hockey franchises with Eastern/Western conference and 4 division filters",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random nhl team generator",
    "nhl team picker",
    "random hockey team generator",
    "nhl randomizer",
    "nhl 1v1 matchup generator",
    "all 32 nhl teams randomizer",
    "utah hockey club random nhl team",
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
    question: "Does this random NHL team generator include all 32 current NHL teams?",
    answer: `Yes. All ${ALL_NHL_TEAMS.length} active NHL franchises are included — 16 in the Eastern Conference (Atlantic & Metropolitan) and 16 in the Western Conference (Central & Pacific), including Utah Hockey Club, Seattle Kraken, and Vegas Golden Knights.`,
  },
  {
    question: "Can I filter by Eastern or Western Conference and all 4 NHL divisions?",
    answer:
      "Yes. Pick Eastern Conference (16 teams) or Western Conference (16 teams), or narrow further to any of the 4 divisions — Atlantic, Metropolitan, Central, or Pacific (8 teams each).",
  },
  {
    question: "How do I spin an NHL 1v1 matchup for EA Sports NHL or couch play?",
    answer:
      "Switch to the 1v1 Matchup tab and click Spin 1v1 Matchup. The generator picks two distinct teams (Away @ Home) with zero duplicates and lets you copy the pairing in one click.",
  },
  {
    question: "How does No Repeats mode work?",
    answer:
      "With No repeats enabled (on by default), every NHL franchise drawn is removed from the remaining pool until all matching teams have been picked, then the pool reshuffles automatically. Recent spins stay in the history list below.",
  },
  {
    question: "Can I draw multiple NHL teams at once for playoff pools or fantasy hockey?",
    answer:
      "Yes. Choose 1 to 4 teams per draw (or switch to Playoff / Fantasy Order for seeded 4-team draws) and press Copy Results to paste directly into Discord, Slack, or a league spreadsheet.",
  },
  {
    question: "Is this NHL team picker free and browser-based?",
    answer:
      "Yes — 100% free, zero signup, zero AI latency, and runs completely locally in your browser with instant spin animations and one-click copy.",
  },
];

export default function RandomNhlTeamGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random NHL Team Generator"
      heading={["Random NHL Team", "Generator"]}
      intro={`Spin random hockey franchises from all ${ALL_NHL_TEAMS.length} active NHL teams — including Utah Hockey Club, Seattle Kraken, and Vegas Golden Knights. Filter by Eastern or Western Conference and 4 divisions, draw 1–4 teams or 1v1 matchups with no repeats, and copy results in one click.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random NHL team generator draws from all {ALL_NHL_TEAMS.length} current NHL franchises across both
          conferences (16 Eastern, 16 Western) and all 4 divisions (Atlantic, Metropolitan, Central, Pacific). Filter by
          conference or division, spin 1–4 teams or a 1v1 Away @ Home matchup with no repeats, review recent spin
          history, and copy results in one click.
        </>
      }
      related={[
        { href: "/random-nfl-team-generator", label: "Random NFL team generator" },
        { href: "/random-nba-team-generator", label: "Random NBA team generator" },
        { href: "/random-mlb-team-generator", label: "Random MLB team generator" },
        { href: "/bracket-maker", label: "Tournament bracket maker" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/team-name-generator", label: "Team name generator" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Popular ways to use a random NHL team picker</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>EA Sports NHL Play Now &amp; Franchise Mode:</strong> Use <em>1v1 Matchup</em> to pick fair
              head-to-head squads in seconds or spin a random franchise for a Stanley Cup rebuild challenge.
            </li>
            <li>
              <strong>Stanley Cup Playoff &amp; Watch-Party Pools:</strong> Draw 2–4 teams per person with no repeats
              to assign rooting interests during playoff series or seed a custom knockout tree in our{" "}
              <Link prefetch={false} href="/bracket-maker" className={linkClass}>
                tournament bracket maker
              </Link>
              .
            </li>
            <li>
              <strong>Fantasy Hockey &amp; Beer-League Inspiration:</strong> Spin seeded 4-team orders for draft themes,
              or brainstorm custom squad identities with the{" "}
              <Link prefetch={false} href="/team-name-generator" className={linkClass}>
                team name generator
              </Link>
              .
            </li>
          </ul>

          <SectionTitle>All 32 NHL teams by conference &amp; division</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-nhl-divisions-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Conference</th>
                  <th className="py-2 pr-3">Division</th>
                  <th className="py-2">8 Teams</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {NHL_DIVISIONS.map((d) => {
                  const teams = ALL_NHL_TEAMS.filter((t) => t.division === d.division);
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

          <SectionTitle>Complete North American Big-4 sports randomizer matrix</SectionTitle>
          <p>
            Playing across every major league? Complete your Big-4 lineup with our{" "}
            <Link prefetch={false} href="/random-nfl-team-generator" className={linkClass}>
              random NFL team generator
            </Link>{" "}
            (32 football teams),{" "}
            <Link prefetch={false} href="/random-nba-team-generator" className={linkClass}>
              random NBA team generator
            </Link>{" "}
            (30 basketball teams), and{" "}
            <Link prefetch={false} href="/random-mlb-team-generator" className={linkClass}>
              random MLB team generator
            </Link>{" "}
            (30 baseball clubs), or split friends into fair pickup squads with the{" "}
            <Link prefetch={false} href="/random-team-generator" className={linkClass}>
              random team generator
            </Link>
            .
          </p>
        </>
      }
    >
      <RandomNhlTeamGenerator />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-4 print:hidden">
        <p className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <b className="text-[var(--text-secondary)]">Unofficial fan tool.</b> Not affiliated with, endorsed by, or
          sponsored by the National Hockey League (NHL) or any member franchise. Team names and abbreviations are used
          strictly for identification.
        </p>
      </div>
    </GeneratorPageShell>
  );
}

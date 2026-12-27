/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import MarchMadnessBracketTool from "@/components/generators/MarchMadnessBracketTool";
import {
  BRACKET_STATUS_NOTICE,
  HISTORICAL_R64_SEED_STATS,
  NON_AFFILIATION_DISCLAIMER,
  STRATEGY_MODES,
} from "@/data/marchMadnessBracket";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/march-madness-bracket-generator";
const TITLE = "March Madness Bracket Generator: Random 2027 Bracket";
const DESCRIPTION =
  "Free 2027 March Madness bracket generator: fill a random 64-team bracket with chalk, historical or upset weights, print PDF, PNG card & share link.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "march madness bracket generator",
    "random march madness bracket 2027",
    "2027 march madness bracket",
    "random bracket generator",
    "64 team bracket generator",
    "printable march madness bracket 2027",
    "march madness upset generator",
    "college basketball bracket randomizer",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const FAQ = [
  {
    question: "Are the real 2027 tournament teams loaded in this bracket yet?",
    answer:
      "No. The official 64-team matchups are announced on Selection Sunday, March 14, 2027, so this generator starts with a clean 1–16 seed template across all four regions (East, West, South, Midwest) rather than guessing unannounced schools. You can edit any slot inline, switch to the clearly labeled Fictional Mascots sample, or paste all 64 custom schools once the 2027 bracket is announced.",
  },
  {
    question: "How does the Chaos / Upset Slider change my random March Madness bracket?",
    answer:
      "The Chaos / Upset Slider moves smoothly from 0% (pure chalk favoring higher seeds) through 40% (calibrated to real 1985–2026 tournament seed win rates) and 72% (Cinderella Upset mode boosting classic 12-over-5, 11-over-6, and 10-over-7 shocks) up to 100% (exact 50/50 coin flip on all 63 games).",
  },
  {
    question: "Can I reveal one round at a time and still edit individual picks?",
    answer:
      "Yes. Press Step to reveal Round of 64, Round of 32, Sweet 16, Elite 8, Final Four, and Championship one stage at a time—or press Animate Rounds to watch the entire tournament unfold automatically. Clicking any team in any matchup overrides that winner immediately and cleanly updates downstream rounds.",
  },
  {
    question: "How do I print a blank or filled 2027 64-team bracket PDF?",
    answer:
      "Click Print / Save PDF for your filled bracket or Print Blank 2027 Sheet for write-in office and family pool sheets. Navigation, controls, and ads hide automatically in print view—simply choose Landscape orientation and Save as PDF in your browser print dialog.",
  },
  {
    question: "How do I share my bracket with friends or export a 1080×1350 PNG card?",
    answer:
      "Click Copy Share Link to encode your picks, strategy mode, and any custom team names directly into a read-only URL hash (#b=...)—zero accounts or servers required. Friends who open your link can view your Final Four, roll their own bracket to see pick agreement %, or clone and remix yours. Click Download 1080×1350 PNG for a ready-to-post graphic featuring your Champion, Final Four, and Upset Score.",
  },
  {
    question: "What historical seed stats power Realistic Historical mode?",
    answer:
      "Realistic Historical mode uses real first-round seed win percentages from 41 modern 64-team men's Division I tournaments (1985–2026, 164 games per pairing): #1 seeds advance 98.8% of the time vs. #16, #5 vs. #12 produces upsets 35.4% of the time, #6 vs. #11 upsets occur 39.0% of the time, and #8 vs. #9 is a virtual coin flip where #9 seeds actually lead 87–77.",
  },
  {
    question: "Is this March Madness bracket generator affiliated with the NCAA?",
    answer:
      "No. This is an independent, fan-made browser tool built strictly for friendly entertainment and office/family bracket fun. It is not affiliated with, endorsed by, or sponsored by the NCAA or any university or athletic conference, and it never hosts real-money contests.",
  },
];

export default function MarchMadnessBracketGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="March Madness Bracket Generator 2027"
      heading={["March Madness", "Bracket Generator"]}
      intro="Fill a random 2027 64-team bracket in 1 click using Chalk, Historical seed weights, Cinderella upsets, or Pure Coin Flip—step round-by-round, print PDF, export a 1080×1350 PNG card, or share a compare link."
      description={DESCRIPTION}
      updated="2026-12-27"
      faq={FAQ}
      compactHeroOnMobile
      disclaimer={NON_AFFILIATION_DISCLAIMER}
      inShort={
        <>
          <strong>{BRACKET_STATUS_NOTICE}.</strong> This free, 100% browser-local{" "}
          <strong>2027 March Madness bracket generator</strong> simulates all 63 games across East,
          West, South, and Midwest with four one-click strategies (Chalk Favorites, Realistic
          Historical, Cinderella Upset, Pure Coin Flip) plus a 0%–100% Chaos Slider. Reveal one round
          at a time, tap any matchup to override winners, print blank or filled PDF sheets, download
          a 1080×1350 PNG share card, or send a read-only URL link so friends can compare picks.
        </>
      }
      related={[
        { href: "/bracket-maker", label: "Custom tournament bracket maker (4–64 teams)" },
        { href: "/super-bowl-squares", label: "Super Bowl squares pool board" },
        { href: "/random-nba-team-generator", label: "Random NBA team generator" },
        { href: "/random-nfl-team-generator", label: "Random NFL team generator" },
        { href: "/random-team-generator", label: "Random team & group generator" },
        { href: "/super-bowl-bingo", label: "Super Bowl party bingo cards" },
        { href: "/oscar-ballot", label: "2027 Oscar ballot & party scoreboard" },
      ]}
      content={
        <>
          <SectionTitle>
            Historical First-Round Seed Win Rates (1v16 through 8v9, 1985–2026)
          </SectionTitle>
          <p>
            Every <strong>Realistic Historical</strong> simulation in this random bracket generator
            is anchored to 41 modern 64-team men&apos;s Division I tournaments since 1985 (164 games
            per first-round seed matchup). Notice why <strong>5 vs. 12</strong>,{" "}
            <strong>6 vs. 11</strong>, and <strong>7 vs. 10</strong> are the sweet spot for
            realistic upsets, while <strong>8 vs. 9</strong> actually leans slightly toward the #9
            seed:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-mm-seed-history-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Matchup</th>
                  <th className="py-2 pr-3">Higher Seed Record</th>
                  <th className="py-2 pr-3">Higher Seed Win %</th>
                  <th className="py-2 pr-3">Lower Seed Upset %</th>
                  <th className="py-2">Bracket Strategy Takeaway</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {HISTORICAL_R64_SEED_STATS.map((row) => (
                  <tr key={`${row.highSeed}v${row.lowSeed}`}>
                    <td className="py-2.5 pr-3 font-bold text-[var(--text-primary)] whitespace-nowrap">
                      #{row.highSeed} vs. #{row.lowSeed}
                    </td>
                    <td className="py-2.5 pr-3 font-mono whitespace-nowrap">
                      {row.highWins}–{row.lowWins}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-[#67e8f9] whitespace-nowrap">
                      {(row.highWinRate * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-[#fcd34d] whitespace-nowrap">
                      {row.upsetRatePct.toFixed(1)}%
                    </td>
                    <td className="py-2.5">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>4 Bracket Fill Strategies Explained</SectionTitle>
          <p>
            Whether you want a conservative bracket built around #1 and #2 seeds or a wild
            double-digit Cinderella run, pick a strategy preset above and fine-tune it with the{" "}
            <strong>Chaos / Upset Slider (0%–100%)</strong>:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Mode</th>
                  <th className="py-2 pr-3">Default Chaos</th>
                  <th className="py-2 pr-3">Typical Upsets</th>
                  <th className="py-2">Best Used For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STRATEGY_MODES.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {m.label}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[#67e8f9] whitespace-nowrap">
                      {m.defaultChaos}%
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap text-[#fcd34d]">
                      {m.typicalUpsets}
                    </td>
                    <td className="py-2.5">{m.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How to prepare your 2027 bracket before &amp; after Selection Sunday (March 14, 2027)
          </SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Test strategies early:</strong> Use the default <strong>Seed #1–#16</strong>{" "}
              template (or toggle <em>Fictional Mascots Sample</em>) to experiment with how Chaos %
              changes your Final Four mix and Upset Score.
            </li>
            <li>
              <strong>Paste the official 64 teams on March 14, 2027:</strong> Open{" "}
              <em>Customize 64 Teams</em>, paste schools grouped by East, West, South, and Midwest,
              and your roster saves automatically to your browser&apos;s{" "}
              <code>localStorage</code>.
            </li>
            <li>
              <strong>Step round-by-round or edit manually:</strong> Use <em>Animate Rounds</em>{" "}
              for a dramatic Round of 64 → Championship reveal, then tap any individual matchup to
              override a pick without losing the rest of your tree.
            </li>
            <li>
              <strong>Print PDF or challenge friends:</strong> Print clean blank or filled 2027
              sheets, download your 1080×1350 PNG Champion card, or copy your read-only{" "}
              <code>#b=...</code> link so friends can roll their own bracket and compare pick
              agreement %.
            </li>
          </ol>

          <SectionTitle>More sports &amp; tournament tools on RandomTopics</SectionTitle>
          <p>
            Need a custom 8-, 16-, or 32-team bracket for game night or an office tournament? Open
            our{" "}
            <a href="/bracket-maker" className={linkClass}>
              printable tournament bracket maker
            </a>
            . Hosting a watch party? Set up a live{" "}
            <a href="/super-bowl-squares" className={linkClass}>
              Super Bowl squares pool
            </a>
            , roll basketball matchups with the{" "}
            <a href="/random-nba-team-generator" className={linkClass}>
              random NBA team generator
            </a>
            , spin football franchises in the{" "}
            <a href="/random-nfl-team-generator" className={linkClass}>
              random NFL team generator
            </a>
            , or split your group into fair pickup squads with the{" "}
            <a href="/random-team-generator" className={linkClass}>
              random team generator
            </a>
            .
          </p>
        </>
      }
    >
      <MarchMadnessBracketTool />
    </GeneratorPageShell>
  );
}

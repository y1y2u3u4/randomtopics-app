/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RoundRobinGeneratorTool from "@/components/generators/RoundRobinGeneratorTool";
import { QUICK_SIZE_REFERENCE } from "@/lib/roundRobin";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/round-robin-generator";
const UPDATED = "2026-12-31";
const TITLE = "Free Round Robin Generator — No Sign-Up, Instant Export";
const DESCRIPTION =
  "Free round robin generator & schedule maker for 2–32 teams: single or double round robin, auto BYE, live standings table & watermark-free CSV/PNG/Print.";

const SOCIAL = generatorSocial({
  card: "random-team-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free Round Robin Generator — instant schedule maker and live standings table for 2 to 32 teams",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "round robin generator",
    "round robin tournament generator",
    "round robin schedule maker",
    "double round robin generator",
    "round robin scheduler",
    "pickleball round robin generator",
    "round robin league table",
    "free round robin maker",
  ],
  robots: { index: true, follow: true },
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
    question: "How many teams or players does this round robin generator support?",
    answer:
      "You can build a round robin schedule for 2 to 32 teams or individual players. Paste one name per line, start from a quick preset (8-Team League, 6-Player Pickleball, 5-Team Odd, or 12-Team Office Cup), or reorder and shuffle seeds in one click.",
  },
  {
    question: "What happens when I enter an odd number of teams?",
    answer:
      "When the team count is odd (such as 5, 7, or 9 teams), the Circle-Method algorithm automatically inserts a virtual BYE slot so every team sits out exactly once per cycle and still faces every other team once in a single round robin.",
  },
  {
    question: "What is the difference between single and double round robin?",
    answer:
      "In a single round robin, every team plays every other team once—taking N−1 rounds for even teams or N rounds for odd teams. In a double round robin, the full cycle repeats with Home and Away swapped so every matchup is played twice.",
  },
  {
    question: "How does the live standings table calculate rankings?",
    answer:
      "Enter scores directly in any match row to update the standings table live (Rank, Team, P, W, D, L, GF, GA, GD, Pts). You can switch between Soccer/League (W=3, D=1, L=0), Win-Only (W=2, D=0, L=0 for pickleball, tennis, or basketball), or custom point values. Ties break by points, goal difference, goals scored, and wins.",
  },
  {
    question: "Are the CSV, PNG, and printable exports really free and watermark-free?",
    answer:
      "Yes. Everything runs 100% locally in your browser with no sign-up and no watermarks. Export your full schedule and standings as a CSV spreadsheet, download a 1080×1350 PNG poster for group chats, print a clean black-and-white schedule sheet, or copy a shareable link.",
  },
  {
    question: "Does this round robin tournament generator save my scores?",
    answer:
      "Yes. Your teams, format, court labels, scoring rules, and entered match scores automatically save to your browser's localStorage on your device. Nothing is uploaded to a server, and you can wipe scores anytime with Reset Scores.",
  },
  {
    question: "When should I use a round robin schedule vs. an elimination bracket?",
    answer:
      "Use a round robin schedule maker when you want every team to play every opponent and rank by total points (ideal for leagues, group stages, and casual game nights). Switch to our Bracket Maker (/bracket-maker) when you want a single- or double-elimination knockout tree that crowns a champion in fewer rounds.",
  },
];

const VS_BRACKET_ROWS: readonly [string, string, string][] = [
  ["Who plays whom", "Every team plays every other team", "Lose once (or twice) and you are eliminated"],
  ["Team range", "2–32 teams (auto BYE for odd counts)", "2–64 teams (auto BYE to next power of 2)"],
  ["How winners are decided", "Live points table (W/D/L, GD, Pts)", "Head-to-head knockout rounds to Final"],
  ["Best for", "Leagues, pickleball mixers, group stages, office cups", "Playoffs, March Madness, single-night knockouts"],
  ["Total matches (8 teams)", "28 matches (single) / 56 (double)", "7 matches (single elimination)"],
];

export default function RoundRobinGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="WebApplication"
      name="Round Robin Generator"
      heading={["Free Round Robin", "Generator & Schedule Maker"]}
      compactHeroOnMobile
      intro="Generate a fair single or double round robin schedule for 2–32 teams or players with automatic BYE handling and a live standings table. 100% browser-local, free, no sign-up, and watermark-free CSV, 1080×1350 PNG & print export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      inShort={
        <>
          This <strong>free round robin generator</strong> and <strong>round robin schedule maker</strong> builds deterministic Circle-Method
          matchups for <strong>2–32 teams or players</strong> in single or double (home &amp; away) format, with automatic <strong>BYE</strong>{" "}
          rotation for odd counts, court/field tags, a live auto-sorted standings table (<code>P, W, D, L, GF, GA, GD, Pts</code>), and{" "}
          <strong>watermark-free CSV, 1080×1350 PNG, and print exports</strong>—100% local in your browser with no sign-up.
        </>
      }
      related={[
        { href: "/bracket-maker", label: "Bracket Maker (single & double elimination)" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/random-wheel", label: "Random wheel spinner" },
        { href: "/march-madness-bracket-generator", label: "March Madness bracket generator" },
        { href: "/super-bowl-squares", label: "Super Bowl squares board" },
        { href: "/tier-list-maker", label: "Tier list maker" },
        { href: "/wheel-of-names", label: "Wheel of names" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>Round Robin vs. Elimination Bracket</SectionTitle>
          <p>
            A <strong>round robin tournament generator</strong> guarantees that no player goes home after one bad game: every entrant faces every
            other entrant across balanced rounds. If you need a fast knockout tree after group play—or want single/double elimination from the
            start—use our <a href="/bracket-maker" className={linkClass}>free Bracket Maker</a>.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Comparison</th>
                  <th scope="col" className="py-2 pr-3 text-cyan-200">Round Robin Generator</th>
                  <th scope="col" className="py-2">Elimination Bracket (<a href="/bracket-maker" className={linkClass}>/bracket-maker</a>)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {VS_BRACKET_ROWS.map(([label, rr, br]) => (
                  <tr key={label}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">{label}</td>
                    <td className="py-2.5 pr-3 text-cyan-100">{rr}</td>
                    <td className="py-2.5 text-slate-300">{br}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How the Circle Method (Berger Rotation) Works</SectionTitle>
          <p>
            Instead of randomly guessing pairings—which often creates duplicate matchups or leaves teams stranded—this round robin schedule maker
            uses the classic <strong>Circle Method</strong>:
          </p>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li><strong>Pad odd rosters:</strong> If you have an odd number of teams, one virtual <strong>BYE</strong> seat is added so every round pairs evenly.</li>
            <li><strong>Anchor Seat #1:</strong> The first team stays fixed at the top of the circle while every other seat rotates one step clockwise each round.</li>
            <li><strong>Pair opposite seats:</strong> Across each round, Seat <em>k</em> faces Seat <em>M − 1 − k</em>, alternating Home and Away for balance.</li>
            <li><strong>Mirror for double round robin:</strong> Turning on Double Round Robin appends a second leg with every Home and Away side reversed.</li>
          </ol>

          <SectionTitle>Rounds &amp; Total Matches by Team Count</SectionTitle>
          <p>
            Use this quick planning table to check how many rounds and matches your venue or league needs before starting.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3 font-mono">Teams</th>
                  <th scope="col" className="py-2 pr-3 font-mono">Single Rounds</th>
                  <th scope="col" className="py-2 pr-3 font-mono">Single Matches</th>
                  <th scope="col" className="py-2 pr-3 font-mono">Double Rounds</th>
                  <th scope="col" className="py-2 pr-3 font-mono">Double Matches</th>
                  <th scope="col" className="py-2">BYE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 font-mono tabular-nums">
                {QUICK_SIZE_REFERENCE.map((row) => (
                  <tr key={row.teams}>
                    <td className="py-2 pr-3 font-bold text-[#eef2ff]">{row.teams}</td>
                    <td className="py-2 pr-3 text-cyan-200">{row.singleRounds}</td>
                    <td className="py-2 pr-3 text-slate-200">{row.singleMatches}</td>
                    <td className="py-2 pr-3 text-cyan-200">{row.doubleRounds}</td>
                    <td className="py-2 pr-3 text-slate-200">{row.doubleMatches}</td>
                    <td className="py-2 font-sans text-slate-300">{row.byePerRound}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Great Ways to Use This Schedule Maker</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Pickleball, tennis &amp; badminton mixers:</strong> Switch scoring to <strong>2 / 0 / 0</strong>, turn on Court 1–4 labels, and track live points between games.</li>
            <li><strong>Soccer, futsal &amp; rec leagues:</strong> Use the default <strong>3 / 1 / 0</strong> table with Double Round Robin for full Home &amp; Away seasons.</li>
            <li><strong>Office ping-pong &amp; Mario Kart cups:</strong> Need balanced teams first? Split everyone with the <a href="/random-team-generator" className={linkClass}>random team generator</a>, then run a round robin league and finish the top 4 in the <a href="/bracket-maker" className={linkClass}>Bracket Maker</a>.</li>
            <li><strong>Board game nights &amp; classroom debates:</strong> Use the team filter to show each participant their exact match order, then print clean paper sheets or drop the 1080×1350 PNG card into the group chat.</li>
          </ul>
        </div>
      }
    >
      <RoundRobinGeneratorTool />
    </GeneratorPageShell>
  );
}

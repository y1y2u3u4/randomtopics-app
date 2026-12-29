import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import BracketMaker from "@/components/generators/BracketMaker";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/bracket-maker";
// Old title (rollback, 2026-12-05, 59 chars): "Bracket Maker — Free Tournament Bracket Generator (4 to 64)"
// Old desc  (rollback, 2026-12-05, 231 chars): "Free bracket maker: type your teams, players or options and get a single-elimination tournament bracket for 2 to 64 entries with random seeding and automatic byes. Click to advance winners, then print or share the live bracket. No sign-up."
// Old desc  (rollback, 2026-12-21, 141 chars): "Free printable & random bracket generator for 2–64 teams: single-elimination seeding, auto byes, 1-click Print/PDF & live share link. No signup."
const TITLE = "Bracket Maker: Free Printable & Random Bracket Generator";
const DESCRIPTION =
  "Free printable & random bracket generator for 2–64 teams: single or double elimination tournament brackets, 1-click Print/PDF & live share link.";

const SOCIAL = generatorSocial({ card: "random-team-generator", title: TITLE, description: DESCRIPTION, alt: "Bracket Maker — free printable and random tournament bracket generator" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "bracket maker",
    "printable bracket generator",
    "random bracket generator",
    "tournament bracket maker",
    "bracket generator",
    "tournament bracket generator",
    "printable bracket",
    "print bracket pdf",
    "bracket maker free",
    "single elimination bracket",
    "double elimination bracket",
    "8 team bracket",
    "16 team bracket",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How do I make a bracket?",
    answer: "Type one team, player or option per line, add a title if you like, and press Make bracket. The tool builds a single-elimination bracket of the right size (4, 8, 16, 32 or 64 slots). Tap a name in each match to send it to the next round.",
  },
  {
    question: "What happens if I don't have 8 or 16 entries?",
    answer: "Byes fill the empty slots. For example, 10 entries make a 16-slot bracket with 6 byes, and the entries with a bye go straight to round 2. Byes are spread out so two byes never meet.",
  },
  {
    question: "Is the seeding random?",
    answer: "Yes, by default the order is shuffled fairly each time you press the button. Turn off random seeding to keep your own order, for example if you have ranked seeds: list them in the order you want them placed.",
  },
  {
    question: "Can I share or print the bracket?",
    answer: "Yes. The page link updates as you pick winners, so Copy share link sends the live bracket to anyone. Print gives a clean paper version, and Copy as text pastes every match and result into a chat or document.",
  },
  {
    question: "Can I use it for things other than sports?",
    answer: "Yes. Brackets are popular for \"best snack\", \"best movie\" or \"best song\" debates in class, at parties and on stream. Try a sample bracket above to see how it works.",
  },
  {
    question: "How do I use this as a printable bracket generator or save a bracket as PDF?",
    answer: "Enter 2 to 64 teams (or pick a sample) and press Make bracket, then click Print / Save PDF above the board. Print styles hide navigation, ads, and input controls for a clean A4 or Letter sheet that you can print or save as a PDF in 1 click—completely free with no signup.",
  },
  {
    question: "How does the random bracket generator shuffle teams and handle odd numbers?",
    answer: "Keep Random seeding checked and click Make bracket to shuffle all 2 to 64 entries fairly in 1 click. When the count isn't a power of two (like 6, 10, or 14 teams), automatic byes are placed evenly so two byes never meet in round 1.",
  },
  {
    question: "Does it support single elimination and double elimination?",
    answer: "Yes. Use the Elimination format toggle above to switch cleanly between Single Elimination and Double Elimination for 2 to 64 teams (plus Single-Round Cup Draw and 12-Team CFP Seeded presets). Double Elimination automatically builds the Winners Bracket, Losers Bracket, Grand Final, and optional Grand Final Reset—all shareable and printable.",
  },
];

export default function BracketMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Bracket Maker"
      heading={["Bracket Maker:", "Free Printable & Random Tournament Bracket Generator"]}
      compactHeroOnMobile
      intro="Build a single or double elimination tournament bracket for 2–64 teams with random seeding and automatic byes—click winners live, print to PDF in 1 click, or share the link. Free, no signup."
      description={DESCRIPTION}
      updated="2026-12-22"
      faq={FAQ}
      inShort={
        <>
          This free <strong>printable bracket generator</strong> and <strong>random bracket generator</strong> turns 2 to 64 teams, players, or
          debate topics into a single- or double-elimination tournament bracket maker (4, 8, 16, 32, or 64 slots) in 1 click—complete with fair random
          seeding, balanced automatic byes, clickable winners, live share links, and 1-click Print / Save PDF with no signup.
        </>
      }
      related={[
        { href: "/book-bracket", label: "Book bracket: your best read of every month" },
        { href: "/march-madness-bracket-generator", label: "2027 March Madness bracket generator (64-team)" },
        { href: "/oscar-ballot", label: "2027 Oscar ballot & party scoreboard" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/this-or-that", label: "This or that questions" },
        { href: "/decision-maker", label: "Decision maker" },
      ]}
      content={
        <>
          <SectionTitle>How the bracket works</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li><strong>Enter</strong> 2 to 64 names. The bracket size is the next power of two.</li>
            <li><strong>Seed</strong> randomly, or keep your order for ranked seeds.</li>
            <li><strong>Play</strong> each match and tap the winner; tap again to undo.</li>
            <li><strong>Crown</strong> the champion, then share or print the full bracket.</li>
          </ol>
          <SectionTitle>Ideas for a fun bracket</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Classroom vote:</strong> best book, best snack or best animal — students vote on each match.</li>
            <li><strong>Game night:</strong> ping pong, chess, Mario Kart or trivia, with real results.</li>
            <li><strong>Stream or group chat:</strong> best movie or best song, one round a day. Get candidates from the <Link prefetch={false} href="/random-movie-generator" className={linkClass}>random movie generator</Link>.</li>
            <li><strong>Hard choices:</strong> list your options and let head-to-head picks decide; for a quick yes or no, use the <Link prefetch={false} href="/decision-maker" className={linkClass}>decision maker</Link>.</li>
          </ul>
          <SectionTitle>Single-Round Cup Draw mode</SectionTitle>
          <p>
            Need to draw just the next cup round without building a full tournament tree? Switch to <strong>Single-Round Cup Draw</strong> above.
            Even lists are paired into random Home vs Away ties by draw order (for example, 6 teams make 3 ties with no bye). Odd lists pair all but
            one team and list 1 standalone Bye (for example, 7 teams make 3 ties plus 1 Bye). Copy the round as text or share the link to reopen the
            exact same pairings. This is a generic single-round draw and does not apply league-specific pots, seeding tiers, or home-ground exceptions.
          </p>
          <SectionTitle>12-Team CFP Seeded Bracket preset</SectionTitle>
          <p>
            Want the official 12-team College Football Playoff format? Select <strong>12-Team CFP Seeded Bracket</strong> above and type your teams
            in seed order (Seed 1 through Seed 12). Seeds 1–4 receive First-Round Byes while the First Round plays 5 vs 12, 6 vs 11, 7 vs 10 and 8 vs 9.
            Advancement stays fixed with no reseeding: Quarterfinals pair Seed 1 vs winner(8/9), Seed 4 vs winner(5/12), Seed 2 vs winner(7/10) and
            Seed 3 vs winner(6/11), feeding the 1/4 side into Semifinal 1 and the 2/3 side into Semifinal 2 across all 11 games. Changing any earlier
            game automatically clears affected downstream picks, and your custom teams and picks travel in the share link and print view.
          </p>
          <SectionTitle>Printable bracket generator (1-click Print &amp; Save as PDF)</SectionTitle>
          <p>
            Need paper sheets for a gym, classroom, office pool, or game night? Click <strong>Print / Save PDF</strong> above any generated bracket
            to switch automatically into a clean, A4- and Letter-friendly layout (navigation, ads, and input controls stay hidden). Send it straight
            to your printer or choose <strong>Save as PDF</strong> in your browser&apos;s print dialog to export a blank or filled bracket PDF in
            1 click—no account, no watermark, and no signup.
          </p>
          <SectionTitle>Random bracket generator: single vs. double elimination</SectionTitle>
          <p>
            Leave <strong>Random seeding</strong> checked to shuffle 2 to 64 entries fairly in 1 click, or uncheck it to preserve ranked seeds.
            Switch between <strong>Single Elimination</strong> (lose once and you are out) and <strong>Double Elimination</strong> (Winners Bracket,
            Losers Bracket, Grand Final, and automatic Grand Final Reset if the Losers champion wins the first final) with the toggle above. Need
            balanced teams before starting the bracket? Create them first with the{" "}
            <Link prefetch={false} href="/random-team-generator" className={linkClass}>random team generator</Link>.
          </p>
          <SectionTitle>Bracket sizes</SectionTitle>
          <p>
            4 entries = 2 rounds, 8 = 3 rounds, 16 = 4 rounds, 32 = 5 rounds, 64 = 6 rounds. Odd numbers are fine: byes fill the gaps. If you need
            teams before the tournament, make them with the <Link prefetch={false} href="/random-team-generator" className={linkClass}>random team generator</Link>.
          </p>
        </>
      }
    >
      <BracketMaker />
    </GeneratorPageShell>
  );
}

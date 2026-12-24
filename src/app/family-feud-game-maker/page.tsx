import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import FamilyFeudGameMaker from "@/components/generators/FamilyFeudGameMaker";
import { FEUD_CATEGORIES, FEUD_ROUNDS, TOTAL_FEUD_ROUNDS } from "@/data/familyFeud";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/family-feud-game-maker";
const UPDATED = "2026-12-22";
// Old title (rollback, 2026-12-22 #1997, 56 chars): "Family Feud Game Maker — Free Board, Questions & Strikes"
// Old desc  (rollback, 2026-12-22 #1997, 141 chars): "Free Family Feud game maker with custom questions, point board, Team A/B scoreboard, 3 strikes buzzer and built-in party decks. Free, no signup."
const TITLE = "Family Feud Maker: Free Online Game Board (No Signup)";
const DESCRIPTION =
  "Free online Family Feud game maker with instant board: 24 party rounds, custom questions, flip cards, 3-strike buzzer & Team A/B score. No signup.";

const SOCIAL = generatorSocial({
  card: "bingo-card-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Family Feud game maker host board with answer cards, Team A/B scoreboard and 3 strikes buzzer",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "family feud maker",
    "family feud game maker",
    "family feud board online",
    "custom family feud generator",
    "family feud questions and answers",
    "party game host board",
    "family feud scoreboard",
    "free family feud game",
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
    question: "How do I host a game with this Family Feud game maker?",
    answer: `Pick a deck or click Random Question from the ${TOTAL_FEUD_ROUNDS} built-in party rounds, or click Create Custom Round to type your own survey prompt and point values. Share your screen on a TV or Zoom call, click numbered tiles to flip answers as players guess, tap + Strike (X) on misses, and award the round bank to Team A or Team B.`,
  },
  {
    question: "Can I add custom Family Feud questions and edit point values?",
    answer:
      "Yes. Click Create Custom Round for a blank survey template or Edit This Round to tweak the current prompt. You can enter 2 to 8 answers with custom point values, and the board automatically sorts them from highest to lowest points.",
  },
  {
    question: "How do the 3 strikes (X) and stealing rules work?",
    answer:
      "When the controlling team misses a guess, press + Strike (X) to flash the buzzer and light up a red X. After 3 strikes, the other team gets one chance to steal the entire round bank by naming any unrevealed answer on the board.",
  },
  {
    question: "Does it support Double and Triple point rounds?",
    answer:
      "Yes. Use the 1×, 2×, and 3× multiplier buttons inside the center Round Bank card to run classic Single, Double, and Triple point rounds without doing mental math.",
  },
  {
    question: "Can we play this Family Feud board on Zoom, Teams, or a living-room TV?",
    answer:
      "Yes. Open the host board on a laptop connected to a TV or share the browser tab on Zoom or Google Meet. Use Copy Host Key to paste the unrevealed answers into your phone notes so only the host sees them.",
  },
  {
    question: "Is this Family Feud game maker free with no signup?",
    answer:
      "Yes — 100% free, runs completely in your browser with no account, no download, and no AI wait time.",
  },
];

export default function FamilyFeudGameMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Family Feud Game Maker"
      heading={["Family Feud Maker:", "Free Online Game Board & Custom Questions"]}
      intro={`Build and host a Family Feud game free online with instant results and zero signup: play ${TOTAL_FEUD_ROUNDS} built-in survey rounds across ${FEUD_CATEGORIES.length} decks or type custom questions and points, flip answer tiles, sound the 3-strike (X) buzzer, and track Team A vs. Team B live.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free online Family Feud game maker launches an instant browser host board with zero signup—featuring{" "}
          {TOTAL_FEUD_ROUNDS} built-in survey rounds across {FEUD_CATEGORIES.length} decks plus a custom question and
          point editor. Flip numbered cards to reveal answers, track up to 3 strikes (X) with buzzer sound effects,
          switch between 1×/2×/3× point multipliers, and award the round bank straight to Team A or Team B.
        </>
      }
      related={[
        { href: "/imposter-game", label: "Imposter word game" },
        { href: "/wavelength-game", label: "Wavelength spectrum game" },
        { href: "/scattergories-list-generator", label: "Scattergories list generator" },
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/trivia-questions", label: "Trivia questions" },
        { href: "/charades-generator", label: "Charades party generator" },
        { href: "/charades", label: "Charades generator" },
        { href: "/pictionary-word-generator", label: "Pictionary word generator" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>How to run a Family Feud party night</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              <strong>Split into two teams:</strong> Rename <em>Team A</em> and <em>Team B</em> directly on the
              scoreboard, or use our{" "}
              <Link prefetch={false} href="/random-team-generator" className={linkClass}>
                random team generator
              </Link>{" "}
              to shuffle players fairly.
            </li>
            <li>
              <strong>Face-off for control:</strong> Read the survey question aloud. One player from each team buzzes
              in; the higher-ranking answer wins control of the board (or chooses to pass).
            </li>
            <li>
              <strong>Flip answers &amp; count strikes:</strong> Click each numbered tile to reveal matching answers and
              grow the center Round Bank. Press <em>+ Strike (X)</em> for wrong guesses.
            </li>
            <li>
              <strong>Steal &amp; award the bank:</strong> At 3 strikes, let the opposing team huddle for one steal
              guess. Click <em>Award Team A</em> or <em>Award Team B</em>, then press <em>Next Round</em>!
            </li>
          </ol>

          <SectionTitle>Quick scoring &amp; round multiplier guide</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Round</th>
                  <th className="py-2 pr-3">Multiplier</th>
                  <th className="py-2">Host tip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">Rounds 1 &amp; 2 (Single)</td>
                  <td className="py-2 pr-3 text-[var(--neon-cyan)] font-semibold">1× points</td>
                  <td className="py-2">Warm up both teams with 6–7 answer boards from Classic Party or Food decks.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">Round 3 (Double)</td>
                  <td className="py-2 pr-3 text-[var(--neon-cyan)] font-semibold">2× points</td>
                  <td className="py-2">Toggle 2× in the center bank so trailing teams can swing the lead.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">Round 4 (Triple / Finale)</td>
                  <td className="py-2 pr-3 text-[var(--neon-cyan)] font-semibold">3× points</td>
                  <td className="py-2">First team to 300+ points wins — or use a custom inside-joke round for the finale!</td>
                </tr>
              </tbody>
            </table>
          </div>

          <SectionTitle>Built-in party question decks ({TOTAL_FEUD_ROUNDS} rounds)</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Deck</th>
                  <th className="py-2 pr-3">Rounds</th>
                  <th className="py-2">Best for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {FEUD_CATEGORIES.map((cat) => (
                  <tr key={cat.id}>
                    <td className="py-2 pr-3 font-medium text-[var(--text-primary)] whitespace-nowrap">
                      {cat.emoji} {cat.label}
                    </td>
                    <td className="py-2 pr-3 tabular-nums">
                      {FEUD_ROUNDS.filter((r) => r.category === cat.id).length}
                    </td>
                    <td className="py-2">{cat.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>More game-night host tools</SectionTitle>
          <p>
            Planning a full party rotation? Follow up with our{" "}
            <Link prefetch={false} href="/scattergories-list-generator" className={linkClass}>
              Scattergories list generator
            </Link>
            , pick who goes first with the{" "}
            <Link prefetch={false} href="/wheel-of-names" className={linkClass}>
              Wheel of Names
            </Link>
            , warm up the room with{" "}
            <Link prefetch={false} href="/question-of-the-day" className={linkClass}>
              Question of the Day
            </Link>
            , or jump into{" "}
            <Link prefetch={false} href="/trivia-questions" className={linkClass}>
              Trivia Questions
            </Link>{" "}
            and{" "}
            <Link prefetch={false} href="/charades" className={linkClass}>
              Charades
            </Link>
            , or pass one phone around for{" "}
            <Link prefetch={false} href="/imposter-game" className={linkClass}>
              Imposter Word Game
            </Link>{" "}
            and{" "}
            <Link prefetch={false} href="/wavelength-game" className={linkClass}>
              Wavelength Spectrum Game
            </Link>
            .
          </p>
        </>
      }
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 mb-3 text-center">
        <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
          Host quick-start: pick one of {TOTAL_FEUD_ROUNDS} built-in party rounds or click <strong>Create Custom Round</strong> to add your own survey prompt, then share this tab on a TV or Zoom call. Click numbered tiles to flip answers, tap <strong>+ Strike (X)</strong> for wrong guesses, and award the round bank straight to Team A or Team B.
        </p>
      </div>
      <FamilyFeudGameMaker />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-4 print:hidden">
        <p className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <b className="text-[var(--text-secondary)]">Unofficial fan-made party game tool.</b> Free survey-style host
          board for family game nights, classrooms and office socials. Not affiliated with or endorsed by Fremantle or
          Family Feud.
        </p>
      </div>
    </GeneratorPageShell>
  );
}

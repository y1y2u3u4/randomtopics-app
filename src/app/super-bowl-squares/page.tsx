import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import { BlankSquares } from "@/components/generators/PartyPrint";
import SquaresPool from "@/components/generators/SquaresPool";
import SquaresGrid from "@/components/generators/SquaresGrid";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import { payoutSplit, winners } from "@/lib/squares";
import { SQUARES_EXAMPLES } from "@/data/squaresExamples";

const PATH = "/super-bowl-squares";
const TITLE = "Super Bowl Squares Pool — Free Board Maker, No Sign-Up";
const DESCRIPTION = "Free Super Bowl squares maker: share one link, everyone claims their own squares, numbers draw at random and quarter winners light up. No sign-up.";

const SOCIAL = generatorSocial({ card: "random-team-generator", title: TITLE, description: DESCRIPTION, alt: "Super Bowl squares pool board" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["super bowl squares", "super bowl squares template", "football squares", "super bowl squares generator", "super bowl pool", "super bowl squares online", "football squares pool", "super bowl box pool", "how do super bowl squares work", "printable super bowl squares"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How do Super Bowl squares work?",
    answer: "A 10×10 grid has one team across the top and the other down the side. People put their names in the 100 squares, then the numbers 0–9 are drawn at random for each row and column. At the end of each quarter, the square where the last digit of each team's score meets wins. A 17–14 score pays the square at 7 (top team) and 4 (side team).",
  },
  {
    question: "Is this Super Bowl squares maker really free?",
    answer: "Yes. Making a board, sharing it, drawing the numbers, entering scores and printing are free, with no account for you or your players. There is no cap on how many people join.",
  },
  {
    question: "How do my coworkers pick their squares?",
    answer: "Create the board and send the share link in your group chat or email. Each person types their name once and taps the open squares they want. Everyone sees new names within about 15 seconds, and two people can never get the same square.",
  },
  {
    question: "When should I draw the numbers?",
    answer: "After every square is taken, usually the day before the game or at kickoff. Drawing after the board is full keeps it fair: nobody knows which numbers they'll get when they pick. If a few squares are still open, fill them with \"House\" in one tap first.",
  },
  {
    question: "Does the site collect or pay out the money?",
    answer: "No. This tool only keeps the board. Any money is between you and your group. You can write a price per square so the board shows the pot and each quarter's payout, and mark who has paid.",
  },
  {
    question: "Is a Super Bowl squares pool legal?",
    answer: "It depends on where you live and on your workplace's rules. Pools played for fun or where the organizer keeps nothing are allowed in many places, but some states restrict pools with money. Check your state law and company policy before collecting money.",
  },
  {
    question: "Can I print a blank grid without making a board?",
    answer: "Yes. Choose Print 100, Print 50 or Print 25 above. The sheet has space for team names, digits and four winners. Choose Save as PDF in the print dialog to keep a copy.",
  },
  {
    question: "How do 25-square and 50-square boards work?",
    answer: "On a 5×5 sheet, give each row and each column two digits. On a 10×5 sheet, give each column one digit and each row two. Each digit appears once per axis, so every score still points to exactly one box.",
  },
  {
    question: "How many squares does each player get?",
    answer: "Divide the boxes evenly. With ten people on a 50-square sheet, each gets five. If there are leftovers, take turns choosing extras or label the spare boxes House before drawing digits.",
  },
  {
    question: "Do you count overtime?",
    answer: "Agree before kickoff. To play with the Final box, wait for the game to finish, including overtime. If you prefer four regulation quarters, record the score at the end of the fourth instead.",
  },
  {
    question: "Can the same square win twice?",
    answer: "Yes. A 7–3 first quarter and a 17–13 halftime both point to column 7 and row 3. Keep the digits in place all game.",
  },
  {
    question: "What if a quarter's winning square is empty?",
    answer: "Decide this before the game. Common rules: the prize rolls over to the next quarter, or it goes to the square's \"House\" owner. Filling open squares before the draw avoids the problem.",
  },
  {
    question: "Can I use it for other football games?",
    answer: "Yes. Rename the teams and the pool to run squares for any NFL, college football or playoff game. The board works the same way.",
  },
];

const Q_SHORT = ["Q1", "Halftime", "Q3", "Final"];

export default function SuperBowlSquaresPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Super Bowl Squares"
      heading={["Super Bowl", "Squares"]}
      intro="Make a free Super Bowl squares pool in a minute. Share one link, everyone claims their own squares, draw the numbers at random and see who wins each quarter. No sign-up for anyone."
      description={DESCRIPTION}
      updated="2026-12-07"
      faq={FAQ}
      compactHeroOnMobile
      hero={{ src: "/generators/hero/super-bowl-squares.webp", alt: "A hand-filled Super Bowl squares sheet with names in a 10 by 10 grid, a football and a bowl of chips" }}
      inShort={
        <>
          Super Bowl squares is a 100-square pool: names go in a 10×10 grid, the digits 0–9 are drawn at random for each team, and the square
          matching the last digit of each team&apos;s score wins at the end of every quarter. This free board maker gives you one share link where
          people claim their own squares, a private organizer link to lock the board and draw the numbers, and quarter winners that light up as you
          enter the score. No accounts, no app, and the site never handles money.
        </>
      }
      related={[
        { href: "/march-madness-bracket-generator", label: "2027 March Madness bracket generator" },
        { href: "/super-bowl-prop-bets", label: "Super Bowl Prop Bets Sheet" },
        { href: "/super-bowl-bingo", label: "Super Bowl Bingo" },
        { href: "/bracket-maker", label: "Bracket maker" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/trivia-questions", label: "Trivia questions" },
      ]}
      content={
        <>
          <SectionTitle>How to run a squares pool with this board</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li><strong>Create</strong> the board: pool name, the two teams, price per square (optional), a limit per person and the payout split.</li>
            <li><strong>Share</strong> the link. Players type their name and tap open squares. You can also claim squares for people who send you their picks.</li>
            <li><strong>Lock and draw</strong> when the board is full. The numbers 0–9 are shuffled for each team, and everyone sees the same draw.</li>
            <li><strong>Enter the score</strong> after each quarter. The winning square lights up, with its payout if you set a price.</li>
            <li><strong>Print</strong> or save a PDF to hang by the TV, or keep the link open on a phone.</li>
          </ol>

          <SectionTitle>Super Bowl squares rules</SectionTitle>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Put one team across the top and the other down the side. Use the 100-square online board or print a sheet for your group.</li>
            <li>Take turns writing names in empty boxes or send the board link so everyone can tap their picks. Agree on a limit per person before anyone chooses.</li>
            <li>Once names are in, lock and draw online. On paper, shuffle slips numbered 0–9 for the columns, then shuffle again for the rows. Give each position on a five-box side two slips.</li>
            <li>At the end of each quarter, read the running totals on the scoreboard. Find the top team’s last digit across and the side team’s last digit down. The name where they meet wins that round.</li>
          </ol>
          <SectionTitle>Which square wins each quarter?</SectionTitle>
          <p>Suppose the top team leads 14–10 at halftime and adds a field goal in the third. Use 17–10 for Q3, even though only three points were scored that quarter.</p>
          <table className="w-full text-left">
            <thead><tr><th>Checkpoint</th><th>Score</th><th>Column</th><th>Row</th></tr></thead>
            <tbody>{[[7, 3], [14, 10], [17, 10], [24, 20]].map(([top, side], i) => (
              <tr key={i}><td>{Q_SHORT[i]}</td><td>{top}–{side}</td><td>{top % 10}</td><td>{side % 10}</td></tr>
            ))}</tbody>
          </table>

          <SectionTitle>Three finished pools: setup in, board out</SectionTitle>
          <p>
            These are real boards from this tool with made-up names, filled, drawn and scored by the same rules. Press &quot;See a finished pool&quot; above to open
            one and try entering a different score.
          </p>
          {SQUARES_EXAMPLES.map((ex) => {
            const pot = Number(ex.board.price.replace(/\D/g, "")) * ex.board.squares.filter(Boolean).length;
            const split = payoutSplit(ex.board, pot);
            return (
              <figure key={ex.title} className="my-6 rounded-2xl border border-white/10 overflow-hidden not-prose">
                <figcaption className="border-b border-white/10 bg-[var(--bg-secondary)] px-4 py-3 text-sm">
                  <b className="text-[var(--text-primary)]">{ex.title}</b>
                  <div className="mt-1 text-xs text-[var(--text-muted)]">Setup: {ex.setup}</div>
                </figcaption>
                <div className="p-3 sm:p-4">
                  <SquaresGrid board={ex.board} compact />
                  <ul className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {winners(ex.board).map((w, i) => {
                      const s = ex.board.scores[i];
                      return (
                        <li key={w.label} className="rounded-lg border border-white/10 px-2 py-1.5">
                          <span className="text-[var(--text-muted)]">{Q_SHORT[i]} {s ? `${s.home}–${s.away}` : ""}</span>
                          <div className="font-semibold text-[var(--text-primary)]">{w.name ?? "—"} · ${split[i]}</div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </figure>
            );
          })}

          <SectionTitle>Popular payout splits</SectionTitle>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--text-muted)]"><th className="py-1">Split</th><th>Q1</th><th>Half</th><th>Q3</th><th>Final</th><th>Good for</th></tr>
            </thead>
            <tbody>
              <tr><td className="py-1">Even</td><td>25%</td><td>25%</td><td>25%</td><td>25%</td><td>Families, small pools</td></tr>
              <tr><td className="py-1">Final-heavy</td><td>20%</td><td>20%</td><td>20%</td><td>40%</td><td>Office pools</td></tr>
              <tr><td className="py-1">Big final</td><td>10%</td><td>20%</td><td>10%</td><td>60%</td><td>Fundraisers, $10+ squares</td></tr>
            </tbody>
          </table>
          <p>With 100 squares at $5, the pot is $500: a 20/20/20/40 split pays $100 for each of the first three quarters and $200 for the final score.</p>

          <SectionTitle>Which numbers are best?</SectionTitle>
          <p>
            Scores ending in 0, 3, 4 and 7 come up most in football because touchdowns with extra points (7) and field goals (3) dominate. Squares like 0–0,
            7–0, 0–7, 3–0 and 7–4 win more often than 2–2 or 5–5. That&apos;s why the numbers are drawn only after the board is full: everyone picks
            blind, and the draw decides who gets the good ones.
          </p>

          <SectionTitle>More for game day</SectionTitle>
          <p>
            Running a party? Pick who brings what with the <Link prefetch={false} href="/wheel-of-names" className={linkClass}>wheel of names</Link>, split
            the room into teams with the <Link prefetch={false} href="/random-team-generator" className={linkClass}>random team generator</Link>, or set up a
            halftime quiz from the <Link prefetch={false} href="/trivia-questions" className={linkClass}>trivia questions</Link>.
          </p>
        </>
      }
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <BlankSquares />
        <SquaresPool />
        <p className="mt-4 rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <b className="text-[var(--text-secondary)]">For fun among friends.</b> This tool only keeps the board: it never collects, holds or pays
          out money, and nothing here is betting advice. Pools played for money may be restricted where you live or at your workplace; check your
          state law and company rules first. Not affiliated with or endorsed by the NFL or the Super Bowl.
        </p>
      </div>
    </GeneratorPageShell>
  );
}

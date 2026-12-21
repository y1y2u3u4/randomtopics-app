/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CoinFlip3D from "@/components/generators/CoinFlip3D";
import { STREAK_PROBABILITY_TABLE } from "@/lib/generators/coinFlip";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/coin-flip";
const UPDATED = "2026-12-21";
// Old title (rollback, 2026-12-16 #1586, 51 chars): "Flip a Coin Online — Fair 3D Coin Flipper (50/50)"
// Old desc  (rollback, 2026-12-16 #1586, 136 chars): "Flip a fair 3D coin online with 50/50 Web Crypto odds. Play Best of 3/5/7, batch flip 10–100 coins, or set custom heads & tails choices."
// Old title (rollback, 2026-12-16 #1625 Wave-5, 54 chars): "Flip a Coin — Free Online 3D Coin Toss (Heads or Tails)"
// Old desc  (rollback, 2026-12-16 #1625 Wave-5, 143 chars): "Toss a coin online: instant 50/50 fair coin flip (heads or tails) with Best of 3/5/7 & multi-coin toss. Free, no popup ads on mobile & desktop."
// Old title (rollback, 2026-12-17 #1644 Wave-8, 55 chars): "Toss a Coin Online: Free 3D Heads or Tails Flip (50/50)"
// Old desc  (rollback, 2026-12-17 #1644 Wave-8, 147 chars): "Toss a coin online with a fair 50/50 3D heads or tails flip. Click or press Spacebar for Single, Best of 3/5/7 & 10–100 multi-toss. Free, no login."
// Old title (rollback, 2026-12-17 #1644 Wave-8b, 53 chars): "Toss a Coin: Free 1-Click Heads or Tails Flip (50/50)"
// Old desc  (rollback, 2026-12-17 #1644 Wave-8b, 142 chars): "Toss a coin online in 1 click: free instant 50/50 heads or tails flip. Press Spacebar for Single, Best of 3/5/7 & 10–100 multi-toss. No signup."
// Old title (rollback, 2026-12-17 #1702 Wave-14, 55 chars): "Flip a Coin / Toss a Coin — Heads or Tails (Fair 50/50)"
// Old desc  (rollback, 2026-12-17 #1702 Wave-14, 143 chars): "Flip a coin or toss a coin: instant fair 50/50 heads or tails flip (heads and tails). Spacebar, Best of 3/5/7 & 10–100 multi-toss. No signup."
// Old title (rollback, 2026-12-18 #1737 Wave-18, 54 chars): "Flip a Coin — Free 3D Heads or Tails Toss (Fair 50/50)"
// Old desc  (rollback, 2026-12-18 #1737 Wave-18, 145 chars): "Flip a coin or toss a coin for instant fair 50/50 heads or tails—3D spin, Spacebar, Best of 3/5/7, 10–100 multi-toss & custom choices. No signup."
// Old title (rollback, 2026-12-18 #1754 Wave-22, 58 chars): "Heads or Tails Coin Flip — Instant 50/50 Virtual Coin Toss"
// Old desc  (rollback, 2026-12-18 #1754 Wave-22, 144 chars): "Toss a coin or flip a coin: instant 50/50 heads or tails flip (heads and tails)—3D spin, Spacebar, Best of 3/5/7 & 10–100 multi-toss. No signup."
// Old title (rollback, 2026-12-19 #1796 Wave-31, 56 chars): "Toss a Coin: Instant 50/50 Heads or Tails Flip (Free 3D)"
// Old desc  (rollback, 2026-12-19 #1796 Wave-31, 142 chars): "Toss a coin in 1 click: fair 50/50 3D heads or tails flip (heads and tails) with Spacebar, Best of 3/5/7 & 10–100 multi-toss. Free, no signup."
// Old title (rollback, 2026-12-19 #1814 Wave-33, 55 chars): "Toss a Coin: Instant 50/50 Heads or Tails Flip (1 or 2)"
// Old desc  (rollback, 2026-12-19 #1814 Wave-33, 147 chars): "Toss a coin or pick 1 or 2 in 1 click: fair 50/50 3D heads or tails flip (heads and tails), Spacebar, Best of 3/5/7 & 10–100 multi-toss. No signup."
// Old title (rollback, 2026-12-19 #1846 Wave-36, 56 chars): "Toss a Coin: Instant 50/50 Heads or Tails Flip (1-Click)"
// Old desc  (rollback, 2026-12-19 #1846 Wave-36, 145 chars): "Toss a coin or flip a coin in 1 click: free fair 50/50 3D heads or tails flip with Spacebar, Best of 3/5/7, 10–100 multi-toss & sound. No login."
// Old title (rollback, 2026-12-20 pre-Wave-45, 55 chars): "Coin Flip & Toss a Coin: 50/50 Heads or Tails (1-Click)"
// Old desc  (rollback, 2026-12-20 pre-Wave-45, 143 chars): "Free 1-click coin flip & toss a coin online: instant 50/50 3D heads or tails with Spacebar, Best of 3/5/7, 10–100 multi-toss & sound. No login."
// Old title (rollback, 2026-12-21 Wave-45 #1930, 55 chars): "Toss a Coin Online: Free 50/50 Heads or Tails Coin Flip"
// Old desc  (rollback, 2026-12-21 Wave-45 #1930, 140 chars): "Toss a coin online with a free 1-click coin flip: fair 50/50 3D heads or tails, Spacebar, Best of 3/5/7, 10–100 multi-toss & sound. No login."
const TITLE = "Toss a Coin: 3D Heads or Tails Coin Flip (50/50 & 100x)";
const DESCRIPTION =
  "Toss a coin online with a 1-click 3D coin flip: fair 50/50 heads or tails, Spacebar, Best of 3/5/7, 10–100 multi-toss & custom labels. No login.";

const SOCIAL = generatorSocial({
  card: "flip-a-coin",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Toss a Coin Online: Free 3D Heads or Tails Coin Flip (50/50) with Web Crypto odds, Best of 3/5/7, and 10–100 multi-toss",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "toss a coin",
    "toss a coin online",
    "heads or tails",
    "heads or tails flip",
    "heads and tails",
    "1 or 2",
    "1 or 2 coin flip",
    "pick 1 or 2",
    "coin flip",
    "flip a coin",
    "online coin toss",
    "flip a coin online",
    "fair 50/50 coin flip",
    "instant heads or tails",
    "3d coin flip",
    "virtual coin flip",
    "heads or tails coin flip",
    "custom coin flip decision maker",
    "flip a coin 100 times",
    "best of 3 coin flip",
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

const MODE_GUIDE = [
  {
    mode: "Single Flip",
    bestFor: "Instant 50/50 tie-breakers, kickoff calls, and quick yes/no choices",
    highlights: "Click coin or press Spacebar, 3D metallic animation + clink audio",
  },
  {
    mode: "Best of 3 / 5 / 7",
    bestFor: "Settling bigger bets, board game turns, or friendly rivalries",
    highlights: "Live scoreboard (first to 2, 3, or 4), round markers & winner banner",
  },
  {
    mode: "Multi-Flip (10 / 50 / 100)",
    bestFor: "Classroom probability experiments & Law of Large Numbers demos",
    highlights: "One-click batch draw with live Heads/Tails distribution bar & dot map",
  },
  {
    mode: "Custom Decision Mode",
    bestFor: "Everyday two-option dilemmas (Order Pizza vs Cook at Home)",
    highlights: "Custom labels rendered directly on both coin faces, stats & share text",
  },
] as const;

const FAQ = [
  {
    question: "How fair is an online coin toss?",
    answer:
      "This online coin toss is strictly 50/50 fair. Every flip draws a uniform 32-bit integer from your browser's cryptographic random generator (window.crypto.getRandomValues) and checks its least-significant bit. Because 2³² is an exact multiple of 2, Heads and Tails each have an exact 50.0% probability with zero modulo bias, and every toss is completely independent of previous results.",
  },
  {
    question: "What is the heads or tails probability on each coin flip?",
    answer:
      "The heads or tails probability is always exactly 50% (1/2) per flip, regardless of what landed before—prior Tails never make Heads 'due' next. For consecutive streaks, the probability of flipping n heads (or tails) in a row is (1/2)ⁿ: 25% for 2 in a row, 12.5% for 3, 3.13% for 5 (1 in 32), and 0.10% for 10 in a row (1 in 1,024).",
  },
  {
    question: "Can I flip multiple coins or play Best of 3/5/7?",
    answer:
      "Yes. Open the 'Multi-Flip' tab to toss 10, 50, or 100 coins at once in a single Web Crypto batch with a live Heads-vs-Tails distribution bar, exact percentages, and individual flip tokens. Or switch to 'Best of 3 / 5 / 7' to play a head-to-head series where the first side to 2, 3, or 4 wins clinches the match on a live scoreboard.",
  },
  {
    question: "How do I turn the coin flip into a custom two-option decision maker?",
    answer:
      "Click 'Customize Heads / Tails' or choose the 'Custom Decision' coin style. Type any two choices—such as 'Order Pizza' and 'Cook at Home'—or tap a quick preset. Your custom labels appear directly on the 3D coin faces, scoreboard, live stats, and Copy Result summary.",
  },
  {
    question: "Is a digital coin toss fairer than flipping a real physical coin?",
    answer:
      "Slightly yes. A famous large-scale physics study of more than 350,000 real human coin tosses confirmed Persi Diaconis's model: physical coins tend to land on whichever side started face-up about 50.8% of the time due to tiny wobble (precession). A Web Crypto digital flip has no starting orientation, eliminating that ~0.8% bias.",
  },
  {
    question: "Can I toss a coin with the keyboard or mute the metallic sound?",
    answer:
      "Yes. Press the Spacebar anywhere outside text inputs to flip immediately on desktop, or tap the 3D coin or Flip button on mobile with zero popup ads. You can toggle the synthesized Web Audio metallic coin clink on or off anytime with the Sound button in the top-right corner.",
  },
  {
    question: "Can I flip a coin or toss heads and tails instantly with no signup?",
    answer:
      "Yes. Click the 3D coin or press Spacebar for an instant fair 50/50 heads or tails flip (heads and tails) on desktop or mobile—powered locally by Web Crypto with Single, Best of 3/5/7, and 10–100 multi-toss modes and no signup required.",
  },
  {
    question: "How do I play Heads or Tails online with a fair 50/50 coin toss?",
    answer:
      "Click the 3D coin or press Spacebar to flip Heads or Tails instantly with exact 50/50 Web Crypto odds—switch between Single Flip, Best of 3/5/7 scoreboard matches, 10–100 multi-coin tosses, or custom two-option labels free with no signup.",
  },
  {
    question: "How does this instant 50/50 virtual coin toss work for Heads or Tails?",
    answer:
      "Every Heads or Tails coin flip (heads and tails) runs a local browser Web Crypto draw (window.crypto.getRandomValues) so you can toss a coin or flip a coin with an exact 50/50 split—zero lag, zero signup, plus Spacebar flip, Best of 3/5/7, and 10–100 multi-toss.",
  },
  {
    question: "How do I toss a coin online for a fair 50/50 heads or tails flip?",
    answer:
      "Click the 3D coin or press Spacebar to toss a coin online right away—every heads or tails flip uses local Web Crypto (window.crypto.getRandomValues) for an exact 50/50 split. Switch between Single Flip, Best of 3/5/7, 10–100 multi-toss, or custom two-choice labels completely free with no signup.",
  },
  {
    question: "Can I use this heads or tails flip to pick 1 or 2?",
    answer:
      "Yes. Use any 50/50 heads or tails flip as an instant 1 or 2 picker (Heads = 1, Tails = 2), or click Customize Heads / Tails to put \"1\" and \"2\" directly on the 3D coin faces. You can also open our dedicated 1 or 2 generator—all free with no login.",
  },
];

export default function CoinFlipPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Toss a Coin Online — Heads or Tails Coin Flip"
      heading={["Toss a Coin Online:", "Free 3D Heads or Tails Coin Flip (50/50)"]}
      intro="Click the 3D coin or press Spacebar to toss a coin right now for an exact 50/50 heads or tails result—plus Best of 3/5/7 matches, 10–100 multi-flips, and custom two-choice labels. Free, no login."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          <strong>Coin flip</strong>, <strong>heads or tails flip</strong> &amp;{" "}
          <strong>1 or 2</strong> toss: click the 3D coin or press{" "}
          <strong>Spacebar</strong> for an instant fair 50/50{" "}
          <strong>heads or tails</strong> virtual coin toss (heads and tails)—powered locally by <code>window.crypto.getRandomValues</code>. Choose{" "}
          <strong>Classic Gold</strong>, <strong>Silver Quarter</strong>, or{" "}
          <strong>Custom Decision</strong> (edit Heads &amp; Tails into any two
          choices like <em>Order Pizza</em> vs <em>Cook at Home</em>), play{" "}
          <strong>Single Flip</strong>, <strong>Best of 3 / 5 / 7</strong>, or{" "}
          <strong>Multi-Flip (10 / 50 / 100)</strong>, and track live Heads/Tails
          percentages, streaks, and your last 50 flips with optional metallic
          sound—free, instant, and no signup.
        </>
      }
      related={[
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/stopwatch", label: "Online Stopwatch" },
        { href: "/dice-roller", label: "Dice Roller" },
        { href: "/flip-a-coin", label: "Flip a Coin (1–10 Coins)" },
        { href: "/heads-or-tails", label: "Heads or Tails" },
        { href: "/toss-a-coin", label: "Toss a Coin (Cricket)" },
        { href: "/1-or-2", label: "Pick 1 or 2 Generator" },
        { href: "/number-randomizer", label: "Random Number Picker" },
        { href: "/decision-maker", label: "Decision Maker" },
        { href: "/yes-or-no-wheel", label: "Yes or No Wheel" },
        { href: "/magic-8-ball", label: "Magic 8 Ball" },
        { href: "/spin-the-wheel", label: "Spin the Wheel" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Coin flip streak probability table (2 to 10 heads in a row)
          </SectionTitle>
          <p>
            Every coin flip is statistically independent, meaning past Tails do
            not make Heads &ldquo;due&rdquo; on the next toss (the{" "}
            <strong>gambler&rsquo;s fallacy</strong>). The chance of landing
            consecutive Heads in <em>n</em> straight flips is always{" "}
            <code>(1/2)ⁿ</code>:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-coin-streak-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Consecutive Heads</th>
                  <th className="py-2 pr-3">Exact Fraction</th>
                  <th className="py-2 pr-3">Probability</th>
                  <th className="py-2 pr-3">Odds</th>
                  <th className="py-2">What to Expect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STREAK_PROBABILITY_TABLE.map((row) => (
                  <tr key={row.consecutive}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.consecutive} in a row
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.fraction}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold tabular-nums whitespace-nowrap">
                      {row.probabilityPct}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums whitespace-nowrap">
                      {row.oneIn}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            4 ways to use this 3D coin flip decision maker
          </SectionTitle>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-coin-modes-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Mode</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2">Built-In Features</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {MODE_GUIDE.map((row) => (
                  <tr key={row.mode}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.mode}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">
                      {row.bestFor}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.highlights}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Why a Web Crypto coin flip is fairer than a physical coin
          </SectionTitle>
          <p>
            Mathematician Persi Diaconis predicted—and an international team
            tossing <strong>350,757 real coins</strong> confirmed—that a real
            flipped coin wobbles slightly off-axis and lands on the same face it
            started on roughly <strong>50.8%</strong> of the time. Our 3D coin
            flipper determines every outcome from your device&rsquo;s hardware
            entropy via <code>window.crypto.getRandomValues</code> before the
            spin animation plays, delivering a pure 50.0% / 50.0% split on every
            single toss.
          </p>

          <SectionTitle>More instant decision &amp; randomizer tools</SectionTitle>
          <p>
            Need a six-sided or polyhedral roll for board games and tabletop
            RPGs? Try the{" "}
            <a href="/dice-roller" className={linkClass}>
              Dice Roller
            </a>
            . Prefer our classic multi-coin table or cricket call mode? Visit{" "}
            <a href="/flip-a-coin" className={linkClass}>
              Flip a Coin (1–10 coins)
            </a>
            ,{" "}
            <a href="/heads-or-tails" className={linkClass}>
              Heads or Tails
            </a>
            , or{" "}
            <a href="/toss-a-coin" className={linkClass}>
              Toss a Coin
            </a>
            . Deciding between three or more options? Try{" "}
            <a href="/1-or-2" className={linkClass}>
              Pick 1 or 2
            </a>
            ,{" "}
            <a href="/number-randomizer" className={linkClass}>
              Random Number Picker
            </a>
            ,{" "}
            <a href="/magic-8-ball" className={linkClass}>
              Magic 8 Ball
            </a>
            ,{" "}
            <a href="/decision-maker" className={linkClass}>
              Decision Maker
            </a>
            ,{" "}
            <a href="/yes-or-no-wheel" className={linkClass}>
              Yes or No Wheel
            </a>
            ,{" "}
            <a href="/spin-the-wheel" className={linkClass}>
              Spin the Wheel
            </a>
            , or{" "}
            <a href="/wheel-of-names" className={linkClass}>
              Wheel of Names
            </a>
            , time rounds with our{" "}
            <a href="/countdown-timer" className={linkClass}>
              Online Countdown Timer
            </a>{" "}
            or track split laps with our{" "}
            <a href="/stopwatch" className={linkClass}>
              Online Stopwatch
            </a>
            , or browse every free randomizer on the{" "}
            <a href="/" className={linkClass}>
              Random Topics
            </a>{" "}
            homepage.
          </p>
        </>
      }
    >
      <CoinFlip3D />
    </GeneratorPageShell>
  );
}

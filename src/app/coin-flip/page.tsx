import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CoinFlip3D from "@/components/generators/CoinFlip3D";
import { STREAK_PROBABILITY_TABLE } from "@/lib/generators/coinFlip";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/coin-flip";
const UPDATED = "2026-12-13";
const TITLE = "Flip a Coin Online — Fair 3D Coin Flipper (50/50)";
const DESCRIPTION =
  "Flip a fair 3D coin online with 50/50 Web Crypto odds. Play Best of 3/5/7, batch flip 10–100 coins, or set custom heads & tails choices.";

const SOCIAL = generatorSocial({
  card: "flip-a-coin",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Flip a Coin Online — 3D metallic coin flipper with 50/50 Web Crypto odds, Best of 3/5/7, Multi-Flip 10–100, and custom two-choice labels",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "coin flip",
    "flip a coin",
    "flip a coin online",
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
    question: "Is this 3D online coin flip strictly 50/50 fair?",
    answer:
      "Yes. Every flip draws a uniform 32-bit integer from your browser's cryptographic random generator (window.crypto.getRandomValues) and checks its least-significant bit. Because 2³² is an exact multiple of 2, Heads and Tails each have an exact 50.0% probability with zero modulo bias, and every flip is completely independent of previous results.",
  },
  {
    question: "How do I turn the coin flip into a custom two-option decision maker?",
    answer:
      "Click 'Customize Heads / Tails' or choose the 'Custom Decision' coin style. Type any two choices—such as 'Order Pizza' and 'Cook at Home'—or tap a quick preset. Your custom labels appear directly on the 3D coin faces, scoreboard, live stats, and Copy Result summary.",
  },
  {
    question: "How does Best of 3, Best of 5, or Best of 7 work?",
    answer:
      "Switch to the 'Best of 3 / 5 / 7' tab and select your series length. The first side to win a majority—2 wins in Best of 3, 3 wins in Best of 5, or 4 wins in Best of 7—clinches the series and triggers a winner banner. Click 'New Best of N' anytime to start a fresh match.",
  },
  {
    question: "Can I flip a coin 10, 50, or 100 times at once?",
    answer:
      "Yes. Open the 'Multi-Flip' tab, pick 10, 50, or 100 coins, and click Flip. All outcomes are generated in a single Web Crypto batch and displayed with a proportional Heads-vs-Tails bar, exact percentages, and individual flip tokens—ideal for statistics homework or testing streaks.",
  },
  {
    question: "What are the odds of flipping heads 5 or 10 times in a row?",
    answer:
      "Because flips are independent, the chance of flipping n consecutive heads is (1/2)ⁿ: 25% for 2 in a row, 12.5% for 3, 3.13% for 5 (1 in 32), and 0.10% for 10 in a row (1 in 1,024). Even so, streaks of 5 or 6 happen regularly inside a 100-flip session.",
  },
  {
    question: "Is a digital coin flip fairer than flipping a real physical coin?",
    answer:
      "Slightly yes. A famous large-scale physics study of more than 350,000 real human coin tosses confirmed Persi Diaconis's model: physical coins tend to land on whichever side started face-up about 50.8% of the time due to tiny wobble (precession). A Web Crypto digital flip has no starting orientation, eliminating that ~0.8% bias.",
  },
  {
    question: "Can I flip with the keyboard or mute the metallic sound?",
    answer:
      "Yes. Press the Spacebar anywhere outside text inputs to flip immediately, or click the 3D coin directly. You can toggle the synthesized Web Audio metallic coin clink on or off anytime with the Sound button in the top-right corner.",
  },
];

export default function CoinFlipPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Coin Flip"
      heading={["Flip a Coin", "Online"]}
      intro="Toss a fair 3D metallic coin powered by Web Crypto (50/50). Switch between Single Flip, Best of 3/5/7, Multi-Flip 10–100, or custom two-choice decision labels."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Click the 3D coin or press <strong>Spacebar</strong> to flip a fair
          50/50 coin locally in your browser using{" "}
          <code>window.crypto.getRandomValues</code>. Choose{" "}
          <strong>Classic Gold</strong>, <strong>Silver Quarter</strong>, or{" "}
          <strong>Custom Decision</strong> (edit Heads &amp; Tails into any two
          choices like <em>Order Pizza</em> vs <em>Cook at Home</em>), play{" "}
          <strong>Single Flip</strong>, <strong>Best of 3 / 5 / 7</strong>, or{" "}
          <strong>Multi-Flip (10 / 50 / 100)</strong>, and track live Heads/Tails
          percentages, streaks, and your last 50 flips with optional metallic
          sound—free, instant, and zero login.
        </>
      }
      related={[
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/stopwatch", label: "Online Stopwatch" },
        { href: "/dice-roller", label: "Dice Roller" },
        { href: "/flip-a-coin", label: "Flip a Coin (1–10 Coins)" },
        { href: "/heads-or-tails", label: "Heads or Tails" },
        { href: "/toss-a-coin", label: "Toss a Coin (Cricket)" },
        { href: "/decision-maker", label: "Decision Maker" },
        { href: "/yes-or-no-wheel", label: "Yes or No Wheel" },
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
            <Link prefetch={false} href="/dice-roller" className={linkClass}>
              Dice Roller
            </Link>
            . Prefer our classic multi-coin table or cricket call mode? Visit{" "}
            <Link prefetch={false} href="/flip-a-coin" className={linkClass}>
              Flip a Coin (1–10 coins)
            </Link>
            ,{" "}
            <Link prefetch={false} href="/heads-or-tails" className={linkClass}>
              Heads or Tails
            </Link>
            , or{" "}
            <Link prefetch={false} href="/toss-a-coin" className={linkClass}>
              Toss a Coin
            </Link>
            . Deciding between three or more options? Spin the{" "}
            <Link prefetch={false} href="/decision-maker" className={linkClass}>
              Decision Maker
            </Link>
            ,{" "}
            <Link prefetch={false} href="/yes-or-no-wheel" className={linkClass}>
              Yes or No Wheel
            </Link>
            , or{" "}
            <Link prefetch={false} href="/wheel-of-names" className={linkClass}>
              Wheel of Names
            </Link>
            , time rounds with our{" "}
            <Link prefetch={false} href="/countdown-timer" className={linkClass}>
              Online Countdown Timer
            </Link>{" "}
            or track split laps with our{" "}
            <Link prefetch={false} href="/stopwatch" className={linkClass}>
              Online Stopwatch
            </Link>
            , or browse every free randomizer on the{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>{" "}
            homepage.
          </p>
        </>
      }
    >
      <CoinFlip3D />
    </GeneratorPageShell>
  );
}

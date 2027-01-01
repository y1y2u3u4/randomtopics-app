/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import BingoCallerTool from "@/components/generators/BingoCallerTool";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/bingo-caller";
const UPDATED = "2027-01-01";
const TITLE = "Free Online Bingo Caller — 75 & 90 Ball, No Sign-Up";
const DESCRIPTION =
  "Free online bingo caller for 75-ball B-I-N-G-O, UK 90-ball & custom ranges. Tactile 3D cage, fullscreen flashboard, auto-call timer, voice & winner check.";

const SOCIAL = generatorSocial({
  card: "bingo-card-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free Online Bingo Caller — 75-ball B-I-N-G-O and 90-ball fullscreen flashboard with tactile 3D bingo cage",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "free online bingo caller",
    "online bingo caller",
    "bingo number generator",
    "75 ball bingo caller",
    "90 ball bingo caller",
    "bingo flashboard",
    "virtual bingo caller",
    "auto bingo caller with voice",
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
    question: "How does this free online bingo caller work?",
    answer:
      "Pick 75-Ball (classic US B-I-N-G-O), 90-Ball (UK bingo with optional traditional rhymes), or a Custom number range (anywhere from 1 to 200), then click Draw Next Ball or press Spacebar. Each draw picks a remaining number at random with zero repeats, spins the 3D bingo cage, lights up the Live Flashboard, and saves your session automatically in your browser.",
  },
  {
    question: "Can I display the bingo flashboard fullscreen on a TV or classroom projector?",
    answer:
      "Yes. Click Fullscreen Flashboard at the top of the board to open a high-contrast TV and projector layout showing the giant latest called ball, the last 5 called balls, and the full master grid. Press Spacebar to draw the next ball or Esc anytime to exit without losing your game.",
  },
  {
    question: "Does the bingo caller support automatic calling and voice announcements?",
    answer:
      "Yes. Turn on Auto-Call and adjust the pace slider anywhere from 3 to 15 seconds per ball, with instant Pause/Resume. Both the Web Audio chime and the built-in browser Web Speech voice announcer start muted by default so classrooms and living rooms stay silent until you toggle Sound or Voice on.",
  },
  {
    question: "How do I verify if a player actually has Bingo?",
    answer:
      "Use the Quick Winner Check helper right below the flashboard: type or paste the player's card numbers (such as 4, 19, 37, 52, 68 or B4 I19 N37 G52 O68), or simply tap each number directly on the Flashboard grid. The verifier instantly highlights which numbers were called and confirms whether it is a valid Bingo.",
  },
  {
    question: "What happens if I press Draw twice by mistake or refresh the tab?",
    answer:
      "Click Undo Last (or press Ctrl+Z / Cmd+Z) to put the most recent ball right back into the cage. Your mode, called numbers, pace setting, and game title are saved automatically to localStorage on your device, so refreshing the page restores your exact board with zero sign-up.",
  },
  {
    question: "Where can I print free bingo cards to play with this caller?",
    answer:
      "Use our main Bingo Card Generator hub (/bingo-card-generator) to build and print up to 500 unique 1–75 number cards or custom word cards for free—no account and no watermark. You can also export a clean, watermark-free 1080×1350 PNG summary of your called board right here when the round finishes.",
  },
];

const COMPARISON_ROWS: readonly [string, string, string][] = [
  ["Price & account", "100% Free · No sign-up", "Free basic mode; pro branding/audio tiers paid (checked Jan 2027)"],
  ["Game formats", "75-Ball (B-I-N-G-O), 90-Ball (UK rhymes) & Custom range (1–200)", "Often 75-ball only or separate pages per mode"],
  ["Fullscreen TV flashboard", "1-click Fullscreen mode + Spacebar draw + Esc exit", "Available on select callers"],
  ["Auto-call & Undo", "3s–15s pace slider + Pause/Resume + instant Undo + local save", "Basic timer; undo often missing"],
  ["Audio & voice announcer", "Muted-by-default Web Audio chime + browser Web Speech voice", "Auto-playing audio or limited voices"],
  ["Winner check & summary export", "Type or tap board to verify + watermark-free 1080×1350 PNG", "Manual board scan only"],
];

export default function BingoCallerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="WebApplication"
      name="Free Online Bingo Caller"
      heading={["Free Online", "Bingo Caller"]}
      compactHeroOnMobile
      intro="Call 75-ball B-I-N-G-O, UK 90-ball, or custom number ranges with a tactile 3D cage, fullscreen TV flashboard, 3s–15s auto-call, voice toggle, and instant winner check—no sign-up."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      inShort={
        <>
          This <strong>free online bingo caller</strong> runs <strong>75-Ball (B-I-N-G-O)</strong>,{" "}
          <strong>UK 90-Ball</strong> (with optional traditional callouts), and{" "}
          <strong>Custom number ranges (1–200)</strong> right in your browser with zero sign-up. It pairs a tactile{" "}
          <strong>3D bingo cage</strong> animation with a <strong>Fullscreen Flashboard</strong> (latest ball + last 5
          called + full master grid), a <strong>3s–15s Auto-Call slider</strong>, <strong>Spacebar draw</strong>,{" "}
          <strong>Undo Last</strong>, automatic <code>localStorage</code> recovery, muted-by-default{" "}
          <strong>Web Audio chime &amp; Web Speech voice announcer</strong>, a{" "}
          <strong>Quick Winner Check</strong> helper, and a watermark-free <strong>1080×1350 PNG</strong> summary card
          export. Need printable sheets first? Start at our main hub, the{" "}
          <a href="/bingo-card-generator" className={linkClass}>
            Bingo Card Generator
          </a>
          .
        </>
      }
      related={[
        { href: "/bingo-card-generator", label: "Main hub: Bingo Card Generator (printable cards & custom words)" },
        { href: "/2027-bingo-card", label: "2027 Bingo Card Template (New Year goals)" },
        { href: "/valentines-day-bingo", label: "Valentine's Day Bingo Cards" },
        { href: "/super-bowl-bingo", label: "Super Bowl Bingo" },
        { href: "/online-scoreboard", label: "Online Scoreboard (fullscreen 2–8 teams)" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/raffle-ticket-maker", label: "Raffle Ticket Maker" },
        { href: "/", label: "Random Topics Home" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>75-Ball vs. 90-Ball vs. Custom Range — Pick Your Format</SectionTitle>
          <p>
            Whether you are hosting family game night, a charity hall fundraiser, a senior center afternoon, or a
            classroom review game, switch modes in one tap without installing an app or creating an account:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>75-Ball Bingo (US Classic):</strong> Organizes numbers 1–75 across five color-coded{" "}
              <strong>B (1–15), I (16–30), N (31–45), G (46–60), and O (61–75)</strong> rows. Pair it with 1–75
              printable cards from our main{" "}
              <a href="/bingo-card-generator" className={linkClass}>
                Bingo Card Generator
              </a>
              .
            </li>
            <li>
              <strong>90-Ball Bingo (UK &amp; Commonwealth):</strong> Calls numbers 1–90 on a crisp 9×10 flashboard
              with toggleable classic British bingo nicknames (from <em>Kelly&apos;s Eye</em> #1 to{" "}
              <em>Top of the Shop</em> #90) for 1-Line, 2-Line, and Full House rounds.
            </li>
            <li>
              <strong>Custom Number Range (1–200):</strong> Running a fast 1–30 classroom drill, a 1–50 party raffle,
              or a 1–100 mega-board? Choose Custom Range, pick a preset or enter any start/end number, and call with
              zero repeats.
            </li>
          </ul>

          <SectionTitle>Pair Your Caller with Printable Cards &amp; Party Boards</SectionTitle>
          <p>
            Make hosting effortless by combining this live caller with our free zero-signup bingo &amp; party suite:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Print unique player sheets:</strong> Build up to 500 numbered 1–75 or custom word cards on our
              main hub, the{" "}
              <a href="/bingo-card-generator" className={linkClass}>
                Bingo Card Generator
              </a>
              .
            </li>
            <li>
              <strong>Themed seasonal &amp; watch-party bingo:</strong> Playing for a special occasion? Open our{" "}
              <a href="/2027-bingo-card" className={linkClass}>
                2027 Bingo Card Template
              </a>
              ,{" "}
              <a href="/valentines-day-bingo" className={linkClass}>
                Valentine&apos;s Day Bingo
              </a>
              , or{" "}
              <a href="/super-bowl-bingo" className={linkClass}>
                Super Bowl Bingo
              </a>{" "}
              boards.
            </li>
            <li>
              <strong>Track team tournament points:</strong> Running multi-round bingo nights or pub trivia between
              games? Keep live team scores on our{" "}
              <a href="/online-scoreboard" className={linkClass}>
                Online Scoreboard
              </a>
              .
            </li>
          </ul>

          <SectionTitle>Feature Comparison (Publicly Checked Jan 2027)</SectionTitle>
          <div className="overflow-x-auto">
            <table
              className="w-full text-xs sm:text-sm border-collapse text-left"
              data-bingo-caller-comparison-table="true"
            >
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Feature</th>
                  <th scope="col" className="py-2 pr-3 text-cyan-200">RandomTopics Bingo Caller</th>
                  <th scope="col" className="py-2">Typical Online Callers (Jan 2027)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {COMPARISON_ROWS.map(([feature, ours, theirs]) => (
                  <tr key={feature}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">{feature}</td>
                    <td className="py-2.5 pr-3 text-cyan-100">{ours}</td>
                    <td className="py-2.5 text-slate-300">{theirs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Host Tips &amp; Keyboard Shortcuts</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Spacebar:</strong> Draws the next ball from anywhere on the page or inside Fullscreen Flashboard
              mode.
            </li>
            <li>
              <strong>Ctrl+Z / Cmd+Z:</strong> Reverts the last call cleanly if you bumped the mouse or Spacebar
              twice.
            </li>
            <li>
              <strong>Esc:</strong> Exits Fullscreen Flashboard mode without clearing your called numbers.
            </li>
            <li>
              <strong>Tap-to-Verify Winner Check:</strong> When someone shouts &ldquo;Bingo!&rdquo;, tap their numbers
              right on the Flashboard or type them into Quick Winner Check to verify every ball in seconds—then export a
              clean, watermark-free <strong>1080×1350 PNG</strong> summary card for your group chat.
            </li>
          </ul>
        </div>
      }
    >
      <BingoCallerTool />
    </GeneratorPageShell>
  );
}

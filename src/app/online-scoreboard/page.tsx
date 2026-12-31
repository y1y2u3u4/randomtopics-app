/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import OnlineScoreboardTool from "@/components/generators/OnlineScoreboardTool";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/online-scoreboard";
const UPDATED = "2026-12-31";
const TITLE = "Online Scoreboard — Free, Fullscreen, No Signup Needed";
const DESCRIPTION =
  "Free online scoreboard for 2–8 teams with tactile flip digits, built-in countdown buzzer, fullscreen TV classroom mode, undo, local save & PNG export.";

const SOCIAL = generatorSocial({
  card: "classroom-timer",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Online Scoreboard — Free fullscreen flip-card scoreboard for 2 to 8 teams with countdown timer and buzzer, no sign-up needed",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "online scoreboard",
    "free online scoreboard",
    "fullscreen scoreboard",
    "classroom scoreboard",
    "digital scoreboard online",
    "scoreboard with timer",
    "trivia scoreboard",
    "sports scoreboard free",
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
    question: "How many teams or players can I track on this online scoreboard?",
    answer:
      "You can score 2 to 8 teams or individual players simultaneously. Two teams (Home vs. Away) are ready immediately when the page loads, and you can click Add Team to expand up to 8 custom-named, color-coded flip tiles.",
  },
  {
    question: "Does the scoreboard work in fullscreen mode on a classroom TV or projector?",
    answer:
      "Yes. Click the Fullscreen button in the top-right corner to launch a distraction-free, high-contrast giant display built for classroom whiteboards, gym monitors, pub trivia screens, and living-room TVs. Press Esc anytime to return to the editor.",
  },
  {
    question: "Will I lose our scores if I accidentally refresh the browser tab?",
    answer:
      "No. Every score change, team name, color selection, round number, and clock setting automatically saves to your browser's localStorage on your device. If you hit refresh, your exact match state comes right back—and nothing is uploaded to a server.",
  },
  {
    question: "How do the countdown clock and buzzer sound work?",
    answer:
      "Choose a 1-click preset (1:00, 2:00, 5:00, 10:00, or 12:00) or enter any custom MM:SS duration, then click Start. The clock uses timestamp calibration so it stays accurate even in background tabs. Audio starts muted by default—toggle Sound on in the top bar for tactile flip sounds and an arena buzzer horn at 00:00.",
  },
  {
    question: "Can I undo an accidental tap or add custom point values?",
    answer:
      "Yes. Click Undo (or press Ctrl+Z on Windows / Cmd+Z on Mac) to step back through up to 50 recent score, team, or round actions. Each team card includes −1, +1, +2, +3, and a customizable +Step button (default +5, editable from 1 to 100).",
  },
  {
    question: "Is this digital scoreboard completely free without watermarks or sign-up?",
    answer:
      "Yes—it is 100% free with no account, no subscription paywall, and no watermark blocking your screen. You can also export a clean 1080×1350 PNG final score card or copy a plain-text score summary for group chats in one click.",
  },
];

const COMPARISON_ROWS: readonly [string, string, string][] = [
  ["Price & sign-up", "100% Free · No sign-up", "Free tier with branding; paid plans from ~$14/mo (checked Dec 2026)"],
  ["Fullscreen TV / Classroom mode", "Included free (1 click + Esc)", "Branding removal & advanced layouts require paid tier"],
  ["Built-in countdown clock & buzzer", "Included free (presets + custom MM:SS, muted-by-default SFX)", "Available on supported boards"],
  ["Multi-team support", "2–8 color-coded flip tiles", "Multi-player & league boards"],
  ["Undo & local persistence", "50-step Undo (Ctrl/Cmd+Z) + automatic localStorage save", "Cloud account sync"],
  ["Final score card export", "1080×1350 PNG card + 1-click text summary", "Share link / embed"],
];

export default function OnlineScoreboardPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="WebApplication"
      name="Online Scoreboard"
      heading={["Online", "Scoreboard"]}
      compactHeroOnMobile
      intro="Free fullscreen flip-card scoreboard for 2–8 teams with a built-in countdown clock, Web Audio buzzer, instant Undo, and local auto-save—ready in one click with no sign-up."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      inShort={
        <>
          This <strong>free online scoreboard</strong> tracks <strong>2–8 teams or players</strong> with high-contrast split-flap{" "}
          <code>tabular-nums</code> digits, quick <code>+1 / +2 / +3 / −1</code> and custom step scoring, a{" "}
          <strong>Round / Period counter</strong>, <strong>50-step Undo</strong> (<code>Ctrl+Z</code> / <code>Cmd+Z</code>), a drift-free{" "}
          <strong>countdown clock &amp; buzzer</strong> (muted by default), <strong>Fullscreen TV &amp; Classroom Mode</strong>, automatic{" "}
          <code>localStorage</code> persistence, and 1-click <strong>1080×1350 PNG</strong> and plain-text score exports—100% browser-local with
          no sign-up.
        </>
      }
      related={[
        { href: "/", label: "Main page: Random Topic Generator" },
        { href: "/round-robin-generator", label: "Round Robin Generator (schedules & standings)" },
        { href: "/countdown-timer", label: "Online Countdown Timer (fullscreen & multi-timer)" },
        { href: "/random-team-generator", label: "Random Team Generator (balanced squads)" },
        { href: "/bracket-maker", label: "Bracket Maker (single & double elimination)" },
        { href: "/stopwatch", label: "Online Stopwatch (laps & CSV)" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>Built for Classrooms, Sports, Trivia Nights &amp; Tabletop Games</SectionTitle>
          <p>
            Whether you are projecting a <strong>classroom review game</strong> on an interactive whiteboard, keeping track of a pickup
            basketball or pickleball match, or hosting Friday pub trivia, you should not have to create an account or dismiss upgrade prompts
            mid-game. Open the board, tap any score tile to add a point, and switch into <strong>Fullscreen Mode</strong> for wall-to-wall
            readability.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Classrooms &amp; team quizzes:</strong> Split students fairly with our{" "}
              <a href="/random-team-generator" className={linkClass}>Random Team Generator</a>, add up to 8 color-coded groups, and pair the
              built-in 1:00–12:00 timer with question rounds.
            </li>
            <li>
              <strong>Leagues &amp; tournament days:</strong> Build your full matchup schedule in the{" "}
              <a href="/round-robin-generator" className={linkClass}>Round Robin Generator</a>, then keep live match scores and period clocks
              right here on the big screen.
            </li>
            <li>
              <strong>Timed drills &amp; multi-station sessions:</strong> Need multiple simultaneous clocks or Pomodoro routines? Switch to
              our dedicated <a href="/countdown-timer" className={linkClass}>Online Countdown Timer</a> or explore all party and classroom
              tools on the <a href="/" className={linkClass}>Random Topics home page</a>.
            </li>
          </ul>

          <SectionTitle>Transparent Feature Comparison (Publicly Checked Dec 2026)</SectionTitle>
          <p>
            Looking for a lightweight, zero-account alternative to paid live-broadcast scoreboard suites? Here is an honest side-by-side summary
            based on publicly available pricing as of <strong>Dec 2026</strong>:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left" data-scoreboard-comparison-table="true">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Feature</th>
                  <th scope="col" className="py-2 pr-3 text-cyan-200">RandomTopics Online Scoreboard</th>
                  <th scope="col" className="py-2">KeepTheScore (Public Info, Dec 2026)</th>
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

          <SectionTitle>Quick Keyboard &amp; Touch Shortcuts</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Tap the giant score tile:</strong> Adds <strong>+1</strong> instantly—ideal for tablets, phones, and touch whiteboards.
            </li>
            <li>
              <strong>Ctrl+Z / Cmd+Z:</strong> Reverts the last score change, round step, or accidental reset (up to 50 steps in history).
            </li>
            <li>
              <strong>Esc:</strong> Exits Fullscreen TV &amp; Classroom Mode cleanly without clearing scores or stopping your clock.
            </li>
            <li>
              <strong>Sound toggle (muted by default):</strong> Keep classrooms silent by default, or flip Sound on for crisp split-flap
              clicks and an unmistakable arena horn when the countdown hits <code>00:00</code>.
            </li>
          </ul>
        </div>
      }
    >
      <OnlineScoreboardTool />
    </GeneratorPageShell>
  );
}

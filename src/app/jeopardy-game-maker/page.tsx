/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import JeopardyGameMakerTool from "@/components/generators/JeopardyGameMakerTool";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/jeopardy-game-maker";
const UPDATED = "2027-01-02";
const TITLE = "Jeopardy Game Maker — Free, No Signup Classroom Board";
const DESCRIPTION =
  "Free Jeopardy-style game maker for classrooms & trivia nights: 5×5 or 6×5 blue-gold flip board, Daily Double wagers, 2–6 team scores, URL share & PNG.";

const SOCIAL = generatorSocial({
  card: "classroom-timer",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Jeopardy Game Maker — Free no-signup 5x5 and 6x5 classroom quiz board with Daily Double wagers, team scoreboard, and URL share",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "jeopardy game maker",
    "free jeopardy game maker",
    "classroom jeopardy board",
    "jeopardy template online free",
    "make your own jeopardy game",
    "jeopardy generator no signup",
    "trivia board maker",
    "jeopardy style quiz game",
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
    question: "Is this Jeopardy-style game maker really free with no signup?",
    answer:
      "Yes. You can play any of the 4 built-in 6×5 presets, edit every category and clue, run Daily Double wagers for 2–6 teams, share read-only links, and download a watermark-free 1080×1350 victory scoreboard PNG completely free in your browser—with zero account, paywall, or game limit.",
  },
  {
    question: "How do I share my custom classroom board without creating an account?",
    answer:
      "Click Share Read-Only Board Link below the board. The entire board (categories, clues, answers, scale, and Daily Double positions) is compressed directly into a compact URL hash (#board=...). Send that link to students or colleagues so they can play immediately in read-only mode—or click Export JSON to save a backup file to Google Drive.",
  },
  {
    question: "How do Daily Double wagers and multi-team scoring work?",
    answer:
      "Each board includes hidden Daily Double tiles (and you can star any tile as a Daily Double or click Shuffle Daily Double in Edit Mode). When a team picks one, a golden wager modal opens and enforces standard rules—allowing bets from $5 up to either the team's current score or the highest value on the board ($500 or $1,000), whichever is greater.",
  },
  {
    question: "Can I project the board fullscreen in a classroom or over Zoom?",
    answer:
      "Yes. Click Fullscreen in the top-right bar to expand the blue-and-gold flip board and team scoreboard strip for classroom whiteboards, projectors, TVs, and Zoom screen shares. Press Spacebar to reveal an open clue's answer, Esc to close a clue or leave fullscreen, and Ctrl+Z / Cmd+Z to undo any accidental score change.",
  },
  {
    question: "What is the difference between the 5×5 and 6×5 board modes?",
    answer:
      "Switch between 5×5 (25 clues—ideal for a 20-minute classroom review) and 6×5 (30 clues—classic game-show layout) in one click, and toggle between $100–$500 and $200–$1,000 dollar scales. All 4 built-in presets include a full 30 curated clues so expanding to 6×5 never leaves blank columns.",
  },
  {
    question: "Is RandomTopics affiliated with Sony Pictures Television or Jeopardy!?",
    answer:
      "No. This is an independent Jeopardy-style quiz board maker built for teachers, trivia hosts, and party planners. It is not affiliated with, sponsored by, or endorsed by Sony Pictures Television or Jeopardy!.",
  },
];

const COMPARISON_ROWS: readonly [string, string, string, string][] = [
  [
    "Price & free board cap",
    "100% Free · Unlimited browser boards",
    "Free tier capped at 3 boards & 5 teams; paid plans $4–$9.95/mo",
    "Free public boards; $20 lifetime Pro for images, private boards & downloads",
  ],
  [
    "Signup / login required",
    "Zero signup or account needed",
    "Account required to create & save games",
    "Per-board password or Pro account",
  ],
  [
    "Board size & presets",
    "5×5 & 6×5 ($100–$500 or $200–$1000) + 4 instant 30-clue presets",
    "Custom boards + community library",
    "5×5 editor + public user-submitted boards",
  ],
  [
    "Teams, Undo & Daily Double",
    "2–6 teams, +/− scoring, 50-step Undo & Daily Double wager modal",
    "Up to 5 teams free; Buzzer/Daily Double options on paid tiers",
    "Manual team scoreboard on live board",
  ],
  [
    "Sharing & backups",
    "Compact URL-encoded read-only link + JSON Export/Import + localStorage auto-save",
    "Account-hosted share URL",
    "Public URL link",
  ],
  [
    "Victory scoreboard card",
    "Zero-watermark 1080×1350 PNG export",
    "Not built in",
    "Print / text view",
  ],
];

export default function JeopardyGameMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="WebApplication"
      name="Jeopardy Game Maker"
      heading={["Jeopardy", "Game Maker"]}
      compactHeroOnMobile
      intro="Build and host a free 5×5 or 6×5 Jeopardy-style quiz board in 1 click—with 4 instant playable presets, Daily Double wagers, 2–6 team scores, Undo, fullscreen classroom mode, and compact URL sharing. No signup."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      inShort={
        <>
          This <strong>free Jeopardy-style game maker</strong> lets teachers, trivia hosts, and party planners launch a{" "}
          <strong>5×5 or 6×5 classic blue-and-gold flip board</strong> immediately with <strong>zero signup</strong>.
          Start in one click with <strong>4 ready-made 30-clue presets</strong> (General Knowledge, Science &amp; Space,
          Pop Culture &amp; Movies, History &amp; World) or toggle <strong>Edit Mode</strong> to write custom categories,
          clues, answers, and <strong>Daily Double</strong> tiles. Track <strong>2–6 teams</strong> with{" "}
          <strong>50-step Undo</strong>, present in <strong>Fullscreen Projector Mode</strong> (<code>Space</code> to
          reveal, <code>Esc</code> to close), save drafts in <code>localStorage</code> or JSON, share a{" "}
          <strong>compact URL-encoded read-only board link</strong>, and download a watermark-free{" "}
          <strong>1080×1350 PNG Victory Scoreboard Card</strong>. Independent quiz board tool—not affiliated with,
          sponsored by, or endorsed by Sony Pictures Television or Jeopardy!.
        </>
      }
      related={[
        { href: "/trivia-questions", label: "Trivia Questions (250+ ready Q&As across 6 categories)" },
        { href: "/online-scoreboard", label: "Online Scoreboard (fullscreen 2–8 teams & buzzer)" },
        { href: "/countdown-timer", label: "Online Countdown Timer (fullscreen classroom timer)" },
        { href: "/round-robin-generator", label: "Round Robin Generator (schedules & standings)" },
        { href: "/family-feud-game-maker", label: "Family Feud Game Maker (survey board & strikes)" },
        { href: "/", label: "Main page: Random Topic Generator" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>Host a Classroom Review or Trivia Night in 30 Seconds</SectionTitle>
          <p>
            Need a fast exam review game before third period or a crowd-pleasing party board for Friday night? You do
            not need to create an account, hit a 3-game cap, or fight subscription popups in front of a projected room.
            Pick one of our <strong>4 instant playable presets</strong>—or switch to <strong>Edit Mode</strong> to drop
            in your own unit vocabulary, math problems, or office inside jokes—then click <strong>Fullscreen</strong> to
            fill the whiteboard or TV.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Need fresh clues fast?</strong> Pull ready-to-use questions and answers from our{" "}
              <a href="/trivia-questions" className={linkClass}>
                Trivia Questions bank
              </a>{" "}
              and paste them straight into Edit Mode.
            </li>
            <li>
              <strong>Add a strict response clock:</strong> Run a 15-second or 30-second answer buzzer alongside your
              board with our{" "}
              <a href="/countdown-timer" className={linkClass}>
                Online Countdown Timer
              </a>{" "}
              or track multi-round championship totals on the{" "}
              <a href="/online-scoreboard" className={linkClass}>
                Online Scoreboard
              </a>
              .
            </li>
            <li>
              <strong>Run a whole class tournament:</strong> Pair multiple teams into a fair league schedule with the{" "}
              <a href="/round-robin-generator" className={linkClass}>
                Round Robin Generator
              </a>
              , or mix in another classic TV-style format on our{" "}
              <a href="/family-feud-game-maker" className={linkClass}>
                Family Feud Game Maker
              </a>{" "}
              and the{" "}
              <a href="/" className={linkClass}>
                Random Topics home page
              </a>
              .
            </li>
          </ul>

          <SectionTitle>Honest Comparison: RandomTopics vs. Factile &amp; JeopardyLabs (Jan 2027)</SectionTitle>
          <p>
            Choosing a free Jeopardy-style board maker for school or trivia night? Here is a factual comparison against
            popular platforms based on publicly listed tiers as of <strong>Jan 2027</strong>:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-xs sm:text-sm border-collapse text-left"
              data-jeopardy-comparison-table="true"
            >
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Feature</th>
                  <th scope="col" className="py-2 pr-3 text-[#ffd84d]">RandomTopics Jeopardy Maker</th>
                  <th scope="col" className="py-2 pr-3">Factile (Public Info, Jan 2027)</th>
                  <th scope="col" className="py-2">JeopardyLabs (Public Info, Jan 2027)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {COMPARISON_ROWS.map(([feature, ours, factile, jlabs]) => (
                  <tr key={feature}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">{feature}</td>
                    <td className="py-2.5 pr-3 text-cyan-100">{ours}</td>
                    <td className="py-2.5 pr-3 text-slate-300">{factile}</td>
                    <td className="py-2.5 text-slate-300">{jlabs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Keyboard Shortcuts &amp; Classroom Host Tips</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Spacebar:</strong> Reveals (or hides) the correct response while a clue modal is open.
            </li>
            <li>
              <strong>Esc:</strong> Closes the open clue, Daily Double wager, or tile editor modal—and exits Fullscreen
              Projector Mode when no modal is open.
            </li>
            <li>
              <strong>Ctrl+Z / Cmd+Z:</strong> Undoes the last team score adjustment, Daily Double result, or tile mark
              (up to 50 steps).
            </li>
            <li>
              <strong>Zero-login department sharing:</strong> Build a test-review board once, click{" "}
              <strong>Share Read-Only Board Link</strong>, and drop it into Google Classroom or teacher chat—every
              colleague opens the exact board ready to play, with zero server storage or sign-up wall.
            </li>
          </ul>

          <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-slate-300">
            <strong className="text-white">Trademark Notice:</strong> RandomTopics Jeopardy Game Maker is an independent
            Jeopardy-style quiz board maker created for educational, classroom, and party use. It is not affiliated
            with, sponsored by, or endorsed by Sony Pictures Television or Jeopardy!.
          </p>
        </div>
      }
    >
      <JeopardyGameMakerTool />
    </GeneratorPageShell>
  );
}

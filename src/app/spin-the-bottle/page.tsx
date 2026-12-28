/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import SpinTheBottleTool from "@/components/generators/SpinTheBottleTool";
import { SPIN_PACKS, SPIN_PROMPTS } from "@/data/spinTheBottle";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/spin-the-bottle";
const COUNT = SPIN_PROMPTS.length;
const TITLE = "Spin the Bottle Online: Free Wheel & Clean Party Ideas";
const DESCRIPTION =
  "Play Spin the Bottle online free for 2–16 players. Realistic bottle spin, 128 clean party, Truth or Dare, NYE 2027 & classroom ideas, no signup.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "spin the bottle",
    "spin the bottle online",
    "spin the bottle generator",
    "spin the bottle ideas",
    "clean spin the bottle",
    "spin the bottle truth or dare",
    "new years eve party games 2027",
    "classroom spin the bottle icebreaker",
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
    question: "How do you play Spin the Bottle online?",
    answer: `Enter 2 to 16 player names (or start right away with the 6-player table), pick one of the 4 clean prompt packs, and click the bottle, tap Spin the Bottle, or press Space. The bottle accelerates through 5–8 smooth rotations, slows down naturally, highlights the winning player wedge, and deals a non-repeating prompt from ${COUNT} original ideas.`,
  },
  {
    question: "Are these Spin the Bottle ideas clean and family-friendly?",
    answer: `Yes. All ${COUNT} prompts across Clean Party & Friends, Clean Truth or Dare, New Year's Eve 2027 Party, and Classroom & Icebreaker are 100% wholesome and all-ages safe—with zero adult, romantic, or alcohol-related challenges.`,
  },
  {
    question: "How does the No-Repeat Picks mode work?",
    answer:
      "When No-Repeat Picks is checked, every player at the table is guaranteed a turn before anyone is selected twice. Once everyone has had a round, the cycle resets automatically so you can keep playing without stopping to edit the roster.",
  },
  {
    question: "Can I use Spin the Bottle for a New Year's Eve 2027 party or classroom?",
    answer:
      "Yes. Switch to the NYE 2027 pack for 32 countdown memories, wishes, and lighthearted 2027 predictions, or switch to the Classroom & Icebreaker pack (and load the 12-player preset) for teacher-approved warm-ups and group discussions.",
  },
  {
    question: "Can I save or share a round result as an image?",
    answer:
      "Yes. After any spin settles, click Save PNG (1080×1350) inside the result card to download a crisp 4:5 portrait party card generated 100% locally in your browser—ready for group chats, Stories, or event recaps with zero uploads.",
  },
  {
    question: "Is the bottle spin fair and does it work without sound?",
    answer:
      "Every spin picks an eligible player uniformly at random and lands cleanly inside that player's wedge, never on an ambiguous divider line. Lightweight Web Audio tick and chime sounds are muted by default and can be toggled on or off anytime.",
  },
];

export default function SpinTheBottlePage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Spin the Bottle Online"
      heading={["Spin the Bottle", "Online"]}
      intro={`Free virtual Spin the Bottle generator for 2–16 players with realistic damped physics, optional sound cues, ${COUNT} clean party, Truth or Dare, NYE 2027 & classroom ideas, and 1080×1350 PNG cards.`}
      description={DESCRIPTION}
      updated="2026-12-28"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          A free, zero-signup <strong>Spin the Bottle online generator</strong> for{" "}
          <strong>2–16 players</strong> with smooth physical deceleration, optional no-repeat
          turns, lightweight Web Audio sound effects, and{" "}
          <strong>{COUNT} 100% clean, all-ages party ideas</strong> across four packs (Clean Party
          &amp; Friends, Clean Truth or Dare, New Year&apos;s Eve 2027, and Classroom &amp;
          Icebreaker). Runs entirely in your browser with Spin History and 1-click 1080×1350 PNG
          party card export.
        </>
      }
      related={[
        { href: "/truth-or-dare", label: "Truth or Dare generator" },
        { href: "/would-you-rather", label: "Would You Rather questions" },
        { href: "/wheel-of-names", label: "Wheel of Names spinner" },
        { href: "/2027-bingo-card", label: "2027 Bingo Card maker" },
        { href: "/new-year-trivia-generator", label: "New Year Trivia generator" },
        { href: "/spin-the-wheel", label: "Spin the Wheel (topics)" },
        { href: "/never-have-i-ever", label: "Never Have I Ever" },
        { href: "/most-likely-to", label: "Most Likely To" },
        { href: "/icebreaker-questions", label: "Icebreaker Questions" },
      ]}
      content={
        <>
          <SectionTitle>How to play Spin the Bottle online in 4 quick steps</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Set up your circle (2–16 players).</strong> Start immediately with the
              6-player default table, tap a preset (4 Family, 6 Friends, 8 NYE Table, or 12
              Classroom), or type everyone&apos;s names directly in the player list.
            </li>
            <li>
              <strong>Pick your prompt pack.</strong> Choose <strong>Mix All ({COUNT})</strong> for
              variety, or lock in <strong>Clean Party &amp; Friends</strong>,{" "}
              <strong>Clean Truth or Dare</strong>, <strong>New Year&apos;s Eve 2027 Party</strong>,
              or <strong>Classroom &amp; Icebreaker</strong>.
            </li>
            <li>
              <strong>Flick the bottle.</strong> Click the bottle itself, hit{" "}
              <strong>Spin the Bottle</strong>, or press <strong>Space</strong>. Keep{" "}
              <strong>No-repeat picks</strong> enabled so every person gets a fair turn before
              anyone goes twice.
            </li>
            <li>
              <strong>Play, log, and save favorite rounds.</strong> Swap to a fresh prompt without
              re-spinning if needed, review past rounds in <strong>Spin History</strong>, or click{" "}
              <strong>Save PNG (1080×1350)</strong> for a clean keepsake card.
            </li>
          </ol>

          <SectionTitle>4 all-ages Spin the Bottle idea packs ({COUNT} clean prompts)</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Pack</th>
                  <th className="py-2 pr-3">Prompts</th>
                  <th className="py-2">Best for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {SPIN_PACKS.map((pack) => {
                  const packCount = SPIN_PROMPTS.filter((p) => p.pack === pack.id).length;
                  return (
                    <tr key={pack.id}>
                      <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        <span aria-hidden="true" className="mr-1.5">
                          {pack.emoji}
                        </span>
                        {pack.label}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                        {packCount}
                      </td>
                      <td className="py-2.5">{pack.description}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>Browse all {COUNT} clean Spin the Bottle ideas</SectionTitle>
          <p>
            Looking for fresh <strong>Spin the Bottle ideas</strong> before guests arrive? Open any
            pack below to preview every original, family-safe prompt in rotation.
          </p>
          <div className="space-y-3 pt-1">
            {SPIN_PACKS.map((pack) => {
              const items = SPIN_PROMPTS.filter((p) => p.pack === pack.id);
              return (
                <details
                  key={pack.id}
                  className="rounded-xl border border-white/10 bg-black/20 px-4 py-3"
                >
                  <summary className="cursor-pointer font-semibold text-[var(--text-primary)] text-sm sm:text-base">
                    <span aria-hidden="true" className="mr-1.5">
                      {pack.emoji}
                    </span>
                    {pack.label} ({items.length} ideas)
                  </summary>
                  <ol className="mt-3 list-decimal pl-5 space-y-1.5 text-sm text-[var(--text-secondary)]">
                    {items.map((item) => (
                      <li key={item.id}>
                        {item.kind && (
                          <strong className="text-[var(--neon-cyan)] uppercase text-xs mr-1.5">
                            [{item.kind}]
                          </strong>
                        )}
                        {item.text}
                      </li>
                    ))}
                  </ol>
                </details>
              );
            })}
          </div>

          <SectionTitle>Pair Spin the Bottle with more clean party games</SectionTitle>
          <p>
            Keep game night moving without switching tabs or downloading apps: deal clean prompts
            from our{" "}
            <a href="/truth-or-dare" className={linkClass}>
              Truth or Dare generator
            </a>
            , debate silly dilemmas in{" "}
            <a href="/would-you-rather" className={linkClass}>
              Would You Rather
            </a>
            , or spin larger rosters up to 200 names on the{" "}
            <a href="/wheel-of-names" className={linkClass}>
              Wheel of Names
            </a>
            . Hosting a New Year&apos;s Eve countdown? Build custom goal boards with the{" "}
            <a href="/2027-bingo-card" className={linkClass}>
              2027 Bingo Card maker
            </a>{" "}
            and test every table with our{" "}
            <a href="/new-year-trivia-generator" className={linkClass}>
              New Year Trivia generator
            </a>
            , or warm up a big room with{" "}
            <a href="/icebreaker-questions" className={linkClass}>
              Icebreaker Questions
            </a>{" "}
            and{" "}
            <a href="/spin-the-wheel" className={linkClass}>
              Spin the Wheel
            </a>
            .
          </p>
        </>
      }
    >
      <SpinTheBottleTool />
    </GeneratorPageShell>
  );
}

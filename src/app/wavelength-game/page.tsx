import type { Metadata } from "next";
import FriendPredictions2027Card from "@/components/FriendPredictions2027Card";
import { isFriendPredictionsLive } from "@/data/friendPredictions2027";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import WavelengthGameApp from "@/components/generators/WavelengthGameApp";
import {
  WAVELENGTH_CATEGORIES,
  WAVELENGTH_SCORING_TABLE,
  WAVELENGTH_SPECTRUMS,
} from "@/lib/generators/wavelengthGame";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/wavelength-game";
const UPDATED = "2026-12-14";
const TITLE = "Wavelength Game Online — Free Spectrum Party Dial";
const DESCRIPTION =
  "Free Wavelength spectrum game with draggable dial, 108 pairs + custom prompts, Psychic peek, animated reveal scoring & 2-team board.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Wavelength Game Online — Interactive semicircle spectrum dial party game with 108 original prompts, Psychic peek privacy screen, 2-team and Co-op scoring",
});

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "wavelength game",
    "wavelength game online",
    "wavelength spectrum game",
    "psychic spectrum party game",
    "wavelength prompts generator",
    "christmas party group game",
    "two team party game online",
    "co-op spectrum guessing game",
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
    question: "How do you play this online Wavelength spectrum game?",
    answer:
      "Choose 2 Teams or Co-op High Score, then hand the device to the round's Psychic. The Psychic taps Peek Target Zone to privately see where the hidden 4-point Bullseye sits on the spectrum (for example, between Cold and Hot), thinks of a clue that hits that exact spot, and taps Hide Target & Give Clue. Teammates then drag the semicircle dial needle to their guess and tap Lock Guess to reveal the target and score 4, 3, 2, or 0 points automatically.",
  },
  {
    question: "How does scoring work on the semicircle spectrum dial?",
    answer:
      "Every round scores automatically based on how close your locked needle lands to the hidden target (0–100): within ±4 scores 4 points (Bullseye), ±5 to ±10 scores 3 points (Close), ±11 to ±16 scores 2 points (Grazing), and anything farther away scores 0 points (Miss).",
  },
  {
    question: "Can we play both 2 Teams and Co-op High Score modes?",
    answer:
      "Yes! In 2 Teams mode, Team Red and Team Blue customize their names, alternate turns, and race to a target score of 6, 10 (default), 15, or 20 points. Switch to Co-op High Score anytime for one shared squad chasing the highest possible point total together.",
  },
  {
    question: "How many original spectrum prompts are included—and can we add custom pairs?",
    answer: `The game ships with ${WAVELENGTH_SPECTRUMS.length} original, zero-duplicate opposite pairs across ${WAVELENGTH_CATEGORIES.length} packs: Everyday, Fun & Spicy, and Holiday & Winter. You can also tap Custom Pair anytime to enter your own left-and-right opposite poles for inside jokes, office parties, or themed game nights.`,
  },
  {
    question: "Can we play this on one phone or screen-shared on Zoom/TV?",
    answer:
      "Yes. On a couch, simply pass one phone between the Psychic and the guessing team—the privacy shutter hides the target zone until the Psychic taps Peek and re-locks it before handing the screen back. On Zoom or a living-room TV, teammates look away during the 10-second Peek step.",
  },
  {
    question: "Is this Wavelength spectrum game free with no signup?",
    answer:
      "Yes—100% free, runs entirely in your browser with instant SVG dial controls, no login, no download, and unlimited rounds.",
  },
];

export default function WavelengthGamePage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Wavelength Game"
      heading={["Wavelength", "Spectrum Game"]}
      intro={`Interactive mind-reading spectrum party game with ${WAVELENGTH_SPECTRUMS.length} original opposite pairs plus custom spectrum prompts. Peek privately as the Psychic, drag the semicircle dial to guess, and unlock animated reveal scoring for 2-team or Co-op matches.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Play a free <strong>Wavelength-style spectrum party game</strong> right in your browser
          with an interactive <strong>semicircle SVG dial</strong>,{" "}
          <strong>{WAVELENGTH_SPECTRUMS.length} original opposite pairs</strong> (<em>Everyday</em>,{" "}
          <em>Fun &amp; Spicy</em>, and <em>Holiday &amp; Winter</em>), plus an inline{" "}
          <strong>Custom Pair builder</strong> for your own opposite scales. Switch between{" "}
          <strong>2 Teams (Red vs. Blue)</strong> or <strong>Co-op High Score</strong>, peek behind
          a privacy shutter, drag the dial needle from 0–100, and watch the animated reveal award{" "}
          <strong>4 pts Bullseye / 3 pts Close / 2 pts Grazing / 0 pts Miss</strong>.
        </>
      }
      related={[
        { href: "/imposter-game", label: "Imposter Word Game" },
        { href: "/family-feud-game-maker", label: "Family Feud Game Maker" },
        { href: "/charades-generator", label: "Charades Generator" },
        { href: "/icebreaker-questions", label: "Icebreaker Questions" },
        { href: "/this-or-that", label: "This or That" },
        { href: "/would-you-rather", label: "Would You Rather" },
        { href: "/random-team-generator", label: "Random Team Generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>How a round of Wavelength works (3 phases)</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Phase 1 — Psychic Peek:</strong> One player from the active team takes the
              phone, taps <em>Peek Target Zone</em> to privately inspect the colored 4/3/2 target
              wedges between the two spectrum extremes, invents a single clue, and taps{" "}
              <em>Hide Target &amp; Give Clue</em>.
            </li>
            <li>
              <strong>Phase 2 — Team Dial Debate:</strong> Teammates discuss where the clue sits
              between the left pole (0) and right pole (100), drag the neon needle directly on the
              semicircle dial or slider, and tap <em>Lock Guess &amp; Reveal Target</em>.
            </li>
            <li>
              <strong>Phase 3 — Reveal &amp; Score:</strong> The shutter opens to expose the target
              wedges underneath your needle. Points (4, 3, 2, or 0) are tallied automatically—then
              tap <em>Next Round</em> to pass the Psychic role to the other team!
            </li>
          </ol>

          <SectionTitle>Spectrum dial scoring zones &amp; accuracy table</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-wavelength-scoring-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Target Zone</th>
                  <th className="py-2 pr-3">Dial Accuracy</th>
                  <th className="py-2 pr-3">Points</th>
                  <th className="py-2 pr-3">Band Color</th>
                  <th className="py-2">Round Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {WAVELENGTH_SCORING_TABLE.map((row) => (
                  <tr key={row.zone}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.zone}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                      {row.accuracy}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--neon-cyan)] font-bold whitespace-nowrap">
                      {row.points}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">{row.color}</td>
                    <td className="py-2.5 text-[var(--text-secondary)]">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            3 curated spectrum decks ({WAVELENGTH_SPECTRUMS.length} original opposite pairs)
          </SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {WAVELENGTH_CATEGORIES.map((cat) => {
              const items = WAVELENGTH_SPECTRUMS.filter((p) => p.category === cat.id);
              const samples = items.slice(0, 4);
              return (
                <div
                  key={cat.id}
                  className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5"
                >
                  <p className="font-bold text-[var(--text-primary)]">
                    {cat.emoji} {cat.label} ({items.length})
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{cat.blurb}</p>
                  <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                    {samples.map((s) => (
                      <li key={s.id}>
                        {s.left} ↔ {s.right}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <SectionTitle>Keep your holiday &amp; team party going</SectionTitle>
          <p>
            Ready to switch from mind-reading to secret bluffing? Pass the phone for our{" "}
            <Link prefetch={false} href="/imposter-game" className={linkClass}>
              Imposter Word Game
            </Link>
            , run a buzzer-style survey battle in the{" "}
            <Link prefetch={false} href="/family-feud-game-maker" className={linkClass}>
              Family Feud Game Maker
            </Link>
            , act out holiday clues with the{" "}
            <Link prefetch={false} href="/charades-generator" className={linkClass}>
              Charades Generator
            </Link>
            , or break the ice first with{" "}
            <Link prefetch={false} href="/icebreaker-questions" className={linkClass}>
              Icebreaker Questions
            </Link>
            .
          </p>
        </>
      }
    >
      <WavelengthGameApp />
      {isFriendPredictionsLive("/wavelength-game", new Date()) && <FriendPredictions2027Card path="/wavelength-game" />}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-4 print:hidden">
        <p className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <b className="text-[var(--text-secondary)]">Unofficial fan-made spectrum party tool.</b>{" "}
          Free browser-based opposite-scale guessing game with 100% original prompts for holiday
          gatherings, road trips, and team socials. Not affiliated with or endorsed by Palm Court or
          the Wavelength board game.
        </p>
      </div>
    </GeneratorPageShell>
  );
}

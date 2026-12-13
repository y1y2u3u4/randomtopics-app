import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import ImposterGameApp from "@/components/generators/ImposterGameApp";
import {
  IMPOSTER_CATEGORIES,
  IMPOSTER_PLAYER_GUIDE,
  IMPOSTER_WORDS,
} from "@/lib/generators/imposterGame";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/imposter-game";
const UPDATED = "2026-12-14";
const TITLE = "Imposter Game Online — Pass-and-Play & Zoom Word Party";
const DESCRIPTION =
  "Free Imposter word game for 3–12 players on 1 phone or Zoom. 192 words in 6 packs, privacy screen, Zoom DM copy, timer & voting.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Imposter Game Online — Free single-device pass-and-play word deduction party game for 3 to 12 players with privacy screen, timer and voting",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "imposter game",
    "imposter word game",
    "imposter party game online",
    "pass and play imposter game",
    "who is the imposter game",
    "christmas party word game",
    "undercover word game",
    "group deduction party game",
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
    question: "How do you play the Imposter word game on one phone or Zoom?",
    answer:
      "Pick 3 to 12 players, choose 1 or 2 Imposters, select a word pack, and choose Pass & Play (1 Phone) or Zoom / Remote Host DMs. In Pass & Play, hand the phone around so each player reveals their role behind an anti-peek curtain. In Zoom mode, tap Copy Private DM next to each player to paste their secret role into Zoom Private Chat or Discord DM without spoiling the host—then run the discussion timer and vote!",
  },
  {
    question: "How many players and imposters are supported?",
    answer:
      "You can play with 3 to 12 players on a single device with custom nicknames. Groups of 3–4 play with 1 Imposter, while groups of 5–12 can choose either 1 or 2 Imposters for extra suspense.",
  },
  {
    question: "What does the Imposter Category Hint toggle do?",
    answer:
      "When Category Hint is ON, the Imposter sees only the general pack name (such as Food & Drinks or Holiday & Christmas) without seeing the secret word—making bluffing fair and funny. Turn Hint OFF for Hard Mode where the Imposter gets zero clues at all.",
  },
  {
    question: "How many original words and categories are included?",
    answer: `This pass-and-play Imposter game includes ${IMPOSTER_WORDS.length} original, non-duplicate words across ${IMPOSTER_CATEGORIES.length} packs: Food & Drinks, Movies & Pop Culture, Everyday Places, Animals & Nature, Holiday & Christmas, and Jobs & Hobbies. Words never repeat within a session until the pack finishes.`,
  },
  {
    question: "How long does a round of the Imposter game take?",
    answer:
      "A full round usually takes 2 to 5 minutes: about 45 seconds to pass the phone and reveal roles, 1 to 5 minutes on the built-in discussion timer for clues and debate, and a fast tap-to-vote reveal.",
  },
  {
    question: "Is this Imposter game free with no app download or signup?",
    answer:
      "Yes—100% free, runs completely in your mobile or desktop browser with zero downloads, zero accounts, and instant Next Round resets for living-room game nights and holiday parties.",
  },
];

export default function ImposterGamePage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Imposter Game"
      heading={["Imposter", "Word Game"]}
      intro={`Pass-and-play or Zoom social deduction for 3–12 players. Deal secret roles from ${IMPOSTER_WORDS.length} original words across ${IMPOSTER_CATEGORIES.length} party packs, guard every reveal with a privacy curtain or spoiler-free Zoom DM copy, run the discussion timer, and vote out the Imposter.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Play a full <strong>pass-and-play or Zoom Imposter word game</strong> for{" "}
          <strong>3–12 players</strong> with zero setup or downloads. Choose{" "}
          <strong>1 or 2 Imposters</strong>, toggle <strong>Category Hint ON/OFF</strong>, and deal
          from <strong>{IMPOSTER_WORDS.length} original, zero-duplicate words</strong> across 6
          packs (including <em>Holiday &amp; Christmas</em>). Pass one phone behind an anti-peek
          privacy screen or switch to <strong>Zoom / Remote Host DMs</strong> to copy spoiler-free
          private role cards into Zoom or Discord chat, debate on a{" "}
          <strong>1/2/3/5-minute timer</strong>, and vote out the suspect.
        </>
      }
      related={[
        { href: "/wavelength-game", label: "Wavelength Spectrum Game" },
        { href: "/charades-generator", label: "Charades Generator" },
        { href: "/family-feud-game-maker", label: "Family Feud Game Maker" },
        { href: "/icebreaker-questions", label: "Icebreaker Questions" },
        { href: "/two-truths-and-a-lie", label: "Two Truths and a Lie" },
        { href: "/most-likely-to", label: "Most Likely To" },
        { href: "/random-team-generator", label: "Random Team Generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>How to play Imposter in 5 quick steps</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Set up the room (3–12 players):</strong> Pick player count, enter optional
              nicknames, choose 1 or 2 Imposters, and pick a pack like{" "}
              <em>Holiday &amp; Christmas</em> or <em>All Categories</em>.
            </li>
            <li>
              <strong>Pass the phone privately:</strong> Each player taps{" "}
              <em>Hold / Tap to Reveal Role</em> while nobody else looks, memorizes either the
              Secret Word (Civilian) or bluff status (Imposter), and taps{" "}
              <em>Hide &amp; Pass Phone</em>.
            </li>
            <li>
              <strong>Give 1-word clues around the circle:</strong> The app picks a random starting
              speaker. Going clockwise, every player says one subtle word or short phrase connected
              to the secret word—specific enough to prove you know it, vague enough not to hand the
              word to the Imposter.
            </li>
            <li>
              <strong>Debate on the discussion timer:</strong> Run the 1, 2, 3, or 5-minute clock
              while the group interrogates suspiciously vague clues.
            </li>
            <li>
              <strong>Tap to vote &amp; reveal:</strong> Count 3–2–1 and point, then tap the
              group&apos;s top suspect to eliminate them. Catch an Imposter and the Crew wins; vote
              out an innocent Civilian and the Imposter steals the round!
            </li>
          </ol>

          <SectionTitle>Recommended player count, imposters &amp; timer guide</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-imposter-rules-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Group Size</th>
                  <th className="py-2 pr-3">Imposters</th>
                  <th className="py-2 pr-3">Category Hint</th>
                  <th className="py-2 pr-3">Timer</th>
                  <th className="py-2">Party Tip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {IMPOSTER_PLAYER_GUIDE.map((row) => (
                  <tr key={row.players}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.players}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--neon-pink)] font-semibold whitespace-nowrap">
                      {row.imposters}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.hintMode}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">{row.timer}</td>
                    <td className="py-2.5 text-[var(--text-secondary)]">{row.vibe}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            6 original word packs ({IMPOSTER_WORDS.length} zero-duplicate prompts)
          </SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {IMPOSTER_CATEGORIES.map((cat) => {
              const items = IMPOSTER_WORDS.filter((w) => w.category === cat.id);
              const sample = items
                .slice(0, 5)
                .map((w) => w.word)
                .join(", ");
              return (
                <div
                  key={cat.id}
                  className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5"
                >
                  <p className="font-bold text-[var(--text-primary)]">
                    {cat.emoji} {cat.label} ({items.length})
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{cat.blurb}</p>
                  <p className="text-sm mt-2">{sample}</p>
                </div>
              );
            })}
          </div>

          <SectionTitle>Keep holiday &amp; living-room game night rolling</SectionTitle>
          <p>
            Want another high-energy group game with zero setup? Switch to our{" "}
            <Link prefetch={false} href="/wavelength-game" className={linkClass}>
              Wavelength Spectrum Game
            </Link>{" "}
            to test how well your team reads each other&apos;s minds, act out festive prompts in the{" "}
            <Link prefetch={false} href="/charades-generator" className={linkClass}>
              Charades Generator
            </Link>
            , host a survey showdown with the{" "}
            <Link prefetch={false} href="/family-feud-game-maker" className={linkClass}>
              Family Feud Game Maker
            </Link>
            , or warm up new guests with{" "}
            <Link prefetch={false} href="/icebreaker-questions" className={linkClass}>
              Icebreaker Questions
            </Link>
            .
          </p>
        </>
      }
    >
      <ImposterGameApp />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-4 print:hidden">
        <p className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-4 py-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <b className="text-[var(--text-secondary)]">Unofficial original party game tool.</b> Free
          pass-and-play word deduction game built with 100% original word banks for family holiday
          nights, road trips, and friend hangouts. Not affiliated with or endorsed by any third-party
          board game or app publisher.
        </p>
      </div>
    </GeneratorPageShell>
  );
}

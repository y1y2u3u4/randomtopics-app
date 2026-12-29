/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import WuTangNameGenerator from "@/components/generators/WuTangNameGenerator";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { WU_COMBINATIONS, WU_FIRST, WU_SECOND, nameFor } from "@/lib/generators/wuTang";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/wu-tang-name-generator";
// Old title (2026-11-29): "Wu Tang Name Generator: Get Your Wu-Tang Clan Name (Free)"
// Old title (rollback, 2026-12-05, 56 chars): "Wu Tang Name Generator: Instant Wu-Tang Clan Name (Free)"
// Old title (rollback, 2026-12-08, 57 chars): "Wu Tang Name Generator — Instant, Funny Wu-Tang Clan Name"
// Old desc  (rollback, 2026-12-08, 149 chars): "Get your classic Wu-Tang Clan name in 1 second! Type your name for a funny kung-fu alias, origin legend & share card—or roll random. Free, no signup."
// Old title (rollback, 2026-12-12, 56 chars): "Wu Tang Name Generator: Free Wu-Tang Clan Name (1-Click)"
// Old desc  (rollback, 2026-12-12, 141 chars): "Enter your name for an instant Wu-Tang Clan style alias, kung-fu origin legend & shareable PNG card—or roll random Wu names. Free, no signup."
// Old title (rollback, 2026-12-14, 56 chars): "Wu Tang Name Generator: 25,500 Wu-Tang Clan Names (Free)"
// Old desc  (rollback, 2026-12-14, 142 chars): "What's your Wu-Tang name? Type a name for an instant funny alias from 25,500 combos, kung-fu origin & PNG card—or roll random. Free, no signup."
// Old title (rollback, 2026-12-14 #1458, 54 chars): "Wu-Tang Name Generator: Official-Style Rap Name (Free)"
// Old desc  (rollback, 2026-12-14 #1458, 146 chars): "Enter your real name to get a classic Wu-Tang Clan rap name in 1 second! 25,500 instant kung-fu aliases, origin legend & share card. Free, no signup."
// Old title (rollback, 2026-12-14 #1486, 54 chars): "Wu-Tang Clan Name Generator — Instant Free Name (2026)"
// Old desc  (rollback, 2026-12-14 #1486, 143 chars): "Free Wutang name generator (2026): type your name for an instant Wu-Tang Clan rap name from 25,500 combos, origin legend & PNG card. No signup."
// Old title (rollback, 2026-12-15 #1538, 56 chars): "Wu-Tang Clan Name Generator: Get Your Wutang Name (Free)"
// Old desc  (rollback, 2026-12-15 #1538, 145 chars): "Free Wu-Tang Clan & Wutang Clan name generator: type your name to get an instant rap name from 25,500 combos, origin legend & PNG card. No signup."
// Old title (rollback, 2026-12-16 #1603, 57 chars): "Wu-Tang Name Generator: Instant Clan Name (Free, No Login)"
// Old desc  (rollback, 2026-12-16 #1603, 147 chars): "Free Wu-Tang Clan & Wutang name generator: enter your name or roll random for an instant rap alias from 25,500 combos, legend & PNG card. No login."
// Old title (rollback, 2026-12-17 #1644, 58 chars): "Wu-Tang Name Generator: Free 1-Click Clan Name (No Signup)"
// Old desc  (rollback, 2026-12-17 #1644, 142 chars): "Free instant Wu-Tang Clan & Wutang name generator: type your name or 1-click roll 25,500 rap aliases with origin legend & PNG card. No signup."
// Old title (rollback, 2026-12-18 #1735 Wave-17, 57 chars): "Wu-Tang Name Generator: Get Your Free Clan Name (Instant)"
// Old desc  (rollback, 2026-12-18 #1735 Wave-17, 144 chars): "Get your Wu-Tang Clan name in 1 second! Free Wutang name generator with 25,500 funny rap aliases, origin legend & shareable PNG card. No signup."
// Old title (rollback, 2026-12-19 #1772 Wave-27, 56 chars): "Wu-Tang Name Generator: Free Wu-Tang Clan Name (1-Click)"
// Old desc  (rollback, 2026-12-19 #1772 Wave-27, 146 chars): "What's your Wu-Tang name? Type any name for a free Wu-Tang Clan & Wutang rap alias (25,500 combos), origin legend & PNG card in 1 click. No signup."
// Old title (rollback, 2026-12-19 #1850 pre-Wave-37, 56 chars): "Wu-Tang Name Generator: 1-Click Wu-Tang Clan Name (Free)"
// Old desc  (rollback, 2026-12-19 #1850 pre-Wave-37, 141 chars): "Enter your name for an instant Wu-Tang Clan & Wutang rap name in 1 tap! 25,500 kung-fu aliases, origin legend & shareable PNG card. No signup."
// Old title (rollback, 2026-12-19 #1850 Wave-37, 57 chars): "Wu-Tang Name Generator: Your Wu-Tang Clan Rap Name (Free)"
// Old desc  (rollback, 2026-12-19 #1850 Wave-37, 148 chars): "What's your Wu-Tang name? Enter your name in our free Wu-Tang Clan & Wutang generator for an instant rap alias (25,500 combos) & PNG card. No login."
// Old title (rollback, 2026-12-20 pre-Wave-45, 57 chars): "Wu-Tang Name Generator: Wu-Tang Clan Name in 1 Sec (Free)"
// Old desc  (rollback, 2026-12-20 pre-Wave-45, 143 chars): "Find your Wu-Tang Clan name in 1 second! Free Wu-Tang & Wutang name generator turns any name into 1 of 25,500 rap aliases + PNG card. No login."
// Old title (rollback, 2026-12-21 #1930 Wave-45, 56 chars): "Wu-Tang Name Generator: Get Your Clan Name Free (25,500)"
// Old desc  (rollback, 2026-12-21 #1930 Wave-45, 141 chars): "Free Wu-Tang name generator: type any name to reveal your Wu-Tang Clan alias from 25,500 rap combos, plus origin legend & PNG card. No login."
// Old title (rollback, 2026-12-22 #1970 Wave-47, 56 chars): "Wu Tang Name Generator: Classic Wu-Tang Clan Name (Free)"
// Old desc  (rollback, 2026-12-22 #1970 Wave-47, 144 chars): "Free instant Wu Tang Clan name generator: type any name for a classic 90s kung-fu rap alias (25,500 combos), 1-click copy & PNG card. No login."
const TITLE = "Wu Tang Name Generator: Your Clan Name — Free, No Sign-Up";
const DESCRIPTION =
  "Type any name or roll random for a Wu-Tang Clan alias (25,500 combos) with origin legend, 1-click copy & 1080×1350 PNG card. Free, no sign-up.";

const SOCIAL = generatorSocial({ card: "wu-tang-name-generator", title: TITLE, description: DESCRIPTION, alt: "Wu-Tang Clan Name Generator — a bold black and gold name card" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["wu tang name generator", "wu-tang name generator", "wu-tang clan name generator", "wu tang clan name generator", "wutang name generator", "wutang clan name generator", "wu name generator", "what's my wu tang name", "wu tang name", "wu name"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const COMBOS = WU_COMBINATIONS.toLocaleString("en-US");

// Real output: the name mode is deterministic, so these match what visitors get.
const sample = (names: string[]) =>
  names.map((n) => {
    const r = nameFor(n)!;
    return { title: r.full, subtitle: `for “${n}”`, detail: r.origin };
  });

const EXAMPLES = [
  { label: "Classic names", results: sample(["Alex", "Maria", "Jordan"]) },
  { label: "More names", results: sample(["Chris", "Sarah", "Mike"]) },
  { label: "Even more", results: sample(["Jessica", "David", "Taylor"]) },
];

const FAQ = [
  {
    question: "What is my Wu-Tang name?",
    answer: `Type your first name (or full name, or nickname) into the box and press "Get my Wu name". The generator turns it into a two-word Wu-style name — a bold first word like Ruthless, Mighty or Celestial plus a character like Bandit, Monk or Professor — with a short made-up origin story. There are ${COMBOS} possible combinations.`,
  },
  {
    question: "Why do I get the same Wu-Tang name every time?",
    answer: "On purpose. Your name is run through a fixed hash, so the same name always gives the same Wu name — on any phone or computer, today or next year. Capital letters and extra spaces are ignored, so \"alex\" and \" Alex \" match. Want something different? Try your full name, a nickname, or press the random button.",
  },
  {
    question: "How did Wu-Tang Clan members get their names?",
    answer: "The group's members built their stage names from the things they loved: 1970s and 80s kung-fu films (the group name itself nods to the Wudang sword style seen in those movies), comic-book alter egos and superhero personas, mafia-movie and street nicknames, and terms from Five-Percent Nation teachings. Most members also carried several aliases at once, switching personas from song to song.",
  },
  {
    question: "Is this the official Wu-Tang name generator?",
    answer: "No. This is an unofficial fan tool made by randomtopics.app. It is not affiliated with, endorsed by or connected to Wu-Tang Clan, its members or its record labels. It doesn't use their logo, artwork or lyrics, and it never hands out a real member's name.",
  },
  {
    question: "Can I use my Wu name as a stage name or gamertag?",
    answer: "Sure. Results are generic word pairs, so they work well as gamertags, Discord and Twitch handles, DJ or rapper stage names, fantasy-team names or party icebreakers. If you plan to use one commercially, do a quick search first to make sure nobody else is already using it.",
  },
  {
    question: "How does this Wu-Tang Clan / Wutang Clan name generator work?",
    answer: `Whether you search for a Wu-Tang Clan name generator, Wutang Clan name generator, or Wutang name generator, typing any name here and pressing "Get my Wu name" gives an instant, fixed Wu-Tang Clan style rap alias out of ${COMBOS} combinations, plus a short origin legend. Or hit Random to roll fresh Wu names with no repeats — free, no signup.`,
  },
  {
    question: "Can I share my Wu-Tang name?",
    answer: "Yes. Download a ready-made square PNG card for Instagram, TikTok or a group chat, share it straight from your phone, or copy a link — anyone who opens the link sees exactly the same name.",
  },
  {
    question: "Is this Wu-Tang name generator free with no signup?",
    answer: `Yes. Type your name or hit 1-click Random for an instant Wu-Tang Clan style alias from ${COMBOS} combinations—100% free in your browser with no signup, no account, and free PNG card downloads.`,
  },
  {
    question: "Can I generate Wu-Tang Clan names for friends, groups, or playlists?",
    answer: `Yes. Enter any friend's first name, full name, or nickname to get their fixed Wu-Tang alias from ${COMBOS} combinations, or tap Random to roll fresh non-repeating crew names. Download a square PNG card or copy a share link for each person—free, no signup.`,
  },
  {
    question: "How do I get my Wu-Tang Clan name in 1 tap with no login?",
    answer: `Type your first name, full name, or nickname above and tap "Get my Wu name" to reveal your fixed two-word Wu-Tang Clan alias from ${COMBOS} combinations, complete with an origin legend and downloadable PNG card—100% free with no login.`,
  },
  {
    question: "Can I copy my classic Wu Tang Clan name in 1 click for free?",
    answer: `Yes. This instant, free Wu Tang name generator (and Wu Tang Clan name generator) builds a classic 90s kung-fu style two-word rap alias from ${COMBOS} combinations—hit "Copy name" for 1-click clipboard copy, grab a share link, or download the square PNG card with no login.`,
  },
];

export default function WuTangNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Wu-Tang Name Generator"
      heading={["Wu Tang Name Generator:", "Free Classic Wu-Tang Clan Name (1-Click Copy)"]}
      compactHeroOnMobile
      intro="Type your name (or tap Random) to generate a classic two-word Wu-Tang Clan style alias from 25,500 combinations with a custom origin legend. Copy in 1 click, browse your crew roll history, or save a clean 1080×1350 PNG poster card—100% free with no sign-up."
      description={DESCRIPTION}
      updated="2026-12-21"
      faq={FAQ}
      related={[
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/nickname-generator", label: "Nickname generator" },
        { href: "/username-generator", label: "Username generator" },
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/superhero-name-generator", label: "Superhero name generator" },
        { href: "/japanese-name-generator", label: "Japanese name generator" },
        { href: "/viking-name-generator", label: "Viking name generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/yo-mama-randomizer", label: "Yo Mama randomizer" },
        { href: "/games-that-shaped-me", label: "Games That Shaped Me template" },
        { href: "/band-name-generator", label: "Band name generator" },
        { href: "/mixtape-for-you", label: "Mixtape for You maker" },
      ]}
      inShort={
        <>
          Type any name into this free Wu-Tang Clan &amp; Wutang name generator to get an instant, fixed two-word rap alias from {COMBOS} kung-fu combinations plus a custom origin legend.
          The same name always returns the same Wu name, or you can roll fresh random aliases and download a shareable PNG card with no signup.
        </>
      }
      content={
        <>
          <SectionTitle>What&apos;s my Wu-Tang name?</SectionTitle>
          <p>
            This <strong>Wu-Tang name generator</strong> gives everyone a fixed Wu name. Type your name and it is hashed into one of{" "}
            {WU_FIRST.length} first words and one of {WU_SECOND.length} second words — {COMBOS} combinations in total, with a rare
            third flourish like &ldquo;of the Hidden Temple&rdquo; on top. Because the result is tied to your name, you can ask your friends
            &ldquo;what&apos;s my Wu-Tang name?&rdquo;, and they&apos;ll get the same answer when they type it in.
          </p>
          <SectionTitle>How a Wu-style name is built</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>First word</strong> — an attitude or title: Ruthless, Celestial, Unbothered, Doctah, Kung-Fu.</li>
            <li><strong>Second word</strong> — a character out of an old martial-arts film or comic: Assassin, Monk, Swordsman, Professor, Mantis.</li>
            <li><strong>Origin line</strong> — a one-line, tongue-in-cheek legend explaining how you earned it.</li>
          </ul>
          <SectionTitle>Wu Tang Clan name generator vs. a random Wu name</SectionTitle>
          <p>
            Most <strong>Wu Tang Clan name generator</strong> (or <strong>Wu-Tang Clan name generator</strong>) sites only do one thing: your name in, one name out. This one does that, and
            also has a random mode that never repeats a recent result — handy for picking a gamertag or naming a whole crew. Every result
            comes with a downloadable square card and a link that reopens the exact same <strong>Wu name</strong>.
          </p>
          <SectionTitle>Examples</SectionTitle>
          <GeneratorExamples note="Real results for common names — type the same name above and you'll get the same Wu name:" sets={EXAMPLES} />
          <p>
            Looking for a different kind of alias? Try the{" "}
            <a href="/character-name-generator" className={linkClass}>character name generator</a>, the{" "}
            <a href="/nickname-generator" className={linkClass}>nickname generator</a>, or the{" "}
            <a href="/japanese-name-generator" className={linkClass}>Japanese name generator</a>.
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Unofficial fan tool. Not affiliated with or endorsed by Wu-Tang Clan or its members. All word lists and origin lines are original.
          </p>
        </>
      }
    >
      <WuTangNameGenerator />
    </GeneratorPageShell>
  );
}

/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import NicknameGenerator from "@/components/generators/NicknameGenerator";
import { CURATED_NICKNAMES, NICKNAME_STYLES } from "@/data/nicknameIdeas";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/nickname-generator";
const UPDATED = "2026-12-21";
// Old title (rollback, 2026-12-14 #1485, 57 chars): "Nickname Generator — Cute, Funny, Gaming & Cool Nicknames"
// Old desc  (rollback, 2026-12-14 #1485, 152 chars): "Free nickname generator for cute, funny, gaming, cool & best friend nicknames. Enter a name for custom ideas or roll random picks, copy & save favorites."
// Old title (rollback, 2026-12-17 #1676 Wave-10, 56 chars): "Nickname Generator: Free Cute, Funny & Gaming (No Login)"
// Old desc  (rollback, 2026-12-17 #1676 Wave-10, 146 chars): "Free nickname generator with 150+ cute, funny, gaming, cool & BFF nicknames. Enter a name for instant custom ideas, 1-click copy & save — no login."
// Old title (rollback, 2026-12-18 #1753 Wave-21, 58 chars): "Nickname Generator: 150+ Cute, Funny & Gaming Ideas (Free)"
// Old desc  (rollback, 2026-12-18 #1753 Wave-21, 147 chars): "Free nickname generator: 150+ cute, funny, gaming, cool & BFF nickname ideas, or enter any name for 50 custom picks. 1-click copy & save — no login."
// Old title (rollback, 2026-12-19 #1835 pre-Wave-34, 58 chars): "Nickname Generator: 150+ Cute, Funny, Cool & Custom (Free)"
// Old desc  (rollback, 2026-12-19 #1835 pre-Wave-34, 147 chars): "Free nickname generator: roll 150+ cute, funny, cool, gaming & BFF nicknames, or enter any name for 50 custom picks. 1-click copy & save, no login."
// Old title (rollback, 2026-12-19 #1835 Wave-34, 58 chars): "Nickname Generator: 150+ Free Ideas & Custom Maker (1-Tap)"
// Old desc  (rollback, 2026-12-19 #1835 Wave-34, 143 chars): "Generate & copy nickname ideas in 1 click: 150+ cute, funny, cool, gaming & BFF picks or type a name for 50 custom nicknames. Free, no signup."
// Old title (rollback, 2026-12-19 #1859 Wave-38, 57 chars): "Nickname Generator: Cute, Cool, Gaming & Couple Nicknames"
// Old desc  (rollback, 2026-12-19 #1859 Wave-38, 145 chars): "1-click nickname generator for cute, cool, funny, gaming & couple nicknames: roll 150+ ideas or enter a name for 50 custom picks. Free, no login."
// Old title (rollback, 2026-12-20 #1883 Wave-42, 56 chars): "Nickname Generator: Cool, Cute & Gaming Nicknames (Free)"
// Old desc  (rollback, 2026-12-20 #1883 Wave-42, 141 chars): "Free instant nickname generator: roll 150+ cool, cute, gaming & funny nicknames, or type any name for 50 custom picks. 1-click copy, no login."
// Old title (rollback, 2026-12-22 Wave-46 #1987, 52 chars): "Nickname Generator: 150+ Free Nickname Ideas & Maker"
// Old desc  (rollback, 2026-12-22 Wave-46 #1987, 143 chars): "Free instant nickname generator & nickname ideas: roll 150+ cute, cool, funny & gaming picks or enter a name for 50 custom nicknames. No login."
const TITLE = "Nickname Generator: 150 Free Cute, Cool & Gaming Ideas";
const DESCRIPTION =
  "Free nickname generator: roll 150 cute, cool, funny, gaming & BFF picks—or type any name for 50 custom nicknames. 1-click copy, free, no login.";

const SOCIAL = generatorSocial({
  card: "character-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Nickname generator with cute, funny, gaming, cool, and best friend styles plus custom name blending",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "nickname generator",
    "cute nickname generator",
    "funny nickname generator",
    "gaming nickname generator",
    "cool nicknames",
    "best friend nicknames",
    "nickname maker from my name",
    "random nickname ideas",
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
    question: "How do I generate personalized nicknames from my name?",
    answer:
      "Type any first name (like Alex, Maya, or Sam) into the optional name box above, choose a style (Cute, Funny, Gaming, Cool, Best Friend, or All Styles), and press Generate. The tool builds custom nicknames using your full name, shortened stem, and initial.",
  },
  {
    question: "Can I use this nickname generator without entering a name?",
    answer:
      `Yes. Leave the name box blank to roll from ${CURATED_NICKNAMES.length} standalone curated nicknames across all 5 styles — ideal for contact names, group chats, pets, Discord servers, or character handles.`,
  },
  {
    question: "What nickname styles are supported?",
    answer:
      "Five popular styles: Cute (sweet and cozy pet names), Funny (playful puns and inside-joke titles), Gaming (clean esports and Discord callouts), Cool (sleek, minimal one- and two-word aliases), and Best Friend (warm, loyal BFF nicknames).",
  },
  {
    question: "Are the gaming nicknames short enough for Discord, Xbox, and Steam?",
    answer:
      "Yes. Both standalone and personalized gaming nicknames stay concise, readable on voice chat, and free of messy random digit strings. For strict platform character checks, pair this with our dedicated Username Generator.",
  },
  {
    question: "How do I save and copy my favorite nickname ideas?",
    answer:
      "Click Copy on any card to copy a single nickname instantly, Copy All for the current batch, or Save to pin your top picks into the Saved Nicknames shortlist stored locally in your browser.",
  },
  {
    question: "Is my entered name stored on a server or sent to an AI?",
    answer:
      "No. Everything runs 100% locally in your browser with zero account required. Your optional name input and saved favorites never leave your device.",
  },
  {
    question: "Is this nickname generator free to use with no login or signup?",
    answer:
      `Yes. Generate unlimited custom nicknames from any name or roll from ${CURATED_NICKNAMES.length} curated cute, funny, gaming, cool, and best friend picks, copy in 1 click, and save favorites locally — 100% free with no login, no signup, and no app download.`,
  },
  {
    question: "What makes a good nickname for a friend, partner, or gamer tag?",
    answer:
      `Great nicknames are short, easy to say aloud, and tied to a real vibe: pick Cute for sweet two-syllable pet names, Funny for playful inside-joke puns, Gaming for crisp voice-chat callouts, Cool for sleek aliases, or Best Friend for loyal BFF titles — or enter any first name above for 50 instant custom nickname ideas.`,
  },
  {
    question: "How do I find a catchy nickname for myself, a friend, or a social bio?",
    answer:
      `Leave the name box empty to roll from ${CURATED_NICKNAMES.length} curated cute, funny, cool, gaming, and best friend nicknames, or enter any first name to generate 50 custom nicknames built from your full name, stem, and initial. Copy any pick in 1 click or pin favorites locally—100% free with no login.`,
  },
];

const STYLE_SAMPLES = NICKNAME_STYLES.map((style) => {
  const picks = CURATED_NICKNAMES.filter((n) => n.style === style).slice(0, 4);
  return {
    style,
    examples: picks.map((p) => p.nickname).join(", "),
    bestFor:
      style === "Cute"
        ? "Partners, cozy chats, pets & soft bios"
        : style === "Funny"
          ? "Group chats, siblings & inside jokes"
          : style === "Gaming"
            ? "Discord, Steam, Xbox, Twitch & squads"
            : style === "Cool"
              ? "Display names, creative aliases & social handles"
              : "Contact names, matching duos & day-one friends",
  };
});

export default function NicknameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Nickname Generator"
      heading={["Nickname Generator:", "150+ Free Nickname Ideas & Custom Name Maker"]}
      intro={`Find a catchy nickname fast—roll ${CURATED_NICKNAMES.length}+ free cute, cool, funny, gaming & BFF nickname ideas or enter any name for 50 custom nicknames with 1-click copy. No login.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free nickname generator creates 1–10 nickname ideas in 1 click across 5 styles ({NICKNAME_STYLES.join(", ")}).
          Enter an optional first name to unlock 50 custom personalized nicknames built from your name, shortened stem, and
          initial, or leave it blank to roll from {CURATED_NICKNAMES.length} curated nicknames with 1-click copy and
          browser-saved favorites — no login or signup required.
        </>
      }
      related={[
        { href: "/drag-name-generator", label: "Drag name generator" },
        { href: "/discord-name-generator", label: "Discord name generator" },
        { href: "/username-generator", label: "Username generator" },
        { href: "/roll-a-username-codes", label: "Roll a Username codes" },
        { href: "/free-fire-name-generator", label: "Free Fire name generator" },
        { href: "/aesthetic-username-generator", label: "Aesthetic username generator" },
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/random-person-generator", label: "Random person generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/woman-name-generator", label: "Random girl & woman name generator" },
        { href: "/middle-name-generator", label: "Middle name generator" },
        { href: "/superhero-name-generator", label: "Superhero name generator" },
        { href: "/planet-name-generator", label: "Planet name generator" },
        { href: "/xbox-username-generator", label: "Xbox username generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Nickname styles and when to use each one</SectionTitle>
          <p>
            The best nicknames actually stick because they are effortless to say aloud and match your real dynamic. A
            two-syllable pet name fits a phone contact or partner, a punchy pun shines in a group chat, and a crisp
            CamelCase handle reads cleanly on a game leaderboard.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-nick-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Sample Nicknames</th>
                  <th className="py-2">Best Used For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_SAMPLES.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">{row.style}</td>
                    <td className="py-2 pr-3">{row.examples}</td>
                    <td className="py-2 text-[var(--text-muted)]">{row.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Three quick ways to make a custom nickname stick</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Shorten first, style second:</strong> Trimming a longer name down to its crisp first syllable
              (like <em>Alex</em> or <em>Sam</em>) makes cute suffixes, cool tags, and gamer handles flow naturally.
            </li>
            <li>
              <strong>Tie it to a real habit:</strong> A funny title like <em>Snack Bandit</em> or{" "}
              <em>Coffee Copilot</em> feels personal right away when it matches an everyday inside joke.
            </li>
            <li>
              <strong>Save 3 candidates and test them aloud:</strong> Pin your favorites in the shortlist above, say
              them in a casual sentence, and pick the one that makes you grin without feeling forced.
            </li>
          </ul>

          <SectionTitle>Need a matching handle or stylized display name?</SectionTitle>
          <p>
            Turning your nickname into an online account? Check platform length rules with our{" "}
            <a href="/username-generator" className={linkClass}>
              username generator
            </a>{" "}
            or{" "}
            <a href="/discord-name-generator" className={linkClass}>
              Discord name generator
            </a>
            , try the{" "}
            <a href="/aesthetic-username-generator" className={linkClass}>
              aesthetic username generator
            </a>
            , dress it up for a bio in the{" "}
            <a href="/fancy-text-generator" className={linkClass}>
              fancy text generator
            </a>
            , browse real full names with the{" "}
            <a href="/random-name-generator" className={linkClass}>
              random name generator
            </a>
            , build a full profile in our{" "}
            <a href="/random-person-generator" className={linkClass}>
              random person generator
            </a>
            , or invent a heroic alter ego in our{" "}
            <a href="/superhero-name-generator" className={linkClass}>
              superhero name generator
            </a>
            .
          </p>
        </>
      }
    >
      <NicknameGenerator />
    </GeneratorPageShell>
  );
}

/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool New Year's Eve links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import ChristmasNameGenerator from "@/components/generators/ChristmasNameGenerator";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { LETTER_NAMES, MONTHS, MONTH_NAMES, XMAS_FIRST, XMAS_LAST, XMAS_STYLES, christmasGenerator } from "@/lib/generators/christmasNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/christmas-name-generator";
const COMBOS = XMAS_STYLES.reduce((n, s) => n + XMAS_FIRST.filter((f) => f.style === s.id).length * XMAS_LAST.filter((l) => l.style === s.id).length, 0);
// Old title (rollback, 2026-12-13, 62 chars): "Christmas Name Generator: Funny Names & Secret Santa Codenames"
// Old desc (rollback, 2026-12-13, 171 chars): "Free Christmas name generator: funny and cute Christmas names, Secret Santa codenames for gift tags and reindeer names — plus a “your Christmas name” chart by birth month."
// Rollback 2026-12-18 (Item #1712 Wave-15):
// old title (57): "Christmas Name Generator: Free Funny & Secret Santa Names"
// old desc  (144): "Free instant Christmas name generator: funny, cute, reindeer & Secret Santa codenames plus a birth-month chart for party tags & chats. No signup."
// Rollback 2026-12-18 (Item #1766 Wave-25):
// old title (55): `Christmas Name Generator: ${COMBOS.toLocaleString("en-US")} Funny & Santa (1-Click)`
// old desc  (145): `Free 1-click Christmas name generator: ${COMBOS.toLocaleString("en-US")} funny, cute, reindeer & Secret Santa codenames + birth-month chart. Instant copy for tags. No login.`
const TITLE = `Christmas Name Generator: Free ${COMBOS.toLocaleString("en-US")} Funny & Secret Santa`;
const DESCRIPTION = `Free Christmas name generator: roll ${COMBOS.toLocaleString("en-US")} funny, cute, reindeer & Secret Santa names in 1 click + birth-month chart for tags & parties. No signup.`;
const SOCIAL = generatorSocial({ card: "christmas-name-generator", title: TITLE, description: DESCRIPTION, alt: "Christmas Name Generator — funny names, Secret Santa codenames and reindeer names" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["christmas name generator", "funny christmas name generator", "christmas names", "secret santa name ideas", "christmas name generator for gifts", "reindeer name generator", "your christmas name birth month"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

// Real output from the generator with fixed seeds.
const EXAMPLES = [
  { label: "Funny", results: christmasGenerator.generate({ style: ["funny"] }, 4, [], 121).results },
  { label: "Secret Santa codenames", results: christmasGenerator.generate({ style: ["codename"] }, 4, [], 122).results },
  { label: "Cute & reindeer", results: christmasGenerator.generate({ style: ["cute", "reindeer"] }, 4, [], 123).results },
];

const FAQ = [
  {
    question: "How does the Christmas name generator work?",
    answer: `Pick one or more styles — funny, cute, Secret Santa codename or reindeer/pet — and press Generate. Each name joins a festive first name with a matching last name from the same style, so there are ${COMBOS.toLocaleString("en-US")} possible names and no repeats until you have seen them all.`,
  },
  {
    question: "What is my Christmas name?",
    answer: "Use the chart on this page: take the first letter of your first name and your birth month. For example, Sam born in October is Sugarplum Gingerbread. It is the classic party game for office newsletters and family group chats.",
  },
  {
    question: "Can I use these names on gift tags?",
    answer: "Yes — that is what the Secret Santa codename style is for. Sign the tag as “Agent Tinsel” or “Duchess Snowglobe” instead of your real name, and the recipient has to guess who it is from. It also works for “From: Santa's Elf” style tags for kids.",
  },
  {
    question: "Are there names for pets or a reindeer?",
    answer: "The reindeer & pet style gives names like Pinecone Frostantler or Biscuit Snowhoof — good for a new puppy at Christmas, an Elf on the Shelf helper, a stuffed toy or your own made-up reindeer.",
  },
  {
    question: "Can I spin a wheel instead?",
    answer: "Generate 10 or 20 names, copy them and paste them into the wheel of names to spin for them at a party. To draw names for gift giving, use the Secret Santa generator instead.",
  },
  {
    question: "Can I copy Christmas & Secret Santa names in 1 click without logging in?",
    answer: `Yes. Roll 1, 5, 10, or 20 of the ${COMBOS.toLocaleString("en-US")} funny, cute, reindeer, and Secret Santa codenames in one click, then hit Copy results for gift tags and party chats or Copy share link to send your batch — 100% free with no login.`,
  },
  {
    question: "How do I use this Christmas name generator for an office party, gift tags, or group chat?",
    answer: "Pick Funny or Secret Santa codename above, draw a batch of 10 or 20 names, and copy them in 1 click for name badges, anonymous gift tags, or December Slack and WhatsApp nicknames — or let guests look up their own name on the first-letter + birth-month chart below.",
  },
];

export default function ChristmasNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Christmas Name Generator"
      heading={["Christmas Name Generator:", `Free ${COMBOS.toLocaleString("en-US")} Funny & Secret Santa`]}
      intro={`Roll ${COMBOS.toLocaleString("en-US")} funny, cute, reindeer & Secret Santa names in 1 click — plus a first-letter + birth-month chart & instant copy for gift tags and parties. Free, no signup.`}
      description={DESCRIPTION}
      updated="2026-12-18"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/scattergories-list-generator", label: "Scattergories list generator" },
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/question-of-the-day/christmas", label: "Christmas question of the day" },
        { href: "/charades/christmas", label: "Christmas charades" },
        { href: "/random-bible-verse-generator", label: "Random Bible Verse Generator" },
        { href: "/elf-name-generator", label: "Elf name generator" },
        { href: "/secret-santa-generator", label: "Secret Santa generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
      ]}
      inShort={
        <>
          This free 1-click Christmas name generator creates {COMBOS.toLocaleString("en-US")} festive nicknames like{" "}
          <strong>Figgy Snowpants</strong> and <strong>Agent Tinsel</strong> across 4 styles (funny, cute, Secret Santa codename, and reindeer/pet),
          plus a first-letter + birth-month chart—all with instant copy and no login required.
        </>
      }
      content={
        <>
          <SectionTitle>Which Christmas name style should you pick?</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]"><th className="py-2 pr-3">Style</th><th className="py-2 pr-3">Example</th><th className="py-2">Best for</th></tr>
              </thead>
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                {XMAS_STYLES.map((s) => {
                  const f = XMAS_FIRST.find((x) => x.style === s.id)!;
                  const l = XMAS_LAST.find((x) => x.style === s.id)!;
                  return <tr key={s.id}><td className="whitespace-nowrap">{s.label}</td><td className="text-[var(--text-primary)]">{f.name} {l.name}</td><td className="text-[var(--text-secondary)]">{s.use}</td></tr>;
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>What&apos;s your Christmas name? (first letter + birth month)</SectionTitle>
          <p>Take the first letter of your first name for your first Christmas name, then your birth month for your last name.</p>
          <div className="grid sm:grid-cols-2 gap-4 not-prose text-sm">
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
              {Object.entries(LETTER_NAMES).map(([letter, name]) => (
                <li key={letter}><span className="font-semibold text-[var(--text-primary)]">{letter}</span> — {name}</li>
              ))}
            </ul>
            <ul className="space-y-1">
              {MONTHS.map((m, i) => (
                <li key={m}><span className="font-semibold text-[var(--text-primary)]">{m}</span> — {MONTH_NAMES[i]}</li>
              ))}
            </ul>
          </div>
          <p>Example: Taylor, born in July → <strong>Tinsel Gumdrop</strong>. Post your result in the family group chat and make everyone share theirs.</p>

          <SectionTitle>Ideas for using your Christmas name</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Gift tags</strong> — sign Secret Santa presents with a codename so nobody can guess who it is from.</li>
            <li><strong>Ugly sweater party</strong> — print funny names on name tags as people arrive.</li>
            <li><strong>Group chat</strong> — rename the family or office chat members for December.</li>
            <li><strong>Kids</strong> — give each child an elf name for letters from the North Pole.</li>
          </ul>
          <p>
            More for the holidays: play a festive round with our{" "}
            <Link prefetch={false} href="/scattergories-list-generator" className={linkClass}>Scattergories list generator</Link>{" "}
            (includes a Christmas deck) or warm up the room with today&apos;s{" "}
            <Link prefetch={false} href="/question-of-the-day" className={linkClass}>Question of the Day</Link>, plus{" "}
            <Link prefetch={false} href="/question-of-the-day/christmas" className={linkClass}>Christmas question of the day</Link>,{" "}
            <Link prefetch={false} href="/elf-name-generator" className={linkClass}>fantasy elf names</Link>,{" "}
            <Link prefetch={false} href="/charades/christmas" className={linkClass}>Christmas charades</Link>,{" "}
            <Link prefetch={false} href="/trivia-questions/christmas" className={linkClass}>Christmas trivia</Link>,{" "}
            <Link prefetch={false} href="/random-bible-verse-generator" className={linkClass}>Christmas &amp; Nativity Bible verses</Link> and the{" "}
            <Link prefetch={false} href="/new-years-resolution-generator" className={linkClass}>New Year&apos;s resolution generator</Link>.
          </p>

          <SectionTitle>Examples</SectionTitle>
          <GeneratorExamples note="Real output for each style:" sets={EXAMPLES} />
          <aside className="mt-6 rounded-xl border border-white/10 p-4 not-prose" aria-label="New Year's Eve party links">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-2">
              Planning New Year&apos;s Eve?
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <a href="/new-years-resolution-generator" className={linkClass}>New Year&apos;s resolution generator</a>
              <a href="/trivia-questions/new-year" className={linkClass}>New Year&apos;s trivia questions</a>
              <a href="/would-you-rather/new-year" className={linkClass}>New Year&apos;s would you rather</a>
            </div>
          </aside>
        </>
      }
    >
      <ChristmasNameGenerator />
    </GeneratorPageShell>
  );
}

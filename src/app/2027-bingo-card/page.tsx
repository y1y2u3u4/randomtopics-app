import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import Bingo2027Card from "@/components/generators/Bingo2027Card";
import { ALL_GOALS, GOAL_CATEGORIES, THEME_LIST } from "@/data/bingo2027";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/2027-bingo-card";
const TITLE = "2027 Bingo Card Template: New Year Goals & Ideas (Free)";
const DESCRIPTION = `Free interactive 2027 bingo card maker & printable template with ${ALL_GOALS.length} concrete New Year goal ideas across 7 categories. Edit 3×3, 4×4 or 5×5, check off all year, compare with friends & save PNG/PDF.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "2027 bingo card",
    "2027 bingo card template",
    "2027 bingo card ideas",
    "2027 goals bingo",
    "new year bingo card 2027",
    "blank 2027 bingo template",
    "printable 2027 bingo card",
    "vision board bingo 2027",
    "2027 resolution bingo",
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
    question: "How do I make a custom 2027 bingo card for free?",
    answer: `Pick a grid size (5×5, 4×4 or 3×3), click any square to write your own goal or hit One-click fill to populate it from ${ALL_GOALS.length} concrete 2027 goal ideas. Your card saves automatically in your browser with no sign-up, watermark, or paywall.`,
  },
  {
    question: "Can I check off my 2027 bingo card throughout the whole year?",
    answer: "Yes. Switch to Check off mode whenever you complete a goal and bookmark this page. Everything stays saved in this browser all year, and completing any row, column, or diagonal triggers a Bingo celebration.",
  },
  {
    question: "How do I share my 2027 bingo card with friends without letting them edit it?",
    answer: "Press Share with friends to copy a view-only link. Your friend sees your card and progress read-only, plus a button to build their own 2027 bingo card and compare side by side. Your edit key never leaves your device.",
  },
  {
    question: "Can I download a blank 2027 bingo card template or print a PDF?",
    answer: "Yes. Click Blank template to switch to clean empty squares with a write-in name and date line, then press Print / Save PDF for a single-page printable sheet or Save PNG for a crisp 1080×1350 image you can annotate on an iPad or post to Instagram Stories.",
  },
  {
    question: "What grid size should I pick: 3×3, 4×4, or 5×5?",
    answer: "5×5 (24 goals plus a customizable FREE SPACE) is the classic year-long vision board bingo. Choose 4×4 (16 goals) for a focused year or quarterly challenge, and 3×3 (8 goals plus a free center) for a quick reset or monthly sprint.",
  },
  {
    question: "What are good goals to put on a 2027 New Year bingo card?",
    answer: "Mix big milestones with small, joyful wins so you keep momentum past January. Combine concrete health habits (walk 8,000 steps five days in a row), money wins (cancel 2 unused subscriptions), reading, travel, relationships, fun experiences, and tiny everyday joys.",
  },
];

export default function Bingo2027CardPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="2027 Bingo Card Maker"
      heading={["2027 Bingo", "Card"]}
      intro={`Build, customize, and check off your 2027 goals all year. ${ALL_GOALS.length} concrete ideas, 4 share-worthy themes, blank PDF/PNG template, and friend compare.`}
      description={DESCRIPTION}
      updated="2026-12-26"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          A free, browser-local <strong>2027 bingo card template &amp; maker</strong>: edit any square on a 5×5, 4×4, or 3×3 board, fill it in one click from{" "}
          <strong>{ALL_GOALS.length} concrete New Year goal ideas</strong> across 7 categories (Health, Money, Travel, Reading, Relationships, Fun, and Little Joys),
          check off squares all year with automatic saving, share a view-only link so friends can compare side by side, and export a print-ready PDF, PNG, or blank template.
          No login, no watermark.
        </>
      }
      related={[
        { href: "/word-of-the-year-generator", label: "Word of the year generator" },
        { href: "/bingo-card-generator", label: "Bingo card generator (custom & 1–75)" },
        { href: "/new-years-resolution-generator", label: "New Year's resolution generator" },
        { href: "/question-of-the-day/new-year", label: "New Year question of the day" },
        { href: "/trivia-questions/new-year", label: "New Year's Eve trivia" },
        { href: "/would-you-rather/new-year", label: "New Year's Eve would you rather" },
        { href: "/friends-wrapped", label: "Friends Wrapped ideas" },
      ]}
      content={
        <>
          <SectionTitle>How to play a 2027 Goal Bingo</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li><strong>Pick your grid &amp; theme.</strong> Choose 5×5 for a classic full-year card (with a customizable center free space), 4×4 for 16 focused goals, or 3×3 for a sprint. Switch between {THEME_LIST.map((t) => t.name).join(", ")}.</li>
            <li><strong>Fill it with real, doable squares.</strong> Click any square to write your own goal, hit <strong>One-click fill</strong> by category, or hover any tile and click <strong>↻</strong> to swap just one square.</li>
            <li><strong>Check off wins all year.</strong> Switch to <strong>Check off</strong> mode whenever you finish a square. Your card auto-saves in your browser — every completed row, column, or diagonal triggers a Bingo celebration.</li>
            <li><strong>Save, print, or post.</strong> Export a high-resolution 1080×1350 PNG for Instagram Stories and Pinterest, print a single-page PDF for your wall or bullet journal, or toggle <strong>Blank template</strong> to fill by hand.</li>
            <li><strong>Play with friends.</strong> Tap <strong>Share with friends</strong> to copy a view-only link. They see your progress read-only and can create their own card to compare side by side.</li>
          </ol>

          <SectionTitle>4 Instagram-worthy themes built in</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]">
                  <th className="py-2 pr-3">Theme</th>
                  <th className="py-2 pr-3">Vibe</th>
                  <th className="py-2">Best for</th>
                </tr>
              </thead>
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                <tr><td><strong>Cozy Paper</strong></td><td>Warm cream &amp; terracotta ink</td><td>Everyday journaling, warm prints</td></tr>
                <tr><td><strong>Pastel Scrapbook</strong></td><td>Blush, butter &amp; sticker tape</td><td>Instagram Stories, aesthetic vision boards</td></tr>
                <tr><td><strong>Botanical Sage</strong></td><td>Eucalyptus green &amp; warm sand</td><td>Calm routines, desk prints</td></tr>
                <tr><td><strong>Midnight Sparkle</strong></td><td>NYE navy &amp; champagne gold</td><td>New Year&apos;s Eve parties &amp; countdown posts</td></tr>
              </tbody>
            </table>
          </div>

          <SectionTitle>Blank 2027 bingo template &amp; printing tips</SectionTitle>
          <p>
            Prefer pen and paper or an Apple Pencil? Click <strong>Blank template</strong> right under the card to clear every square while keeping a clean header, write-in name and date line, and your chosen border theme. Print at <strong>100% scale</strong> on US Letter or A4 paper (1 card fits cleanly on one page with menus and ads automatically hidden), or download the <strong>1080×1350 PNG</strong> to draw checkmarks in Goodnotes, Canva, or Instagram Stories.
          </p>

          <SectionTitle>{ALL_GOALS.length} concrete 2027 bingo card ideas (copy-ready)</SectionTitle>
          <p>
            The secret to finishing a year-long bingo card is mixing ambitious goals with tiny, specific wins you can actually check off on a random Tuesday. Here is every goal in our generator, grouped by category:
          </p>
          <div className="space-y-5 pt-2">
            {GOAL_CATEGORIES.map((cat) => (
              <div key={cat.id}>
                <h3 className="text-base font-bold text-[var(--text-primary)] mb-2">
                  <span aria-hidden="true" className="mr-1.5">{cat.emoji}</span>
                  {cat.label} ({cat.goals.length} ideas)
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 list-disc pl-5 text-sm">
                  {cat.goals.map((goal) => (
                    <li key={goal}>{goal}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <SectionTitle>More New Year &amp; bingo tools</SectionTitle>
          <p>
            Pick a theme for your goals with the{" "}
            <Link prefetch={false} href="/word-of-the-year-generator" className={linkClass}>word of the year generator</Link>. Hosting a party or classroom game instead of a personal goal board? Use our{" "}
            <Link prefetch={false} href="/bingo-card-generator" className={linkClass}>bingo card generator</Link> for custom words, 1–75 number cards, and an auto-caller. Planning your night? Try the{" "}
            <Link prefetch={false} href="/new-years-resolution-generator" className={linkClass}>New Year&apos;s resolution generator</Link>,{" "}
            <Link prefetch={false} href="/trivia-questions/new-year" className={linkClass}>New Year&apos;s Eve trivia</Link>,{" "}
            <Link prefetch={false} href="/would-you-rather/new-year" className={linkClass}>New Year&apos;s Eve would you rather</Link>, or{" "}
            <Link prefetch={false} href="/question-of-the-day/new-year" className={linkClass}>New Year question of the day</Link>.
          </p>
        </>
      }
    >
      <Bingo2027Card />
    </GeneratorPageShell>
  );
}

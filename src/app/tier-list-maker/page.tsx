/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import TierListMakerTool from "@/components/generators/TierListMakerTool";
import { TIER_LIST_PRESETS } from "@/lib/generators/tierList";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/tier-list-maker";
const UPDATED = "2026-12-29";
const TITLE = "Free Tier List Maker — No Sign-Up, No Watermark Online";
const DESCRIPTION =
  "Free tier list maker: drag photos or text cards into custom S–F rows, try 4 instant presets, and export HD PNGs locally. No sign-up, no watermark.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "tier list maker",
    "free tier list maker",
    "tier list maker no sign up",
    "tier list maker no watermark",
    "tier list template",
    "custom tier list maker",
    "rank tier list online",
    "drag and drop tier list",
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
    question: "How do I make a tier list without creating an account?",
    answer:
      "Start dragging immediately on this page—no account, email, or login is ever asked. Pick one of the four built-in presets (Snacks, Movies, Gaming Genres, or Pizza Toppings), drop your own photos directly onto the Unranked tray, or add custom text cards, then click Download HD PNG to save your chart.",
  },
  {
    question: "Does the downloaded PNG have a watermark?",
    answer:
      "No. Every PNG is rendered locally at 1600px wide via HTML5 Canvas with zero watermarks, zero logos, and zero corner URLs. You can also switch between Dark PNG and Light PNG themes before exporting.",
  },
  {
    question: "Are my uploaded images sent to a server or used by AI?",
    answer:
      "Never. Your images stay 100% inside your browser using local object URLs and local HTML5 Canvas rendering. There are zero server uploads, zero cloud storage, and zero AI calls.",
  },
  {
    question: "Can I rename tiers, change row colors, or add more than 6 rows?",
    answer:
      "Yes. Click any tier badge (S, A, B, C, D, F) or its gear icon to rename the label, pick from 12 high-contrast swatches or any custom hex color, empty the row, or delete it. Use the ▲/▼ buttons to reorder rows and + Add Tier Row to build boards with 2 to 10 custom tiers.",
  },
  {
    question: "How does dragging work on a phone or touchscreen?",
    answer:
      "On phones and tablets, tap any card to highlight it and then tap any S–F tier row to snap it straight into place. On desktop, you can drag and drop cards between rows, drop one card onto another to reorder within a row, or select a card and press S, A, B, C, D, or F on your keyboard.",
  },
  {
    question: "How does Copy Share Link work with photos vs. text cards?",
    answer:
      "Copy Share Link packs your board title, tier labels, colors, and text/emoji cards into the URL hash (#tier=...) on your device—nothing is stored on a server. Because uploaded photos stay strictly local for privacy, use Download HD PNG when sharing image-based tier lists.",
  },
];

const COMPARISON_ROWS: readonly [string, string, string][] = [
  ["Account & Login Wall", "100% Free · Zero sign-up required", "Often requires account to save or share"],
  ["PNG Watermark", "Clean 1600px HD PNG · Zero watermark", "Watermarked export or paywalled HD"],
  ["Photo Privacy", "100% browser-local · Zero uploads", "Requires uploading image packs to servers"],
  ["Zero-Upload Trial", "4 instant presets + text cards + image drop", "Must search community templates first"],
  ["Row Customization", "Rename, recolor, reorder, add/delete (2–10 rows) + Undo", "Fixed tiers or no undo history"],
  ["Mobile & Keyboard", "Tap-to-place on phones + S–F keyboard shortcuts", "Clunky desktop-only drag handlers"],
];

export default function TierListMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Free Tier List Maker"
      heading={["Tier List", "Maker"]}
      intro="Drag local photos or custom text cards into customizable S–F tiers, test 4 instant presets in 1 second, and download a crisp 1600px HD PNG directly in your browser. 100% free, zero uploads, no sign-up, and no watermark."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This <strong>free tier list maker</strong> lets you build custom S, A, B, C, D, and F
          rankings right in your browser with <strong>no sign-up and no watermark</strong>. Try
          four instant presets (<strong>Snacks</strong>, <strong>Movies</strong>,{" "}
          <strong>Gaming Genres</strong>, and <strong>Pizza Toppings</strong>), drop local photos
          or paste screenshots directly onto the board, add custom text cards, customize tier names
          and colors, and download a clean <strong>1600px HD PNG</strong> locally with zero uploads.
        </>
      }
      related={[
        { href: "/bracket-maker", label: "Tournament bracket maker" },
        { href: "/ship-tier-list", label: "Ship tier list maker" },
        { href: "/my-9-movies", label: "My 9 Movies 3×3 grid" },
        { href: "/my-9-albums", label: "My 9 Albums 3×3 grid" },
        { href: "/my-9-books", label: "My 9 Books 3×3 grid" },
        { href: "/ship-dynamic-template", label: "Ship dynamic template" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/decision-maker", label: "Decision maker" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>Why this free tier list maker beats login-walled tools</SectionTitle>
          <p>
            Most online tier list makers bury your board under popups or lock saving behind an
            account. Every step here runs locally in your browser so you can rank, customize, and
            export cleanly in seconds:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Feature</th>
                  <th scope="col" className="py-2 pr-3">This Tier List Maker</th>
                  <th scope="col" className="py-2">Typical Login-Walled Makers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {COMPARISON_ROWS.map(([feat, ours, others]) => (
                  <tr key={feat}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">
                      {feat}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-cyan-200">{ours}</td>
                    <td className="py-2.5 text-slate-300">{others}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How to make a custom tier list in 4 fast steps</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5 text-slate-200">
            <li>
              <strong className="text-[#eef2ff]">Start with a preset or your own cards:</strong>{" "}
              Click Snacks, Movies, Gaming Genres, or Pizza Toppings for instant 1-second play, or
              drop local PNG/JPG/WebP photos (or press <kbd>Ctrl+V</kbd> / <kbd>⌘+V</kbd>) right
              onto the Unranked tray.
            </li>
            <li>
              <strong className="text-[#eef2ff]">Drag, tap, or keyboard-rank into S–F:</strong>{" "}
              Drag tiles across rows or onto another tile to reorder inside a row. On phones, tap a
              card and tap its target tier; on desktop, select a card and press{" "}
              <kbd>S</kbd>, <kbd>A</kbd>, <kbd>B</kbd>, <kbd>C</kbd>, <kbd>D</kbd>, or{" "}
              <kbd>F</kbd>.
            </li>
            <li>
              <strong className="text-[#eef2ff]">Customize every tier row:</strong> Click any row
              badge or ⚙ button to rename labels (for example, GOAT / Must-Try / Mid / Skip), pick a
              swatch or custom hex color, move rows ▲/▼, or add up to 10 rows.
            </li>
            <li>
              <strong className="text-[#eef2ff]">Export a watermark-free HD PNG:</strong> Pick Dark
              PNG or Light PNG and click <strong>Download HD PNG</strong> for a crisp 1600px image,
              or click <strong>Copy Share Link</strong> to send text-based boards to friends.
            </li>
          </ol>

          <SectionTitle>4 built-in instant presets (zero upload needed)</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TIER_LIST_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="rounded-xl border border-white/12 bg-slate-950/80 p-3.5 space-y-1.5"
              >
                <p className="text-sm font-extrabold text-[#eef2ff]">
                  <span aria-hidden="true" className="mr-1.5">{preset.emoji}</span>
                  {preset.name}
                </p>
                <p className="text-xs text-slate-300">{preset.tagline}</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {preset.items.map((i) => i.label).join(" · ")}
                </p>
              </div>
            ))}
          </div>

          <SectionTitle>More visual ranking, bracket &amp; grid makers</SectionTitle>
          <p className="text-slate-200">
            Want a head-to-head elimination vote instead of S–F tiers? Run a 2–64 entry tournament
            with our{" "}
            <a href="/bracket-maker" className={linkClass}>
              Bracket Maker
            </a>
            . Ranking fandom pairings or romance tropes? Try the dedicated{" "}
            <a href="/ship-tier-list" className={linkClass}>
              Ship Tier List Maker
            </a>{" "}
            and{" "}
            <a href="/ship-dynamic-template" className={linkClass}>
              Ship Dynamic Template
            </a>
            . Prefer a clean 3×3 collage of your all-time favorites? Build one in{" "}
            <a href="/my-9-movies" className={linkClass}>
              My 9 Movies
            </a>
            ,{" "}
            <a href="/my-9-albums" className={linkClass}>
              My 9 Albums
            </a>
            , or{" "}
            <a href="/my-9-books" className={linkClass}>
              My 9 Books
            </a>
            .
          </p>
        </div>
      }
    >
      <TierListMakerTool />
    </GeneratorPageShell>
  );
}

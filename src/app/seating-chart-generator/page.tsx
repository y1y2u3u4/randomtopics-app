import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import SeatingChartApp from "@/components/generators/SeatingChartApp";
import { SEATING_LAYOUT_TABLE } from "@/lib/generators/seatingChart";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/seating-chart-generator";
const UPDATED = "2026-12-13";
const TITLE = "Seating Chart Generator — Free Classroom & Wedding Maker";
const DESCRIPTION =
  "Free seating chart generator for classrooms, weddings & dinners: paste names, set keep-apart rules, swap seats, print PDF, or export CSV.";

const SOCIAL = generatorSocial({
  card: "random-group-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Seating Chart Generator — Free visual classroom, wedding round table, and banquet long table seating chart maker with keep-apart rules, click-to-swap seats, clean print PDF, and CSV export",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "seating chart generator",
    "classroom seating chart maker",
    "wedding seating chart generator",
    "random seating chart generator",
    "banquet seating chart maker",
    "seating plan generator with rules",
    "free seating chart printable",
    "dinner party seating chart",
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
    question: "How do I create a classroom or wedding seating chart in seconds?",
    answer:
      "Paste your student or guest list (one name per line) or click one of the 3 sample events—Classroom 24 Students, Wedding Reception 32 Guests, or Dinner Party 12 Guests. Pick your layout (Classroom Grid, Wedding Round Tables, or Banquet Long Tables), add any Keep-Apart pairs, and click Shuffle Seats.",
  },
  {
    question: "How do Keep-Apart rules work across the three layouts?",
    answer:
      "Enter one pair per line such as 'Alex, Jordan'. In Classroom Grid, the solver avoids placing those students side-by-side or front-to-back (and minimizes diagonals). In Wedding Round Tables, Keep-Apart guests are placed at completely different tables. In Banquet Long Tables, they are separated into different tables or kept away from adjacent and directly facing seats.",
  },
  {
    question: "Can I manually swap two seats after shuffling?",
    answer:
      "Yes. Click any seat to highlight it in cyan, then click any second seat—occupied or empty—to swap them immediately. The Keep-Apart checker recalculates in real time and alerts you if a manual swap creates a seating conflict.",
  },
  {
    question: "How do I print a clean seating chart or save it as a PDF?",
    answer:
      "Click 'Print / Save PDF' above the chart. Built-in @media print rules automatically hide menus, controls, and page clutter so your browser prints or saves a crisp black-and-white seating chart with your custom chart title, Front Board banner, or table numbers.",
  },
  {
    question: "Can I export the seating plan to Excel, Google Sheets, or a venue list?",
    answer:
      "Yes. Click 'Export CSV' to download an RFC 4180 CSV file listing Seat #, Layout, Zone / Table, Row / Side, Position code (like R1·C2 or T2·S4), and Guest Name—ready for caterers, place-card mail merges, or LMS rosters.",
  },
  {
    question: "Are my student or guest names uploaded to a server?",
    answer:
      "No. Everything runs 100% locally in your browser with zero accounts, zero sign-up, and zero server uploads—keeping student rosters and private wedding guest lists completely confidential.",
  },
];

export default function SeatingChartGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Seating Chart Generator"
      heading={["Seating Chart", "Generator"]}
      intro="Build printable classroom grids, wedding round tables, and banquet long tables in seconds—with Keep-Apart rules, click-to-swap seats, clean PDF print view, and CSV export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Paste any multi-line roster—or start with 1-click presets for{" "}
          <strong>Classroom (24 Students)</strong>,{" "}
          <strong>Wedding Reception (32 Guests)</strong>, or{" "}
          <strong>Dinner Party (12 Guests)</strong>—and switch instantly between{" "}
          <strong>Classroom Grid</strong> (custom Rows × Columns with Front
          Board), <strong>Wedding Round Tables</strong> (6, 8, or 10 per table),
          and <strong>Banquet Long Tables</strong> (double-sided rows). Add{" "}
          <strong>Keep-Apart Rules</strong> (<code>Alex, Jordan</code>) to
          prevent conflicts automatically, click any two seats to{" "}
          <strong>Swap Seats</strong> manually, print a clean{" "}
          <strong>PDF seating plan</strong>, or download an{" "}
          <strong>Export CSV</strong> sheet—100% free, browser-side, no sign-up.
        </>
      }
      related={[
        { href: "/random-group-generator", label: "Random Group Generator" },
        { href: "/random-team-generator", label: "Random Team Generator" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/classroom-timer", label: "Classroom Timer" },
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/percentage-calculator", label: "Percentage Calculator" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Compare the 3 seating layouts (Classroom, Wedding Round &amp; Banquet)
          </SectionTitle>
          <p>
            Use this layout guide to pick the right table geometry and
            Keep-Apart behavior for classrooms, weddings, galas, and dinner
            parties:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-seating-layout-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Layout</th>
                  <th className="py-2 pr-3">Capacity</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2 pr-3">Keep-Apart Behavior</th>
                  <th className="py-2">Print &amp; Export Tip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {SEATING_LAYOUT_TABLE.map((row) => (
                  <tr key={row.layout}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.layout}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.capacityRange}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">
                      {row.bestFor}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">
                      {row.ruleBehavior}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.printTip}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Tips for stress-free classroom &amp; wedding seating plans
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Start with Keep-Apart constraints first:</strong> Type
              chatty classroom pairs or feuding relatives into{" "}
              <strong>Keep Apart Rules</strong> (one pair per line, e.g.{" "}
              <code>Alex, Jordan</code>) before pressing{" "}
              <strong>Shuffle Seats</strong>. The solver runs automatic
              conflict-free passes so you don&apos;t have to untangle tables by
              hand.
            </li>
            <li>
              <strong>Fine-tune VIPs and front-row needs with Swap Seats:</strong>{" "}
              Once the bulk shuffle looks good, click any seat and tap a second
              seat to move front-row learners near the{" "}
              <strong>Front Board</strong> or seat wedding hosts at{" "}
              <strong>Table 1</strong>.
            </li>
            <li>
              <strong>Export CSV for venue check-in &amp; place cards:</strong>{" "}
              Wedding planners and teachers can click{" "}
              <strong>Export CSV</strong> to open the exact table and seat
              coordinates directly in Excel or Google Sheets for alphabetical
              escort cards.
            </li>
          </ul>

          <SectionTitle>Pair with classroom &amp; event planning tools</SectionTitle>
          <p>
            Splitting your class into breakout groups instead of individual
            desks? Try the{" "}
            <Link
              prefetch={false}
              href="/random-group-generator"
              className={linkClass}
            >
              Random Group Generator
            </Link>
            , pick speakers fairly on the{" "}
            <Link prefetch={false} href="/wheel-of-names" className={linkClass}>
              Wheel of Names
            </Link>
            , keep activities on schedule with our{" "}
            <Link
              prefetch={false}
              href="/countdown-timer"
              className={linkClass}
            >
              Online Countdown Timer
            </Link>
            , handle quick event headcount and catering math on the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , check exact milestone birthdays with our{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , or browse all free tools on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <SeatingChartApp />
    </GeneratorPageShell>
  );
}

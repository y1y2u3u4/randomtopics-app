/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RaffleTicketMakerTool from "@/components/generators/RaffleTicketMakerTool";
import { RAFFLE_PRESETS } from "@/lib/generators/raffleTicket";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/raffle-ticket-maker";
const UPDATED = "2026-12-29";
const TITLE = "Free Raffle Ticket Maker — Printable, No Sign-Up, No Watermark";
const DESCRIPTION =
  "Free raffle ticket maker: pick 4 event presets, customize sequential stubs (up to 500 tickets), and export print-ready PDF or PNG. No sign-up, no watermark.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "raffle ticket maker",
    "free raffle ticket maker",
    "raffle ticket template",
    "printable raffle tickets",
    "sequential numbered raffle tickets",
    "raffle ticket generator pdf",
    "raffle ticket maker no sign up",
    "school fundraiser raffle tickets",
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
    question: "How do I print sequentially numbered raffle tickets for free?",
    answer:
      "Pick one of the four event presets, enter your event title, prize, date, venue, and ticket price, then set a prefix (like PTA-) and start/end numbers (up to 500 tickets per batch). Click Download Print-Ready PDF to generate a multi-page Letter or A4 PDF locally with zero sign-up and zero watermark.",
  },
  {
    question: "Does the exported PDF or PNG have a watermark or logo?",
    answer:
      "No. Every ticket sheet is rendered directly inside your browser using HTML5 Canvas and a dependency-free PDF generator. There are zero watermarks, zero corner URLs, and zero brand logos on your printed tickets.",
  },
  {
    question: "How many raffle tickets can I print per page?",
    answer:
      "Choose between 2-up (jumbo gala tickets), 4-up (classic event stubs), 6-up (compact fundraiser sheets), or 8-up (maximum paper saver) on either US Letter (8.5 × 11 in) or A4 (210 × 297 mm) stock.",
  },
  {
    question: "Are my event details uploaded to a server or AI?",
    answer:
      "Never. All ticket text, numbering, Canvas rendering, and PDF assembly run 100% locally in your browser. Nothing is uploaded, stored, or sent to any AI service.",
  },
  {
    question: "What is the best paper weight for printing raffle tickets at home?",
    answer:
      "Standard 65 lb (176 gsm) to 80 lb (216 gsm) cardstock gives tickets a crisp tear-stub feel and prevents ink bleed-through, though regular 20 lb copy paper also works great for quick classroom or bake sale drawings.",
  },
  {
    question: "How do I pick the winning raffle ticket after printing?",
    answer:
      "After collecting stubs in your drawing drum, you can either pull a physical stub or spin the matching winner live on screen using our free Raffle Wheel or Random Number Generator linked right below the ticket studio.",
  },
];

const COMPARISON_ROWS: readonly [string, string, string][] = [
  ["Account & Login Wall", "100% Free · Zero sign-up required", "Mandatory login before editing or download"],
  ["Sequential Numbering", "Auto-padded 001–500 with custom prefix", "Manual copy-paste or paid Pro upgrade"],
  ["Watermark & Branding", "Clean PDF & PNG · Zero watermark", "Watermarked preview or paid template lock"],
  ["Privacy & Speed", "100% browser-local · Instant PDF", "Server queues & heavy cloud uploads"],
  ["Perforated Tear Stubs", "Realistic stub + Name/Phone/Email lines", "Plain rectangles or dated 2008 layouts"],
  ["Page Density", "2-up, 4-up, 6-up, 8-up (Letter & A4)", "Fixed single-size download only"],
];

export default function RaffleTicketMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Free Raffle Ticket Maker"
      heading={["Raffle Ticket", "Maker"]}
      intro="Create crisp, sequentially numbered printable raffle tickets with perforated tear stubs in seconds. Pick from 4 event presets, customize up to 500 tickets, and download a print-ready PDF or PNG right in your browser—no sign-up and no watermark."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This <strong>free raffle ticket maker</strong> generates sequentially numbered,
          print-ready tickets directly in your browser with{" "}
          <strong>no sign-up and no watermark</strong>. Pick from four brand-safe event presets (
          <strong>School Fundraiser</strong>, <strong>Holiday Gala</strong>,{" "}
          <strong>Bake Sale</strong>, or <strong>Community Fair</strong>), customize your title,
          prize, date, price, and serial prefix (up to <strong>500 tickets</strong>), choose 2-up,
          4-up, 6-up, or 8-up on <strong>Letter or A4</strong> paper, and export a clean multi-page{" "}
          <strong>PDF or PNG</strong> locally with zero uploads.
        </>
      }
      related={[
        { href: "/raffle-wheel", label: "Raffle wheel winner picker" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/random-number-generator", label: "Random number generator" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/bingo-card-generator", label: "Printable bingo cards" },
        { href: "/instagram-giveaway-picker", label: "Giveaway picker" },
        { href: "/coin-flip", label: "3D coin flip" },
        { href: "/bracket-maker", label: "Tournament bracket maker" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>Why this free raffle ticket maker beats login-walled templates</SectionTitle>
          <p>
            Design suites often lock sequential numbering or clean PDF downloads behind a Pro
            subscription, while older template sites bury print buttons under cluttered popups. Every
            ticket here builds cleanly in your browser:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Feature</th>
                  <th scope="col" className="py-2 pr-3">This Raffle Ticket Maker</th>
                  <th scope="col" className="py-2">Typical Template Sites &amp; Design Suites</th>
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

          <SectionTitle>How to make printable raffle tickets in 4 steps</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5 text-slate-200">
            <li>
              <strong className="text-[#eef2ff]">Choose an event theme:</strong> Click School
              Fundraiser, Holiday Gala, Bake Sale, or Community Fair to load a crisp color palette
              and starter wording instantly.
            </li>
            <li>
              <strong className="text-[#eef2ff]">Customize details &amp; serial numbers:</strong>{" "}
              Enter your event title, prize, date, venue, ticket price, prefix (for example,{" "}
              <code className="text-cyan-200">RT-</code>), and start/end range up to 500 tickets.
            </li>
            <li>
              <strong className="text-[#eef2ff]">Pick layout density &amp; paper size:</strong>{" "}
              Switch between 2-up, 4-up, 6-up, or 8-up sheets on US Letter or A4 paper, and toggle
              organizer stub fields or scissor cut guides.
            </li>
            <li>
              <strong className="text-[#eef2ff]">Export PDF, PNG, or print directly:</strong>{" "}
              Click <strong>Download Print-Ready PDF</strong> for a multi-page watermark-free file,
              save the current sheet as a crisp PNG, or click <strong>Print Sheet</strong>.
            </li>
          </ol>

          <SectionTitle>4 ready-to-print event presets</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {RAFFLE_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="rounded-xl border border-white/12 bg-slate-950/80 p-3.5 space-y-1.5"
              >
                <p className="text-sm font-extrabold text-[#eef2ff]">
                  <span aria-hidden="true" className="mr-1.5">
                    {preset.emoji}
                  </span>
                  {preset.name}
                </p>
                <p className="text-xs text-slate-300">{preset.tagline}</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {preset.defaults.prize} · {preset.defaults.price} · Prefix{" "}
                  <code className="text-cyan-200">{preset.defaults.prefix}</code>
                </p>
              </div>
            ))}
          </div>

          <SectionTitle>Run your live prize draw after printing</SectionTitle>
          <p className="text-slate-200">
            Once your stubs are sold, pick the winner fairly on screen with our{" "}
            <a href="/raffle-wheel" className={linkClass}>
              Raffle Wheel
            </a>
            , spin participant names with the{" "}
            <a href="/wheel-of-names" className={linkClass}>
              Wheel of Names
            </a>
            , or draw a winning serial number using the{" "}
            <a href="/random-number-generator" className={linkClass}>
              Random Number Generator
            </a>
            . Hosting a bigger event? Try our printable{" "}
            <a href="/bingo-card-generator" className={linkClass}>
              Bingo Card Generator
            </a>{" "}
            or{" "}
            <a href="/bracket-maker" className={linkClass}>
              Tournament Bracket Maker
            </a>
            .
          </p>
        </div>
      }
    >
      <RaffleTicketMakerTool />
    </GeneratorPageShell>
  );
}

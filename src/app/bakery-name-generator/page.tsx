/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import BakeryNameGenerator from "@/components/generators/BakeryNameGenerator";
import {
  BAKERY_STYLES,
  getBakeryNameComboCount,
} from "@/data/bakeryNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/bakery-name-generator";
const UPDATED = "2026-12-22";
const TITLE = "Bakery Name Generator (No AI) — Cottage & Patisserie Ideas";
const DESCRIPTION =
  "Free no-AI bakery name generator for cottage bakeries, patisseries & cake shops. 10 themes, optional keyword, taglines, copy & saved favorites.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Bakery Name Generator (No AI) with 10 bakery themes, length filter, optional keyword, taglines, copy, and saved favorites",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "bakery name generator",
    "bakery name generator no ai",
    "cottage bakery name generator",
    "patisserie name generator",
    "cake shop name ideas",
    "bakery business names",
    "free bakery name generator",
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

const TOTAL_COMBOS = getBakeryNameComboCount();

const FAQ = [
  {
    question: "Does this bakery name generator use AI?",
    answer:
      "No. This is a 100% no-AI bakery name generator built from deterministic, human-written templates and curated baking word banks. It runs instantly in your browser with zero wait times, zero accounts, and zero generic AI clichés.",
  },
  {
    question: "What bakery styles and themes are included?",
    answer: `Choose from all ${BAKERY_STYLES.length} curated themes: ${BAKERY_STYLES.join(", ")}. You can also filter by Short, Medium, or Descriptive name length.`,
  },
  {
    question: "Can I include my own keyword in the bakery name?",
    answer:
      "Yes. Type a word like Maple, Honey, Willow, Hearth, or your neighborhood name into the Optional Keyword field to pair it directly with our deterministic templates and matching taglines.",
  },
  {
    question: "How many unique bakery name combinations are possible?",
    answer: `Across all ${BAKERY_STYLES.length} styles and 20 templates, the built-in word banks produce exactly ${TOTAL_COMBOS.toLocaleString("en-US")} unique bakery names before adding your own custom keyword.`,
  },
  {
    question: "Are the generated names paired with taglines?",
    answer:
      "Yes. Keep Include Tagline checked to get a ready-to-use slogan tailored to your bakery theme for Instagram bios, menus, or packaging labels. Uncheck it when you only want clean shop names.",
  },
  {
    question: "How should I check if a bakery name is available?",
    answer:
      "Save your top favorites with Save ☆, copy your shortlist, and search local business registries, trademarks, Instagram handles, and matching domain names before printing labels or signage.",
  },
];

const STYLE_GUIDE = [
  {
    style: "Artisan Sourdough",
    bestFor: "Bread subscriptions, farmers markets, and natural-levain shops",
    example: "Wild Levain Bakehouse",
  },
  {
    style: "French Patisserie",
    bestFor: "Croissants, entremets, espresso bars, and refined dessert cafes",
    example: "Petit Beurre",
  },
  {
    style: "Cottage Bakery",
    bestFor: "Home-kitchen micro-bakeries, porch pickups, and seasonal drops",
    example: "The Sunday Porch Bakeshop",
  },
  {
    style: "Cookie & Brownie",
    bestFor: "Late-night boxes, gift tins, and gooey small-batch treats",
    example: "Brown-Butter Crumb Kitchen",
  },
  {
    style: "Modern Minimalist",
    bestFor: "Design-forward bakeries and sleek specialty coffee pairings",
    example: "Salt & Co.",
  },
  {
    style: "Whimsical & Punny",
    bestFor: "Friendly neighborhood shops, pop-ups, and playful social feeds",
    example: "Kneadful Dough Studio",
  },
];

export default function BakeryNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Bakery Name Generator"
      heading={["Bakery Name", "Generator"]}
      intro={`Brainstorm memorable bakery, patisserie, and cottage bakery names in one click—100% no AI. Mix ${TOTAL_COMBOS.toLocaleString("en-US")} exact curated combinations across ${BAKERY_STYLES.length} themes and 3 name lengths, with optional keyword pairing, taglines, copy & saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>no-AI bakery name generator</strong> pairs deterministic, human-written
          templates with curated baking word banks across <strong>{BAKERY_STYLES.length} themes</strong>{" "}
          (from Cottage Bakery to French Patisserie)—producing{" "}
          <strong>{TOTAL_COMBOS.toLocaleString("en-US")} unique names</strong> with optional keyword
          input, taglines, one-click copy, and saved favorites.
        </>
      }
      related={[
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/random-flower-generator", label: "Random flower generator" },
        { href: "/business-name-generator", label: "Business name generator" },
        { href: "/podcast-name-generator", label: "Podcast name generator" },
        { href: "/team-name-generator", label: "Team name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Popular bakery naming styles</SectionTitle>
          <p>
            A strong bakery name signals your menu and vibe before a customer even smells the oven.
            Pick a theme that matches what you bake:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-bakery-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Theme</th>
                  <th className="py-2 pr-3">Best Used For</th>
                  <th className="py-2">Sample Name</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_GUIDE.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.style}
                    </td>
                    <td className="py-2 pr-3">{row.bestFor}</td>
                    <td className="py-2">{row.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>3 tips before finalizing your bakery name</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Test It on a Sticker &amp; Apron:</strong> Shorter names read cleanly on round
              box seals, paper bags, and market banners from ten feet away.
            </li>
            <li>
              <strong>Leave Room to Grow:</strong> Unless you only sell one item forever, pairing a
              signature word with <em>Bakehouse</em>, <em>Pantry</em>, or <em>Kitchen</em> gives you
              flexibility to add seasonal treats.
            </li>
            <li>
              <strong>Verify Handles &amp; Local Filings:</strong> Check your saved shortlist on
              Instagram, domain registrars, and your state&apos;s cottage food or LLC registry before
              launching.
            </li>
          </ul>

          <SectionTitle>More free name &amp; picker tools</SectionTitle>
          <p>
            Still brainstorming names or narrowing down your final shortlist? Try our{" "}
            <a href="/random-name-generator" className={linkClass}>
              random name generator
            </a>
            , spin your finalists on the{" "}
            <a href="/wheel-of-names" className={linkClass}>
              wheel of names
            </a>
            , explore the{" "}
            <a href="/business-name-generator" className={linkClass}>
              business name generator
            </a>
            , or return to the{" "}
            <a href="/" className={linkClass}>
              Random Topic Generator
            </a>
            .
          </p>
        </>
      }
    >
      <BakeryNameGenerator />
    </GeneratorPageShell>
  );
}

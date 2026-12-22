/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomFlowerGenerator from "@/components/generators/RandomFlowerGenerator";
import {
  FLOWER_CATEGORIES,
  FLOWER_COLORS,
  FLOWER_SEASONS,
  getRandomFlowerTotalCount,
} from "@/data/randomFlowers";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-flower-generator";
const UPDATED = "2026-12-22";
const TITLE = "Random Flower Generator — 120 Flowers, Meanings & Care";
const DESCRIPTION =
  "Free random flower generator with 120 real flowers, colors, bloom seasons, symbolism & care hints. Filter, draw 1–12, copy & save favorites—no AI.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random Flower Generator featuring 120 flowers across 6 categories, 7 color families, and 4 bloom seasons with symbolism, care hints, and favorites",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random flower generator",
    "flower generator",
    "random flower picker",
    "random flowers to draw",
    "flower meaning generator",
    "flower species generator",
    "botanical prompt generator",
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

const TOTAL_FLOWERS = getRandomFlowerTotalCount();

const FAQ = [
  {
    question: "How does this random flower generator work?",
    answer: `Pick a flower category (${FLOWER_CATEGORIES.join(", ")}), optionally filter by color family or bloom season, choose 1 to 12 flowers, and click Generate Random Flowers. Every draw pulls from ${TOTAL_FLOWERS} curated real flowers with scientific names, color, season, symbolism, and quick care tips.`,
  },
  {
    question: "How many flowers are in the dictionary?",
    answer: `The curated botanical list contains ${TOTAL_FLOWERS} real flowers—20 in each of the 6 categories across ${FLOWER_COLORS.length} color families and all ${FLOWER_SEASONS.length} bloom seasons (${FLOWER_SEASONS.join(", ")}).`,
  },
  {
    question: "Can I generate multiple flowers without repeats?",
    answer:
      "Yes. Pick 1, 3, 6, 9, or 12 flowers in the dropdown and leave No repeats checked so every card in your batch stays unique until the filtered pool resets.",
  },
  {
    question: "Is this random flower generator useful for drawing or bouquet ideas?",
    answer:
      "Yes. Artists use the color family, scent, and bloom season tags for botanical sketchbooks and tattoo concepts. Florists and writers roll 3 to 6 flowers to plan seasonal arrangements or symbolic character gifts.",
  },
  {
    question: "Does this flower generator use AI?",
    answer:
      "No. Everything runs 100% client-side in your browser from a curated botanical dataset—instant results, zero AI hallucinations, and no login required.",
  },
  {
    question: "Can I save and copy my favorite flowers?",
    answer:
      "Yes. Click Save ☆ on any card to store a shortlist locally in your browser, or use Copy and Copy All to copy names, scientific names, symbolism, and care hints in one click.",
  },
];

const CATEGORY_GUIDE = [
  {
    category: "Garden & Classic",
    bestFor: "Bouquets, wedding planning, and classic botanical art",
    sample: "Garden Rose, Peony, Hydrangea",
  },
  {
    category: "Wildflowers",
    bestFor: "Meadow palettes, pollinator gardens, and cottagecore themes",
    sample: "Cornflower, California Poppy, Purple Coneflower",
  },
  {
    category: "Tropical & Exotic",
    bestFor: "Bold illustrations, vivid colors, and statement stems",
    sample: "Hibiscus, Bird of Paradise, Lotus",
  },
  {
    category: "Bulbs & Spring",
    bestFor: "Seasonal planting plans and cheerful early-year studies",
    sample: "Tulip, Daffodil, Lily of the Valley",
  },
  {
    category: "Succulents & Desert",
    bestFor: "Low-water gardens, warm earth tones, and resilient symbolism",
    sample: "Desert Rose, Saguaro Blossom, Stonecrop",
  },
  {
    category: "Climbing & Vines",
    bestFor: "Trellis ideas, arches, and romantic fantasy settings",
    sample: "Wisteria, Star Jasmine, Moonflower",
  },
];

export default function RandomFlowerGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Random Flower Generator"
      heading={["Random Flower", "Generator"]}
      intro={`Draw 1 to 12 real flowers in one click from ${TOTAL_FLOWERS} curated botanical entries across ${FLOWER_CATEGORIES.join(", ")} — with scientific names, colors, bloom seasons, symbolism, care hints, copy & saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>random flower generator</strong> draws 1–12 real flowers per click from{" "}
          <strong>{TOTAL_FLOWERS} curated species</strong> across 6 categories, 7 color families,
          and 4 bloom seasons—complete with symbolism, care hints, one-click copy, and saved
          favorites.
        </>
      }
      related={[
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/bakery-name-generator", label: "Bakery name generator" },
        { href: "/random-bird-generator", label: "Random bird generator" },
        { href: "/random-thing-generator", label: "Random thing generator" },
        { href: "/art-prompt-generator", label: "Art prompt generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>6 flower categories compared</SectionTitle>
          <p>
            Whether you are building a bouquet palette, sketching in a botanical journal, or picking
            a symbolic bloom for a story, each category offers a distinct mood and care profile:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-flower-categories-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Best Used For</th>
                  <th className="py-2">Sample Flowers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CATEGORY_GUIDE.map((row) => (
                  <tr key={row.category}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.category}
                    </td>
                    <td className="py-2 pr-3">{row.bestFor}</td>
                    <td className="py-2">{row.sample}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>3 creative ways to use a random flower generator</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Instant Bouquet Formula:</strong> Draw 3 blooms filtered to one{" "}
              <strong>Bloom Season</strong> to spark a balanced floral palette in seconds.
            </li>
            <li>
              <strong>Daily Botanical Sketch:</strong> Roll a single <strong>Wildflower</strong> or{" "}
              <strong>Tropical &amp; Exotic</strong> pick for a 10-minute color and petal study.
            </li>
            <li>
              <strong>Character &amp; Gift Symbolism:</strong> Match a flower&apos;s traditional
              meaning to a story character, greeting card, or tattoo design.
            </li>
          </ul>

          <SectionTitle>Explore more free randomizers</SectionTitle>
          <p>
            Want more inspiration, names, or fair pickers? Try our{" "}
            <a href="/random-name-generator" className={linkClass}>
              random name generator
            </a>
            ,{" "}
            <a href="/wheel-of-names" className={linkClass}>
              wheel of names
            </a>
            ,{" "}
            <a href="/bakery-name-generator" className={linkClass}>
              bakery name generator
            </a>
            ,{" "}
            <a href="/random-bird-generator" className={linkClass}>
              random bird generator
            </a>
            ,{" "}
            <a href="/art-prompt-generator" className={linkClass}>
              art prompt generator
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
      <RandomFlowerGenerator />
    </GeneratorPageShell>
  );
}

/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomCocktailGenerator from "@/components/generators/RandomCocktailGenerator";
import {
  COCKTAIL_BASES,
  COCKTAIL_CATEGORIES,
  COCKTAIL_FLAVORS,
  COCKTAIL_METHODS,
  getRandomCocktailTotalCount,
} from "@/data/randomCocktails";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-cocktail-generator";
const UPDATED = "2026-12-23";
const TITLE = "Random Cocktail Generator — 120 Drinks & Mocktails";
const DESCRIPTION =
  "Free random cocktail generator with 120 classic cocktails & zero-proof mocktails. Filter by spirit, flavor & method, copy recipes & save—no AI.";

const SOCIAL = generatorSocial({
  card: "random-food-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random Cocktail Generator featuring 120 classic cocktails and zero-proof mocktails filtered by spirit, flavor, and method with copy and saved favorites",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random cocktail generator",
    "cocktail generator",
    "random drink generator",
    "what cocktail should i order",
    "mocktail generator",
    "home bar drink picker",
    "random cocktail picker",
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

const TOTAL_COCKTAILS = getRandomCocktailTotalCount();

const FAQ = [
  {
    question: "How does this random cocktail generator work?",
    answer: `Pick a style (${COCKTAIL_CATEGORIES.join(", ")}), filter by base spirit (${COCKTAIL_BASES.join(", ")}), flavor profile, or method (${COCKTAIL_METHODS.join(", ")}), and press Pick Random Cocktails. Each card shows glassware, key ingredients, garnish, and a concise tasting note.`,
  },
  {
    question: "Does it include non-alcoholic mocktails?",
    answer:
      "Yes. Choose Zero-Proof in the Base Spirit filter or Zero-Proof Mocktails in Style to draw strictly from 20 crafted alcohol-free drinks—ideal for designated drivers, brunches, and all-ages parties.",
  },
  {
    question: "What if I only have one bottle at home?",
    answer:
      "Tap one of the quick Base Spirit chips (such as Gin, Vodka, Rum, Tequila & Mezcal, or Whiskey & Bourbon) and filter Method to Build in Glass for effortless drinks that do not even need a shaker.",
  },
  {
    question: "Can I generate a party menu without repeats?",
    answer:
      "Yes. Pick 3, 6, 9, or 12 drinks and keep No repeats checked. Every card stays unique until you cycle through your matching pool, and you can revisit earlier picks in Recent Picks.",
  },
  {
    question: "Does this cocktail picker use AI?",
    answer:
      "No. Everything runs 100% locally in your browser from a curated dataset of classic cocktails and mocktails—instant results, zero made-up drinks, and no account required.",
  },
  {
    question: "Can I copy and save my favorite drinks?",
    answer:
      "Yes. Click Save ☆ on any card to build a browser-saved home bar shortlist, or use Copy and Copy All to paste drink names, glassware, ingredients, and garnishes straight into a shopping list or group chat.",
  },
];

const STYLE_GUIDE = [
  {
    category: "Classic Spirits",
    bestFor: "Slow evening sipping and timeless stirred cocktail nights",
    sample: "Old Fashioned, Negroni, Dry Martini",
  },
  {
    category: "Refreshing & Highball",
    bestFor: "Effortless two- or three-ingredient builds for warm nights",
    sample: "Aperol Spritz, Paloma, Mojito",
  },
  {
    category: "Tropical & Tiki",
    bestFor: "Bold fruity escapism, crushed ice, and summer hosting",
    sample: "Mai Tai, Jungle Bird, Piña Colada",
  },
  {
    category: "Sour & Citrus",
    bestFor: "Bright, shaken balance with fresh lemon or lime juice",
    sample: "Classic Margarita, Whiskey Sour, Paper Plane",
  },
  {
    category: "Creamy & Dessert",
    bestFor: "After-dinner treats, espresso pairings, and cozy nights in",
    sample: "Espresso Martini, Brandy Alexander, Irish Coffee",
  },
  {
    category: "Zero-Proof Mocktails",
    bestFor: "All-ages hosting, weeknight refreshers, and mindful pours",
    sample: "Virgin Mojito, Grapefruit Rosemary Spritz, Espresso Tonic",
  },
];

export default function RandomCocktailGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Random Cocktail Generator"
      heading={["Random Cocktail", "Generator"]}
      intro={`Not sure what to order or mix tonight? Draw 1 to 12 ideas from ${TOTAL_COCKTAILS} classic cocktails & zero-proof mocktails across ${COCKTAIL_BASES.length} bases and ${COCKTAIL_FLAVORS.length} flavor profiles — with ingredients, glassware, garnish, history & saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>random cocktail generator</strong> draws 1–12 real drinks from{" "}
          <strong>{TOTAL_COCKTAILS} curated cocktails and zero-proof mocktails</strong>. Filter by
          style, base spirit, flavor profile, or mixing method—complete with key ingredients,
          glassware, garnish, recent history, one-click copy, and saved favorites.
        </>
      }
      related={[
        { href: "/random-dessert-generator", label: "Random dessert generator" },
        { href: "/random-food-generator", label: "Random food generator" },
        { href: "/food-wheel", label: "Food wheel spinner" },
        { href: "/date-ideas-generator", label: "Date ideas generator" },
        { href: "/decision-maker", label: "Decision maker" },
        { href: "/would-you-rather", label: "Would you rather" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>6 cocktail &amp; mocktail styles compared</SectionTitle>
          <p>
            Use the quick base spirit tags above or browse by style below to match your glassware,
            bar cart, and crowd vibe:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-cocktail-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2">Sample Drinks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_GUIDE.map((row) => (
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

          <SectionTitle>3 easy ways to use a random drink picker</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>What to Order Tonight:</strong> Draw 3 options matching your favorite base
              spirit and pick the tasting note that fits your mood.
            </li>
            <li>
              <strong>Balanced Party Menu:</strong> Roll 2 <strong>Refreshing &amp; Highball</strong>{" "}
              builds plus 2 <strong>Zero-Proof Mocktails</strong> so every guest has an effortless
              choice.
            </li>
            <li>
              <strong>Sweet Pairing Night:</strong> Grab a dessert cocktail here, then pair it with
              a matching bake from our{" "}
              <a href="/random-dessert-generator" className={linkClass}>
                random dessert generator
              </a>
              .
            </li>
          </ul>

          <SectionTitle>Explore more food &amp; party tools</SectionTitle>
          <p>
            Hosting dinner or planning a weekend hangout? Pair this tool with our{" "}
            <a href="/random-dessert-generator" className={linkClass}>
              random dessert generator
            </a>
            ,{" "}
            <a href="/random-food-generator" className={linkClass}>
              random food generator
            </a>
            ,{" "}
            <a href="/food-wheel" className={linkClass}>
              food wheel spinner
            </a>
            ,{" "}
            <a href="/date-ideas-generator" className={linkClass}>
              date ideas generator
            </a>
            ,{" "}
            <a href="/would-you-rather" className={linkClass}>
              would you rather questions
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
      <RandomCocktailGenerator />
    </GeneratorPageShell>
  );
}

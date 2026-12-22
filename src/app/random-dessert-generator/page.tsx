/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomDessertGenerator from "@/components/generators/RandomDessertGenerator";
import {
  DESSERT_CATEGORIES,
  DESSERT_DIETS,
  DESSERT_EFFORTS,
  DESSERT_FLAVORS,
  getRandomDessertTotalCount,
} from "@/data/randomDesserts";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-dessert-generator";
const UPDATED = "2026-12-23";
const TITLE = "Random Dessert Generator — 120 Sweet Ideas & Filters";
const DESCRIPTION =
  "Free random dessert generator with 120 desserts across 6 categories, flavors, prep effort & diet tags. Pick 1–12, save favorites & copy—no AI.";

const SOCIAL = generatorSocial({
  card: "random-food-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random Dessert Generator featuring 120 real desserts across 6 categories, 6 flavor profiles, prep effort, and dietary tags with copy and saved favorites",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random dessert generator",
    "dessert generator",
    "what dessert should i eat",
    "random sweet treat picker",
    "baking idea generator",
    "no-bake dessert ideas",
    "random dessert picker",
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

const TOTAL_DESSERTS = getRandomDessertTotalCount();

const FAQ = [
  {
    question: "How does this random dessert generator work?",
    answer: `Filter by category (${DESSERT_CATEGORIES.join(", ")}), flavor profile, prep effort (${DESSERT_EFFORTS.join(", ")}), or diet tag, choose 1 to 12 picks, and press Pick Random Desserts. Every draw pulls from ${TOTAL_DESSERTS} real desserts with origin, serving temperature, description, and pairing suggestions.`,
  },
  {
    question: "Can I filter for quick or no-bake desserts?",
    answer:
      "Yes. Set Prep Effort to No-Bake for chilled or zero-oven treats like Mango Sorbet, Tiramisu, and Nanaimo Bars, or pick Quick (<30 min) when you want warm cookies or skillet desserts fast.",
  },
  {
    question: "Are vegetarian, gluten-free, vegan-friendly, and nut-free tags accurate?",
    answer:
      "Diet tags reflect the typical traditional recipe for each dessert—great for quick brainstorming. Always double-check exact ingredients and packaging if you or a guest have a food allergy or strict dietary requirement.",
  },
  {
    question: "Can I pick multiple desserts without repeats?",
    answer:
      "Yes. Choose 1, 3, 6, 9, or 12 desserts and keep No repeats checked. Every card stays unique until you cycle through the matching pool, and recent picks stay visible in your session history.",
  },
  {
    question: "Does this random dessert picker use AI?",
    answer:
      "No. It runs 100% client-side in your browser from a curated dataset of classic desserts—instant results, zero AI hallucinations, and no login required.",
  },
  {
    question: "How do I save or share my dessert picks?",
    answer:
      "Click Save ☆ on any card to build a local shortlist stored in your browser, or use Copy and Copy All to copy dessert names, origins, tasting notes, and pairing hints in one click.",
  },
];

const CATEGORY_GUIDE = [
  {
    category: "Cakes & Cheesecakes",
    bestFor: "Birthdays, dinner-party centerpieces, and weekend baking",
    sample: "Basque Burnt Cheesecake, Tres Leches, Opera Cake",
  },
  {
    category: "Cookies & Bars",
    bestFor: "Potlucks, bake sales, lunchbox treats, and quick batches",
    sample: "Brown Butter Cookies, Lemon Bars, Nanaimo Bars",
  },
  {
    category: "Frozen & Chilled",
    bestFor: "Warm-weather relief, dinner finales, and no-bake nights",
    sample: "Affogato, Mango Sorbet, Dark Chocolate Mousse",
  },
  {
    category: "Pastries & Tarts",
    bestFor: "Coffee mornings, bakery cravings, and crisp laminated layers",
    sample: "Pastel de Nata, Classic Apple Pie, Cardamom Buns",
  },
  {
    category: "Puddings & Custards",
    bestFor: "Cozy spoonable comfort, make-ahead hosting, and creamy textures",
    sample: "Crème Brûlée, Tiramisu, Lemon Posset",
  },
  {
    category: "Global Classics",
    bestFor: "Food-travel themes and trying an iconic sweet from somewhere new",
    sample: "Churros, Baklava, Mango Sticky Rice",
  },
];

export default function RandomDessertGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Random Dessert Generator"
      heading={["Random Dessert", "Generator"]}
      intro={`Can't decide what sweet treat to make or order? Draw 1 to 12 ideas from ${TOTAL_DESSERTS} curated real desserts across ${DESSERT_CATEGORIES.join(", ")} — with flavor tags, prep effort, dietary filters, pairings, copy, history & saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>random dessert generator</strong> picks 1–12 real desserts in one click
          from <strong>{TOTAL_DESSERTS} curated dishes</strong> across 6 categories,{" "}
          {DESSERT_FLAVORS.length} flavor profiles, 3 prep efforts, and {DESSERT_DIETS.length}{" "}
          informational diet tags—with pairing hints, history, one-click copy, and saved favorites.
        </>
      }
      related={[
        { href: "/random-cocktail-generator", label: "Random cocktail generator" },
        { href: "/random-food-generator", label: "Random food generator" },
        { href: "/food-wheel", label: "Food wheel spinner" },
        { href: "/bakery-name-generator", label: "Bakery name generator" },
        { href: "/date-ideas-generator", label: "Date ideas generator" },
        { href: "/decision-maker", label: "Decision maker" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>6 dessert categories compared</SectionTitle>
          <p>
            Whether you want a 15-minute no-bake treat, a show-stopping birthday cake, or a global
            pastry you have never tried before, each category covers a distinct craving and effort
            level:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-dessert-categories-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2">Sample Desserts</th>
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

          <SectionTitle>3 fun ways to use a random dessert picker</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Friday Night Sweet Debate:</strong> Roll 3 desserts, save the finalists with{" "}
              <strong>Save ☆</strong>, and break the tie on the{" "}
              <a href="/food-wheel" className={linkClass}>
                food wheel spinner
              </a>
              .
            </li>
            <li>
              <strong>Monthly Baking Challenge:</strong> Filter to{" "}
              <strong>Global Classics</strong> or <strong>Bake Project</strong> and tackle one new
              recipe every weekend.
            </li>
            <li>
              <strong>Dinner Party Pairing:</strong> Lock in a sweet course here, then jump to the{" "}
              <a href="/random-cocktail-generator" className={linkClass}>
                random cocktail generator
              </a>{" "}
              for a matching drink or zero-proof mocktail.
            </li>
          </ul>

          <SectionTitle>Explore more food &amp; party tools</SectionTitle>
          <p>
            Planning the rest of your menu or night in? Try our{" "}
            <a href="/random-food-generator" className={linkClass}>
              random food generator
            </a>
            ,{" "}
            <a href="/random-cocktail-generator" className={linkClass}>
              random cocktail generator
            </a>
            ,{" "}
            <a href="/food-wheel" className={linkClass}>
              food wheel spinner
            </a>
            ,{" "}
            <a href="/bakery-name-generator" className={linkClass}>
              bakery name generator
            </a>
            ,{" "}
            <a href="/date-ideas-generator" className={linkClass}>
              date ideas generator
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
      <RandomDessertGenerator />
    </GeneratorPageShell>
  );
}

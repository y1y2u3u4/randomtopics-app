/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomRecipeGenerator from "@/components/generators/RandomRecipeGenerator";
import {
  RECIPE_CUISINES,
  RECIPE_DIETARY_TAGS,
  RECIPE_MEAL_TYPES,
  RECIPE_PREP_TIMES,
  getRandomRecipeTotalCount,
} from "@/data/randomRecipes";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-recipe-generator";
const UPDATED = "2026-12-23";
const TITLE = "Random Recipe Generator — 120 Meal & Baking Ideas";
const DESCRIPTION =
  "Free random recipe generator with 120 ideas by ingredient, meal type, cuisine, diet & prep time. Copy, share, save favorites & spin again—no AI.";

const SOCIAL = generatorSocial({
  card: "random-food-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random Recipe Generator with 120 distinct recipes filterable by ingredient keyword, meal type, cuisine, dietary preference, and prep time",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random recipe generator",
    "recipe idea generator",
    "what should i cook tonight",
    "random meal generator by ingredient",
    "dinner idea spinner",
    "random baking recipe picker",
    "meal prep inspiration",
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

const TOTAL_RECIPES = getRandomRecipeTotalCount();

const FAQ = [
  {
    question: "How does this random recipe generator work?",
    answer: `Search by any ingredient keyword or filter by meal type (${RECIPE_MEAL_TYPES.join(", ")}), cuisine (${RECIPE_CUISINES.join(", ")}), dietary preference (${RECIPE_DIETARY_TAGS.join(", ")}), and prep time (${RECIPE_PREP_TIMES.join(", ")}). Pick 1 to 12 ideas and hit Spin Again to draw from ${TOTAL_RECIPES} distinct recipes.`,
  },
  {
    question: "Can I search by ingredients I already have in my kitchen?",
    answer:
      "Yes. Type any pantry staple like chickpeas, salmon, garlic, oats, lemon, or mushrooms into the Ingredient or Keyword box to narrow the pool before you spin.",
  },
  {
    question: "Are Vegetarian, Vegan, Gluten-Free, and Dairy-Free tags guaranteed?",
    answer:
      "Tags describe the typical classic version of each dish to help you brainstorm quickly. Always check exact ingredient labels and preparation methods if you have a food allergy or strict dietary need.",
  },
  {
    question: "Does this recipe picker use AI or require an account?",
    answer:
      "No. Everything runs 100% client-side in your browser from a curated dataset of 120 recipes—instant results, zero AI hallucinations, and no sign-up required.",
  },
  {
    question: "How do I save, copy, or share recipe ideas?",
    answer:
      "Click Save ☆ on any recipe card to keep a local shortlist in your browser, use Copy or Copy All for a clean shopping-friendly summary, or tap Share to send picks via your device share menu.",
  },
  {
    question: "Can I spin without seeing the same recipe twice?",
    answer:
      "Yes. Keep No repeats checked so every spin pulls fresh recipes until you cycle through your current matching pool.",
  },
];

const MEAL_GUIDE = [
  {
    mealType: "Breakfast",
    bestFor: "Quick weekday mornings and slow weekend brunches",
    samples: "Shakshuka with Feta, Lemon Ricotta Pancakes, Masala Chai Overnight Oats",
  },
  {
    mealType: "Lunch",
    bestFor: "Desk lunches, warm bowls, and make-ahead salads",
    samples: "Mediterranean Chickpea Salad, Sesame Soba Noodle Bowl, Caprese Pesto Panino",
  },
  {
    mealType: "Dinner",
    bestFor: "Weeknight staples and cozy shareable mains",
    samples: "Garlic Butter Tuscan Chicken, Red Lentil Coconut Dal, Cacio e Pepe",
  },
  {
    mealType: "Dessert",
    bestFor: "No-bake treats, dinner-party finales, and fruit classics",
    samples: "Espresso Tiramisu, Mango Sticky Rice, Dark Chocolate Avocado Mousse",
  },
  {
    mealType: "Snack",
    bestFor: "Afternoon crunch, party boards, and savory dips",
    samples: "Crispy Roasted Chickpeas, Whipped Lemon Hummus, Elote Street Corn Cups",
  },
  {
    mealType: "Baking",
    bestFor: "Weekend loaves, flat breads, cookies, and rustic tarts",
    samples: "Rosemary Sea Salt Focaccia, Classic Garlic Naan, Brown Butter Chocolate Cookies",
  },
];

export default function RandomRecipeGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Random Recipe Generator"
      heading={["Random Recipe", "Generator"]}
      intro={`Stuck deciding what to cook or bake? Spin 1 to 12 ideas from ${TOTAL_RECIPES} distinct recipes across ${RECIPE_MEAL_TYPES.join(", ")} — filter by ingredient keyword, cuisine, dietary preference, and prep time, then copy, share, or save your favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>random recipe generator</strong> draws 1–12 instant ideas from{" "}
          <strong>{TOTAL_RECIPES} curated dishes</strong> across 6 meal types,{" "}
          {RECIPE_CUISINES.length} cuisines, {RECIPE_DIETARY_TAGS.length} dietary filters, and 4
          prep-time buckets—with ingredient keyword search, copy, share, and saved favorites.
        </>
      }
      related={[
        { href: "/random-food-generator", label: "Random food generator" },
        { href: "/random-dessert-generator", label: "Random dessert generator" },
        { href: "/random-cocktail-generator", label: "Random cocktail generator" },
        { href: "/food-wheel", label: "Food wheel spinner" },
        { href: "/bakery-name-generator", label: "Bakery name generator" },
        { href: "/date-ideas-generator", label: "Date ideas generator" },
        { href: "/decision-maker", label: "Decision maker" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>6 meal types covered</SectionTitle>
          <p>
            Whether you need a 10-minute breakfast, a weeknight dinner using pantry staples, or a
            weekend baking project, every spin balances variety and practical prep times:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-recipe-meal-types-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Meal Type</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2">Sample Recipes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {MEAL_GUIDE.map((row) => (
                  <tr key={row.mealType}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.mealType}
                    </td>
                    <td className="py-2 pr-3">{row.bestFor}</td>
                    <td className="py-2">{row.samples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>3 easy ways to use this recipe spinner</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Clean Out the Fridge:</strong> Enter one ingredient you need to use up (like{" "}
              <em>spinach</em>, <em>chickpeas</em>, or <em>eggs</em>) and spin 3 options.
            </li>
            <li>
              <strong>Weekly Meal Planning:</strong> Draw 6 dinner ideas with{" "}
              <strong>No repeats</strong> on, save your favorites with <strong>Save ☆</strong>, and
              copy your shortlist straight into a grocery note.
            </li>
            <li>
              <strong>Build a Full Menu:</strong> Pick a main dish here, then pair it with the{" "}
              <a href="/random-dessert-generator" className={linkClass}>
                random dessert generator
              </a>{" "}
              or{" "}
              <a href="/random-cocktail-generator" className={linkClass}>
                random cocktail generator
              </a>
              .
            </li>
          </ul>

          <SectionTitle>Explore more food &amp; decision tools</SectionTitle>
          <p>
            Still deciding what to eat tonight? Explore our{" "}
            <a href="/random-food-generator" className={linkClass}>
              random food generator
            </a>
            ,{" "}
            <a href="/food-wheel" className={linkClass}>
              food wheel spinner
            </a>
            ,{" "}
            <a href="/random-dessert-generator" className={linkClass}>
              random dessert generator
            </a>
            ,{" "}
            <a href="/random-cocktail-generator" className={linkClass}>
              random cocktail generator
            </a>
            ,{" "}
            <a href="/decision-maker" className={linkClass}>
              decision maker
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
      <RandomRecipeGenerator />
    </GeneratorPageShell>
  );
}

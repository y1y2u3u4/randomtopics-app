import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import FoodGenerator from "@/components/generators/FoodGenerator";
import { CUISINES, FOODS } from "@/lib/generators/foods";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { foodGenerator } from "@/lib/generators/foods";

const PATH = "/random-food-generator";
// Old title (rollback, 2026-12-03 G-20, 48 chars): `Random Food Generator: ${FOODS.length}+ Dishes to Eat (Free)`
// Old desc  (rollback, 2026-12-03 G-20, 150 chars): `Can't decide what to eat? Pick from ${FOODS.length}+ dishes across ${Object.keys(CUISINES).length} cuisines. Filter by meal, cuisine & vegetarian, vegan or gluten-free. Free, no signup.`
const TITLE = "What Should I Eat? Random Food Generator (Dinner & Lunch)";
const DESCRIPTION = `Can't decide what to eat for dinner or lunch? 1-click random food generator picks from ${FOODS.length}+ dishes (${Object.keys(CUISINES).length} cuisines) & diet filters. Free, no signup.`;

const SOCIAL = generatorSocial({ card: "random-food-generator", title: TITLE, description: DESCRIPTION, alt: "What Should I Eat? Random Food Generator — dinner and lunch dishes from around the world" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "what should i eat",
    "random food generator",
    "what should i eat for dinner",
    "what should i eat for lunch",
    "what to eat today",
    "random meal generator",
    "random dinner generator",
    "random lunch generator",
    "food picker",
    "random dish generator",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

// Real output from the generator with fixed seeds.
const EXAMPLES = [
  { label: "Breakfast", results: foodGenerator.generate({ meal: ["breakfast"] }, 4, [], 91).results },
  { label: "Vegetarian dinner", results: foodGenerator.generate({ meal: ["dinner"], diet: ["vegetarian"] }, 4, [], 92).results },
  { label: "Japanese", results: foodGenerator.generate({ cuisine: ["japanese"] }, 4, [], 93).results },
];

const FAQ = [
  {
    question: "What should I eat for dinner or lunch tonight?",
    answer: `Press Generate above to decide dinner or lunch in 1 click from ${FOODS.length}+ real dishes across ${Object.keys(CUISINES).length} world cuisines. Filter by Dinner, Lunch, Breakfast, Snack, or Dessert, pick cuisines you are craving, and reroll without repeats until something clicks.`,
  },
  {
    question: "How does the random food generator decide what I should eat?",
    answer: `It picks at random from ${FOODS.length}+ well-known dishes that match your filters — meal, cuisine and diet. Each result has a one-line description so you know what you're getting. Dishes don't repeat until you've seen everything that matches.`,
  },
  {
    question: "Can I get only vegetarian, vegan or gluten-free ideas?",
    answer:
      "Yes. Choose a diet filter to see only dishes that are vegetarian, vegan or gluten-free in their usual recipe. Always check the actual ingredients if you have an allergy — recipes vary between restaurants and cooks.",
  },
  {
    question: "Can it pick dinner ideas from a specific cuisine?",
    answer:
      "Pick Dinner and one or more cuisines — for example Thai and Mexican — and generate three options. It's a quick way to settle a takeout debate or plan a week of meals.",
  },
  {
    question: "How do people use a random food picker?",
    answer:
      "To end the 'I don't know, what do you want?' loop, to plan meals for the week, to choose a dish to learn to cook, for food-themed party games, or for a cuisine-of-the-week challenge.",
  },
  {
    question: "Can I use this random food generator in 1 click with no signup?",
    answer:
      "Yes. It runs free in your browser on mobile and desktop with no login or account required—tap once for an instant meal idea, lock filters for dinner or lunch, or switch to our Food Wheel to spin your own restaurant shortlist.",
  },
];

export default function RandomFoodGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Food Generator"
      heading={["What Should I Eat?", "1-Click Random Food Generator"]}
      intro={`Decide dinner, lunch, or takeout in 1 click—pick from ${FOODS.length}+ real dishes across ${Object.keys(CUISINES).length} cuisines with vegetarian, vegan & gluten-free filters. Free, no signup.`}
      description={DESCRIPTION}
      updated="2026-12-17"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Wondering <strong>what should I eat</strong> for dinner or lunch? This 1-click{" "}
          <strong>random food generator</strong> chooses from {FOODS.length}+ real dishes across{" "}
          {Object.keys(CUISINES).length} cuisines with instant meal (Breakfast, Lunch, Dinner, Snack, Dessert) and diet
          (Vegetarian, Vegan, Gluten-free) filters—no repeats until you cycle through your matches, free with no signup.
        </>
      }
      related={[
        { href: "/food-wheel", label: "Food wheel spinner" },
        { href: "/decision-maker", label: "Decision maker" },
        { href: "/this-or-that", label: "This or that questions" },
        { href: "/would-you-rather", label: "Would you rather" },
        { href: "/categories/food-travel", label: "Food & travel topics" },
      ]}
      content={
        <>
          <SectionTitle>End the &quot;what do you want to eat?&quot; loop</SectionTitle>
          <p>
            Decision fatigue is real, and dinner is where it peaks. This <strong>random food generator</strong> answers &quot;what should I
            eat today?&quot; with a real dish — pad thai, shakshuka, chicken adobo, a croque monsieur — plus a line on what it is. Not feeling
            it? Generate again; the same dish won&apos;t come back until you&apos;ve seen them all.
          </p>
          <SectionTitle>Filter to what you can actually have</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Meal</strong> — breakfast, lunch, dinner, snacks or desserts.</li>
            <li><strong>Cuisine</strong> — {Object.values(CUISINES).slice(0, 10).map((c) => c.replace(/^\S+\s/, "")).join(", ")} and more.</li>
            <li><strong>Diet</strong> — vegetarian, vegan or gluten-free in the usual recipe.</li>
          </ul>
          <SectionTitle>Ways to use it</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Weekly meal plan</strong> — generate seven dinners and shop once.</li>
            <li><strong>Learn to cook</strong> — pick one new dish a week from a cuisine you&apos;ve never tried.</li>
            <li><strong>Party games</strong> — food rounds of <Link prefetch={false} href="/this-or-that" className={linkClass}>this or that</Link> or{" "}
              <Link prefetch={false} href="/would-you-rather" className={linkClass}>would you rather</Link>.</li>
          </ul>
          <SectionTitle>Examples</SectionTitle>
          <GeneratorExamples note={"Three ways people use the filters:"} sets={EXAMPLES} />
        </>
      }
    >
      <FoodGenerator />
    </GeneratorPageShell>
  );
}

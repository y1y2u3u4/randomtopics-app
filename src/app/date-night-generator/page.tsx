import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import DateNightGenerator from "@/components/generators/DateNightGenerator";
import { ClusterLinks, DatingTrends } from "@/components/generators/DateCluster";
import { DATE_NIGHT_FOODS, DATE_NIGHT_TWISTS } from "@/data/generators/dateIdeas";
import { nightPools } from "@/lib/generators/dateIdeas";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/date-night-generator";
const IN = nightPools(true, null);
const OUT = nightPools(false, null);
const COMBOS = IN.activities.length * IN.foods.length * DATE_NIGHT_TWISTS.length + OUT.activities.length * OUT.foods.length * DATE_NIGHT_TWISTS.length;
const TITLE = "Date Night Generator: Roll a Plan, Food & Twist (Free)";
const DESCRIPTION = `Free date night generator: roll a full date night — an activity, what to eat and a twist — for a night in or a night out. Lock what you like, re-roll the rest, send the plan. ${COMBOS.toLocaleString("en-US")} combinations.`;
const SOCIAL = generatorSocial({ card: "date-night-generator", title: TITLE, description: DESCRIPTION, alt: "Date night generator — three cards: the plan, the food and the twist" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["date night generator", "date night ideas generator", "random date night ideas", "date night ideas at home", "date night roulette", "what to do for date night"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How does the date night generator work?",
    answer: `Choose a night in or a night out and a budget, then roll. You get three cards — the plan (${IN.activities.length} at-home and ${OUT.activities.length} going-out activities), the food (${DATE_NIGHT_FOODS.length} options) and a twist (${DATE_NIGHT_TWISTS.length} house rules like "phones in a drawer"). Lock any card you like and re-roll the others.`,
  },
  {
    question: "What are good date night ideas at home?",
    answer: "A blanket fort movie night with a taco bar, a blind taste test with homemade pizza, a home spa night with fondue, or a puzzle night with pancakes for dinner. Add a twist — candles only, or a 1990s theme — and a regular evening feels planned.",
  },
  {
    question: "How do we stop saying \"I don't know, what do you want to do?\"",
    answer: "Agree in advance that whatever the generator rolls, you do it — each person gets one lock and one re-roll. It takes the decision off both of you, and planning ahead is exactly the \"effort signaling\" Tinder's 2027 trend report says daters notice.",
  },
  {
    question: "How much does a date night cost?",
    answer: "The generator shows a rough total for two. A night in is usually under $30; set the budget cap to \"Under $30\" or \"Under $60\" and it only rolls activities and food that fit.",
  },
  {
    question: "Can I share the date night plan?",
    answer: "Yes — \"Send the plan\" opens your share sheet with all three cards and the cost, \"Save card\" makes an image for stories, and \"Copy link\" opens the exact same date night for your partner.",
  },
];

export default function DateNightGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Date Night Generator"
      heading={["Date Night", "Generator"]}
      intro="Roll a whole date night in one tap: what you'll do, what you'll eat and a twist. Lock what you like, re-roll the rest."
      description={DESCRIPTION}
      updated="2026-12-01"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/will-you-be-my-valentine", label: "Will you be my Valentine? Link maker" },
        { href: "/date-ideas-generator", label: "Date ideas generator" },
        { href: "/random-food-generator", label: "Random food generator" },
        { href: "/couples-daily-question", label: "Couples daily question" },
      ]}
      inShort={
        <>
          This free date night generator rolls three things at once — an activity, a food and a twist — for a night in or a night out, within your budget.
          Lock the cards you like, re-roll the rest, then send the plan or save it as a card. {COMBOS.toLocaleString("en-US")} possible date nights.
        </>
      }
      content={
        <>
          <SectionTitle>Every twist in the deck</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            {DATE_NIGHT_TWISTS.map((t) => <li key={t.id}>{t.label}</li>)}
          </ul>

          <SectionTitle>Food you can roll</SectionTitle>
          <p>
            <strong className="text-[var(--text-primary)]">Night in:</strong> {DATE_NIGHT_FOODS.filter((f) => f.home).map((f) => f.label.toLowerCase()).join(", ")}.
          </p>
          <p>
            <strong className="text-[var(--text-primary)]">Night out:</strong> {DATE_NIGHT_FOODS.filter((f) => !f.home).map((f) => f.label.toLowerCase()).join(", ")}.
            Can&apos;t pick a cuisine? Spin the <Link prefetch={false} href="/random-food-generator" className={linkClass}>random food generator</Link>.
          </p>

          <DatingTrends focus="effort" />
          <p>
            Want just one idea with a step-by-step plan? Use the <Link prefetch={false} href="/date-ideas-generator" className={linkClass}>date ideas generator</Link>,
            or keep it under $20 with <Link prefetch={false} href="/cheap-date-ideas" className={linkClass}>cheap date ideas</Link>.
          </p>
          <ClusterLinks path={PATH} />
        </>
      }
    >
      <DateNightGenerator initialKey="fort-movie-night.taco-bar.no-phones" />
    </GeneratorPageShell>
  );
}

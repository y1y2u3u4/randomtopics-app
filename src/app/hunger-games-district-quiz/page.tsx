import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import HungerGamesDistrictQuiz from "@/components/generators/HungerGamesDistrictQuiz";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/hunger-games-district-quiz";
const TITLE = "Which Hunger Games District Are You? Free District Quiz (12 Districts)";
const DESCRIPTION = "Take a free 11-question quiz across Panem’s 12 districts and hidden District 13. Get a shareable result card with your arena advantage.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, type: "website" },
};

const FAQ = [
  {
    question: "How many districts are there?",
    answer: "The Capitol draws tributes from 12 districts in the annual Games. Panem originally had 13, and all 13 are possible results here.",
  },
  {
    question: "What is District 13?",
    answer: "District 13 is the district the Capitol claimed to have destroyed. Its people survived underground, where careful planning and strict schedules shaped daily life.",
  },
  {
    question: "Is this quiz accurate?",
    answer: "It’s a fan interpretation of the districts’ trades and survival skills. Your choices always give the same match, but there’s no official personality test for Panem.",
  },
  {
    question: "Can I share my result?",
    answer: "Yes. Download your PNG or tap Share result. If sharing isn’t available, you can copy a link to your district without revealing your answers.",
  },
  {
    question: "How do I get a tribute name?",
    answer: "Open the Hunger Games Name Generator from your result, select your district number and choose the Tribute style.",
  },
];

export default function DistrictQuizPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Hunger Games District Quiz"
      heading={["Which Hunger Games", "District Are You?"]}
      intro="11 choices. Find your arena advantage in Districts 1–12 or hidden District 13."
      renderHero={({ breadcrumb, heading, intro }) => (
        <header className="mx-auto max-w-2xl py-3 text-center sm:pb-6">
          <div className="hidden sm:block sm:pb-5">{breadcrumb}</div>
          <h1 className="section-heading px-3 text-2xl font-extrabold leading-tight sm:text-5xl">
            {heading[0]} <span className="block text-[#ff914d]">{heading[1]}</span>
          </h1>
          <p className="mt-2 px-4 text-sm text-[var(--text-muted)] sm:text-base">{intro}</p>
        </header>
      )}
      description={DESCRIPTION}
      updated="2026-12-23"
      faq={FAQ}
      disclaimer="Fan-made quiz, not affiliated with Lionsgate or Suzanne Collins."
      related={[{ href: "/hunger-games-name-generator", label: "Hunger Games Name Generator" }]}
      content={
        <>
          <SectionTitle>How your district is chosen</SectionTitle>
          <p>Pick the job you’d actually volunteer for. Every choice gives two points to one district and one to another. A tie goes to the district with more two-point picks, then the one you backed first.</p>
          <p>Two people can both be careful planners and land miles apart. Someone who tracks how long the food will last leans toward District 9. Someone who rehearses what to do if the lights go out leans toward District 13.</p>
        </>
      }
    >
      <HungerGamesDistrictQuiz />
    </GeneratorPageShell>
  );
}

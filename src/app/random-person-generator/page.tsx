/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RandomPersonGenerator from "@/components/generators/RandomPersonGenerator";
import { JOBS, personGenerator } from "@/lib/generators/randomPerson";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import GeneratorExamples from "@/components/generators/GeneratorExamples";

const PATH = "/random-person-generator";
// Old title (rollback, 2026-11-30, 80 chars): "Random Person Generator — Name, Age, Look, Goal & Secret for Writing and Drawing"
// Old title (rollback, 2026-12-16 #1619, 56 chars): "Random Person Generator: Name, Look, Job & Secret (Free)"
// Old desc  (rollback, 2026-12-16 #1619, 148 chars): `Generate a random person for stories, drawing or RPGs: name, age, ${JOBS.length} jobs, look, goal, secret & habit. Pick setting and age. Free, no signup.`
// Old title (rollback, 2026-12-17 #1641 Wave-7, 58 chars): "Random Person Generator: Roll 1–20 People (Free, No Login)"
// Old desc  (rollback, 2026-12-17 #1641 Wave-7, 149 chars): `Roll 1–20 random people in 1 click! Get name, age, ${JOBS.length} jobs, look, goal & secret across 4 settings for writing, drawing & RPGs. Free, no login.`
// Old title (rollback, 2026-12-18 #1749 pre-Wave-20, 56 chars): "Random Person Generator: Instant Name, Job & Look (Free)"
// Old desc  (rollback, 2026-12-18 #1749 pre-Wave-20, 151 chars): `Instant random person generator: roll 1–20 people with name, age, ${JOBS.length} jobs, look & secret. Filter setting, age & gender; 1-click copy. Free, no sign-up.`
// Old title (rollback, 2026-12-19 #1789 pre-Wave-30, 56 chars): `Random Person Generator: Name, Age, Look & ${JOBS.length} Jobs (Free)`
// Old desc  (rollback, 2026-12-19 #1789 pre-Wave-30, 146 chars): `Generate a random person (or 1–20 people) free: name, age, ${JOBS.length} jobs, look, trait, goal & secret. Filter genre, age & gender, 1-click copy. No login.`
// Old title (rollback, 2026-12-22 #1997 pre-Bing-CTR, 56 chars): `Random Person Generator: 1–20 Profiles, ${JOBS.length} Jobs (Free)`
// Old desc  (rollback, 2026-12-22 #1997 pre-Bing-CTR, 148 chars): `Generate a random person (1–20 profiles) free: name, age, ${JOBS.length} jobs, look, trait, goal & secret. Filter genre, age & gender; 1-click copy, no login.`
const TITLE = "Random Person Generator: Free Online Profiles (No Signup)";
const DESCRIPTION = `Generate a random person free online in 1 click—instant name, age, ${JOBS.length} jobs, look, trait, goal & secret. Roll 1–20 profiles & copy. No signup.`;

const SOCIAL = generatorSocial({ card: "character-name-generator", title: TITLE, description: DESCRIPTION, alt: "Random Person Generator — a person with a job, look, goal and secret" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["random person generator", "random person", "random human", "random human generator", "random character generator", "random person description", "person generator for writers", "random person to draw", "random npc generator", "improv character generator"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const EXAMPLES = [
  { label: "Modern, young adults", results: personGenerator.generate({ where: ["modern"], level: ["young"] }, 3, [], 61).results },
  { label: "Fantasy, any age", results: personGenerator.generate({ where: ["fantasy"] }, 3, [], 62).results },
  { label: "Sci-fi seniors", results: personGenerator.generate({ where: ["scifi"], level: ["senior"] }, 3, [], 63).results },
];

const FAQ = [
  { question: "How do I generate a random person instantly with a full profile?", answer: `Tap Generate above to roll a complete random person in one click—including a full name, exact age, one of ${JOBS.length} setting-matched jobs, two visual details, signature clothing, a personality trait, a goal, a secret, and a habit. Choose 1, 5, 10, or 20 results and copy any profile free with no login.` },
  { question: "What does the random person generator make?", answer: "A person you can write, play or draw: a full name, an age, a job that suits the setting and age, two visual details plus a signature piece of clothing, a personality, a goal, a secret and a habit. It is a character seed, not a data record." },
  { question: "Is this the same as the fake person generator?", answer: "No. This tool is for stories, games, improv and drawing practice, so it gives personality and motives. If you need fake test data such as an address, nationality-based details and CSV or JSON for a form or database, use the fake person generator." },
  { question: "How do I use the result for drawing practice?", answer: "Take the age, the two looks and the clothing, and sketch the person as a portrait or a full figure. The job and habit tell you a pose or prop to add. Generate a new person each day to practice drawing different ages and body types." },
  { question: "Can I use it for improv or acting exercises?", answer: "Yes. Give each actor one person, and let them play the goal and hide the secret. The habit is a physical choice to repeat, and the trait gives a way of speaking. Two random people in a scene give you a conflict with no preparation." },
  { question: "Can I pick the setting and the age?", answer: "Yes. Choose modern, historical, fantasy or sci-fi, and any of five age groups from teen to senior. Jobs are matched to the age, so you will not get a teenage sea captain or a retired barista from the 1800s." },
  { question: "Can this generate a random human to draw or write about?", answer: "Yes. Every random human comes with an age group, a setting-matched job, two visual details, signature clothing, a personality trait, a goal, a secret and a habit — enough to sketch a portrait or drop into a story immediately." },
  { question: "Can I generate 10 or 20 random people at once?", answer: "Yes. Choose 1, 5, 10 or 20 results before clicking Generate to populate an entire town, classroom or RPG tavern in one click, then copy individual profiles or the whole batch with no login required." },
  { question: "Can I filter random people by gender, age group or genre?", answer: "Yes. Combine any of four settings (Modern, Historical, Fantasy, Sci-fi), five age groups (Teen to Senior) and gender filters (Male, Female, Gender-neutral) so every name, job and outfit fits your scene." },
  { question: "Can I copy or share generated random person profiles without signing up?", answer: "Yes. Every random person card can be copied individually or as a full batch of up to 20 profiles in one click, and Copy share link generates a URL that reproduces the exact same people for your writing group or RPG table — completely free with no sign-up." },
  { question: "How can I generate a random person profile for writing, drawing, or RPGs?", answer: `Pick a setting (Modern, Historical, Fantasy, or Sci-fi), optional age group and gender, and choose 1, 5, 10, or 20 results above. Each random person includes a full name, age, one of ${JOBS.length} setting-matched jobs, two visual looks, signature clothing, a personality trait, goal, secret, and habit — ready to copy or share free with no login.` },
  { question: "Are the people real?", answer: "No. Names come from a list of first names and surnames fitted to each setting, and everything else is drawn separately. Any match with a real person is a coincidence." },
];

export default function RandomPersonGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Person Generator"
      heading={["Random Person Generator:", "Free Online Instant Profiles"]}
      intro={`Generate a random person free online with instant results: get a full name, age, one of ${JOBS.length} setting-matched jobs, visual look, trait, goal, and secret in 1 click. Roll 1–20 profiles by genre, age, or gender—zero signup required.`}
      description={DESCRIPTION}
      compactHeroOnMobile
      updated="2026-12-22"
      faq={FAQ}
      inShort={
        <>
          Generate a random person free online with instant results and zero signup. Every profile includes a full name, age, a job matched
          to the setting, two visual details, signature clothing, a personality trait, a goal, a secret, and a habit across modern,
          historical, fantasy, or sci-fi settings—ready to copy in 1 click. For fake addresses and test data, use the fake person generator.
        </>
      }
      related={[
        { href: "/fake-person-generator", label: "Fake person generator" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/oc-name-generator", label: "OC name generator" },
        { href: "/random-superpower-generator", label: "Random superpower generator" },
        { href: "/random-drawing-generator", label: "Random drawing prompt generator" },
        { href: "/random-object-generator", label: "Random object generator" },
        { href: "/nickname-generator", label: "Nickname generator" },
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/woman-name-generator", label: "Woman & girl name generator" },
        { href: "/random-place-generator", label: "Random place generator" },
      ]}
      content={
        <>
          <SectionTitle>Story person or test data?</SectionTitle>
          <p>
            People search for a <strong>random person generator</strong> for two different jobs. If you are building a character, this page
            is for you: it gives motives, looks and flaws. If you need a fake identity for a form, a spreadsheet or a software test,
            with an address, an email and a country, use the{" "}
            <a href="/fake-person-generator" className={linkClass}>fake person generator</a>. The two do not overlap.
          </p>
          <SectionTitle>What each person gives you</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Name and age</strong> — a first name and surname that fit the setting, and an age inside your chosen group.</li>
            <li><strong>Job</strong> — {JOBS.length} jobs across four settings, each tied to ages that make sense.</li>
            <li><strong>Look</strong> — two visual details and a piece of clothing, good for a quick drawing.</li>
            <li><strong>Personality, goal, secret, habit</strong> — the pieces that give a scene something to push against.</li>
          </ul>
          <SectionTitle>Generate a random human for stories, art or improv</SectionTitle>
          <p>
            Need a <strong>random human</strong> to sketch, drop into a scene or play in an improv warm-up? Writers can generate ten people to
            fill a town, then connect them by their secrets. Game masters can drop one into a scene when the players talk to a stranger.
            Artists can draw the same person at three ages. Actors can play the goal and conceal the secret. To name the person more freely,
            try the{" "}
            <a href="/character-name-generator" className={linkClass}>character name generator</a>,{" "}
            <a href="/nickname-generator" className={linkClass}>nickname generator</a> or{" "}
            <a href="/oc-name-generator" className={linkClass}>OC name generator</a>, give them a prop with our{" "}
            <a href="/random-object-generator" className={linkClass}>random object generator</a>, and add a power from the{" "}
            <a href="/random-superpower-generator" className={linkClass}>random superpower generator</a> if the
            story needs one.
          </p>
          <SectionTitle>Examples</SectionTitle>
          <GeneratorExamples note={"Real output for three settings:"} sets={EXAMPLES} />
        </>
      }
    >
      <RandomPersonGenerator />
    </GeneratorPageShell>
  );
}

/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomJobGeneratorTool from "@/components/generators/RandomJobGeneratorTool";
import {
  FEATURED_JOB_SHOWCASE,
  JOB_INDUSTRIES,
  RANDOM_JOBS,
  formatJobPay,
  BLS_PAY_SOURCE,
  JOB_PAY_SOURCE_NOTE,
  getEducationMeta,
  getIndustryMeta,
} from "@/lib/generators/randomJobs";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/random-job-generator";
const UPDATED = "2026-12-30";
const TITLE = "Random Job Generator — Free, No Sign-Up (Wheel & Writing)";
const DESCRIPTION =
  "Free random job generator with no sign-up: roll 1–20 real, unusual, or fantasy jobs with US salary ranges, a spin wheel & Character Mode for writers.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random job generator",
    "random job generator for characters",
    "job generator random",
    "random job generator wheel",
    "random career generator",
    "fantasy job generator",
    "character occupation generator",
    "random job generator free no sign up",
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
    question: "How many jobs can this free random job generator create at once?",
    answer: `You can roll anywhere from 1 to 20 random jobs in a single click from ${RANDOM_JOBS.length} hand-curated occupations across ${JOB_INDUSTRIES.length} industries—including real careers, unusual real-world jobs, and fantasy or sci-fi occupations. Lock any favorite card to keep it while re-rolling the rest, with zero sign-up.`,
  },
  {
    question: "How do I use the random job generator for characters and writing?",
    answer:
      "Switch to the Character Mode tab above, type an optional character name, pick a story tone (Modern Fiction, Cozy & Quirky, Fantasy & Sci-Fi, or High-Stakes Drama), and hit Assign Random Character Job. Every dossier pairs an occupation (with its BLS median pay when one exists) with career tenure, workplace vibe, signature prop, work quirk, hidden conflict, and a scene-opening spark.",
  },
  {
    question: "Does this random job generator have a spin wheel mode?",
    answer:
      "Yes. Open the Spin Wheel tab to spin an interactive physics-decelerated wheel loaded with up to 10 jobs from your current filters. Enable the optional Sound toggle for tactile peg ticks and a chime on landing, or shuffle fresh slices anytime.",
  },
  {
    question: "Where do the US salary figures come from?",
    answer:
      `Pay figures are the US national annual median wage from the ${BLS_PAY_SOURCE.name} (${BLS_PAY_SOURCE.shortName}), ${BLS_PAY_SOURCE.period} estimates. Each real job is matched to its closest official BLS occupation (hover a pay badge to see which one). ${RANDOM_JOBS.filter((j) => j.pay).length} of ${RANDOM_JOBS.length} jobs have a figure; unusual and fantasy jobs, and real jobs without a close BLS match, show no pay rather than a guess.`,
  },
  {
    question: "Can I filter jobs by salary, education level, or unusual and fantasy careers?",
    answer:
      "Yes. Filter instantly by Career Type (All, Real Careers, Unusual Real, Fantasy & Sci-Fi), 8 Industries, 4 US median pay bands (Under $50K through $140K+, BLS data), and 4 Education Levels (No Degree / High School through Master's / Doctorate).",
  },
  {
    question: "Can I copy my list or download a watermark-free share card?",
    answer:
      "Yes. Tap Copy List or Copy Sheet to paste plain text straight into Google Docs, Scrivener, Notion, or Discord, or tap Export PNG Card to download a crisp 1080×1350 PNG card generated 100% locally in your browser with zero watermark and zero AI calls.",
  },
];

const COMPARISON_ROWS: readonly [string, string, string][] = [
  ["Jobs Per Click", "1–20 jobs at once + Lock & Single Swap", "1 bare job title at a time"],
  ["Job Context & Pay", "1-sentence daily role + BLS median pay + education", "Job name only, zero context"],
  ["Filters", "Career type (Real / Unusual / Fantasy) + 8 industries + salary + education", "None or basic single dropdown"],
  ["Spin Wheel Mode", "Built-in physics wheel with optional muted-by-default SFX", "Separate site required"],
  ["Character Writing Mode", "Full OC occupation dossier (prop, quirk, hidden conflict & opening spark)", "Not included"],
  ["Export & Share", "1-click Copy List + watermark-free 1080×1350 PNG card", "Manual highlight & copy"],
];

export default function RandomJobGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Random Job Generator"
      heading={["Random Job Generator", "— Free, No Sign-Up"]}
      intro={`Roll 1–20 random jobs from ${RANDOM_JOBS.length} curated real, unusual, and fantasy careers—complete with daily work summaries, official BLS median pay for real jobs, a Spin Wheel mode, Character Mode for writers, and watermark-free 1080×1350 PNG share cards.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This <strong>free random job generator</strong> lets you draw{" "}
          <strong>1–20 occupations at once</strong> from{" "}
          <strong>{RANDOM_JOBS.length} hand-curated careers</strong>—spanning everyday real-world
          professions, unusual niche jobs, and fantasy or sci-fi roles—100% locally in your browser
          with <strong>zero AI and no sign-up</strong>. Filter by industry, US median pay band (BLS),
          and education level, spin the built-in <strong>Random Job Wheel</strong>, build complete
          writing dossiers in <strong>Character Mode</strong>, and export a{" "}
          <strong>watermark-free 1080×1350 PNG share card</strong> in one click.
        </>
      }
      related={[
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/random-person-generator", label: "Random person generator" },
        { href: "/story-prompt-generator", label: "Story prompt generator" },
        { href: "/otp-prompt-generator", label: "OTP prompt generator" },
        { href: "/art-prompt-generator", label: "Art prompt generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/business-name-generator", label: "Business name generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>
            Inside the {RANDOM_JOBS.length}-career database: sample jobs &amp; BLS median pay
          </SectionTitle>
          <p>
            Unlike single-word randomizer lists that drop a bare title with no context, every entry
            in our generator pairs a real-world or imaginative occupation with what the job looks
            like day to day, typical education, and, for real jobs, the official US median pay:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Occupation</th>
                  <th scope="col" className="py-2 pr-3">Category</th>
                  <th scope="col" className="py-2 pr-3">US Median Pay</th>
                  <th scope="col" className="py-2">Education</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {FEATURED_JOB_SHOWCASE.map((job) => (
                  <tr key={job.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">
                      {job.emoji} {job.title}
                    </td>
                    <td className="py-2.5 pr-3 text-cyan-200 whitespace-nowrap">
                      {getIndustryMeta(job.industry).shortLabel}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold tabular-nums text-[#a7f3d0] whitespace-nowrap">
                      {formatJobPay(job)}
                    </td>
                    <td className="py-2.5 text-slate-300 whitespace-nowrap">
                      {getEducationMeta(job.education).shortLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-300" data-pay-source="true">
            {JOB_PAY_SOURCE_NOTE}{" "}
            <a href={BLS_PAY_SOURCE.url} className="underline" target="_blank" rel="noopener noreferrer">
              bls.gov/oes
            </a>
          </p>

          <SectionTitle>8 career pools covered in one zero-AI studio</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {JOB_INDUSTRIES.map((ind) => {
              const poolCount = RANDOM_JOBS.filter((j) => j.industry === ind.id).length;
              return (
                <div
                  key={ind.id}
                  className="rounded-xl border border-white/12 bg-slate-950/80 p-3.5 space-y-1"
                >
                  <p className="text-sm font-extrabold text-[#eef2ff]">
                    {ind.emoji} {ind.label}{" "}
                    <span className="ml-1.5 font-mono text-xs font-bold tabular-nums text-cyan-200">
                      · {poolCount} jobs
                    </span>
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {RANDOM_JOBS.filter((j) => j.industry === ind.id)
                      .slice(0, 4)
                      .map((j) => j.title)
                      .join(", ")}
                    , and more.
                  </p>
                </div>
              );
            })}
          </div>

          <SectionTitle>How writers, game masters &amp; classrooms use random jobs</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-200">
            <li>
              <strong>Break character clichés:</strong> Instead of making every protagonist a
              detective or barista, roll 5 jobs in the <em>Unusual Real</em> pool—like a Movie Foley
              Artist, Iceberg Drift Tracker, or Crossword Puzzle Constructor—and switch straight
              into Character Mode for an instant workplace conflict.
            </li>
            <li>
              <strong>Populate RPG towns &amp; sci-fi crews fast:</strong> Pick <em>Fantasy &amp;
              Sci-Fi</em> and set Count to 10 to stock an entire port city or orbital station with
              Dragon Migration Cartographers, Bottled Memory Archivists, and Subspace Express
              Couriers.
            </li>
            <li>
              <strong>Improv &amp; career-day warmups:</strong> Open the <em>Spin Wheel</em> tab on
              a classroom projector and have each student improvise a 30-second &ldquo;day in the
              life&rdquo; pitch for whichever occupation the wheel lands on.
            </li>
          </ul>

          <SectionTitle>Why this random job generator beats basic one-line lists</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Feature</th>
                  <th scope="col" className="py-2 pr-3">This Random Job Generator</th>
                  <th scope="col" className="py-2">Basic Single-Word Lists</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {COMPARISON_ROWS.map(([cap, ours, basic]) => (
                  <tr key={cap}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">
                      {cap}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-cyan-200">{ours}</td>
                    <td className="py-2.5 text-slate-300">{basic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Build the rest of your character &amp; story world</SectionTitle>
          <p className="text-slate-200">
            Once your character has a career, flesh out their personality and secrets with our{" "}
            <a href="/random-character-generator" className={linkClass}>
              Random Character Generator
            </a>{" "}
            or{" "}
            <a href="/random-person-generator" className={linkClass}>
              Random Person Generator
            </a>
            , drop them into a fresh plot using the{" "}
            <a href="/story-prompt-generator" className={linkClass}>
              Story Prompt Generator
            </a>{" "}
            or{" "}
            <a href="/otp-prompt-generator" className={linkClass}>
              OTP Prompt Generator
            </a>
            , or sketch their workplace and props with the{" "}
            <a href="/art-prompt-generator" className={linkClass}>
              Art Prompt Generator
            </a>
            .
          </p>
        </div>
      }
    >
      <RandomJobGeneratorTool />
    </GeneratorPageShell>
  );
}

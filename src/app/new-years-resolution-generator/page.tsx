import type { Metadata } from "next";
import Link from "next/link";
import FriendPredictions2027Card from "@/components/FriendPredictions2027Card";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import ResolutionGenerator from "@/components/generators/ResolutionGenerator";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { isFriendPredictionsLive } from "@/data/friendPredictions2027";
import { RESOLUTIONS, RES_CATEGORIES, resolutionGenerator } from "@/lib/generators/resolutions";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

export const revalidate = 3600;

const PATH = "/new-years-resolution-generator";
const REAL = RESOLUTIONS.filter((x) => x.tone === "real").length;
const FUNNY = RESOLUTIONS.length - REAL;
const TITLE = "New Year's Resolution Generator: Random Ideas for 2027 (+ Funny)";
const DESCRIPTION = `Random New Year's resolution generator: ${REAL} realistic resolutions for 2027, each with a first step, plus ${FUNNY} funny meme resolutions. Filter by health, money, career and more.`;
const SOCIAL = generatorSocial({ card: "new-years-resolution-generator", title: TITLE, description: DESCRIPTION, alt: "New Year's Resolution Generator — random resolutions with a first step" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["new years resolution generator", "random new years resolution generator", "new year resolution ideas", "funny new years resolutions", "new years resolution meme generator", "2027 resolutions"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

// Real output from the generator with fixed seeds.
const EXAMPLES = [
  { label: "Health & money", results: resolutionGenerator.generate({ mood: ["real"], cat: ["health", "money"] }, 3, [], 201).results },
  { label: "Mind & people", results: resolutionGenerator.generate({ mood: ["real"], cat: ["mind", "people"] }, 3, [], 202).results },
  { label: "Funny", results: resolutionGenerator.generate({ mood: ["funny"] }, 3, [], 203).results },
];

const TIPS = [
  ["Vague", "“Get fit”", "“Walk 8,000 steps a day”"],
  ["Too big", "“Save more money”", "“Auto-save $25 every payday”"],
  ["No start", "“Read more”", "“10 pages before bed, starting Jan 1”"],
  ["All or nothing", "“Never eat sugar again”", "“Swap one soda a day for sparkling water”"],
];

const FAQ = [
  {
    question: "How does the New Year's resolution generator work?",
    answer: `Choose real or funny resolutions, optionally pick areas of life such as health or money, and press Generate. You get random picks from ${RESOLUTIONS.length} resolutions with no repeats until you have seen them all, and every real resolution comes with a small first step you can do in January.`,
  },
  {
    question: "What are good New Year's resolutions?",
    answer: "Good resolutions are specific, small enough to start this week and tied to something you already do — walk 15 minutes after lunch, auto-save $25 every payday, read 10 pages before bed. The table above shows how to turn a vague resolution into one you can keep.",
  },
  {
    question: "How many resolutions should I make?",
    answer: "One to three. Most people who set ten give up on all of them by February. Generate a few, keep the one that excites you most and write down its first step.",
  },
  {
    question: "Are there funny resolutions for a group chat or meme?",
    answer: `Yes — switch the type to Funny / meme for ${FUNNY} resolutions like “Drink enough water to be legally considered a plant”. Copy them into the group chat or use them as captions on a New Year's post.`,
  },
  {
    question: "Can I use this with friends or a class?",
    answer: "Yes. Generate one resolution each and read them out, or let everyone pick one and check in at the end of January. Teachers can use the real resolutions for a goal-setting lesson in the first week back.",
  },
];

export default function ResolutionGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="New Year's Resolution Generator"
      heading={["New Year's Resolution", "Generator"]}
      intro={`${REAL} realistic resolutions with a first step, and ${FUNNY} funny ones — pick an area of life and generate.`}
      description={DESCRIPTION}
      updated="2026-12-04"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/end-of-year-questions", label: "End of year questions 2026" },
        { href: "/word-of-the-year-generator", label: "Word of the year generator" },
        { href: "/2027-bingo-card", label: "2027 bingo card template" },
        { href: "/2027-prediction-generator", label: "2027 prediction generator" },
        { href: "/new-year-trivia-generator", label: "New Year trivia generator" },
        { href: "/trivia-questions/new-year", label: "New Year's Eve trivia" },
        { href: "/would-you-rather/new-year", label: "New Year's Eve would you rather" },
        { href: "/question-of-the-day/new-year", label: "New Year question of the day" },
        { href: "/christmas-name-generator", label: "Christmas name generator" },
        { href: "/question-of-the-day/christmas", label: "Christmas question of the day" },
        { href: "/most-likely-to", label: "Most likely to questions" },
        { href: "/friends-wrapped", label: "Friends Wrapped ideas" },
      ]}
      inShort={
        <>
          The best New Year&apos;s resolutions are specific and start small. This generator gives you random resolutions across{" "}
          {RES_CATEGORIES.length} areas of life — health, money, career, mind, people, home and fun — each with a first step for January, plus funny
          resolutions for the group chat.
        </>
      }
      content={
        <>
          <SectionTitle>How to turn a resolution into one you&apos;ll keep</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]"><th className="py-2 pr-3">Problem</th><th className="py-2 pr-3">Instead of</th><th className="py-2">Try</th></tr>
              </thead>
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                {TIPS.map(([p, bad, good]) => (
                  <tr key={p}><td className="whitespace-nowrap font-semibold">{p}</td><td className="text-[var(--text-muted)]">{bad}</td><td className="text-[var(--text-primary)]">{good}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Resolution ideas by area of life</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            {RES_CATEGORIES.map((c) => {
              const picks = RESOLUTIONS.filter((x) => x.cat === c.id && x.tone === "real").slice(0, 3);
              return <li key={c.id}><strong>{c.label}</strong> — {picks.map((x) => x.text.toLowerCase()).join("; ")}.</li>;
            })}
          </ul>

          <SectionTitle>Ways to use it</SectionTitle>
          <p>
            Pick a theme for your goals with the{" "}
            <Link prefetch={false} href="/word-of-the-year-generator" className={linkClass}>word of the year generator</Link>. Generate one each at a New Year&apos;s Eve party and read them out at midnight, or send a funny one to the group chat. Turn your favorite picks into a trackable grid on our{" "}
            <Link prefetch={false} href="/2027-bingo-card" className={linkClass}>2027 bingo card template</Link>, or seal a fun time capsule with our{" "}
            <Link prefetch={false} href="/2027-prediction-generator" className={linkClass}>2027 prediction generator</Link>. For more party
            games, host a round of <Link prefetch={false} href="/trivia-questions/new-year" className={linkClass}>New Year&apos;s Eve trivia</Link>,
            debate <Link prefetch={false} href="/would-you-rather/new-year" className={linkClass}>New Year&apos;s Eve would you rather</Link>{" "}
            dilemmas, try <Link prefetch={false} href="/most-likely-to" className={linkClass}>most likely to questions</Link>, plan a year-in-review with{" "}
            <Link prefetch={false} href="/friends-wrapped" className={linkClass}>Friends Wrapped ideas</Link>, or browse the{" "}
            <Link prefetch={false} href="/would-you-rather/christmas" className={linkClass}>Christmas would you rather</Link> list, and pick a festive
            nickname with the <Link prefetch={false} href="/christmas-name-generator" className={linkClass}>Christmas name generator</Link>.
          </p>

          <SectionTitle>Examples</SectionTitle>
          <GeneratorExamples note="Real output from the generator:" sets={EXAMPLES} />
        </>
      }
    >
      <ResolutionGenerator />
      {isFriendPredictionsLive(PATH, new Date()) && <FriendPredictions2027Card path={PATH} />}
    </GeneratorPageShell>
  );
}

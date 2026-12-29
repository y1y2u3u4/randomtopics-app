/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import RandomGeneratorsGroup from "@/components/generators/RandomGeneratorsGroup";
import { SelectedTopicPractice } from "@/components/TopicHandoff";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TopicGenerator from "@/components/TopicGenerator";
import EditorsPicks from "@/components/EditorsPicks";
import LazyPracticeDemo from "@/components/LazyPracticeDemo";
import HomeQotdEntry from "@/components/HomeQotdEntry";
import TryNext, { HOME_TRY_NEXT } from "@/components/TryNext";
import Link from "next/link";
import { POPULAR_GENERATORS } from "@/data/popularGenerators";
import { MODES, CATEGORIES } from "@/data/types";
import { pickFeaturedTopics } from "@/lib/editorial";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

// Old title (rollback, 2026-12-18 Wave-26, 66 chars via layout.tsx): "Free Random Topic Generator — Get a Topic Instantly (500+ Ideas)"
// Old desc  (rollback, 2026-12-18 Wave-26, 185 chars via layout.tsx): "Free random topic generator with 500+ curated topics. Get instant conversation starters, writing prompts, debate topics & icebreakers across 16 categories. No signup needed — just click and go!"
const HOME_TITLE = "Random Topic Generator: Topic Randomizer (Pick a Topic)";
const HOME_DESCRIPTION =
  "Free topic randomizer to pick a random topic in 1 click—500+ ideas for speaking, research, debate, writing & chat across 16 categories. No signup.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  keywords: [
    "random topic generator",
    "topic randomizer",
    "pick a topic",
    "pick a random topic",
    "random topic for speaking",
    "random research topic generator",
    "topic generator",
    "random topics",
    "conversation starters",
    "writing prompts",
    "debate topics",
    "icebreaker questions",
    "speech topics",
  ],
  alternates: {
    canonical: "/",
    languages: hreflangAlternates("/"),
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: SITE_URL,
    siteName: "Random Topics",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

const HOME_QUICK_LINKS = [
  { emoji: "🎤", label: "Speaking Topics", href: "/speech" },
  { emoji: "🔎", label: "Research Topics", href: "/research-topic-generator", native: true },
  { emoji: "🎡", label: "Topic Wheel", href: "/spin-the-wheel" },
  { emoji: "⚔️", label: "Debate Topics", href: "/debate" },
  { emoji: "✍️", label: "Writing Prompts", href: "/writing-topic-generator" },
  { emoji: "🎲", label: "1 or 2 Picker", href: "/1-or-2" },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1 mv-content mv-content-home">
        <SelectedTopicPractice returnSource="home" />
        <TopicGenerator
          contentSource="homepage"
          rollOnGenerate
          compactMobileHero
          title="Random Topic Generator & Topic Randomizer"
          subtitle="Pick a random topic in 1 click—500+ curated ideas for speaking, research, debate, writing, and conversation across 16 categories. Free, no signup."
          heroLinks={
            <>
              <nav aria-label="Quick topic tools" className="mt-4 flex flex-wrap justify-center gap-2 text-xs sm:text-sm">
                {HOME_QUICK_LINKS.map((item) =>
                  "native" in item && item.native ? (
                    <a
                      key={item.href}
                      href={item.href}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/35 bg-white/[0.04] px-3.5 py-1.5 text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--neon-cyan)] transition-colors"
                    >
                      <span aria-hidden="true">{item.emoji}</span>
                      <span>{item.label}</span>
                    </a>
                  ) : (
                    <Link
                      prefetch={false}
                      key={item.href}
                      href={item.href}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] transition-colors"
                    >
                      <span aria-hidden="true">{item.emoji}</span>
                      <span>{item.label}</span>
                    </Link>
                  )
                )}
              </nav>
              <p className="mt-2.5 text-center text-xs sm:text-sm text-[var(--text-muted)]">
                Need a paper or project topic? Open our dedicated{" "}
                <a
                  href="/research-topic-generator"
                  className="font-semibold text-[var(--neon-cyan)] underline underline-offset-4 hover:opacity-90"
                >
                  Random Research Topic Generator →
                </a>
              </p>
            </>
          }
        />
        <TryNext path="/" tools={HOME_TRY_NEXT} />
        <LazyPracticeDemo />
        <HomeQotdEntry />

        {/* December seasonal hub: prominent direct entries to the two rising Christmas pages */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8" aria-labelledby="december-christmas-picks">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <h2 id="december-christmas-picks" className="text-sm font-bold text-[var(--text-primary)]">
              🎄 December &amp; Christmas picks
            </h2>
            <span className="text-xs text-[var(--text-muted)]">Ready for parties, class &amp; work</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { emoji: "🎅", label: "Christmas Charades", detail: "272 holiday words, movies & timer", href: "/charades/christmas" },
              { emoji: "🎄", label: "Christmas Question of the Day", detail: "40 December QOTD prompts", href: "/question-of-the-day/christmas" },
              { emoji: "❓", label: "Christmas Trivia", detail: "Holiday Q&As + team scoreboard", href: "/trivia-questions/christmas" },
              { emoji: "🎁", label: "Secret Santa Generator", detail: "Exclusions + private reveal links", href: "/secret-santa-generator" },
            ].map((tool) => (
              <Link prefetch={false}
                key={tool.href}
                href={tool.href}
                className="glass-card p-4 border-[var(--neon-pink)]/20 hover:border-[var(--neon-cyan)]/40 transition-all group"
              >
                <span className="text-2xl" aria-hidden="true">{tool.emoji}</span>
                <p className="text-sm font-bold text-[var(--text-primary)] mt-2 group-hover:text-[var(--neon-cyan)]">
                  {tool.label}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-1">{tool.detail}</p>
              </Link>
            ))}
          </div>
          <div className="glass-card mt-3 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-[var(--neon-pink)]/25">
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                🎉 Year-End Recap: Friends Wrapped Ideas
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                Slide categories, funny friend awards, group chat prompts &amp; example story cards for your 2026 friend group recap.
              </p>
            </div>
            <Link
              prefetch={false}
              href="/friends-wrapped"
              className="text-sm font-semibold text-[var(--neon-cyan)] whitespace-nowrap hover:underline"
            >
              Friends Wrapped Ideas →
            </Link>
          </div>
        </section>

        {/* High-intent handoffs: help dedicated subject and research pages own their
            queries instead of forcing Google/Bing to route them to /. */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 space-y-3">
          <div className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-[var(--neon-cyan)]/20">
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Need a school subject instead of a topic?</p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                Pick from 16 subjects for study drills, assignments, presentations, and revision roulette.
              </p>
            </div>
            <Link prefetch={false}
              href="/random-subject-generator"
              className="text-sm font-semibold text-[var(--neon-cyan)] whitespace-nowrap hover:underline"
            >
              Random Subject Generator →
            </Link>
          </div>
          <div className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-[var(--neon-cyan)]/20">
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Looking for a research paper or project topic?</p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                Generate a focused research question with a scope note across 96 topics by field and difficulty.
              </p>
            </div>
            <a
              href="/research-topic-generator"
              className="text-sm font-semibold text-[var(--neon-cyan)] whitespace-nowrap hover:underline"
            >
              Random Research Topic Generator →
            </a>
          </div>
          <div className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-[var(--neon-pink)]/20">
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Running a holiday or creator Instagram giveaway?</p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                Paste comments or @handles with zero login, remove duplicates, filter #hashtags, and export a Winner Certificate.
              </p>
            </div>
            <a
              href="/instagram-giveaway-picker"
              className="text-sm font-semibold text-[var(--neon-cyan)] whitespace-nowrap hover:underline"
            >
              Instagram Giveaway Picker →
            </a>
          </div>
        </section>

        {/* Search intent handoff: each tool has its own filters and result shape,
            so broad homepage authority can flow to the task-specific page. */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-10" aria-labelledby="tools-by-task">
          <h2 id="tools-by-task" className="text-sm font-bold text-[var(--text-primary)] mb-4">Choose a tool for your task</h2>
          <div className="space-y-5">
            {[
              { heading: "Writing & speaking", tools: [
                { emoji: "✍️", label: "Writing Topic Generator", detail: "Essay, journal, fiction", href: "/writing-topic-generator" },
                { emoji: "💘", label: "OTP Prompt Generator", detail: "216 Fluff, Angst, Enemies-to-Lovers & AU prompts", href: "/otp-prompt-generator" },
                { emoji: "📄", label: "Random Paragraph Generator", detail: "210+ original paragraphs + HTML <p>", href: "/random-paragraph-generator" },
                { emoji: "✨", label: "Random Adjective Generator", detail: "260 adjectives by mood, A–Z & syllables", href: "/random-adjective-generator" },
                { emoji: "🎤", label: "Speech Practice", detail: "Topics + a practice timer", href: "/speech" },
                { emoji: "🔎", label: "Random Research Topic Generator", detail: "96 research questions + scope notes", href: "/research-topic-generator", native: true },
                { emoji: "📊", label: "Present It", detail: "Audience + slide angle", href: "/presentation-topic-generator" },
                { emoji: "⏱️", label: "1-Minute Speech Topics", detail: "Quick topics + 60s timer", href: "/1-minute-speech-topics" },
              ] },
              { heading: "Names & places", tools: [
                { emoji: "🎸", label: "Band Names", detail: "Music style + your seed word", href: "/band-name-generator" },
                { emoji: "🐉", label: "Dragon Names", detail: "Fantasy names + story titles", href: "/dragon-name-generator" },
                { emoji: "🏰", label: "Country Names", detail: "Fictional worldbuilding", href: "/country-name-generator" },
                { emoji: "🏪", label: "Business Names", detail: "By industry + style", href: "/business-name-generator" },
                { emoji: "🗺️", label: "Random US State", detail: "50 states + capitals", href: "/random-state-generator" },
                { emoji: "🏘️", label: "Town Name Generator", detail: "Fantasy, cozy, medieval & coastal", href: "/town-name-generator" },
                { emoji: "🏡", label: "Village Name Generator", detail: "Rustic, alpine & haunted hamlets", href: "/village-name-generator" },
                { emoji: "🧙‍♀️", label: "Witch Name Generator", detail: "Gothic, herbal & celestial covens", href: "/witch-name-generator" },
                { emoji: "🦸", label: "Superhero Name Generator", detail: "Heroes, villains & anti-heroes + origins", href: "/superhero-name-generator" },
                { emoji: "🛡️", label: "Superhero Character Builder", detail: "Powers, weaknesses, origins, suit palette & PNG card", href: "/superhero-character-builder", native: true },
                { emoji: "🪐", label: "Planet Name Generator", detail: "Sci-fi, fantasy, gas giant & alien worlds", href: "/planet-name-generator" },
                { emoji: "💫", label: "Nickname Generator", detail: "Cute, funny, gaming, cool & custom names", href: "/nickname-generator" },
                { emoji: "🔥", label: "Free Fire Name Generator", detail: "Pro, Clan, Girl, Boy & Sweaty Unicode borders", href: "/free-fire-name-generator" },
                { emoji: "✨", label: "Stylish Name Generator", detail: "40+ cool fonts, symbols & clan frames", href: "/stylish-name-generator", native: true },
                { emoji: "💎", label: "D&D Loot Generator", detail: "5e CR 0–17+ treasure hoards, coins & magic items", href: "/dnd-loot-generator" },
                { emoji: "🏛️", label: "Surname Generator", detail: "260+ surnames by 12 origins, A–Z & Common/Rare", href: "/surname-generator" },
                { emoji: "🇫🇷", label: "French Name Generator", detail: "Male, female, unisex & noble names + pronunciation", href: "/french-name-generator" },
                { emoji: "🌌", label: "Star Wars Name Generator", detail: "Unofficial original sci-fi Jedi-style, smuggler & droid names", href: "/star-wars-name-generator" },
                { emoji: "🏛️", label: "Roman Name Generator", detail: "Authentic Latin Tria Nomina: Senator, Gladiator & Imperial", href: "/roman-name-generator" },
                { emoji: "🏰", label: "Fantasy City Name Generator", detail: "6 kingdom styles & Village/City/Capital + lore hooks", href: "/fantasy-city-name-generator" },
                { emoji: "🪪", label: "Middle Name Generator", detail: "250+ classic, vintage & modern middle names by syllables & initial", href: "/middle-name-generator" },
                { emoji: "🌿", label: "Druid Name Generator", detail: "D&D 5e, WoW, Celtic & Nature druid names + titles & totems", href: "/druid-name-generator" },
                { emoji: "💬", label: "Discord Name Generator", detail: "Aesthetic, Gaming, Funny & Minimal display names & @handles", href: "/discord-name-generator" },
                { emoji: "🗺️", label: "Fantasy World Name Generator", detail: "Worlds, continents & kingdoms by style, region & syllables", href: "/fantasy-world-name-generator" },
                { emoji: "😈", label: "Demon Name Generator", detail: "Abyssal, Infernal & D&D demon names + faction titles", href: "/demon-name-generator" },
                { emoji: "🎨", label: "Art Prompt Generator", detail: "Drawing & illustration prompts by theme, medium & lighting", href: "/art-prompt-generator" },
                { emoji: "👑", label: "Drag Name Generator", detail: "Drag Queen, King & Royalty names: Camp, Glamour, Punny & Edgy", href: "/drag-name-generator" },
                { emoji: "🇮🇹", label: "Italian Name Generator", detail: "Male, female, neutral & authentic Italian surnames + meanings", href: "/italian-name-generator" },
                { emoji: "🎲", label: "Random Thing Generator", detail: "Everyday, Weird, Drawing, Writing & Party things + twists", href: "/random-thing-generator" },
                { emoji: "🦜", label: "Random Bird Generator", detail: "120 real bird species: habitats, plumage, wingspan & habits", href: "/random-bird-generator" },
                { emoji: "🎙️", label: "Podcast Name Generator", detail: "No-AI podcast titles & taglines by topic, style & keyword", href: "/podcast-name-generator" },
                { emoji: "🌸", label: "Random Flower Generator", detail: "120 real flowers: colors, seasons, symbolism & care hints", href: "/random-flower-generator" },
                { emoji: "🥐", label: "Bakery Name Generator", detail: "No-AI cottage bakery & patisserie names across 10 themes", href: "/bakery-name-generator" },
                { emoji: "🍰", label: "Random Dessert Generator", detail: "120 real desserts by flavor, effort, diet tags & pairings", href: "/random-dessert-generator" },
                { emoji: "🍹", label: "Random Cocktail Generator", detail: "120 cocktails & zero-proof mocktails by spirit & method", href: "/random-cocktail-generator" },
                { emoji: "🍳", label: "Random Recipe Generator", detail: "120 meal & baking recipes by ingredient, cuisine & diet", href: "/random-recipe-generator" },
                { emoji: "🧭", label: "Hunger Games District Quiz", detail: "Find your district and share your arena advantage", href: "/hunger-games-district-quiz" },
                { emoji: "🎟️", label: "Hunger Games Name Generator", detail: "Original Panem names by district, gender & style", href: "/hunger-games-name-generator" },
                { emoji: "🎟️", label: "Roll a Username Codes", detail: "Working Roblox codes, Luck Tickets & Daily Spins", href: "/roll-a-username-codes", native: true },
              ] },
              { heading: "Party games", tools: [
                { emoji: "🌟", label: "Random Celebrity Generator", detail: "160+ actors, musicians, athletes, icons & historical picks", href: "/random-celebrity-generator" },
                { emoji: "🕵️", label: "Imposter Word Game", detail: "Pass-and-play deduction, 3–12 players", href: "/imposter-game" },
                { emoji: "📡", label: "Wavelength Spectrum Game", detail: "Interactive dial, 108 prompts & team scores", href: "/wavelength-game" },
                { emoji: "🎭", label: "Charades Generator", detail: "600+ words + round timer", href: "/charades" },
                { emoji: "🤥", label: "Two Truths and a Lie", detail: "Ideas to bluff with", href: "/topics/two-truths-and-a-lie-ideas" },
                { emoji: "👉", label: "Most Likely To", detail: "Group voting questions", href: "/most-likely-to" },
                { emoji: "💿", label: "My 9 Maker", detail: "3×3 favorites grid", href: "/my-9-albums" },
                { emoji: "🎧", label: "Random Album Generator", detail: "128 classic albums + listened tracker", href: "/random-album-generator" },
                { emoji: "🏒", label: "Random NHL Team Generator", detail: "All 32 NHL teams, divisions & 1v1 spin", href: "/random-nhl-team-generator" },
                { emoji: "🏆", label: "Bracket Maker", detail: "Tournament brackets, 4–64", href: "/bracket-maker" },
                { emoji: "📖", label: "Book Bracket", detail: "Your 12 favorite reads of the year, one winner", href: "/book-bracket", native: true },
                { emoji: "🏀", label: "March Madness Bracket Generator", detail: "2027 64-team random bracket, Chaos Slider, PDF & PNG card", href: "/march-madness-bracket-generator", native: true },
                { emoji: "🎁", label: "Secret Santa Generator", detail: "Private links, exclusions", href: "/secret-santa-generator" },
                { emoji: "🔮", label: "2027 Prediction Generator", detail: "180 fun predictions, time capsule & PNG card", href: "/2027-prediction-generator", native: true },
                { emoji: "🎆", label: "New Year Trivia Generator", detail: "120 NYE questions, Solo/Host scoreboard, timer & print cards", href: "/new-year-trivia-generator", native: true },
                { emoji: "🎬", label: "2027 Oscar Ballot", detail: "Printable 24-category PDF ballot, fictional demo, friends scoreboard & PNG card", href: "/oscar-ballot", native: true },
                { emoji: "🎉", label: "Friends Wrapped Ideas", detail: "Year-end awards, slides & prompts", href: "/friends-wrapped" },
              ] },
              { heading: "More ideas", tools: [
                { emoji: "🌐", label: "Random Website Generator", detail: "75 safe Fun, Science, Art, Games & Relax sites", href: "/random-website-generator" },
                { emoji: "🧠", label: "Random Topics to Learn", detail: "Subject + difficulty", href: "/random-learning-topic-generator" },
                { emoji: "🪙", label: "3D Coin Flip", detail: "50/50 3D coin, Best of 3/5/7 & 100x", href: "/coin-flip" },
                { emoji: "⏱️", label: "Online Countdown Timer", detail: "Fullscreen, 4 multi-timers & event dates", href: "/countdown-timer" },
                { emoji: "⏲️", label: "Online Stopwatch", detail: "Millisecond .00/.000 laps, splits & CSV", href: "/stopwatch" },
                { emoji: "📊", label: "Percentage Calculator", detail: "5-in-1 % change, discount, tax & reverse %", href: "/percentage-calculator" },
                { emoji: "🪑", label: "Seating Chart Generator", detail: "Classroom, wedding round & banquet tables", href: "/seating-chart-generator" },
                { emoji: "🌱", label: "Classroom Noise Monitor", detail: "Live mic noise meter for teachers (free)", href: "/classroom-noise-monitor", native: true },
                { emoji: "🎂", label: "Exact Age Calculator", detail: "Years/months/days, birthday countdown & 10k days", href: "/age-calculator" },
                { emoji: "💵", label: "Tip Calculator", detail: "Pre-tax tips, 1–20 bill split & round up", href: "/tip-calculator" },
                { emoji: "🔤", label: "Case Converter", detail: "Sentence, AP Title, UPPER, camel & snake_case", href: "/case-converter" },
                { emoji: "⚖️", label: "BMI Calculator", detail: "US Imperial & Metric WHO BMI, gauge & healthy weight", href: "/bmi-calculator" },
                { emoji: "🔢", label: "Character Counter", detail: "Live words, chars & 6 social/SEO platform limits", href: "/character-counter" },
                { emoji: "📈", label: "Compound Interest Calculator", detail: "Monthly growth, Rule of 72, SVG chart & CSV", href: "/compound-interest-calculator" },
                { emoji: "🏦", label: "Loan Calculator", detail: "Monthly payment, extra payoff & amortization CSV", href: "/loan-calculator" },
                { emoji: "🏠", label: "Mortgage Calculator", detail: "US PITI monthly payment, auto PMI & CSV", href: "/mortgage-calculator" },
                { emoji: "💼", label: "Salary Calculator", detail: "Hourly ↔ annual (2,080 hrs), PTO & 1.5× OT", href: "/salary-calculator" },
                { emoji: "🗓️", label: "Date Calculator", detail: "Days, business days & add/subtract dates", href: "/date-calculator" },
                { emoji: "🔥", label: "Calorie & TDEE Calculator", detail: "Mifflin-St Jeor BMR, TDEE & daily macros", href: "/calorie-calculator" },
                { emoji: "🏷️", label: "Discount Calculator", detail: "Sale price, stackable % off & sales tax", href: "/discount-calculator" },
                { emoji: "🧾", label: "Sales Tax Calculator", detail: "US add sales tax & reverse pre-tax price", href: "/sales-tax-calculator" },
                { emoji: "🕒", label: "Time Duration Calculator", detail: "Work hours, overnight shifts & decimal hrs", href: "/time-duration-calculator" },
                { emoji: "🎓", label: "GPA Calculator", detail: "College 4.0, weighted AP/Honors & cumulative", href: "/gpa-calculator" },
                { emoji: "📏", label: "Unit Converter", detail: "Length, Weight, °F/°C/K, Volume, Area & Speed", href: "/unit-converter" },
                { emoji: "🏃", label: "Running Pace Calculator", detail: "min/mi, min/km, 5K–Marathon race splits", href: "/pace-calculator" },
                { emoji: "🚗", label: "Auto Loan Calculator", detail: "Car payment, trade-in tax credit & 48/60/72m", href: "/auto-loan-calculator" },
                { emoji: "💰", label: "Savings Calculator", detail: "High-yield APY growth, monthly deposits & CSV", href: "/savings-calculator" },
                { emoji: "🏖️", label: "Retirement Calculator", detail: "401(k) nest egg, inflation & 4% rule income", href: "/retirement-calculator" },
                { emoji: "➗", label: "Fraction Calculator", detail: "Mixed numbers, +, −, ×, ÷ & GCD step-by-step", href: "/fraction-calculator" },
                { emoji: "💳", label: "Credit Card Payoff Calculator", detail: "Payoff months, target payment, +$50/+$100 savings & CSV", href: "/credit-card-payoff-calculator" },
                { emoji: "📊", label: "50/30/20 Budget Calculator", detail: "Monthly/biweekly income split, 70/20/10 & actuals tracker", href: "/budget-calculator" },
                { emoji: "📈", label: "Investment Calculator", detail: "Index fund DCA returns, 3 scenarios (-2%/Base/+2%) & CSV", href: "/investment-calculator" },
                { emoji: "💵", label: "US Paycheck Calculator", detail: "Net take-home pay after 2025/2026 federal tax, FICA & 401(k)", href: "/paycheck-calculator" },
                { emoji: "🔐", label: "Random Password Generator", detail: "Local Web Crypto + passphrases", href: "/random-password-generator" },
                { emoji: "💡", label: "Random Concept", detail: "Story, art, game, product ideas", href: "/random-concept-generator" },
                { emoji: "📜", label: "Random Historical Event", detail: "Year, region + why it matters", href: "/random-historical-event-generator" },
                { emoji: "🎨", label: "Drawing Ideas", detail: "Subject + sketch tip", href: "/random-drawing-generator" },
                { emoji: "📦", label: "Random Objects", detail: "Everyday physical things", href: "/random-object-generator" },
                { emoji: "😄", label: "Yo Mama Randomizer", detail: "Clean text jokes + remixes", href: "/yo-mama-randomizer" },
                { emoji: "🐾", label: "Adopt Me Font Generator", detail: "Preppy & bubble fonts + PNG", href: "/adopt-me-font-generator" },
                { emoji: "𝓕", label: "Freaky Font Generator", detail: "24+ viral cursive & gothic fonts", href: "/freaky-font-generator" },
                { emoji: "✨", label: "Instagram Font Generator", detail: "24+ copy-paste IG bio fonts", href: "/instagram-font-generator" },
                { emoji: "🎁", label: "Instagram Giveaway Picker", detail: "No-login comment winner picker, dedupe & certificate", href: "/instagram-giveaway-picker" },
                { emoji: "💘", label: "Date Ideas Generator", detail: "Random date plans by budget", href: "/date-ideas-generator" },
              ] },
            ].map((group) => (
              <div key={group.heading}>
                <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-2">{group.heading}</h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {group.tools.map((tool) =>
                    "native" in tool && tool.native ? (
                      <a key={tool.href} href={tool.href} className="glass-card p-4 hover:border-[var(--neon-pink)]/30 transition-all group">
                        <span className="text-2xl" aria-hidden="true">{tool.emoji}</span>
                        <p className="text-sm font-bold text-[var(--text-primary)] mt-2 group-hover:text-[var(--neon-pink)]">{tool.label}</p>
                        <p className="text-xs text-[var(--text-muted)] mt-1">{tool.detail}</p>
                      </a>
                    ) : (
                      <Link prefetch={false} key={tool.href} href={tool.href} className="glass-card p-4 hover:border-[var(--neon-pink)]/30 transition-all group">
                        <span className="text-2xl" aria-hidden="true">{tool.emoji}</span>
                        <p className="text-sm font-bold text-[var(--text-primary)] mt-2 group-hover:text-[var(--neon-pink)]">{tool.label}</p>
                        <p className="text-xs text-[var(--text-muted)] mt-1">{tool.detail}</p>
                      </Link>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Social proof / stats bar */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-10">
          <div className="grid grid-cols-3 gap-4">
            <div className="glass-card p-5 text-center">
              <p className="text-2xl sm:text-3xl font-extrabold gradient-text" style={{ fontFamily: "var(--font-display)" }}>500+</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">Curated Topics</p>
            </div>
            <div className="glass-card p-5 text-center">
              <p className="text-2xl sm:text-3xl font-extrabold gradient-text" style={{ fontFamily: "var(--font-display)" }}>16</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">Categories</p>
            </div>
            <div className="glass-card p-5 text-center">
              <p className="text-2xl sm:text-3xl font-extrabold gradient-text" style={{ fontFamily: "var(--font-display)" }}>100%</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">Free, No Signup</p>
            </div>
          </div>
        </section>


        {/* Put proven search intents one click from the homepage. These are
            task-distinct tools, not keyword-variant landing pages. */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-10">
          <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3">
            Popular tools right now
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { emoji: "🎡", label: "Topic Wheel", detail: "Spin for a topic", href: "/spin-the-wheel" },
              { emoji: "⚔️", label: "Debate Generator", detail: "Topics with both sides", href: "/debate" },
              { emoji: "✨", label: "Question of the Day", detail: "A fresh daily prompt", href: "/question-of-the-day" },
              { emoji: "⚖️", label: "Moral Dilemmas", detail: "65+ ethical questions", href: "/topics/ethical-dilemma-questions" },
            ].map((tool) => (
              <Link prefetch={false}
                key={tool.href}
                href={tool.href}
                className="glass-card p-4 hover:border-[var(--neon-cyan)]/30 transition-all group"
              >
                <span className="text-2xl" aria-hidden="true">{tool.emoji}</span>
                <p className="text-sm font-bold text-[var(--text-primary)] mt-2 group-hover:text-[var(--neon-cyan)]">
                  {tool.label}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-1">{tool.detail}</p>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs sm:text-sm text-[var(--text-muted)]">
            Looking for a specific prompt? Jump to our{" "}
            <a href="/research-topic-generator" className="font-semibold text-[var(--neon-cyan)] hover:underline">
              Random Research Topic Generator
            </a>{" "}
            or{" "}
            <a href="/topics/random-questions-to-ask-friends" className="font-semibold text-[var(--neon-cyan)] hover:underline">
              Random Questions to Ask Your Friends
            </a>.
          </p>
        </section>

        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-10" aria-labelledby="popular-generators">
          <h2 id="popular-generators" className="text-sm font-bold text-[var(--text-primary)] mb-3">
            Popular generators
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {POPULAR_GENERATORS.map((tool) => (
              <Link prefetch={false}
                key={tool.href}
                href={tool.href}
                className="glass-card p-4 hover:border-[var(--neon-cyan)]/30 transition-all group"
              >
                <span className="text-2xl" aria-hidden="true">{tool.emoji}</span>
                <p className="text-sm font-bold text-[var(--text-primary)] mt-2 group-hover:text-[var(--neon-cyan)]">
                  {tool.label}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-1">{tool.detail}</p>
              </Link>
            ))}
          </div>
        </section>

        <RandomGeneratorsGroup locale="en" />

        {/* Editorial feature: real topics + talking points from the database */}
        <EditorsPicks
          heading="Editor's Picks: Topics with Talking Points"
          intro="A taste of the curated database — one pick from six different categories, each with the talking points our editors attached. Copy one straight into your notes, or hit Generate above for a fresh set."
          topics={pickFeaturedTopics()}
        />

        {/* Mode cards section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="section-heading text-2xl sm:text-3xl text-center mb-12">
            Choose Your <span className="gradient-text">Mode</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {MODES.map((mode) => (
              <Link prefetch={false}
                key={mode.slug}
                href={`/${mode.slug}`}
                className="glass-card p-7 transition-all duration-300 hover:translate-y-[-4px] group
                  hover:border-[var(--neon-pink)]/40
                  hover:shadow-[0_0_20px_rgba(255,45,120,0.15)]
                  hover:bg-gradient-to-br hover:from-[rgba(255,45,120,0.06)] hover:to-transparent"
              >
                <span className="text-4xl mb-4 block drop-shadow-lg">{mode.emoji}</span>
                <h3
                  className="text-lg font-bold mb-2 group-hover:text-[var(--neon-pink)] transition-colors"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {mode.label}
                </h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">{mode.description}</p>
              </Link>
            ))}
            <Link prefetch={false}
              href="/funny"
              className="glass-card p-7 transition-all duration-300 hover:translate-y-[-4px] group
                hover:border-[var(--neon-pink)]/40
                hover:shadow-[0_0_20px_rgba(255,45,120,0.15)]
                hover:bg-gradient-to-br hover:from-[rgba(255,45,120,0.06)] hover:to-transparent"
            >
              <span className="text-4xl mb-4 block drop-shadow-lg">😂</span>
              <h3
                className="text-lg font-bold mb-2 group-hover:text-[var(--neon-pink)] transition-colors"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Funny Topics
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Hilarious and bizarre topics guaranteed to make everyone laugh
              </p>
            </Link>
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-5xl mx-auto px-4">
          <div className="h-px bg-gradient-to-r from-transparent via-[var(--neon-purple)]/20 to-transparent" />
        </div>

        {/* Categories section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="section-heading text-2xl sm:text-3xl text-center mb-12">
            Browse by <span className="gradient-text">Category</span>
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {CATEGORIES.map((cat) => (
              <Link prefetch={false}
                key={cat.id}
                href={`/categories/${cat.id}`}
                className="glass-card p-4 sm:p-5 text-center transition-all duration-300 hover:translate-y-[-4px] group
                  hover:border-[var(--neon-cyan)]/40
                  hover:shadow-[0_0_20px_rgba(0,229,255,0.12)]
                  hover:bg-gradient-to-br hover:from-[rgba(0,229,255,0.06)] hover:to-transparent"
              >
                <span className="text-3xl mb-2 block drop-shadow-lg">{cat.emoji}</span>
                <span
                  className="text-sm font-medium group-hover:text-[var(--neon-cyan)] transition-colors"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {cat.label}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-5xl mx-auto px-4">
          <div className="h-px bg-gradient-to-r from-transparent via-[var(--neon-purple)]/20 to-transparent" />
        </div>

        {/* Topic Collections CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="section-heading text-2xl sm:text-3xl text-center mb-4">
            Curated <span className="gradient-text">Topic Lists</span>
          </h2>
          <p className="text-center text-[var(--text-muted)] text-sm mb-8 max-w-lg mx-auto">
            Browse our hand-picked collections of topics for debates, conversations, writing, speeches, and more —
            or just hit Generate above and the tool will give you a random topic instantly.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { title: "75 Best Debate Topics for Students", href: "/topics/debate-topics-for-students" },
              { title: "50 Ethical Dilemma Questions", href: "/topics/ethical-dilemma-questions" },
              { title: "50 Ethical Dilemmas for Adults", href: "/topics/ethical-dilemmas-for-adults" },
              { title: "Deep Conversation Question Generator", href: "/deep-conversation-question-generator" },
              { title: "80 Five-Minute Speech Topics + Timer", href: "/5-minute-speech-topics" },
              { title: "100 Funny Questions of the Day", href: "/funny-question-of-the-day" },
              { title: "75 Presentation Topics for School", href: "/topics/presentation-ideas-for-school" },
              { title: "120 Toastmasters Table Topics", href: "/topics/toastmasters-table-topics" },
              { title: "60 Deep Questions for Your Partner", href: "/topics/deep-questions-to-ask-your-partner" },
              { title: "55 Virtual Meeting Icebreakers", href: "/topics/icebreaker-questions-for-virtual-meetings" },
              { title: "75 Speech Topics for College", href: "/topics/speech-topics-for-college-students" },
              { title: "60 Random Essay Topics for College", href: "/topics/random-essay-topics-for-college" },
              { title: "65 Get to Know You Questions", href: "/topics/get-to-know-you-questions-for-adults" },
            ].map((item) => (
              <Link prefetch={false}
                key={item.href}
                href={item.href}
                className="glass-card p-5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] transition-all hover:translate-y-[-2px] hover:border-[var(--neon-cyan)]/30"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {item.title} →
              </Link>
            ))}
          </div>
          <div className="text-center mt-6">
            <Link prefetch={false}
              href="/topics"
              className="text-sm text-[var(--text-muted)] hover:text-[var(--neon-cyan)] transition-colors"
            >
              View all topic collections →
            </Link>
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-5xl mx-auto px-4">
          <div className="h-px bg-gradient-to-r from-transparent via-[var(--neon-purple)]/20 to-transparent" />
        </div>

        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Random Topic Generator & Topic Randomizer",
              url: "https://randomtopics.app",
              applicationCategory: "UtilityApplication",
              operatingSystem: "Any",
              dateModified: "2026-12-18",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
              description: HOME_DESCRIPTION,
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "What is a random topic generator?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "A random topic generator (or topic randomizer) is a free online tool that instantly lets you pick a random topic for conversations, writing prompts, debates, speaking practice, and icebreaker questions from 500+ curated topics across 16 categories.",
                  },
                },
                {
                  "@type": "Question",
                  name: "How does the random topic generator work?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Select a mode (conversation, writing, debate, speech, or icebreaker), optionally filter by category and depth, choose how many topics you want, and click Generate. The tool draws from a curated collection and shows how many topics match your filters.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Can this topic randomizer pick a random topic for speaking or presentations?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes—switch to Speech mode above to pick a random topic for speaking with talking points, or open our Speech Topic Generator (/speech) and 1-Minute Speech Topics (/1-minute-speech-topics) for a built-in practice timer.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Where can I find a random research topic generator for a paper or school project?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "For research papers, essays, and class projects, open our dedicated Random Research Topic Generator (/research-topic-generator). It generates 96 focused research questions with scope notes filtered by field and difficulty level.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Can this tool give me a random topic right now?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes — click Generate and it will give you a random topic instantly, with talking points included. Leave every filter on random for a complete surprise, or pick a mode and category to get a random topic to talk about, write about, or debate.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Is the random topic generator free to use?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes, the random topic generator is completely free. No signup, no login, and no limits. Generate as many random topics as you need for conversations, writing, debates, speeches, and icebreakers.",
                  },
                },
                {
                  "@type": "Question",
                  name: "What categories of random topics are available?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "The generator includes 16 categories: Science & Technology, Philosophy, History, Arts & Culture, Psychology, Society, Nature, Health, Business, Education, Sports, Food, Travel, Relationships, Ethics, and Miscellaneous.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Can I use random topics for classroom activities?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Absolutely! Teachers use the random topic generator for classroom discussions, debate practice, essay prompts, and group activities. Filter by category and depth level to match your students' grade and subject area.",
                  },
                },
              ],
            }),
          }}
        />

        {/* SEO content */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-8 text-[var(--text-primary)]">
              What is a Random Topic Generator?
            </h2>
            <div className="space-y-5 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p>
                A <strong>random topic generator</strong> is an online tool that instantly provides
                you with conversation starters, writing prompts, debate topics, speech ideas, and
                icebreaker questions. Whether you&apos;re stuck in a creative rut, preparing for a
                presentation, or just looking for something interesting to talk about, our random
                topic generator has you covered with over 500 hand-curated topics.
              </p>
              <p>
                Unlike simple random word generators, a dedicated <strong>random topic generator</strong>{" "}
                gives you fully-formed discussion ideas complete with talking points, depth levels,
                and category tags. Each topic is designed to spark meaningful conversation, inspire
                creative writing, or fuel a lively debate. Draw instantly from the matching
                collection, without repeats until that pool is used.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                How to Use the Random Topic Generator
              </h3>
              <p>
                Using our random topic generator is simple and takes just a few seconds. Follow
                these steps to get started:
              </p>
              <ol className="space-y-3 list-none pl-0">
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--neon-pink)]/15 text-[var(--neon-pink)] text-xs font-bold flex items-center justify-center mt-0.5">1</span>
                  <span><strong>Choose a mode</strong> — Pick from conversation, writing, debate, speech, or icebreaker mode to tailor the random topics to your specific need.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--neon-pink)]/15 text-[var(--neon-pink)] text-xs font-bold flex items-center justify-center mt-0.5">2</span>
                  <span><strong>Filter by category</strong> — Optionally narrow results to a specific category like science, philosophy, history, or technology.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--neon-pink)]/15 text-[var(--neon-pink)] text-xs font-bold flex items-center justify-center mt-0.5">3</span>
                  <span><strong>Set the depth</strong> — Choose between casual, moderate, or deep topics to match your audience and context.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--neon-pink)]/15 text-[var(--neon-pink)] text-xs font-bold flex items-center justify-center mt-0.5">4</span>
                  <span><strong>Select a count</strong> — Generate 1, 3, 5, or 10 random topics at once.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--neon-pink)]/15 text-[var(--neon-pink)] text-xs font-bold flex items-center justify-center mt-0.5">5</span>
                  <span><strong>Click Generate</strong> — Get instant random topics with talking points you can copy and share with one click.</span>
                </li>
              </ol>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Why Use a Random Topic Generator?
              </h3>
              <p>
                Coming up with interesting topics on the spot is harder than it sounds. Whether
                you&apos;re a teacher preparing for class, a writer facing a blank page, or a team
                leader planning a meeting, a random topic generator saves time and eliminates the
                mental overhead of brainstorming from scratch.
              </p>
              <p>
                Our random topic generator draws instantly from a curated database of 500+ topics.
                Filter by category, mode, or depth, then work through the matching collection
                without repeats until the pool is used. Every
                topic includes multiple talking points to help you explore the subject in depth.
              </p>
              <p>
                Looking for interesting topics to research for a paper or project? Use the{" "}
                <Link prefetch={false} href="/research-topic-generator" className="text-[var(--neon-cyan)] underline underline-offset-2">random research topic generator</Link>{" "}
                to get a ready research question with a scope note, by field and difficulty.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Random Topic Generator for Conversations
              </h3>
              <p>
                Stuck in small talk? Use the random topic generator in{" "}
                <Link prefetch={false} href="/conversation" className="text-[var(--neon-cyan)] underline underline-offset-2">conversation mode</Link>{" "}
                to discover thought-provoking discussion starters. Whether you&apos;re on a first date, at a
                networking event, or just hanging out with friends, a well-chosen topic transforms
                an awkward silence into an engaging exchange. Our conversation topics span casual
                icebreakers to deep philosophical questions, so there&apos;s always something that
                matches the mood.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Random Topics for Writing Prompts
              </h3>
              <p>
                Writers of all levels use our random topic generator to overcome writer&apos;s block
                and spark creativity. Switch to writing mode and generate prompts for essays, blog
                posts, short stories, journal entries, or creative nonfiction. Each writing topic
                comes with angle suggestions and talking points to help you develop your piece.
                Choose Essay, Journal, Fiction, or Blog in the focused{" "}
                <Link prefetch={false} href="/writing-topic-generator" className="text-[var(--neon-cyan)] underline underline-offset-2">Writing Topic Generator</Link>{" "}
                when you want a usable angle tailored to the format you are producing.
                Whether you&apos;re a student looking for{" "}
                <Link prefetch={false} href="/essay-topic-generator" className="text-[var(--neon-cyan)] underline underline-offset-2">essay ideas</Link>{" "}
                or a professional content creator seeking fresh angles, the generator delivers
                inspiration instantly. Not sure what to write about at all? Spin a{" "}
                <Link prefetch={false} href="/random-subject-generator" className="text-[var(--neon-cyan)] underline underline-offset-2">random subject</Link>{" "}
                and get assigned a school subject to explore.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Random Debate Topics
              </h3>
              <p>
                Debate teams, classroom instructors, and discussion group leaders rely on random
                topic generators to keep practice sessions fresh and unpredictable. Our debate mode
                focuses on topics with clear pro/con angles and multiple perspectives. From ethical
                dilemmas to policy questions, technology controversies to social issues — the random
                topic generator provides balanced topics that encourage critical thinking and
                structured argumentation.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Speech Topics & Presentation Ideas
              </h3>
              <p>
                Need a topic for your next speech or presentation? The random topic generator in
                speech mode delivers presentation-ready ideas across every category imaginable.
                Each topic includes talking points you can use as an outline for your speech.
                Public speaking students, Toastmasters members, and corporate presenters all
                benefit from having a reliable source of fresh, engaging presentation topics at
                their fingertips.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                15+ Categories of Random Topics
              </h3>
              <p>
                Our random topic generator covers a wide range of subject areas to match any
                interest or occasion. Browse topics across Science &amp; Technology, Philosophy,
                History, Arts &amp; Culture, Psychology, Society &amp; Politics, Nature &amp;
                Environment, Health &amp; Wellness, Business &amp; Economics, Education, Sports
                &amp; Recreation, Food &amp; Cooking, Travel &amp; Geography, Relationships,
                Ethics &amp; Morality, and more. Each category contains dozens of carefully
                crafted topics at varying depth levels.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Who Uses a Random Topic Generator?
              </h3>
              <ul className="space-y-2.5 list-none pl-0">
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--neon-cyan)]" />
                  <span><strong>Teachers and educators</strong> — Generate discussion topics for classrooms, assign random essay prompts, or run debate exercises with fresh topics every session.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--neon-cyan)]" />
                  <span><strong>Writers and content creators</strong> — Overcome writer&apos;s block with curated writing prompts across every genre and category.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--neon-cyan)]" />
                  <span><strong>Debate teams and forensics competitors</strong> — Practice impromptu speaking with unpredictable random debate topics.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--neon-cyan)]" />
                  <span><strong>Public speakers and presenters</strong> — Find unique presentation ideas and speech topics that stand out from the crowd.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--neon-cyan)]" />
                  <span><strong>Friends and social groups</strong> — Discover fun conversation starters for parties, road trips, game nights, and casual hangouts.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--neon-cyan)]" />
                  <span><strong>Team leaders and HR professionals</strong> — Run engaging icebreaker activities for meetings, onboarding, and team-building events.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--neon-cyan)]" />
                  <span><strong>Podcasters and YouTubers</strong> — Generate episode ideas and discussion topics to keep your content pipeline full.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--neon-cyan)]" />
                  <span><strong>ESL/EFL students</strong> — Practice English conversation with structured topics and talking points at appropriate difficulty levels.</span>
                </li>
              </ul>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Frequently Asked Questions
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">
                    Is the random topic generator free?
                  </p>
                  <p>
                    Yes! Our random topic generator is 100% free to use. No signup, no login, and
                    no usage limits. Generate as many topics as you need, whenever you need them.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">
                    How many topics can I generate at once?
                  </p>
                  <p>
                    Choose up to 1, 3, 5, or 10 random topics at a time. Each draw comes from
                    our collection of 500+ topics. The generator shows the available count for
                    your filters and avoids repeats until that pool is used.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">
                    What makes this random topic generator different?
                  </p>
                  <p>
                    Our tool offers instant picks from a curated database of 500+ topics,
                    with filters for your purpose and difficulty. Every
                    topic includes talking points, category tags, and depth levels — giving you
                    everything you need to start a great conversation, essay, debate, or speech.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">
                    Can I filter topics by subject or difficulty?
                  </p>
                  <p>
                    Absolutely. Filter by 15+ categories (science, philosophy, history, etc.) and
                    three depth levels (casual, moderate, deep) to get random topics perfectly
                    suited to your audience and purpose.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">
                    Can this topic randomizer pick a random topic for speaking or presentations?
                  </p>
                  <p>
                    Yes—switch to Speech mode above to pick a random topic for speaking with talking points, or open our{" "}
                    <Link prefetch={false} href="/speech" className="text-[var(--neon-cyan)] underline underline-offset-2">Speech Topic Generator</Link>{" "}
                    and{" "}
                    <Link prefetch={false} href="/1-minute-speech-topics" className="text-[var(--neon-cyan)] underline underline-offset-2">1-Minute Speech Topics</Link>{" "}
                    for a built-in practice timer.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">
                    Where can I find a random research topic generator for a paper or school project?
                  </p>
                  <p>
                    For research papers, essays, and class projects, open our dedicated{" "}
                    <Link prefetch={false} href="/research-topic-generator" className="text-[var(--neon-cyan)] underline underline-offset-2">Random Research Topic Generator</Link>.
                    It generates 96 focused research questions with scope notes filtered by field and difficulty level.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">
                    Do I need to create an account?
                  </p>
                  <p>
                    No. The random topic generator works instantly without any registration. Just
                    visit the page, set your preferences, and click Generate.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

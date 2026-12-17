import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import NumberRandomizer from "@/components/generators/NumberRandomizer";
import QuickSet, { QuickRow } from "@/components/generators/QuickSet";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-number-generator";
// Old title (rollback, 2026-12-05, 52 chars): "Random Number Generator 1-100: Any Range, No Repeats"
// Old desc  (rollback, 2026-12-05, 145 chars): "Generate random numbers 1-100 or any custom range instantly. Pick up to 1,000 numbers with no repeats, sort & copy in one click. Free, no signup."
// Old title (rollback, 2026-12-03 G-14, 57 chars): "Random Number Generator 1-100 — Free, Instant, No Repeats"
// Old desc  (rollback, 2026-12-03 G-14, 142 chars): "Free online number generator: instant 1–100 & custom range random numbers with no repeats. Pick up to 1,000, sort & copy in 1 click. No signup."
const TITLE = "Random Number Generator 1-100: Custom Range, No Repeats";
const DESCRIPTION =
  "Free 1-click number generator 1-100 & custom range with no repeats. Pick 1–1,000 unique numbers for raffles, games or class, sort & copy. No signup.";

const SOCIAL = generatorSocial({ card: "random-number-generator", title: TITLE, description: DESCRIPTION, alt: "Random Number Generator 1-100: Custom Range, No Repeats — numbered tiles" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random number generator",
    "number generator 1-100",
    "random number 1-100",
    "random number generator no repeats",
    "custom range random number generator",
    "random number",
    "number generator",
    "random number between",
    "random number 0 to 1000",
    "random number between 0 and 1000",
    "random number 1-1000",
    "random number picker",
    "rng",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How do I generate a random number between 1 and 100?",
    answer:
      "Press the 1–100 preset, or type 1 in From and 100 in To and press Generate. Each number from 1 to 100 has the same 1-in-100 chance. Change 'How many' to get several numbers at once.",
  },
  {
    question: "Pick a number between 1 and 100 — which one should I choose?",
    answer:
      "Let the generator pick for you: press Pick a number 1–100 and you get one fair whole number, each with a 1-in-100 chance. People asked to pick in their head lean on 37, 73 and 7-endings, so a guessing game is much harder to win when the number comes from here instead.",
  },
  {
    question: "Can I get random numbers with no repeats?",
    answer:
      "Yes. 'No repeats' is on by default, so every number in a batch is different, like drawing numbered tickets from a hat. Turn it off if you want each number drawn independently, as with dice or a lottery machine that returns balls.",
  },
  {
    question: "How do I get a random number from 0 to 1000?",
    answer:
      "Tap Random 0–1000 in the section below, or type 0 in From and 1000 in To and press Generate. That range holds 1,001 whole numbers, so each one, including 0 and 1000, has a 1-in-1,001 chance. Use Random 1–1000 instead if zero should not be possible.",
  },
  {
    question: "Is this a true random number generator?",
    answer:
      "It is a pseudo-random generator seeded fresh each time you press Generate, which is the right tool for games, raffles, classroom picks and testing. Do not use it for passwords, encryption keys or anything where an attacker could gain from predicting the result.",
  },
  {
    question: "How many random numbers can I generate at once?",
    answer:
      "Up to 1,000 per click, from any range up to plus or minus one billion. With No repeats on, you can never ask for more numbers than the range contains (for example, 11 unique numbers between 1 and 10).",
  },
  {
    question: "Can I generate negative numbers or decimals?",
    answer:
      "Negative whole numbers work: set From to -50 and To to 50. This generator produces whole numbers only. For a decimal, generate a whole number in a larger range and divide it, for example 0 to 1000 divided by 10.",
  },
  {
    question: "How do I share or repeat the same settings?",
    answer: "After you generate, press 'Copy link to this setup'. The link contains your range, count and options, so a friend or a lesson plan opens with the same tool ready to press.",
  },
  {
    question: "How do I generate a random number from 1 to 10?",
    answer: "Tap the 1–10 button. You get one whole number from 1 to 10, each with a 1-in-10 chance. Press Space or Enter for the next one; your recent results stay in the History line.",
  },
  {
    question: "Can I generate a random 6-digit or 1 to 1,000,000 number?",
    answer: "Tap 1–1,000,000 for a number up to one million. For a 6-digit number, set From to 100000 and To to 999999. For a code that may start with zero, draw six digits from 0 to 9 (set How many to 6, No repeats off).",
  },
  {
    question: "What is the difference between this and the number randomizer?",
    answer: "They share the same fair engine. This page has presets for programmers, gamers and big ranges (0–9, d20, 1–1,000,000); the number randomizer page has presets for quick picks such as 1 or 2 and lottery numbers.",
  },
  {
    question: "Can I pick custom-range numbers 1–100 with no repeats for a raffle or giveaway?",
    answer: "Yes. Set From and To to 1–100 or any custom range (up to ±1,000,000,000), choose how many winners to draw (up to 1,000), keep No repeats switched on, and click Generate. You can sort the list, copy results in 1 click, or share a link to the exact setup with no signup.",
  },
];

export default function RandomNumberGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Number Generator"
      heading={["Random Number Generator:", "1–100 & Custom Range, No Repeats"]}
      intro="Generate instant random numbers from 1–100 or any custom range in 1 click—draw up to 1,000 unique numbers with No Repeats, sort, copy, or share free with no signup."
      description={DESCRIPTION}
      updated="2026-12-17"
      faq={FAQ}
      compactHeroOnMobile
      inShort="Use this free 1-click number generator 1–100 or set any custom minimum and maximum to draw up to 1,000 random whole numbers. With No repeats enabled by default, every number appears once for fair raffles, classroom picks, and games; turn it off for dice-style independent rolls, then sort, copy, or share your setup with no signup."
      related={[
        { href: "/number-randomizer", label: "Number randomizer" },
        { href: "/percentage-calculator", label: "Percentage calculator" },
        { href: "/spin-the-wheel", label: "Spin the wheel" },
        { href: "/dice-roller", label: "Dice roller" },
        { href: "/flip-a-coin", label: "Flip a coin" },
        { href: "/random-letter-generator", label: "Random letter generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
      ]}
      content={
        <>
          <SectionTitle>Everyday uses for a random number generator</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Raffles and giveaways</strong> — number the entries, set the range and draw winners with No repeats on so nobody wins twice.</li>
            <li><strong>Classroom</strong> — call student number 1–30, pick a question or page, or build a quick maths worksheet from random operands.</li>
            <li><strong>Board games and tabletop</strong> — use the <em>d20</em> preset for a single roll, or the <Link prefetch={false} href="/dice-roller" className={linkClass}>dice roller</Link> when you need several dice added together.</li>
            <li><strong>Lottery-style picks</strong> — ask for 6 unique numbers between 1 and 49 (or whatever your game uses) and sort them.</li>
            <li><strong>Testing and sampling</strong> — pull random row numbers to spot-check a spreadsheet, or random IDs for a quick test.</li>
          </ul>
          <SectionTitle>Random number 1–100</SectionTitle>
          <p>
            The default range. Press the button and you get one whole number from 1 to 100. Ask for 5 with No repeats on and you get five different numbers, which is how
            many teachers pick five students from a class of 30. Example: 5 numbers from 1–100 with Sort on could read 8, 31, 47, 66, 92.
          </p>
          <QuickRow>
            <QuickSet tool="numbers" id="1-100">Random 1–100</QuickSet>
            <QuickSet tool="numbers" id="1-10">Random 1–10</QuickSet>
          </QuickRow>
          <SectionTitle>Pick a number between 1 and 100</SectionTitle>
          <p>
            Need one number for a guessing game, a giveaway or &quot;think of a number&quot;? One tap picks a single number from 1 to 100, every number equally likely. When people
            pick in their head the answers bunch up — 37, 73, 42 and numbers ending in 7 come up far more than 1, 50 or 100 — so a picked number here is much harder for a
            friend to guess. Playing higher-or-lower? Keep the number hidden and answer each guess; it never takes more than 7 guesses if you halve the range each time.
          </p>
          <QuickRow>
            <QuickSet tool="numbers" id="1-100">Pick a number 1–100</QuickSet>
          </QuickRow>
          <SectionTitle>Digits, coins and dice</SectionTitle>
          <p>
            0–9 gives a single digit, handy for building a PIN-style practice code or a phone-number game. Coin 1–2 is a two-way pick. d20 rolls the twenty-sided die from
            tabletop games, and d6 a normal die. For several dice that add up, the <Link prefetch={false} href="/dice-roller" className={linkClass}>dice roller</Link> does the sum for you.
          </p>
          <QuickRow>
            <QuickSet tool="numbers" id="0-9">Digit 0–9</QuickSet>
            <QuickSet tool="numbers" id="1-2">Coin 1–2</QuickSet>
            <QuickSet tool="numbers" id="d20">Roll a d20</QuickSet>
          </QuickRow>
          <SectionTitle>Random number 0 to 1000</SectionTitle>
          <p>
            Need a random number between 0 and 1000? Both ends count: the range holds 1,001 whole numbers, and 0 and 1000 are as likely as
            500. That makes it handy for a score out of 1000, or a percentage with one decimal place: divide the result by 10, so 734
            becomes 73.4%. For a three-digit code where 000 is allowed, set To to 999 instead and pad the result with zeros. Want several? Set How many to 10 with No repeats on
            for ten different numbers from 0 to 1000.
          </p>
          <QuickRow>
            <QuickSet tool="numbers" id="0-1000">Random 0–1000</QuickSet>
            <QuickSet tool="numbers" id="1-1000">Random 1–1000</QuickSet>
          </QuickRow>
          <SectionTitle>Big ranges and lottery picks</SectionTitle>
          <p>
            For a number up to a thousand or a million use the big presets. For a lottery-style ticket, Lottery 6/49 draws six different numbers from 1 to 49, sorted. Change
            the range for other games, for example 5 numbers from 1–69 and 1 number from 1–26.
          </p>
          <QuickRow>
            <QuickSet tool="numbers" id="1-1000">Random 1–1000</QuickSet>
            <QuickSet tool="numbers" id="1-1000000">Random 1–1,000,000</QuickSet>
            <QuickSet tool="numbers" id="lottery">Lottery 6/49</QuickSet>
          </QuickRow>
          <SectionTitle>What the options mean</SectionTitle>
          <p>
            <strong>From / To</strong> are inclusive, so 1 to 6 can return 1 and 6. <strong>How many</strong> is the batch size. <strong>No repeats</strong> removes a number from the hat
            once it is drawn; switch it off and each result is independent, so 7, 7, 7 is possible, and just as likely as any other sequence. <strong>Sort results</strong> puts the batch in
            ascending order, which is handy for lottery tickets and for reading long lists.
          </p>
          <SectionTitle>Random does not mean evenly spread</SectionTitle>
          <p>
            Short runs of random numbers often look suspicious: repeats, clusters, long gaps. That is normal. A fair generator has no memory, so a number that has not come up
            for 20 draws is no more &lsquo;due&rsquo; than any other. If you need numbers spread out, draw more than you need, then pick a spread from the sorted list.
          </p>
          <p>
            Looking for the original page with the same engine? It lives at <Link prefetch={false} href="/number-randomizer" className={linkClass}>number randomizer</Link>.
            Need quick discount, tax, or percentage change math alongside random numbers? Try our <Link prefetch={false} href="/percentage-calculator" className={linkClass}>percentage calculator</Link>.
            To choose between people instead of numbers, use the <Link prefetch={false} href="/wheel-of-names" className={linkClass}>wheel of names</Link> or{" "}
            <Link prefetch={false} href="/spin-the-wheel" className={linkClass}>spin the wheel</Link>.
          </p>
        </>
      }
    >
      <NumberRandomizer variant="generator" />
    </GeneratorPageShell>
  );
}

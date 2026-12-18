import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import OneOrTwo from "@/components/generators/OneOrTwo";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/1-or-2";
// Old title (rollback, 2026-12-18 Wave-26, 50 chars): "1 or 2? Random Picker That Chooses 1 or 2 for You"
// Old desc  (rollback, 2026-12-18 Wave-26, 134 chars): "Pick 1 or 2 at random with one tap. Label what each number means, play best of 3 or 5, and copy the result. Fair 50/50, free, no signup."
const TITLE = "1 or 2? Pick 1 or 2 Instantly — Free 50/50 Random Picker";
const DESCRIPTION =
  "Pick 1 or 2 in 1 click with a fair 50/50 random picker. Label option 1 and 2, play Best of 3 or 5, track history & copy results. Free, no signup.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "1 or 2",
    "pick 1 or 2",
    "choose 1 or 2",
    "choose a number 1 or 2",
    "1 or 2 picker",
    "1 or 2 generator",
    "random 1 or 2",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "Should I choose 1 or 2?", answer: "Tap “Pick 1 or 2” and let chance decide. Each number has an equal 50% chance. If you notice you were hoping for the other one, that is a useful answer too: go with the one you wanted." },
  { question: "Is this 1 or 2 picker really random?", answer: "Yes. Each pick uses your browser's cryptographic random number generator, with a 50/50 split. Earlier results never change the next one, so three 1s in a row is normal." },
  { question: "Can I choose between two real options?", answer: "Type what 1 means and what 2 means under the numbers, for example pizza and sushi. The result then shows the winning number together with your label." },
  { question: "What does best of 3 or best of 5 do?", answer: "It keeps picking round by round until one number has won 2 of 3, or 3 of 5. Use it when one pick feels too quick for the decision." },
  { question: "How do I pick 1 or 2 randomly without flipping a coin?", answer: "Tap Pick 1 or 2 above for an instant 50/50 draw powered by your browser's cryptographic random generator. You do not need a physical coin—just assign option 1 and option 2 in the text boxes, click once, or switch to Best of 3 or Best of 5 to settle a tie." },
  { question: "What is the difference between this 1 or 2 picker and a random number generator?", answer: "This 1 or 2 picker is built specifically for fast two-way decisions: it lets you label what 1 and 2 mean, run Best of 3 or Best of 5 series, and view your last 20 picks at a glance. If you need numbers from 1–10, 1–100, or any custom range, use our Random Number Generator or Number Randomizer." },
];

export default function OneOrTwoPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="1 or 2 Picker"
      heading={["1 or 2?", "Pick 1 or 2 Instantly (50/50)"]}
      intro="Tap once to pick 1 or 2 at random with a fair 50/50 chance. Label what 1 and 2 stand for, play Best of 3 or 5, and copy the winner—free, no signup."
      description={DESCRIPTION}
      updated="2026-12-18"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/random-number-generator", label: "Random number generator" },
        { href: "/number-randomizer", label: "Number randomizer" },
        { href: "/yes-or-no-wheel", label: "Yes or no wheel" },
        { href: "/coin-flip", label: "3D coin flip" },
        { href: "/flip-a-coin", label: "Flip a coin" },
        { href: "/decision-maker", label: "Decision maker" },
        { href: "/this-or-that", label: "This or that" },
      ]}
      inShort={<>Need a fast <strong>1 or 2</strong> decision? Tap <strong>Pick 1 or 2</strong> for a fair 50/50 cryptographic random pick, label option 1 and option 2, run Best of 3 or Best of 5 rounds, track your last 20 picks, and copy the winner—free with no signup.</>}
      content={
        <>
          <SectionTitle>Pick 1 or 2 for anything</SectionTitle>
          <p>
            Use this <strong>1 or 2</strong> random picker to decide who goes first, which of two plans to follow, or to answer a friend who asks you to &ldquo;pick 1 or 2&rdquo;
            without knowing what is behind each number. Decide what option 1 and option 2 mean <em>before</em> you tap, so the 50/50 result counts.
          </p>
          <SectionTitle>1 or 2 game ideas &amp; quick tie-breakers</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Blind choice:</strong> one person secretly assigns a dare or a question to 1 and 2, the other taps Pick 1 or 2.</li>
            <li><strong>Tie breaker:</strong> two teams claim a number, then play Best of 3 or Best of 5 and watch the live history tally.</li>
            <li><strong>Dinner, movies &amp; chores:</strong> label the boxes with the two finalists and stop debating in one click.</li>
          </ul>
          <p>
            Need a wider range like 1–10 or 1–100? Try the{" "}
            <Link prefetch={false} href="/random-number-generator" className={linkClass}>random number generator</Link>{" "}
            or <Link prefetch={false} href="/number-randomizer" className={linkClass}>number randomizer</Link>.
            Prefer a yes-or-no spin or coin toss? Open the{" "}
            <Link prefetch={false} href="/yes-or-no-wheel" className={linkClass}>yes or no wheel</Link>,{" "}
            <Link prefetch={false} href="/coin-flip" className={linkClass}>3D coin flip</Link>, or{" "}
            <Link prefetch={false} href="/this-or-that" className={linkClass}>this or that</Link>.
          </p>
        </>
      }
    >
      <OneOrTwo />
    </GeneratorPageShell>
  );
}

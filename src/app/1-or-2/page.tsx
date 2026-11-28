import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import OneOrTwo from "@/components/generators/OneOrTwo";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/1-or-2";
const TITLE = "1 or 2? Random Picker That Chooses 1 or 2 for You";
const DESCRIPTION = "Pick 1 or 2 at random with one tap. Label what each number means, play best of 3 or 5, and copy the result. Fair 50/50, free, no signup.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["1 or 2", "pick 1 or 2", "choose a number 1 or 2", "1 or 2 generator"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "Should I choose 1 or 2?", answer: "Tap “Pick 1 or 2” and let chance decide. Each number has an equal 50% chance. If you notice you were hoping for the other one, that is a useful answer too: go with the one you wanted." },
  { question: "Is this 1 or 2 picker really random?", answer: "Yes. Each pick uses your browser's cryptographic random number generator, with a 50/50 split. Earlier results never change the next one, so three 1s in a row is normal." },
  { question: "Can I choose between two real options?", answer: "Type what 1 means and what 2 means under the numbers, for example pizza and sushi. The result then shows the winning number together with your label." },
  { question: "What does best of 3 or best of 5 do?", answer: "It keeps picking round by round until one number has won 2 of 3, or 3 of 5. Use it when one pick feels too quick for the decision." },
];

export default function OneOrTwoPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="1 or 2 Picker"
      heading={["1 or 2?", "Let It Pick"]}
      intro="One tap picks 1 or 2 with a fair 50/50 chance. Add what each number stands for, or play best of 3."
      description={DESCRIPTION}
      updated="2026-11-29"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/number-randomizer", label: "Number randomizer" },
        { href: "/flip-a-coin", label: "Flip a coin" },
        { href: "/decision-maker", label: "Decision maker" },
        { href: "/this-or-that", label: "This or that" },
      ]}
      inShort={<>This 1 or 2 picker chooses one of the two numbers at random, each with a 50% chance. Label the numbers with your own options to settle a real choice.</>}
      content={
        <>
          <SectionTitle>Pick 1 or 2 for anything</SectionTitle>
          <p>
            Use it to decide who goes first, which of two plans to follow, or to answer a friend who asks you to &ldquo;choose 1 or 2&rdquo;
            without knowing what is behind each number. Decide what the numbers mean <em>before</em> you tap, so the result counts.
          </p>
          <SectionTitle>1 or 2 game ideas</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Blind choice:</strong> one person secretly assigns a dare or a question to 1 and 2, the other picks.</li>
            <li><strong>Tie breaker:</strong> two teams claim a number, then play best of 3.</li>
            <li><strong>Dinner and movies:</strong> label the boxes with the two finalists and stop debating.</li>
          </ul>
          <p>
            Need a wider range? The <Link prefetch={false} href="/number-randomizer" className={linkClass}>number randomizer</Link> picks between any two numbers.
            For either/or questions to ask a group, try <Link prefetch={false} href="/this-or-that" className={linkClass}>this or that</Link>.
          </p>
        </>
      }
    >
      <OneOrTwo />
    </GeneratorPageShell>
  );
}

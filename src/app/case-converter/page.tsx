import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CaseConverterApp from "@/components/generators/CaseConverterApp";
import {
  AP_MINOR_WORDS,
  CASE_RULES_TABLE,
} from "@/lib/generators/caseConverter";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/case-converter";
const UPDATED = "2026-12-13";
const TITLE = "Case Converter — Title Case, UPPER, lower, camel & snake";
const DESCRIPTION =
  "Free online case converter: convert text to Sentence case, lower, UPPER, AP Title Case, camelCase, snake_case, and kebab-case with live word count.";

const SOCIAL = generatorSocial({
  card: "random-sentence-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Case Converter — Free online text capitalization and developer naming converter supporting Sentence case, lower case, UPPER CASE, AP Style Title Case, Capitalized Case, camelCase, snake_case, and kebab-case",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "case converter",
    "title case converter",
    "sentence case converter",
    "uppercase to lowercase converter",
    "ap style title case",
    "camelcase converter",
    "snake case converter",
    "kebab case converter",
    "text capitalization tool",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
    images: SOCIAL.images,
  },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How does AP Style Title Case differ from Capitalized Case?",
    answer:
      "Capitalized Case capitalizes the first letter of every single word, including small articles and prepositions ('The Lord Of The Rings'). AP Style Title Case always capitalizes the first word, last word, words after a colon, and every word of 4 or more letters ('With', 'From', 'Over', 'Into'), while keeping short 1–3 letter articles, conjunctions, and prepositions ('a', 'an', 'the', 'of', 'in', 'to', 'and') lowercase.",
  },
  {
    question: "How do I fix accidental CAPS LOCK text quickly?",
    answer:
      "Paste your ALL CAPS text into the editor and click Sentence case (for normal paragraphs and emails) or Title Case (for headlines). The converter immediately normalizes the capitalization in one click—and if you want to compare formats, click Undo anytime.",
  },
  {
    question: "Can I convert variable names between camelCase, snake_case, and kebab-case?",
    answer:
      "Yes. Our developer case engine detects existing camelCase/PascalCase word boundaries, acronyms like XMLHttpRequest, underscores, hyphens, and spaces, and converts multi-line lists line-by-line into camelCase (JavaScript/TypeScript), snake_case (Python/SQL), or kebab-case (URL slugs/CSS classes).",
  },
  {
    question: "What live text statistics are shown?",
    answer:
      "The statistics bar updates on every keystroke and conversion to show Characters (with spaces), Characters (no spaces), Words, Sentences, and Lines.",
  },
  {
    question: "Can I undo a conversion or export my converted text as a file?",
    answer:
      "Yes. Every conversion, sample load, or clear is recorded in a multi-step Undo stack so you can step backward safely. When finished, click Copy Result to copy to your clipboard or Download .txt to save a UTF-8 plain-text file.",
  },
  {
    question: "Is my pasted text sent to a server or stored online?",
    answer:
      "Never. All 8 text transformations, statistics, clipboard copies, and .txt exports run 100% locally in your browser with zero AI calls, zero sign-up, and zero server uploads.",
  },
];

export default function CaseConverterPage() {
  const minorWordsList = [...AP_MINOR_WORDS].join(", ");

  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Case Converter"
      heading={["Online Case", "Converter"]}
      intro="Convert any English text, headline, or code identifier across 8 formats in one click—Sentence case, lower case, UPPER CASE, AP Style Title Case, Capitalized Case, camelCase, snake_case, and kebab-case."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Paste or type any text (or click <strong>Sample Text</strong>) to
          instantly convert between <strong>8 capitalization &amp; code naming formats</strong>:{" "}
          <strong>Sentence case</strong>, <strong>lower case</strong>,{" "}
          <strong>UPPER CASE</strong>, smart{" "}
          <strong>Title Case (AP Style)</strong> that keeps short minor words
          lowercase, <strong>Capitalized Case</strong>,{" "}
          <strong>camelCase</strong>, <strong>snake_case</strong>, and{" "}
          <strong>kebab-case</strong>. Track live{" "}
          <strong>Characters (with &amp; without spaces), Words, Sentences, and Lines</strong>,
          step back anytime with <strong>Undo</strong>, and export via 1-click{" "}
          <strong>Copy Result</strong> or <strong>Download .txt</strong>—100%
          free and browser-local.
        </>
      }
      related={[
        { href: "/random-paragraph-generator", label: "Random Paragraph Generator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/tip-calculator", label: "Tip & Bill Split Calculator" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/random-sentence-generator", label: "Random Sentence Generator" },
        { href: "/freaky-font-generator", label: "Freaky Font Generator" },
        { href: "/instagram-font-generator", label: "Instagram Font Generator" },
        { href: "/ascii-art-generator", label: "ASCII Art Generator" },
        { href: "/morse-code-generator", label: "Morse Code Generator" },
        { href: "/ambigram-generator", label: "Ambigram Generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Title Case &amp; code naming capitalization rules reference
          </SectionTitle>
          <p>
            Compare all 8 supported capitalization styles side by side on the
            same input phrase (
            <code>&quot;the quick brown fox jumps over a lazy dog&quot;</code>):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-case-rules-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Format</th>
                  <th className="py-2 pr-3">Rule</th>
                  <th className="py-2 pr-3">Example Output</th>
                  <th className="py-2">Best Used For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CASE_RULES_TABLE.map((row) => (
                  <tr key={row.format}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.format}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">
                      {row.rule}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)]">
                      {row.example}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.bestFor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>AP Style Title Case minor-word rules</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Minor words kept lowercase (1–3 letters):</strong>{" "}
              <code>{minorWordsList}</code> stay lowercase when appearing in the
              middle of a headline.
            </li>
            <li>
              <strong>4-letter rule:</strong> Under AP Stylebook rules,
              prepositions and conjunctions of four or more letters—such as{" "}
              <em>With</em>, <em>From</em>, <em>Into</em>, <em>Over</em>, and{" "}
              <em>About</em>—are always capitalized.
            </li>
            <li>
              <strong>Position &amp; subtitle overrides:</strong> The first word
              and last word of every line, plus the first word immediately
              following a colon (<code>:</code>), em-dash (<code>—</code>), or
              sentence break, are always capitalized—even if they are minor
              words.
            </li>
          </ul>

          <SectionTitle>Explore more writing, text &amp; everyday calculators</SectionTitle>
          <p>
            Need fresh English copy to test layouts or writing sprints? Generate
            fluent passages with our{" "}
            <Link
              prefetch={false}
              href="/random-paragraph-generator"
              className={linkClass}
            >
              Random Paragraph Generator
            </Link>{" "}
            or{" "}
            <Link
              prefetch={false}
              href="/random-sentence-generator"
              className={linkClass}
            >
              Random Sentence Generator
            </Link>
            , style bios with the{" "}
            <Link
              prefetch={false}
              href="/instagram-font-generator"
              className={linkClass}
            >
              Instagram Font Generator
            </Link>
            , split restaurant checks in seconds with our{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , check live character counts and 6 social/SEO platform limits with the{" "}
            <Link prefetch={false} href="/character-counter" className={linkClass}>
              Character Counter
            </Link>
            , compute US Imperial or Metric BMI on our{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              BMI Calculator
            </Link>
            , run discount and percent-change math on the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , check exact milestones on the{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , or browse all free browser utilities on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <CaseConverterApp />
    </GeneratorPageShell>
  );
}

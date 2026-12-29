import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CharacterCounterApp from "@/components/generators/CharacterCounterApp";
import { PLATFORM_LIMITS_TABLE } from "@/lib/generators/characterCounter";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/character-counter";
const UPDATED = "2026-12-13";
const TITLE = "Character Counter — Live Word, Sentence & Social Limits";
const DESCRIPTION =
  "Free character & word counter: track characters (with/without spaces), words, sentences, paragraphs, reading time & 6 live social/SEO limits.";

const SOCIAL = generatorSocial({
  card: "random-sentence-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Character Counter — Free live character and word counter tracking characters with and without spaces, words, sentences, paragraphs, reading and speaking time, plus 6 real-time social media and SEO character limit bars",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "character counter",
    "word counter",
    "online character count",
    "letter counter",
    "character count without spaces",
    "twitter character counter",
    "meta title character counter",
    "meta description length checker",
    "sms character counter",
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
    question: "Does this character counter count spaces and line breaks?",
    answer:
      "Yes—it shows both counts side by side on every keystroke. 'Characters (with spaces)' counts every character including spaces and line breaks (the figure used by X/Twitter, Instagram, Google meta tags, and SMS), while 'Characters (no spaces)' strips all whitespace so you can check strict no-space limits.",
  },
  {
    question: "Which social media and SEO platform limits are tracked live?",
    answer:
      "Six live progress bars update automatically as you type and turn red the moment your text exceeds the limit: X / Twitter (280 chars), Instagram Bio (150 chars), Google Meta Title (60 chars), Meta Description (155 chars), SMS Segment (160 chars), and LinkedIn Post (3,000 chars).",
  },
  {
    question: "How are Reading Time and Speaking Time calculated?",
    answer:
      "Reading Time uses the standard adult silent-reading pace of 200 words per minute (WPM), while Speaking Time uses a clear presentation speaking pace of 130 WPM—ideal for timing speeches, scripts, and voiceovers.",
  },
  {
    question: "How are sentences and paragraphs counted?",
    answer:
      "Sentences are detected by terminal punctuation (. ! ?) and paragraph breaks, while paragraphs are counted by blank-line separated text blocks so multi-paragraph essays, emails, and LinkedIn posts show accurate structure counts.",
  },
  {
    question: "Can I fix capitalization or convert my text to Title Case after counting?",
    answer:
      "Yes. Click the Case Converter button right in the toolbar to switch directly to our free Case Converter for instant Sentence case, AP Style Title Case, UPPER CASE, lower case, camelCase, snake_case, and kebab-case.",
  },
  {
    question: "Is my pasted text private and processed locally?",
    answer:
      "Yes. Everything runs 100% locally in your browser with zero AI calls, zero sign-up, and zero text uploaded or stored on any server.",
  },
];

export default function CharacterCounterPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Character Counter"
      heading={["Online Character", "Counter"]}
      intro="Count characters (with and without spaces), words, sentences, paragraphs, and reading or speaking time in real time—complete with 6 live social media, SMS, and SEO character limit progress bars."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Type or paste any copy (or click <strong>Sample Text</strong>) to
          track <strong>6 core metrics live</strong>:{" "}
          <strong>Characters (with spaces)</strong>,{" "}
          <strong>Characters (no spaces)</strong>, <strong>Words</strong>,{" "}
          <strong>Sentences</strong>, <strong>Paragraphs</strong>, and{" "}
          <strong>Reading &amp; Speaking Time</strong>. Monitor{" "}
          <strong>6 real-time platform progress bars</strong> that turn red when
          exceeded—<strong>X / Twitter (280)</strong>,{" "}
          <strong>Instagram Bio (150)</strong>,{" "}
          <strong>Google Meta Title (60)</strong>,{" "}
          <strong>Meta Description (155)</strong>,{" "}
          <strong>SMS Segment (160)</strong>, and{" "}
          <strong>LinkedIn Post (3,000)</strong>—then copy, clear, or jump
          straight to the <strong>Case Converter</strong> in one click.
        </>
      }
      related={[
        { href: "/case-converter", label: "Case Converter (8 Formats)" },
        { href: "/random-paragraph-generator", label: "Random Paragraph Generator" },
        { href: "/bmi-calculator", label: "BMI Calculator (Imperial & Metric)" },
        { href: "/tip-calculator", label: "Tip & Bill Split Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/instagram-font-generator", label: "Instagram Font Generator" },
        { href: "/ascii-art-generator", label: "ASCII Art Generator" },
        { href: "/morse-code-generator", label: "Morse Code Generator" },
        { href: "/ambigram-generator", label: "Ambigram Generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Social media, SMS &amp; SEO character limits cheat sheet
          </SectionTitle>
          <p>
            Keep this quick reference handy when writing search snippets, social
            bios, ad headlines, or text alerts so your key message never gets
            clipped:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-platform-limits-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Platform</th>
                  <th className="py-2 pr-3">Field</th>
                  <th className="py-2 pr-3">Character Limit</th>
                  <th className="py-2">Practical Tip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {PLATFORM_LIMITS_TABLE.map((row) => (
                  <tr key={`${row.platform}-${row.field}`}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.platform}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-primary)] whitespace-nowrap">
                      {row.field}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.charLimit}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.bestPractice}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Practical tips for staying inside SEO &amp; social character limits
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Front-load Google Meta Titles (≤ 60 chars):</strong>{" "}
              Search result truncation is pixel-based (~580px on desktop), so
              keeping titles around 50–58 characters with your primary phrase at
              the start protects CTR.
            </li>
            <li>
              <strong>Watch single-segment SMS billing (160 chars):</strong>{" "}
              Standard GSM-7 text fits 160 characters into one SMS segment; a
              single curly quote or emoji can switch encoding to UCS-2 (70
              characters per segment).
            </li>
            <li>
              <strong>Pair length checks with clean casing:</strong> Once your
              headline fits inside 60 or 155 characters, click{" "}
              <Link prefetch={false} href="/case-converter" className={linkClass}>
                Case Converter
              </Link>{" "}
              to format it in AP Style Title Case or Sentence case in one click.
            </li>
          </ul>

          <SectionTitle>Explore more writing, text &amp; everyday calculators</SectionTitle>
          <p>
            Need to reformat headlines or developer identifiers? Jump to our{" "}
            <Link prefetch={false} href="/case-converter" className={linkClass}>
              Case Converter
            </Link>
            , generate realistic English placeholder copy with the{" "}
            <Link
              prefetch={false}
              href="/random-paragraph-generator"
              className={linkClass}
            >
              Random Paragraph Generator
            </Link>
            , style social bios with the{" "}
            <Link
              prefetch={false}
              href="/instagram-font-generator"
              className={linkClass}
            >
              Instagram Font Generator
            </Link>
            , check adult Body Mass Index on the{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              BMI Calculator
            </Link>
            , split restaurant bills pre-tax on the{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , compute instant percentage changes on the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , calculate exact age milestones on the{" "}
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
      <CharacterCounterApp />
    </GeneratorPageShell>
  );
}

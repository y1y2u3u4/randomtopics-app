import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import InchesCalculatorApp from "@/components/generators/InchesCalculatorApp";
import { INCH_FRACTION_TABLE } from "@/lib/generators/inchesCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/inches-calculator";
const UPDATED = "2026-12-29";
const TITLE = "Inches Calculator — Add & Subtract Inch Fractions (Free)";
const DESCRIPTION =
  "Free inches calculator: add, subtract, multiply & divide inches, feet and fractions to 1/16\", with a tape-measure view and inches to cm, mm & feet.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Inches Calculator — add and subtract fractional inches and feet, with the answer marked on a tape measure and converted to centimeters and millimeters",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "inches calculator",
    "inch calculator",
    "inch fraction calculator",
    "add inches calculator",
    "feet and inches calculator",
    "tape measure calculator",
    "inches to cm",
    "cm to inches fraction",
    "1/16 inch calculator",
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
    question: "How do I add inches with fractions?",
    answer:
      "Type both lengths the way you read them off a tape, for example 5 3/8 and 2 7/16, and choose +. The calculator uses exact fractions, so 5 3/8\" + 2 7/16\" = 7 13/16\" with no decimal rounding, and also shows the answer in feet, centimeters and millimeters.",
  },
  {
    question: "Can I mix feet and inches?",
    answer:
      "Yes. Write 2' 4 1/2\", 2ft 4in, or just 8' for a full board. Everything is converted to inches first, and the result is shown both as total inches and as feet + inches. Metric works too: 4' + 5 cm = 49 15/16\".",
  },
  {
    question: "How do I divide a length into equal parts?",
    answer:
      "Choose ÷ and type how many parts you need. For example 96\" ÷ 5 = 19.2\", which the calculator rounds to the nearest tape mark, 19 3/16\", and tells you how far off that mark is (−0.0125\").",
  },
  {
    question: "What does 'Round to 1/16' mean?",
    answer:
      "Most US tape measures are marked in 1/16 inch. When an answer falls between marks, it is rounded to the nearest one. Pick 1/8 for rough carpentry, or 1/32 and 1/64 for machining and fine woodworking.",
  },
  {
    question: "How do I convert centimeters to inches as a fraction?",
    answer:
      "Switch to Convert to inches, enter the value, and pick cm, mm, m, feet or yards. 30 cm = 11.811\" ≈ 11 13/16\". One inch is exactly 2.54 cm (25.4 mm).",
  },
  {
    question: "Can I subtract to get a negative length?",
    answer:
      "Yes. If B is longer than A, the answer is shown with a minus sign (1\" − 1 1/2\" = −1/2\"), which tells you how much you're short.",
  },
  {
    question: "Is this inches calculator free?",
    answer:
      "Yes. It's free, needs no sign-up, and every calculation runs in your browser.",
  },
];

export default function InchesCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Inches Calculator"
      heading={["Inches", "Calculator"]}
      intro="Add, subtract, multiply and divide inches, feet and tape-measure fractions exactly. See the answer marked on a tape and converted to feet, cm and mm."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Type lengths like <strong>5 3/8</strong>, <strong>2&apos; 4 1/2&quot;</strong> or{" "}
          <strong>0.75</strong>, pick <strong>+ − × ÷</strong>, and get an exact answer rounded to the
          nearest <strong>1/16&quot;</strong> (or 1/2 to 1/64), marked on a{" "}
          <strong>tape measure</strong>, plus <strong>feet + inches</strong>,{" "}
          <strong>decimal inches</strong>, <strong>cm</strong> and <strong>mm</strong>. Convert mode
          turns cm, mm, m, feet or yards into fractional inches.
        </>
      }
      related={[
        { href: "/fraction-calculator", label: "Fraction & Mixed Number Calculator" },
        { href: "/unit-converter", label: "All-in-One Unit Converter" },
        { href: "/percentage-calculator", label: "Percentage Calculator" },
        { href: "/hours-from-now-calculator", label: "Hours From Now Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Inch fractions to decimals &amp; millimeters chart</SectionTitle>
          <p>Every 1/16&quot; mark on a US tape measure, with its decimal and metric value:</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-inch-fraction-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Fraction</th>
                  <th className="py-2 pr-3">Decimal inches</th>
                  <th className="py-2">Millimeters</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {INCH_FRACTION_TABLE.map((row) => (
                  <tr key={row.fraction}>
                    <td className="py-1.5 pr-3 font-mono font-bold text-yellow-300">{row.fraction}</td>
                    <td className="py-1.5 pr-3 font-mono text-xs text-[var(--text-primary)]">{row.decimal}</td>
                    <td className="py-1.5 font-mono text-xs text-[var(--text-secondary)]">{row.mm} mm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How to add and subtract inch fractions by hand</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Match the denominators.</strong> 3/8 = 6/16, so 5 3/8 + 2 7/16 = 5 6/16 + 2 7/16.
            </li>
            <li>
              <strong>Add whole inches and sixteenths separately:</strong> 7 and 13/16 → 7 13/16&quot;.
            </li>
            <li>
              <strong>Carry over</strong> when the sixteenths reach 16/16 (one more whole inch), and
              borrow 16/16 from the whole inches when subtracting.
            </li>
            <li>
              <strong>Reduce</strong> the fraction: 8/16 = 1/2, 4/16 = 1/4, 12/16 = 3/4.
            </li>
            <li>
              <strong>Feet:</strong> 12 inches = 1 foot, so 66 3/8&quot; = 5&apos; 6 3/8&quot;.
            </li>
          </ul>

          <SectionTitle>More fraction and conversion tools</SectionTitle>
          <p>
            For general fraction homework (any denominator, step-by-step GCD work), use the{" "}
            <Link prefetch={false} href="/fraction-calculator" className={linkClass}>
              Fraction Calculator
            </Link>
            . To convert weight, temperature, volume or speed, use the{" "}
            <Link prefetch={false} href="/unit-converter" className={linkClass}>
              Unit Converter
            </Link>
            .
          </p>
        </>
      }
    >
      <InchesCalculatorApp />
    </GeneratorPageShell>
  );
}

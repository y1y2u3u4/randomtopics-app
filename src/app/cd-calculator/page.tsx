/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CdCalculatorApp from "@/components/generators/CdCalculatorApp";
import { CD_REFERENCE_TABLE } from "@/lib/generators/cdCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/cd-calculator";
const UPDATED = "2026-12-14";
const TITLE = "CD Calculator — Certificate of Deposit APY & Interest";
const DESCRIPTION =
  "Free US CD calculator: calculate certificate of deposit maturity value, total interest earned, yearly breakdown & CD ladder returns across 3 mo–10 yr terms.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US CD Calculator — Free browser-side Certificate of Deposit calculator for deposit principal, APY %, 3-month to 10-year terms, daily/monthly/quarterly/annual compounding, CD ladder preview, and earnings breakdown table",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "cd calculator",
    "certificate of deposit calculator",
    "cd interest calculator",
    "cd apy calculator",
    "5 year cd calculator",
    "cd ladder calculator",
    "6 month cd interest calculator",
    "1 year cd return calculator",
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
    question: "How is Certificate of Deposit (CD) interest calculated?",
    answer:
      "CD maturity value uses the compound interest formula A = P × (1 + r ÷ n)^(n × t), where P is your initial deposit, r is the annual interest rate as a decimal, n is compounding periods per year (365 daily, 12 monthly, 4 quarterly, or 1 annually), and t is term length in years (months ÷ 12). Total interest earned equals A − P.",
  },
  {
    question: "How much difference does Daily vs. Monthly vs. Annual compounding make?",
    answer:
      "More frequent compounding earns slightly more interest because earned interest starts compounding sooner. On a $25,000 CD at 4.75% nominal rate for 5 years, daily compounding yields an effective 4.86% APY and $6,704.96 in total interest—about $177 more than annual compounding ($6,527.99).",
  },
  {
    question: "What is a 5-year CD ladder and why do savers use it?",
    answer:
      "A 5-year CD ladder splits your deposit evenly into five CDs maturing in 1, 2, 3, 4, and 5 years (for example, $10,000 each from $50,000). Each year, one rung matures—giving you penalty-free cash liquidity or the option to reinvest at current 5-year CD rates. Tap the 5-Yr Ladder preset above to inspect your 5-rung split.",
  },
  {
    question: "Are US Certificates of Deposit insured and taxed?",
    answer:
      "CDs issued by FDIC-insured banks or NCUA-insured credit unions are federally insured up to $250,000 per depositor, per institution, per ownership category. Interest earned on a non-IRA CD is generally taxed as ordinary federal and state income in the year it is credited (reported on Form 1099-INT).",
  },
  {
    question: "What happens if I withdraw money from a CD before maturity?",
    answer:
      "Most traditional US CDs charge an early withdrawal penalty—commonly 60 to 90 days of interest on 3- to 12-month CDs, and 180 to 365 days of interest on 2- to 5-year CDs. If you might need cash before maturity, compare no-penalty CDs or a high-yield savings account.",
  },
  {
    question: "Does this CD calculator store or upload my deposit figures?",
    answer:
      "No. All compounding calculations, SVG growth charts, 5-year ladder previews, CSV exports, and Copy Summary actions run 100% locally in your browser with no sign-up required. For informational estimates only — not financial, banking, or tax advice.",
  },
];

export default function CdCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="CD Calculator"
      heading={["US CD", "Calculator"]}
      intro="Estimate exact Certificate of Deposit (CD) maturity value, total interest earned, effective APY, and period-by-period earnings across 3-month to 10-year terms—with Daily, Monthly, Quarterly, and Annual compounding plus a 5-year CD ladder preview."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Deposit Principal ($)</strong>,{" "}
          <strong>APY / Rate (%)</strong>,{" "}
          <strong>CD Term (3 months – 10 years)</strong>, and{" "}
          <strong>Compounding Frequency</strong> (Daily, Monthly, Quarterly, or
          Annually)—or choose one of 3 presets (<strong>6-Mo 4.5%</strong>,{" "}
          <strong>1-Yr 4.75%</strong>, or <strong>5-Yr Ladder</strong>)—to see
          your exact <strong>Maturity Value</strong>,{" "}
          <strong>Total Interest Earned</strong>,{" "}
          <strong>Period Breakdown Table</strong>, SVG chart, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, banking, or tax
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/inflation-calculator", label: "US Inflation & Purchasing Power Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Certificate of Deposit (CD) Interest Reference Table (Daily Compounding)
          </SectionTitle>
          <p>
            Compare guaranteed interest earned on <strong>$10,000</strong> and{" "}
            <strong>$25,000</strong> deposits—plus final maturity value on{" "}
            <strong>$50,000</strong>—across popular US CD terms from 3 months to
            10 years:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-cd-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">CD Term</th>
                  <th className="py-2 pr-3">Sample Rate</th>
                  <th className="py-2 pr-3">$10k Interest</th>
                  <th className="py-2 pr-3">$25k Interest</th>
                  <th className="py-2">$50k Maturity Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {CD_REFERENCE_TABLE.map((row) => (
                  <tr key={row.termLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.termLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.rateLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.deposit10kInterest}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.deposit25kInterest}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.deposit50kMaturity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Smart US CD shopping &amp; maturity tips
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Watch the grace period at maturity:</strong> Most US banks
              give you a 7–10 day grace period after a CD matures before
              automatically rolling your balance into a lower-rate renewal CD.
              Set a calendar reminder two weeks before maturity.
            </li>
            <li>
              <strong>Check real yield after inflation:</strong> Compare your CD
              APY against expected US inflation—a 4.75% CD during 2.5% inflation
              delivers roughly +2.2% pre-tax real purchasing power growth.
            </li>
            <li>
              <strong>Match term to your cash deadline:</strong> Short 6–12
              month CDs work well for house down payments or tuition bills,
              while a 5-year CD ladder balances higher multi-year yields with
              annual liquidity.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, banking, or tax advice. Confirm exact APY,
              compounding frequency, and early withdrawal terms directly with
              your bank or credit union.
            </li>
          </ul>

          <SectionTitle>More free US savings, investing &amp; personal finance calculators</SectionTitle>
          <p>
            Comparing fixed-term CDs against flexible savings, real estate, or
            market investing? Model recurring monthly deposits on our{" "}
            <a href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </a>
            , check how US CPI inflation affects your real CD yield on the{" "}
            <a href="/inflation-calculator" className={linkClass}>
              US Inflation Calculator
            </a>
            , decide whether to put your cash toward a down payment on our{" "}
            <a href="/rent-vs-buy-calculator" className={linkClass}>
              Rent vs. Buy Calculator
            </a>{" "}
            and{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , compare long-term index fund growth on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , plan tax-advantaged retirement savings on our{" "}
            <a href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </a>
            , compare extra debt payoff vs. CD yields on the{" "}
            <a href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </a>
            , or explore all free browser tools on{" "}
            <a href="/" className={linkClass}>
              Random Topics
            </a>
            .
          </p>
        </>
      }
    >
      <CdCalculatorApp />
    </GeneratorPageShell>
  );
}

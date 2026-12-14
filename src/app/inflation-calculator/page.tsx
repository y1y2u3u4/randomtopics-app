/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import InflationCalculatorApp from "@/components/generators/InflationCalculatorApp";
import { INFLATION_DECADE_REFERENCE_TABLE } from "@/lib/generators/inflationCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/inflation-calculator";
const UPDATED = "2026-12-14";
const TITLE = "US Inflation Calculator — CPI Purchasing Power (1913–2026)";
const DESCRIPTION =
  "Free US dollar inflation calculator with real BLS CPI-U data (1913–2026) & future forecast mode: compute equivalent value, cumulative inflation & value lost.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Inflation Calculator (1913–2026) — Compute historical US dollar purchasing power using BLS CPI-U annual averages or project future inflation erosion with a custom annual rate",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "us inflation calculator",
    "cpi inflation calculator",
    "dollar purchasing power calculator",
    "historical inflation calculator 1913 2026",
    "future inflation forecast calculator",
    "cumulative inflation calculator",
    "how much is $100 worth today",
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
    question: "How is historical US inflation calculated from CPI-U data?",
    answer:
      "Historical equivalent purchasing power uses official U.S. Bureau of Labor Statistics Consumer Price Index for All Urban Consumers (CPI-U) annual averages: Equivalent Amount = Starting Amount × (End Year CPI ÷ Start Year CPI). Cumulative inflation equals ((End CPI ÷ Start CPI) − 1) × 100%.",
  },
  {
    question: "What is the difference between cumulative inflation and purchasing power lost?",
    answer:
      "Cumulative inflation measures how much prices increased (for example, +100% means prices doubled, so you need $200 to buy what $100 used to buy). Purchasing power lost measures how much value uninvested cash shrank—when prices double (+100% inflation), a static $100 bill loses 50% of its original purchasing power.",
  },
  {
    question: "What years does this US CPI-U inflation calculator cover?",
    answer:
      "It includes annual US CPI-U averages for every single year from 1913 (the earliest year of the modern BLS CPI series) through 2026 (with 1913–2024 official BLS annual averages and 2025–2026 estimated annual averages). You can calculate forward or swap years to compare backwards.",
  },
  {
    question: "How does the Future Inflation Forecast mode work?",
    answer:
      "Switch to Future Forecast mode to project purchasing power 1 to 50 years ahead using any custom annual inflation rate (such as 2.0% Fed target, 3.0% long-run US average, or 4.5% elevated inflation). Future Equivalent Cost equals Amount × (1 + r)^t, and Cash Purchasing Power equals Amount ÷ (1 + r)^t.",
  },
  {
    question: "What has been the average US inflation rate historically?",
    answer:
      "Over the long run from 1913 through 2026, US CPI-U inflation has averaged roughly 3.1% per year—though individual decades varied dramatically, from deflation during the 1930s and ~7%–13% annual spikes in the 1970s/early 1980s to ~2.5% in the 2000s–2010s and a post-2020 surge.",
  },
  {
    question: "Is my inflation calculation data private and free to use?",
    answer:
      "Yes. All historical CPI-U lookups, future projections, SVG trajectory charts, and Copy Summary exports run 100% locally in your browser with zero sign-up and zero server requests. For informational estimates only — not financial, legal, or economic advice.",
  },
];

export default function InflationCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="US Inflation Calculator"
      heading={["US Inflation", "Calculator"]}
      intro="Measure how US dollar purchasing power has changed across 114 years of real BLS CPI-U history (1913–2026)—or switch to Future Forecast mode to model how custom inflation rates erode cash over the next 1 to 50 years."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Choose <strong>Historical CPI (1913–2026)</strong> with any dollar
          amount and start/end year—or switch to{" "}
          <strong>Future Forecast (%)</strong> with a custom annual inflation
          rate—to instantly see <strong>Equivalent Purchasing Power</strong>,{" "}
          <strong>Cumulative Inflation %</strong>,{" "}
          <strong>Purchasing Power Lost %</strong>,{" "}
          <strong>Average Annual Rate</strong>, SVG chart, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, legal, or economic
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/401k-calculator", label: "US 401(k) & Employer Match Calculator" },
        { href: "/roth-ira-calculator", label: "US Roth IRA Tax-Free Calculator" },
        { href: "/net-worth-calculator", label: "Personal Net Worth Calculator" },
        { href: "/cd-calculator", label: "US CD (Certificate of Deposit) Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            $100 US Dollar Purchasing Power by Decade (1920–2026 CPI-U)
          </SectionTitle>
          <p>
            See what <strong>$100</strong> from the start of each decade equals
            in <strong>2026 dollars</strong> using US CPI-U annual averages
            (Base <code>1982–84 = 100</code>), alongside cumulative inflation
            and percentage of purchasing power eroded:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-inflation-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Start Year</th>
                  <th className="py-2 pr-3">CPI-U</th>
                  <th className="py-2 pr-3">$100 in 2026 $</th>
                  <th className="py-2 pr-3">Cum. Inflation</th>
                  <th className="py-2 pr-3">Power Lost</th>
                  <th className="py-2">Avg. / Yr</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {INFLATION_DECADE_REFERENCE_TABLE.map((row) => (
                  <tr key={row.startYear}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.startYear}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.cpiStart}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-amber-300 whitespace-nowrap">
                      {row.equivalent100In2026}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.cumulativeInflation}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-rose-300 whitespace-nowrap">
                      {row.purchasingPowerLost}
                    </td>
                    <td className="py-2 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.avgAnnualRate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How to protect savings &amp; income against inflation
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Check real (after-inflation) return:</strong> Use the
              Fisher equation{" "}
              <code>Real Return = ((1 + Nominal) ÷ (1 + Inflation)) − 1</code>.
              Cash sitting in a 0.45% checking account loses real purchasing
              power every year inflation runs near 2.5%–3.0%.
            </li>
            <li>
              <strong>Benchmark raises &amp; contracts against CPI:</strong>{" "}
              Enter your salary from 5 years ago into Historical CPI mode to see
              whether your nominal raise actually kept pace with rising US
              living costs.
            </li>
            <li>
              <strong>Stress-test retirement spending:</strong> At 3% annual
              inflation, everyday expenses roughly double every 24 years (Rule
              of 72: <code>72 ÷ 3 = 24</code>). Model higher future living costs
              before locking in a retirement withdrawal target.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, legal, or economic advice. Official BLS CPI
              series are subject to periodic statistical revisions and regional
              basket differences.
            </li>
          </ul>

          <SectionTitle>More free US savings, retirement &amp; housing calculators</SectionTitle>
          <p>
            Looking to outpace inflation across short-term cash and long-term
            wealth? Lock in competitive fixed APY yields on our{" "}
            <a href="/cd-calculator" className={linkClass}>
              US CD Calculator
            </a>{" "}
            or{" "}
            <a href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </a>
            , project real long-term index fund compounding on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , estimate inflation-adjusted 401(k) income in today&apos;s dollars
            on our{" "}
            <a href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </a>
            , compare rising rents against a fixed 30-year mortgage on the{" "}
            <a href="/rent-vs-buy-calculator" className={linkClass}>
              Rent vs. Buy Calculator
            </a>{" "}
            and{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , plan debt payoff schedules on our{" "}
            <a href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </a>
            , project workplace 401(k) growth with employer match on our{" "}
            <a href="/401k-calculator" className={linkClass}>
              US 401(k) Calculator
            </a>
            , compare tax-free Roth IRA returns against a taxable account on the{" "}
            <a href="/roth-ira-calculator" className={linkClass}>
              US Roth IRA Calculator
            </a>
            , track total household assets and liabilities on our{" "}
            <a href="/net-worth-calculator" className={linkClass}>
              Personal Net Worth Calculator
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
      <InflationCalculatorApp />
    </GeneratorPageShell>
  );
}

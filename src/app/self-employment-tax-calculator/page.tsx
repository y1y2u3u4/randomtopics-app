/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import SelfEmploymentTaxCalculatorApp from "@/components/generators/SelfEmploymentTaxCalculatorApp";
import { SE_TAX_REFERENCE_TABLE } from "@/lib/generators/selfEmploymentTaxCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/self-employment-tax-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Self-Employment Tax Calculator — 2026 US 1099 & Quarterly";
const DESCRIPTION =
  "Free 2026 US 1099 self-employment tax calculator: compute 92.35% SE base, 12.4% Social Security cap, 2.9%+0.9% Medicare, 50% deduction & quarterly 1040-ES.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "2026 US 1099 Self-Employment Tax Calculator — Calculate 92.35% IRS Schedule SE taxable base, 12.4% Social Security tax up to the $184,500 wage base cap, 2.9% Medicare + 0.9% Additional Medicare surtax, 50% SE tax deduction, and quarterly Form 1040-ES estimated taxes",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "self employment tax calculator",
    "1099 tax calculator",
    "2026 self employment tax calculator",
    "quarterly estimated tax calculator",
    "schedule se calculator",
    "1099 social security medicare tax",
    "50 percent self employment tax deduction",
    "freelance tax calculator us",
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
    question: "How is 2026 US self-employment (1099) tax calculated?",
    answer:
      "Under IRS Schedule SE, you first multiply your net Schedule C self-employment income by 92.35% (0.9235) to get your taxable SE base. You then pay 12.4% Social Security tax up to the 2026 wage base limit ($184,500 combined with any W-2 wages) plus 2.9% regular Medicare tax on all 92.35% SE earnings—a combined 15.3% base rate—plus 0.9% Additional Medicare Tax if combined earnings exceed your filing status threshold.",
  },
  {
    question: "Why does the IRS multiply net 1099 income by 92.35%?",
    answer:
      "Traditional W-2 employers pay half of FICA (7.65%) and do not count that employer share as taxable wages to the employee. Multiplying net 1099 profit by 92.35% (100% − 7.65%) gives self-employed workers parity so you do not pay self-employment tax on the employer-equivalent half of your own SE tax.",
  },
  {
    question: "How does the 50% Self-Employment Tax deduction work?",
    answer:
      "You can deduct 50% of your regular Self-Employment tax (12.4% Social Security + 2.9% regular Medicare) as an above-the-line adjustment to income on Form 1040 Schedule 1, even if you take the standard deduction. Note that under IRS rules, the 0.9% Additional Medicare Tax is NOT eligible for the 50% deduction.",
  },
  {
    question: "When does the 0.9% Additional Medicare Tax (Form 8959) apply?",
    answer:
      "The extra 0.9% Additional Medicare Tax applies to combined W-2 Medicare wages plus 92.35% self-employment earnings above $200,000 for Single or Head of Household filers, $250,000 for Married Filing Jointly, and $125,000 for Married Filing Separately.",
  },
  {
    question: "When are US Quarterly Estimated Taxes (Form 1040-ES) due?",
    answer:
      "If you expect to owe $1,000 or more in federal tax for the year, the IRS generally requires four quarterly Form 1040-ES payments due April 15 (Q1), June 15 (Q2), September 15 (Q3), and January 15 of the following year (Q4), shifted to the next business day if a date falls on a weekend or holiday.",
  },
  {
    question: "Are my 1099 profit and W-2 wage numbers uploaded anywhere?",
    answer:
      "Never. All 2026 IRS Schedule SE math, Social Security cap checks, Form 8959 surtax checks, quarterly payment schedules, and Copy Summary run 100% locally in your browser with zero sign-up. For informational estimates only — not tax, CPA, or legal advice.",
  },
];

export default function SelfEmploymentTaxCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Self-Employment Tax Calculator"
      heading={["2026 US Self-Employment (1099) Tax", "Calculator"]}
      intro="Estimate your 2026 IRS Schedule SE self-employment tax from net 1099 profit and filing status—automatically computing the 92.35% taxable base, 12.4% Social Security ($184,500 cap with optional W-2 coordination), 2.9% + 0.9% Additional Medicare, 50% SE deduction, and quarterly 1040-ES payments."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Net Self-Employment Income (Schedule C)</strong>,{" "}
          <strong>Filing Status (Single / MFJ / HOH / MFS)</strong>, optional{" "}
          <strong>W-2 Wages</strong>, and optional{" "}
          <strong>Estimated Income Tax Rate %</strong>—or tap one of 3 US 1099
          presets—to see exact <strong>92.35% SE Taxable Base</strong>,{" "}
          <strong>12.4% Social Security (2026 $184,500 cap)</strong>,{" "}
          <strong>2.9% Medicare + 0.9% Additional Medicare</strong>,{" "}
          <strong>50% SE Tax Deduction</strong>,{" "}
          <strong>Quarterly Estimated Tax (Form 1040-ES)</strong>, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not tax, CPA, or legal advice.
          </strong>
        </>
      }
      related={[
        { href: "/freelance-rate-calculator", label: "Freelance Hourly & Project Rate Calculator" },
        { href: "/hourly-to-salary-calculator", label: "Hourly to Salary Calculator" },
        { href: "/salary-to-hourly-calculator", label: "Salary to Hourly Calculator" },
        { href: "/paycheck-calculator", label: "US Paycheck & W-2 Take-Home Calculator" },
        { href: "/capital-gains-tax-calculator", label: "2026 US Capital Gains Tax Calculator" },
        { href: "/profit-margin-calculator", label: "Profit Margin & Pricing Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            2026 US 1099 Self-Employment Tax Quick Reference Table (Single · $0 W-2)
          </SectionTitle>
          <p>
            Compare 2026 IRS Schedule SE tax, the 50% above-the-line deduction,
            and quarterly SE-only installments across common net 1099 profit
            tiers (including the <code>$184,500</code> Social Security cap and{" "}
            <code>$200,000</code> Single Additional Medicare threshold):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-se-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Net 1099</th>
                  <th className="py-2 pr-3">92.35% Base</th>
                  <th className="py-2 pr-3">SS (12.4%)</th>
                  <th className="py-2 pr-3">Medicare</th>
                  <th className="py-2 pr-3">Total SE Tax</th>
                  <th className="py-2 pr-3">50% Deduct</th>
                  <th className="py-2">Quarterly SE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {SE_TAX_REFERENCE_TABLE.map((row) => (
                  <tr key={row.netIncomeLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.netIncomeLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.taxableBase9235}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.socialSecurity124}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.medicareTotal}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.totalSeTax}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.deduction50}
                    </td>
                    <td className="py-2 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.quarterlySeTax}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Key 2026 IRS Schedule SE Rules &amp; Quarterly Planning Tips
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>92.35% Taxable Base:</strong>{" "}
              <code>SE Base = Net 1099 Profit × 0.9235</code> (applies when net
              self-employment earnings are <code>$400</code> or more).
            </li>
            <li>
              <strong>Social Security Wage Cap ($184,500 in 2026):</strong> The{" "}
              <code>12.4%</code> Social Security portion caps at{" "}
              <code>$184,500</code> of combined W-2 + SE base earnings (maximum{" "}
              <code>$22,878</code> Social Security SE tax).
            </li>
            <li>
              <strong>Medicare (2.9% + 0.9% Additional):</strong> Regular{" "}
              <code>2.9%</code> Medicare has no cap. Form 8959 adds{" "}
              <code>0.9%</code> on combined earnings above <code>$200,000</code>{" "}
              (Single/HOH), <code>$250,000</code> (MFJ), or{" "}
              <code>$125,000</code> (MFS).
            </li>
            <li>
              <strong>50% Deduction Limit:</strong> Half of regular SE tax (
              <code>(SS + 2.9% Medicare) × 0.5</code>) reduces Adjusted Gross
              Income on Schedule 1, while the 0.9% Additional Medicare surtax is
              not deductible.
            </li>
            <li>
              <strong>Estimation disclaimer:</strong> For informational estimates
              only — not tax, CPA, or legal advice. Always verify safe-harbor
              1040-ES payments, Section 199A QBI deductions, and state taxes
              with a CPA or IRS Form 1040-ES instructions.
            </li>
          </ul>

          <SectionTitle>More free US freelance, tax &amp; paycheck calculators</SectionTitle>
          <p>
            Need to bake self-employment taxes directly into your client billing?
            Reverse-calculate your ideal hourly and project pricing on our{" "}
            <a href="/freelance-rate-calculator" className={linkClass}>
              Freelance Rate Calculator
            </a>
            , turn a contract hourly wage into annual and monthly pay on the{" "}
            <a href="/hourly-to-salary-calculator" className={linkClass}>
              Hourly to Salary Calculator
            </a>
            , convert a W-2 salary into an hourly benchmark on our{" "}
            <a href="/salary-to-hourly-calculator" className={linkClass}>
              Salary to Hourly Calculator
            </a>
            , compare W-2 net paychecks with FICA and 401(k) deductions on the{" "}
            <a href="/paycheck-calculator" className={linkClass}>
              US Paycheck Calculator
            </a>
            , estimate 2026 federal stock or crypto sale taxes on our{" "}
            <a href="/capital-gains-tax-calculator" className={linkClass}>
              Capital Gains Tax Calculator
            </a>
            , check service or product gross margins on the{" "}
            <a href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </a>
            , allocate monthly after-tax income on our{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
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
      <SelfEmploymentTaxCalculatorApp />
    </GeneratorPageShell>
  );
}

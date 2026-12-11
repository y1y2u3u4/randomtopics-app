import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import KoreanNameGenerator from "@/components/generators/KoreanNameGenerator";
import { KO_GIVEN, KO_MEANING_TAGS, KO_SURNAMES } from "@/lib/generators/korean";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/korean-name-generator";
const TITLE = "Korean Name Generator — Hangul, Romanization & Meanings";
const DESCRIPTION =
  "Generate real Korean names with Hangul, Revised Romanization, Hanja meanings, Korean audio pronunciation and share cards. Filter by gender or meaning, or convert your own name.";

const SOCIAL = generatorSocial({
  card: "korean-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Korean Name Generator — Hangul, Revised Romanization and name meanings",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "korean name generator",
    "random korean name",
    "korean names with meanings",
    "korean girl names",
    "korean boy names",
    "hangul name generator",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const SURNAME_SHARE_ROWS = KO_SURNAMES.filter((s) => typeof s.share_pct === "number");

const FAQ = [
  {
    question: "Are these real Korean names?",
    answer: `Yes. Every name combines one of ${KO_SURNAMES.length} real Korean surnames (Kim, Lee, Park, Choi, Jeong and more) with one of ${KO_GIVEN.length}+ widely used Korean given names such as Min-jun (민준), Seo-yeon (서연), and Ji-woo (지우), shown with Hangul, Revised Romanization and meaning.`,
  },
  {
    question: "Can I turn my own name into a Korean name?",
    answer: "Yes. Switch to the 'From your name' tab, type your name, pick an optional gender or meaning filter, and click Generate. The same input always produces the exact same Korean name, and you can press Roll again for another match.",
  },
  {
    question: "Why do Kim, Lee and Park appear so often in Korea?",
    answer: "According to the 2015 South Korean census (Statistics Korea), Kim (김, 21.5%), Lee (이, 14.7%), and Park (박, 8.4%) together account for nearly 45% of the population. The table above shows the population share of the most common Korean surnames.",
  },
  {
    question: "Can I hear how a Korean name is pronounced?",
    answer: "Yes. Click the Listen button next to any result to hear the Hangul pronounced in Korean (ko-KR) via your browser's speech synthesis, or download a 1080×1350 PNG share card.",
  },
  {
    question: "Do all Korean names have Hanja characters?",
    answer: "Most traditional Korean names are based on Hanja (Sino-Korean characters), but pure native Korean names like Ha-neul (하늘, sky), Ba-da (바다, ocean), and Da-on (다온, all good things coming) have no Hanja and are written only in Hangul.",
  },
];

export default function KoreanNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Korean Name Generator"
      heading={["Korean Name", "Generator"]}
      intro={`Generate real Korean names or get a Korean name from your own — ${KO_GIVEN.length}+ modern Hangul given names and ${KO_SURNAMES.length} surnames with Revised Romanization, meanings, Korean audio and share cards.`}
      description={DESCRIPTION}
      hero={{ src: "/generators/hero/korean.webp", alt: "Korean hanok roofline and Hangul calligraphy illustration" }}
      updated="2026-12-12"
      faq={FAQ}
      related={[
        { href: "/chinese-name-generator", label: "Chinese name generator" },
        { href: "/japanese-name-generator", label: "Japanese name generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/id/generator-nama-korea", label: "Generator Nama Korea (Bahasa Indonesia)" },
      ]}
      content={
        <>
          <SectionTitle>Most common Korean surnames by population share</SectionTitle>
          <p>
            Korean names place the family name first and the given name second (e.g., <strong>김민준 Kim Min-jun</strong>). A handful of historic clans
            cover more than half of South Korea&apos;s population (2015 Statistics Korea census):
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[var(--text-primary)]">
                  <th className="py-2 pr-3 font-semibold">Hangul</th>
                  <th className="py-2 pr-3 font-semibold">Romanization</th>
                  <th className="py-2 pr-3 font-semibold">Hanja</th>
                  <th className="py-2 pr-3 font-semibold">Population share</th>
                  <th className="py-2 font-semibold">Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {SURNAME_SHARE_ROWS.map((s) => (
                  <tr key={s.hangul}>
                    <td className="py-2 pr-3 font-semibold text-[var(--neon-cyan)]" lang="ko">{s.hangul}</td>
                    <td className="py-2 pr-3 text-[var(--text-primary)]">{s.rr}</td>
                    <td className="py-2 pr-3">{s.hanja}</td>
                    <td className="py-2 pr-3">{s.share_pct}%</td>
                    <td className="py-2">{s.meaning_en}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Korean names by meaning</SectionTitle>
          <p>
            Use the meaning filter chips in the generator above to focus on a trait, or browse examples from each group:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            {KO_MEANING_TAGS.map((tag) => {
              const examples = KO_GIVEN.filter((g) => g.tags.includes(tag.id))
                .slice(0, 4)
                .map((g) => `${g.rr} (${g.hangul})`)
                .join(", ");
              return (
                <li key={tag.id}>
                  <strong className="text-[var(--text-primary)]">{tag.en}:</strong> {examples}
                </li>
              );
            })}
          </ul>
          <p>
            Looking for neighboring East Asian naming styles? Explore our{" "}
            <Link prefetch={false} href="/japanese-name-generator" className={linkClass}>Japanese name generator</Link> and{" "}
            <Link prefetch={false} href="/chinese-name-generator" className={linkClass}>Chinese name generator</Link>.
          </p>
        </>
      }
    >
      <KoreanNameGenerator locale="en" />
    </GeneratorPageShell>
  );
}

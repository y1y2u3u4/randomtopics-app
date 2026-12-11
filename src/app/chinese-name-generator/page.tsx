import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import ChineseNameGenerator from "@/components/generators/ChineseNameGenerator";
import { CN_CHARACTERS, CN_SURNAMES, INDONESIAN_CHINESE_SURNAMES } from "@/lib/generators/chinese";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/chinese-name-generator";
const TITLE = "Chinese Name Generator — Your Name in Chinese with Pinyin & Meaning";
const DESCRIPTION =
  "Turn your name into a real Chinese name with Hanzi, tone-marked Pinyin, character meanings, Mandarin audio and a downloadable share card. Free, no sign-up.";

const SOCIAL = generatorSocial({
  card: "chinese-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Chinese Name Generator — Hanzi calligraphy, Pinyin tones and character meanings",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "chinese name generator",
    "your name in chinese",
    "mandarin name generator",
    "chinese names with meanings",
    "chinese surname lookup",
    "pinyin name generator",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How does this Chinese name generator pick my name?",
    answer: `It pairs one of ${CN_SURNAMES.length} common Chinese surnames (or matches your own family name from the Hokkien/Indonesian surname table) with one or two positive given-name characters from a curated pool of ${CN_CHARACTERS.length}+ everyday Hanzi. The first given character favors a Mandarin sound close to the first letter of your name.`,
  },
  {
    question: "Will the same input always give me the same Chinese name?",
    answer: "Yes. Your first name, optional surname, gender style and roll number are hashed deterministically, so the same inputs always produce the exact same Chinese name. Press Roll again whenever you want another option.",
  },
  {
    question: "Can I hear how my Chinese name is pronounced?",
    answer: "Yes. Click the Listen button under your generated name to hear it spoken in Mandarin (zh-CN) using your browser's built-in speech synthesis. If your device has no Mandarin voice installed, the tone-marked Pinyin shows the exact pronunciation.",
  },
  {
    question: "Why does the family name come first in Chinese?",
    answer: "In Chinese, the surname (姓 xìng) always comes before the given name (名 míng) — for example, Chén Měilíng means Měilíng of the Chén family. Most Chinese names have one surname character and two given-name characters, though single-character given names are also common.",
  },
  {
    question: "Can I enter a Hokkien or Indonesian-Chinese surname like Tan, Lim or Wijaya?",
    answer: "Yes. Type a Hokkien spelling (Tan, Lim, Ong, Oei, Kwee, Tjoa, Tio) or common Indonesian surname (Salim, Widjaja, Gunawan, Kurniawan) into the optional surname box and the generator maps it straight to the matching Chinese character.",
  },
];

export default function ChineseNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Chinese Name Generator"
      heading={["Chinese Name", "Generator"]}
      intro={`Turn your name into a natural Mandarin Chinese name with Hanzi, tone-marked Pinyin, character-by-character meanings, audio pronunciation and a shareable image card.`}
      description={DESCRIPTION}
      hero={{ src: "/generators/hero/chinese.webp", alt: "Traditional Chinese ink calligraphy and red lantern illustration" }}
      updated="2026-12-12"
      faq={FAQ}
      related={[
        { href: "/japanese-name-generator", label: "Japanese name generator" },
        { href: "/korean-name-generator", label: "Korean name generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/id/generator-nama-china", label: "Generator Nama China (Bahasa Indonesia)" },
      ]}
      content={
        <>
          <SectionTitle>How Chinese names work</SectionTitle>
          <p>
            A standard Chinese name starts with a one-character family name (<strong>姓 xìng</strong>) followed by a one- or two-character given name
            (<strong>名 míng</strong>). Every character carries both a Mandarin tone and a distinct meaning — combining characters for virtues, nature,
            light or grace rather than reusing a fixed list of Western-style first names.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Tone-marked Pinyin</strong> — marks like ā, á, ǎ, à show which of the four Mandarin tones to use.</li>
            <li><strong>Positive everyday Hanzi</strong> — all {CN_CHARACTERS.length}+ characters in our bank are common, well-regarded naming characters with no obscure or negative glyphs.</li>
            <li><strong>Deterministic results</strong> — enter the same name, surname and gender style to get the exact same Chinese name back, or hit Roll again for more ideas.</li>
          </ul>
          <p>
            Building a wider East Asian cast? Try our{" "}
            <Link prefetch={false} href="/japanese-name-generator" className={linkClass}>Japanese name generator</Link> or{" "}
            <Link prefetch={false} href="/korean-name-generator" className={linkClass}>Korean name generator</Link>.
          </p>

          <SectionTitle>Hokkien &amp; Indonesian-Chinese surname reference</SectionTitle>
          <p>
            If your family uses a Southeast Asian Hokkien or Indonesian spelling, enter it in the optional surname field above to lock in the matching
            Hanzi surname:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[var(--text-primary)]">
                  <th className="py-2 pr-3 font-semibold">Marga (Hokkien)</th>
                  <th className="py-2 pr-3 font-semibold">Hanzi</th>
                  <th className="py-2 pr-3 font-semibold">Pinyin</th>
                  <th className="py-2 font-semibold">Common Indonesian surnames (examples)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {INDONESIAN_CHINESE_SURNAMES.map((row) => (
                  <tr key={row.hanzi}>
                    <td className="py-2 pr-3 text-[var(--text-primary)]">{row.marga}</td>
                    <td className="py-2 pr-3 font-semibold text-[var(--neon-cyan)]" lang="zh-Hans">{row.hanzi}</td>
                    <td className="py-2 pr-3">{row.pinyin}</td>
                    <td className="py-2">{row.indonesianExamples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Indonesian surnames in the last column are common examples rather than a strict rule.
          </p>
        </>
      }
    >
      <ChineseNameGenerator locale="en" />
    </GeneratorPageShell>
  );
}

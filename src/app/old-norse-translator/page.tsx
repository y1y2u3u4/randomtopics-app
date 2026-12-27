/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import HistoricalTranslator from "@/components/generators/HistoricalTranslator";
import AnswerFirst from "@/components/AnswerFirst";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import {
  OLD_NORSE_PHRASES,
  OLD_NORSE_STATS,
  YOUNGER_FUTHARK_TABLE,
} from "@/lib/generators/oldNorse";

const PATH = "/old-norse-translator";
const TITLE = "Old Norse Translator: Viking Lexicon & Younger Futhark";
const DESCRIPTION = `Free browser-local Old Norse translator with ${OLD_NORSE_STATS.lexiconEntries}+ Zoëga saga words, ${OLD_NORSE_STATS.phrases} phrases, Younger Futhark runes, pronunciation, reverse lookup & PNG card.`;
const INTRO = `Translate Modern English ↔ Old Norse (Viking Age & Icelandic Sagas, c. 800–1350 CE) locally with ${OLD_NORSE_STATS.lexiconEntries} lexicon entries, ${OLD_NORSE_STATS.phrases} saga phrases, and 16-rune Younger Futhark — zero AI.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "old norse translator",
    "english to old norse translator",
    "viking translator",
    "old norse to english",
    "younger futhark translator",
    "old norse dictionary",
    "old norse pronunciation",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const FAQ = [
  {
    question: "How accurate is this zero-AI Old Norse translator?",
    answer: `It runs 100% in your browser using ${OLD_NORSE_STATS.lexiconEntries} normalized Old West Norse headwords (${OLD_NORSE_STATS.searchableForms} English word forms) and ${OLD_NORSE_STATS.phrases} attested saga phrases from Geir T. Zoëga and Cleasby–Vigfússon. It is transparent about coverage — unmatched words stay unchanged instead of being guessed — and approximates rather than fully declines Old Norse's four-case noun grammar and suffixed definite articles.`,
  },
  {
    question: "Why does it use Younger Futhark instead of Elder Futhark?",
    answer:
      "Younger Futhark (16 runes) was the actual runic alphabet used during the Viking Age (c. 800–1100 CE) when Old Norse was spoken. Elder Futhark (24 runes) belonged to the earlier Proto-Norse period centuries before the Vikings.",
  },
  {
    question: "Why do multiple Old Norse letters map to the same rune?",
    answer:
      "Younger Futhark compressed the alphabet down to 16 runes, so one rune represented several related sounds: Kaun (ᚴ) covered both k and g, Týr (ᛏ) covered t and d, Bjarkan (ᛒ) covered b and p, and Úr (ᚢ) covered u, o, ø, ǫ, y, and v/w. Historical carvers also avoided writing the same rune twice in a row.",
  },
  {
    question: "How do I pronounce Old Norse letters like þ, ð, ø, and ǫ?",
    answer:
      "Thorn (þ) is a voiceless 'th' (as in Thor), eth (ð) is a voiced 'th' (as in father), ø sounds like German ö (lips rounded while saying 'eh'), and o-ogonek (ǫ) sounds like 'aw' in law. Acute accents (á, é, í, ó, ú, ý) mark long vowels, and final -r is lightly rolled.",
  },
  {
    question: "Can I translate Old Norse back into Modern English?",
    answer:
      "Yes. Choose Old Norse → English (or tap Swap) and enter Old Norse either with full academic diacritics (Valhǫll, Þórr, úlfr) or plain ASCII approximations (Valholl, Thorr, ulfr). The lookup normalizes diacritics and strips common inflectional endings.",
  },
  {
    question: "Is this reliable for a permanent Old Norse tattoo?",
    answer:
      "Use this tool to explore authentic vocabulary, saga phrases, and Younger Futhark sound correspondences, then have a specialist in Old Norse philology verify case endings and grammatical agreement before committing a sentence to ink or engraving.",
  },
];

const FEATURED_PHRASES = OLD_NORSE_PHRASES.slice(0, 12);

export default function OldNorseTranslatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Old Norse Translator"
      heading={["Old Norse", "Translator"]}
      intro={INTRO}
      compactHeroOnMobile
      description={DESCRIPTION}
      updated="2026-12-27"
      faq={FAQ}
      afterTool={
        <AnswerFirst
          path={PATH}
          question="How do you translate Modern English into Old Norse and Viking runes?"
          answer={`Enter any phrase above to translate into normalized Old West Norse using ${OLD_NORSE_STATS.lexiconEntries} dictionary entries and ${OLD_NORSE_STATS.phrases} saga expressions, then view its phonetic Younger Futhark (16-rune Viking Age) rendering and pronunciation guide — all locally in your browser with zero AI.`}
        />
      }
      inShort={`This zero-AI Old Norse translator runs entirely in your browser using ${OLD_NORSE_STATS.lexiconEntries} normalized Old Icelandic / Old West Norse words (${OLD_NORSE_STATS.searchableForms} English lookup forms) and ${OLD_NORSE_STATS.phrases} saga phrases, plus a 16-rune Younger Futhark phonetic converter. Unmatched words stay unchanged and are clearly flagged.`}
      related={[
        { href: "/viking-name-generator", label: "Viking name generator" },
        { href: "/old-english-translator", label: "Old English translator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/writing", label: "Writing prompt generator" },
      ]}
      content={
        <div className="space-y-5">
          <SectionTitle>Normalized Old Norse &amp; Viking Age runes</SectionTitle>
          <p>
            <strong>Old Norse</strong> was the North Germanic language spoken across Scandinavia, Iceland, the Faroes,
            and Viking settlements from roughly 800 to 1350 CE. Scholars write Old Norse in the normalized Latin
            orthography of the Icelandic sagas (<em>Heill ok sæll</em>, <em>til Valhallar</em>), while Viking Age
            monuments carved the same spoken words in the 16-rune <strong>Younger Futhark</strong> alphabet.
          </p>
          <p>
            Building a Viking or Norse-inspired character? Pair your motto with authentic saga names from the{" "}
            <a href="/viking-name-generator" className={linkClass}>Viking name generator</a>, compare sister Anglo-Saxon
            words in our <a href="/old-english-translator" className={linkClass}>Old English translator</a>, or explore
            wider tabletop cultures on the{" "}
            <a href="/fantasy-name-generator" className={linkClass}>fantasy name generator</a>.
          </p>

          <SectionTitle>Common Old Norse phrases &amp; battle cries</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Modern English</th>
                  <th scope="col" className="py-2 pr-3">Old Norse</th>
                  <th scope="col" className="py-2 pr-3">Pronunciation</th>
                  <th scope="col" className="py-2">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {FEATURED_PHRASES.map((p) => (
                  <tr key={p.en}>
                    <td className="py-2 pr-3 text-[#eef2ff] font-medium">{p.en}</td>
                    <td className="py-2 pr-3 font-serif text-[#67e8f9]">{p.target}</td>
                    <td className="py-2 pr-3 italic text-slate-200">{p.pronunciation}</td>
                    <td className="py-2 text-slate-300">{p.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Younger Futhark 16-rune reference chart</SectionTitle>
          <p>
            Unlike modern alphabets, Viking Age Younger Futhark is strictly phonetic and collapses voiced/unvoiced pairs
            (such as <strong>k/g</strong>, <strong>t/d</strong>, and <strong>p/b</strong>) onto a single rune.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Rune</th>
                  <th scope="col" className="py-2 pr-3">Name</th>
                  <th scope="col" className="py-2 pr-3">Old Norse Sounds</th>
                  <th scope="col" className="py-2">Traditional Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {YOUNGER_FUTHARK_TABLE.map((row) => (
                  <tr key={row.name}>
                    <td className="py-2 pr-3 text-xl text-[#fcd34d]">{row.rune}</td>
                    <td className="py-2 pr-3 font-semibold text-[#eef2ff]">{row.name}</td>
                    <td className="py-2 pr-3 text-slate-200">{row.sounds}</td>
                    <td className="py-2 text-slate-300">{row.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Lexicon coverage, methodology &amp; honest limitations</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Open-domain scholarly basis:</strong> Normalized Old West Norse forms drawn from Geir T.
              Zoëga&apos;s <em>A Concise Dictionary of Old Icelandic</em> and Richard Cleasby &amp; Guðbrandur
              Vigfússon&apos;s <em>An Icelandic-English Dictionary</em> ({OLD_NORSE_STATS.lexiconEntries} headwords,{" "}
              {OLD_NORSE_STATS.searchableForms} English lookup forms, and {OLD_NORSE_STATS.phrases} set phrases).
            </li>
            <li>
              <strong>What it handles well:</strong> Saga greetings, oaths, nature and sea vocabulary, Norse mythology
              names, battle terms, reverse Old Norse lookup, and authentic Younger Futhark phonetic spelling.
            </li>
            <li>
              <strong>Grammatical limits:</strong> Real Old Norse inflects nouns across four cases, attaches definite
              articles as suffixes (e.g., <em>úlfrinn</em> = &ldquo;the wolf&rdquo;), and changes vowels via u-umlaut
              and i-umlaut. This browser-local engine matches curated multi-word idioms first, then maps individual words
              using dictionary citation forms — transparent and reliable for worldbuilding, RPGs, and learning, without
              pretending to replace a philologist.
            </li>
          </ul>
          <p>
            Need a plot hook for a northern saga? Roll fresh story ideas on our{" "}
            <a href="/writing" className={linkClass}>writing prompt generator</a> hub.
          </p>
        </div>
      }
    >
      <HistoricalTranslator variant="old-norse" />
    </GeneratorPageShell>
  );
}

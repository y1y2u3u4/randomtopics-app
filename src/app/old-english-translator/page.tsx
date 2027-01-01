/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import HistoricalTranslator from "@/components/generators/HistoricalTranslator";
import AnswerFirst from "@/components/AnswerFirst";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { OLD_ENGLISH_PHRASES, OLD_ENGLISH_STATS } from "@/lib/generators/oldEnglish";

const PATH = "/old-english-translator";
const TITLE = "Old English Translator: Anglo-Saxon Lexicon & Pronunciation";
const DESCRIPTION = `Free AI-assisted Old English (Anglo-Saxon) translator with ${OLD_ENGLISH_STATS.lexiconEntries}+ Bosworth-Toller words, ${OLD_ENGLISH_STATS.phrases} phrases, pronunciation, reverse lookup & PNG card.`;
const INTRO = "Free, no sign-up. Type an English sentence and get an Old English draft written by AI, then checked word by word against our dictionary. Drafts can contain grammar mistakes, so have a specialist check anything you plan to engrave or tattoo.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "old english translator",
    "english to old english translator",
    "anglo saxon translator",
    "old english dictionary",
    "translate to old english",
    "beowulf translator",
    "old english pronunciation",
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
    question: "Is this real Anglo-Saxon Old English or Shakespearean English?",
    answer:
      "This translates into real Anglo-Saxon Old English (c. 450–1100 CE, the language of Beowulf and King Alfred), not Shakespearean Early Modern English (c. 1500–1700 CE). For example, 'Hello, be well' in Old English is 'Wes þū hāl', whereas Shakespeare's Early Modern English used 'Hail, be thou well'.",
  },
  {
    question: "How accurate is this Old English translator?",
    answer: "AI drafts can get case endings, verb forms and word order wrong. We check each base word and its English meaning against our dictionary. We mark a word approximate if either check fails. Ask a specialist to review anything permanent.",
  },
  {
    question: "How do you pronounce thorn (þ), eth (ð), ash (æ), ċ, and ġ?",
    answer:
      "Thorn (þ) and eth (ð) both represent 'th' (as in thin or this). Ash (æ) sounds like the 'a' in cat. A dotted ċ sounds like 'ch' in church (e.g. ċild = child), a dotted ġ sounds like 'y' in yes (e.g. dæġ = day), and sc sounds like 'sh' (e.g. scip = ship).",
  },
  {
    question: "Why do some words stay in Modern English?",
    answer:
      "Word by word keeps unknown words unchanged. A sentence draft may include words outside our dictionary. We mark those as approximate.",
  },
  {
    question: "Can I translate Old English back into Modern English?",
    answer:
      "Yes. Switch to Old English → English (or tap Swap) and paste Old English with or without vowel macrons (ā, ē, ī, ō, ū) or palatal dots (ċ, ġ). The reverse lookup normalizes diacritics and common endings automatically.",
  },
  {
    question: "Can I save or share my Old English translation as an image?",
    answer:
      "Yes. Pick Illuminated Vellum or Night Codex in the Shareable Manuscript Card section and click Download PNG card to export a 1200×675 image locally on your device, or use Share link to copy a URL with your text loaded.",
  },
];

const FEATURED_PHRASES = OLD_ENGLISH_PHRASES.slice(0, 12);

const PRONUNCIATION_GUIDE = [
  { letter: "þ / ð (thorn, eth)", sound: "th as in thin or this", example: "þū (thoo, 'you'), eorðe (AY-or-theh, 'earth')" },
  { letter: "æ / ǣ (ash)", sound: "a as in cat (long ǣ held longer)", example: "dæġ (day), sǣ (saa, 'sea')" },
  { letter: "ċ (palatal c)", sound: "ch as in church (plain c = k)", example: "ċild (child), cyning (KOO-ning, 'king')" },
  { letter: "ġ (palatal g)", sound: "y as in yes (plain g = hard g)", example: "ġēar (yay-ar, 'year'), gold (gold)" },
  { letter: "sc / cg", sound: "sc = sh; cg = j/dg", example: "scip (ship), bryċġ (bridge)" },
  { letter: "hw / hl / hr / hn", sound: "lightly breathed h before w/l/r/n", example: "hwæt (hwat), hlāford (HLAH-vord, 'lord')" },
  { letter: "ā, ē, ī, ō, ū, ȳ", sound: "long vowels held about twice as long", example: "stān (stahn, 'stone'), fȳr (feer, 'fire')" },
];

export default function OldEnglishTranslatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Old English Translator"
      heading={["Old English", "Translator"]}
      intro={INTRO}
      compactHeroOnMobile
      description={DESCRIPTION}
      updated="2027-01-02"
      faq={FAQ}
      afterTool={
        <AnswerFirst
          path={PATH}
          question="How do you translate Modern English into Old English?"
          answer="Click Translate to send your English text to an AI provider for a draft. Check the forms and meanings in the table. Choose Word by word or the reverse direction for a browser lookup."
        />
      }
      inShort="We check each base word against the dictionary. The confidence label also takes account of missing grammatical details and untranslated words. Even a high rating can miss errors."
      related={[
        { href: "/old-norse-translator", label: "Old Norse translator" },
        { href: "/viking-name-generator", label: "Viking name generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/writing", label: "Writing prompt generator" },
      ]}
      content={
        <div className="space-y-5">
          <SectionTitle>Anglo-Saxon Old English vs. Shakespearean English</SectionTitle>
          <p>
            Many people search for an <strong>Old English translator</strong> expecting Early Modern English
            (Shakespeare&apos;s <em>thee, thou, hath</em>). Historically, however, <strong>Old English</strong>{" "}
            means Anglo-Saxon — the West Germanic language spoken in England from roughly 450 to 1100 CE before the
            Norman Conquest. It looks closer to Old Norse or German than to Modern English: <em>Hwæt! Wē Gār-Dena in
            ġēardagum</em> (&ldquo;Listen! We of the Spear-Danes in days of yore&rdquo;).
          </p>
          <p>
            Interested in the closely related language of the Viking Age? Compare cognates directly in our{" "}
            <a href="/old-norse-translator" className={linkClass}>Old Norse translator</a>, or build authentic saga
            characters with the <a href="/viking-name-generator" className={linkClass}>Viking name generator</a> and{" "}
            <a href="/fantasy-name-generator" className={linkClass}>fantasy name generator</a>.
          </p>

          <SectionTitle>Common Old English phrases &amp; kennings</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Modern English</th>
                  <th scope="col" className="py-2 pr-3">Old English</th>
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

          <SectionTitle>Old English pronunciation quick guide</SectionTitle>
          <p>
            Normalized modern editions of Old English add vowel macrons (ā, ē, ī, ō, ū) and dots above palatal{" "}
            <strong>ċ</strong> and <strong>ġ</strong> to help readers tell sounds apart. Toggle them on or off
            directly inside the translator above.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Letter / Cluster</th>
                  <th scope="col" className="py-2 pr-3">Sound Hint</th>
                  <th scope="col" className="py-2">Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {PRONUNCIATION_GUIDE.map((row) => (
                  <tr key={row.letter}>
                    <td className="py-2 pr-3 font-serif font-semibold text-[#67e8f9]">{row.letter}</td>
                    <td className="py-2 pr-3 text-[#eef2ff]">{row.sound}</td>
                    <td className="py-2 text-slate-300">{row.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Lexicon coverage, methodology &amp; honest limitations</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Open-domain scholarly basis:</strong> Forms are drawn from normalized West Saxon headwords in
              Joseph Bosworth &amp; T. Northcote Toller&apos;s <em>An Anglo-Saxon Dictionary</em> and J. R. Clark
              Hall&apos;s <em>Concise Anglo-Saxon Dictionary</em> ({OLD_ENGLISH_STATS.lexiconEntries} headwords,{" "}
              {OLD_ENGLISH_STATS.searchableForms} searchable English forms, and {OLD_ENGLISH_STATS.phrases} set phrases).
            </li>
            <li>
              <strong>What it handles well:</strong> Greetings, epithets, poetic kennings (<em>bordweall</em>,{" "}
              <em>hronrād</em>, <em>wordhord</em>), nature, kinship, battle/mythology vocabulary, and simple present/past
              clauses for creative writing, RPGs, and study.
            </li>
            <li>
              <strong>Grammatical limits:</strong> Full Old English inflects nouns across four cases (nominative,
              accusative, genitive, dative), three grammatical genders, and complex verb conjugations with V2/SOV word
              order. Word-by-word lookup matches multi-word idioms first, then maps individual words using base
              citation forms — ideal for inspiration, worldbuilding, and learning, but not a substitute for an academic
              philologist on formal inscriptions or tattoos.
            </li>
          </ul>
          <p>
            Drafting a historical or fantasy scene? Spark your next story on our{" "}
            <a href="/writing" className={linkClass}>writing prompt generator</a> hub.
          </p>
        </div>
      }
    >
      <HistoricalTranslator variant="old-english" />
    </GeneratorPageShell>
  );
}

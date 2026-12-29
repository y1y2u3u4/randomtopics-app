/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import MorseCodeGeneratorTool from "@/components/generators/MorseCodeGeneratorTool";
import { MORSE_REFERENCE_TABLE } from "@/lib/generators/morseCode";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/morse-code-generator";
const UPDATED = "2026-12-29";
const TITLE = "Free Morse Code Generator & Translator — Audio, No Sign-Up";
const DESCRIPTION =
  "Free Morse code generator & translator: instant text ↔ Morse, tactile brass telegraph key, audio + flashlight blinker, WAV & PNG export. No sign-up.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "morse code generator",
    "morse code translator",
    "morse code audio generator",
    "text to morse code",
    "morse code to text",
    "morse code sound",
    "telegraph key online",
    "morse code wav download",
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
    question: "How do I translate text to Morse code and hear the audio?",
    answer:
      "Type or paste your message into the Plain Text box and the International Morse Code output updates instantly using dots (.), dashes (-), and slashes (/) between words. Click Play Audio & Lamp to hear Web Audio CW tones at your chosen WPM (5–35) and pitch (400–900 Hz) while each letter highlights in sync.",
  },
  {
    question: "How does the interactive Brass Telegraph Key work?",
    answer:
      "Click, touch-hold, or press the Spacebar on the vintage Brass Telegraph Key. Short taps register as dits (.), longer presses register as dahs (-), and pausing briefly automatically commits each letter and word gap so your manual Morse decodes into English in real time.",
  },
  {
    question: "Can I download clean WAV audio and shareable PNG cards without signing up?",
    answer:
      "Yes. Click Download WAV Audio to synthesize an uncompressed 16-bit PCM WAV file directly in your browser with zero watermarks, or click Download Telegraph PNG to save a 1080×1350 vintage dispatch card. Everything runs locally on your device with no account and no server uploads.",
  },
  {
    question: "What does SOS look and sound like in Morse code?",
    answer:
      "SOS is three dots, three dashes, and three dots (... --- ...), traditionally sent as a continuous prosign (...---...) with no spaces between the letters. Click the SOS preset pill above to hear its unmistakable rhythm and see it flash on the signal lamp.",
  },
  {
    question: "How is Morse code speed (WPM) calculated?",
    answer:
      "International Morse code follows the PARIS standard: one dot unit equals 1,200 divided by your WPM in milliseconds. A dash lasts 3 units, spaces inside a letter last 1 unit, spaces between letters last 3 units, and spaces between words last 7 units.",
  },
  {
    question: "Does this Morse code generator upload my messages or use AI?",
    answer:
      "No. Encoding, decoding, Web Audio playback, WAV synthesis, and 1080×1350 PNG card rendering all run 100% locally in client-side JavaScript using the ITU-R M.1677-1 International Morse Code table—with zero AI calls, zero uploads, and no daily limits.",
  },
];

const SPEC_ROWS: readonly [string, string, string][] = [
  ["Price & Account", "100% Free, No Sign-Up", "Often ad-heavy or gated exports"],
  ["Privacy & Uploads", "Zero uploads · 100% browser-local", "Rarely stated clearly"],
  ["Bidirectional Translation", "Live Text ↔ International Morse (A–Z, 0–9, punctuation)", "Single-box or manual submit"],
  ["Interactive Telegraph Key", "Tactile Brass Key (mouse, touch & Spacebar auto-decode)", "Not included"],
  ["Audio & Signal Lamp", "Web Audio (5–35 WPM, 400–900 Hz) + synced Flashlight Beacon", "Basic beep only"],
  ["Clean Audio Export", "1-click unwatermarked 16-bit PCM WAV download", "Unavailable or login-gated"],
  ["Visual Share Card", "1080×1350 vintage telegraph PNG dispatch card", "Plain text only"],
];

const LETTER_CHART = MORSE_REFERENCE_TABLE.filter((r) => r.group === "letter");
const NUMBER_CHART = MORSE_REFERENCE_TABLE.filter((r) => r.group === "number");
const PUNCT_CHART = MORSE_REFERENCE_TABLE.filter((r) => r.group === "punctuation");

export default function MorseCodeGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Morse Code Generator & Translator"
      heading={["Morse Code", "Generator"]}
      intro="Translate English to International Morse code and decode dots and dashes back to text in real time—with a tactile brass telegraph key, Web Audio tones, and a synced flashlight blinker. 100% free, browser-local, and no sign-up: export clean WAV audio or a 1080×1350 vintage telegraph PNG card in one click."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This <strong>free Morse code generator and translator</strong> converts plain text and
          International Morse code (A–Z, 0–9, and punctuation) in both directions instantly with{" "}
          <strong>no sign-up and zero uploads</strong>. Tap messages by hand on the interactive{" "}
          <strong>Brass Telegraph Key</strong>, play synchronized <strong>Web Audio (5–35 WPM, 400–900 Hz)</strong>{" "}
          and <strong>Flashlight Beacon</strong> flashes, or export clean{" "}
          <strong>WAV audio</strong> and a <strong>1080×1350 vintage telegraph PNG card</strong> locally in your browser.
        </>
      }
      related={[
        { href: "/pixel-font-generator", label: "Pixel font generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/ascii-art-generator", label: "ASCII art generator" },
        { href: "/glitch-text-generator", label: "Glitch text generator" },
        { href: "/small-caps-generator", label: "Small caps generator" },
        { href: "/case-converter", label: "Case converter" },
        { href: "/character-counter", label: "Character counter" },
        { href: "/weird-text-generator", label: "Weird text generator" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>Honest feature comparison: why use this Morse code studio</SectionTitle>
          <p>
            Every feature below runs directly inside your browser with deterministic ITU-R M.1677-1
            rules—zero server queues, zero watermarks, and zero account walls:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Capability</th>
                  <th scope="col" className="py-2 pr-3">This Morse Code Generator</th>
                  <th scope="col" className="py-2">Typical Legacy Tools</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {SPEC_ROWS.map(([cap, ours, legacy]) => (
                  <tr key={cap}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">
                      {cap}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-amber-200">{ours}</td>
                    <td className="py-2.5 text-slate-300">{legacy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>International Morse Code reference chart (A–Z, 0–9 &amp; punctuation)</SectionTitle>
          <p>
            Use this ITU International Morse Code chart to learn letters, numbers, and symbols by
            rhythm (<code>.</code> = dit, <code>-</code> = dah, <code>/</code> = word break):
          </p>

          <h3 className="text-base font-bold text-[#eef2ff] pt-1">Letters (A–Z)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {LETTER_CHART.map((item) => (
              <div
                key={item.char}
                className="flex items-center justify-between rounded-xl border border-white/12 bg-slate-950/85 px-3 py-2"
              >
                <span className="text-sm font-extrabold text-[#eef2ff]">{item.char}</span>
                <span className="font-mono text-sm font-bold text-amber-300 tracking-wider">
                  {item.code}
                </span>
              </div>
            ))}
          </div>

          <h3 className="text-base font-bold text-[#eef2ff] pt-2">Numbers (0–9)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {NUMBER_CHART.map((item) => (
              <div
                key={item.char}
                className="flex items-center justify-between rounded-xl border border-white/12 bg-slate-950/85 px-3 py-2"
              >
                <span className="text-sm font-extrabold text-[#eef2ff]">{item.char}</span>
                <span className="font-mono text-sm font-bold text-cyan-300 tracking-wider">
                  {item.code}
                </span>
              </div>
            ))}
          </div>

          <h3 className="text-base font-bold text-[#eef2ff] pt-2">Common Punctuation</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {PUNCT_CHART.map((item) => (
              <div
                key={item.char}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/12 bg-slate-950/85 px-3 py-2"
              >
                <span className="text-sm font-extrabold text-[#eef2ff]">
                  {item.char}{" "}
                  <span className="text-[11px] font-normal text-slate-300">{item.rhythm}</span>
                </span>
                <span className="font-mono text-xs font-bold text-amber-200 tracking-wider">
                  {item.code}
                </span>
              </div>
            ))}
          </div>

          <SectionTitle>How Morse code timing (PARIS WPM) works</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-200">
            <li>
              <strong className="text-[#eef2ff]">Dit (dot <code>.</code>):</strong> 1 time unit
              (<code>1200 / WPM</code> ms — at 15 WPM, one dit is 80 ms).
            </li>
            <li>
              <strong className="text-[#eef2ff]">Dah (dash <code>-</code>):</strong> 3 time units
              (three times as long as a dit).
            </li>
            <li>
              <strong className="text-[#eef2ff]">Gaps inside &amp; between letters:</strong> 1 unit
              of silence between dots/dashes inside the same letter, and 3 units between letters.
            </li>
            <li>
              <strong className="text-[#eef2ff]">Word break (<code>/</code>):</strong> 7 units of
              silence between words so listeners can cleanly separate phrases.
            </li>
          </ul>

          <SectionTitle>Explore more free zero-AI text &amp; creative tools</SectionTitle>
          <p className="text-slate-200">
            Sending secret puzzles, gaming callsigns, or retro banners? Build 8-bit bitmap letters
            with our{" "}
            <a href="/pixel-font-generator" className={linkClass}>
              Pixel Font Generator
            </a>
            , copy 34 Unicode bio styles in the{" "}
            <a href="/fancy-text-generator" className={linkClass}>
              Fancy Text Generator
            </a>
            , render FIGlet text banners in the{" "}
            <a href="/ascii-art-generator" className={linkClass}>
              ASCII Art Generator
            </a>
            , or style glitchy text with the{" "}
            <a href="/glitch-text-generator" className={linkClass}>
              Glitch Text Generator
            </a>{" "}
            and{" "}
            <a href="/small-caps-generator" className={linkClass}>
              Small Caps Generator
            </a>
            . Need quick copy cleanup? Format headings in the{" "}
            <a href="/case-converter" className={linkClass}>
              Case Converter
            </a>{" "}
            or measure exact limits in the{" "}
            <a href="/character-counter" className={linkClass}>
              Character Counter
            </a>
            .
          </p>
        </div>
      }
    >
      <MorseCodeGeneratorTool />
    </GeneratorPageShell>
  );
}

/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import AmbigramGeneratorTool from "@/components/generators/AmbigramGeneratorTool";
import {
  AMBIGRAM_PRESETS,
  NATURAL_SYMMETRY_GUIDE,
} from "@/lib/generators/ambigram";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/ambigram-generator";
const UPDATED = "2026-12-29";
const TITLE = "Free Ambigram Generator — Flip 180° SVG & PNG, No Sign-Up";
const DESCRIPTION =
  "Free rotational ambigram generator: turn 1 or 2 words into 180° symmetric art in 3 styles, test with live flip animation, export transparent PNG & SVG.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "ambigram generator",
    "free ambigram generator",
    "two word ambigram generator",
    "rotational ambigram maker",
    "upside down word generator",
    "ambigram tattoo generator",
    "ambigram svg download",
    "ambigram generator no sign up",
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
    question: "How does this free 180° rotational ambigram generator work?",
    answer:
      "Type a single word (to read the same upside-down) or switch to Two Words (so Word 1 flips 180° into Word 2). Our pure browser SVG engine pairs opposite letters from both ends of your word using exact rotational geometry and custom glyph cuts—zero AI, zero server uploads, and instant real-time preview.",
  },
  {
    question: "Which words and letter combinations make the clearest ambigrams?",
    answer:
      "Words built from self-symmetric letters (H, I, N, O, S, X, Z) and natural rotational pairs (n↔u, m↔w, d↔p, b↔q, h↔y, e↔a, i↔l) look cleanest—like SWIMS, SUNS, NOON, POD, and two-word pairs such as WOW ↔ MOM. Letters with asymmetric diagonals or hooks (G, J, K, Q, R) require more stylized strokes, which our live Symmetry Score explains honestly.",
  },
  {
    question: "Can I download watermark-free transparent PNG and SVG files without paying?",
    answer:
      "Yes. Unlike paywalled ambigram sites that lock clean downloads behind paid exports, every Transparent PNG (1600px wide), scalable Clean SVG, and 1080×1350 dual-orientation Share Card renders locally in your browser with zero watermark and no sign-up.",
  },
  {
    question: "How do I make a two-word ambigram (two different names or words)?",
    answer:
      "Click the Two Words switch above the input box, enter your first word for the 0° upright view and your second word for the 180° flipped view, then hit Flip 180° Preview or Split 0° / 180° to inspect both orientations. Matching word lengths produces the sharpest letter-for-letter symmetry.",
  },
  {
    question: "What visual styles are included in the studio?",
    answer:
      "You can switch instantly between three original vector styles: Modern Geometric (clean architectural monoline curves), Gothic Ink (broad-pen calligraphic strokes with pointed nib exits), and Clean Brush (flowing rounded script with dynamic tilt), plus 5 color themes, 4 stroke weights, and 4 shadow styles.",
  },
  {
    question: "Does this ambigram maker upload my names or use AI?",
    answer:
      "Never. All vector glyph assembly, spring-animated 180° rotation, optional Web Audio sound effects, and PNG/SVG exports run 100% locally in your browser with deterministic math—no AI calls, no tracking of your custom text, and no account required.",
  },
];

const COMPARISON_ROWS: readonly [string, string, string][] = [
  ["HD PNG & SVG Export", "100% Free · Zero watermark · Transparent PNG + SVG", "Paywalled HD files or tiny watermarked previews"],
  ["Live 180° Flip Test", "Spring-physics 180° spin + Split 0° / 180° comparison", "Static image or manual page reload"],
  ["Visual Styles", "3 original vector styles + 5 themes + stroke & shadow controls", "1–2 dated raster fonts with fixed styling"],
  ["Honest Legibility Guide", "Live Symmetry Score + per-letter pair breakdown", "Hides why tough letter pairs look distorted"],
  ["Privacy & Speed", "100% browser-local · Zero AI · Instant keystroke render", "Server queues & cluttered ad popups"],
  ["Social Share Card", "1-click 1080×1350 dual-view PNG card (0° & 180°)", "Not included"],
];

export default function AmbigramGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Free Ambigram Generator"
      heading={["Ambigram", "Generator"]}
      intro="Turn a single word or a two-word pair into crisp 180° rotational vector art right in your browser. Switch between Modern Geometric, Gothic Ink, and Clean Brush, test with the spring-physics Flip 180° button, and download watermark-free transparent PNG, SVG, or a 1080×1350 share card—no sign-up."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This <strong>free ambigram generator</strong> creates 180° rotational ambigrams for{" "}
          <strong>single words or two-word pairs</strong> 100% locally in your browser with{" "}
          <strong>zero AI, no sign-up, and no watermarks</strong>. Choose from{" "}
          <strong>Modern Geometric</strong>, <strong>Gothic Ink</strong>, or{" "}
          <strong>Clean Brush</strong>, verify upside-down readability with the live{" "}
          <strong>Flip 180°</strong> spring preview and honest per-letter Symmetry Score, and export{" "}
          <strong>transparent PNG</strong>, <strong>clean SVG</strong>, or a{" "}
          <strong>1080×1350 dual-orientation share card</strong> in one click.
        </>
      }
      related={[
        { href: "/ascii-art-generator", label: "ASCII art generator" },
        { href: "/morse-code-generator", label: "Morse code generator" },
        { href: "/pixel-font-generator", label: "Pixel font generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/glitch-text-generator", label: "Glitch text generator" },
        { href: "/small-caps-generator", label: "Small caps generator" },
        { href: "/case-converter", label: "Case converter" },
        { href: "/character-counter", label: "Character counter" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>Honest letter symmetry guide: which combinations work best</SectionTitle>
          <p>
            Not every letter in the English alphabet flips upside-down equally well. Rather than
            promising impossible perfection on every random string, here is how 180° rotational
            symmetry actually behaves across A–Z:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Symmetry Tier</th>
                  <th scope="col" className="py-2 pr-3">Letters / Pairs</th>
                  <th scope="col" className="py-2 pr-3">Readability</th>
                  <th scope="col" className="py-2">What to Expect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {NATURAL_SYMMETRY_GUIDE.map((row) => (
                  <tr key={row.category}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-cyan-200 whitespace-nowrap">
                      {row.letters}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-amber-200 whitespace-nowrap">
                      {row.quality}
                    </td>
                    <td className="py-2.5 text-slate-300">{row.explanation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>4 classic ambigram ideas ready to try in one click</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {AMBIGRAM_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="rounded-xl border border-white/12 bg-slate-950/80 p-3.5 space-y-1"
              >
                <p className="text-sm font-extrabold text-[#eef2ff]">
                  {preset.label}{" "}
                  <span className="ml-1.5 text-xs font-bold text-cyan-200">· {preset.badge}</span>
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">{preset.note}</p>
              </div>
            ))}
          </div>

          <SectionTitle>Why use this browser ambigram studio instead of paywalled generators</SectionTitle>
          <p>
            Classic ambigram sites often charge for clean vector downloads or bury previews behind
            dated 2005 layouts. Everything here runs instantaneously on your device:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Capability</th>
                  <th scope="col" className="py-2 pr-3">This Ambigram Generator</th>
                  <th scope="col" className="py-2">Legacy Ambigram Sites</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {COMPARISON_ROWS.map(([cap, ours, legacy]) => (
                  <tr key={cap}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">
                      {cap}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-cyan-200">{ours}</td>
                    <td className="py-2.5 text-slate-300">{legacy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>More free zero-AI typography &amp; creative tools</SectionTitle>
          <p className="text-slate-200">
            Experimenting with lettering, tattoos, logos, or secret puzzles? Build FIGlet text
            banners in our{" "}
            <a href="/ascii-art-generator" className={linkClass}>
              ASCII Art Generator
            </a>
            , encode interactive dots and dashes in the{" "}
            <a href="/morse-code-generator" className={linkClass}>
              Morse Code Generator
            </a>
            , export crisp 8-bit PNG letters with the{" "}
            <a href="/pixel-font-generator" className={linkClass}>
              Pixel Font Generator
            </a>
            , or style copy-paste Unicode profiles in the{" "}
            <a href="/fancy-text-generator" className={linkClass}>
              Fancy Text Generator
            </a>{" "}
            and{" "}
            <a href="/glitch-text-generator" className={linkClass}>
              Glitch Text Generator
            </a>
            .
          </p>
        </div>
      }
    >
      <AmbigramGeneratorTool />
    </GeneratorPageShell>
  );
}

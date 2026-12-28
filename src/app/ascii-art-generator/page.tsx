/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import AsciiArtGeneratorTool from "@/components/generators/AsciiArtGeneratorTool";
import { ASCII_FONTS, renderTextAscii } from "@/lib/generators/asciiFonts";
import { ASCII_DENSITY_SETS } from "@/lib/generators/asciiImage";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/ascii-art-generator";
const UPDATED = "2026-12-28";
const TITLE = "ASCII Art Generator: Text Banners & Image to ASCII (Free)";
const DESCRIPTION =
  "Free zero-AI ASCII art generator: convert text into 8 FIGlet & Unicode banner fonts or turn any image into ASCII art locally. Copy text or PNG.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "ascii art generator",
    "text to ascii art",
    "image to ascii art",
    "figlet generator",
    "ascii banner generator",
    "ascii text generator",
    "picture to ascii converter",
    "unicode block text generator",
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
    question: "How do I convert text into ASCII art banners?",
    answer:
      "Stay on the Text to ASCII tab, type your phrase (up to 120 characters), and switch between all 8 built-in FIGlet and Unicode fonts—Standard FIGlet, Slant FIGlet, Solid Block, 3D Shadow, Unix Banner, Double Box, Compact Mini, and Braille Dots. Add an optional box or code-comment border, then click Copy Plain Text, Copy ``` Code Block, or Download PNG.",
  },
  {
    question: "How does the Image to ASCII converter work without uploading my photo?",
    answer:
      "Switch to the Image to ASCII (Local) tab and drop any PNG, JPG, WebP, GIF, or SVG file. Your browser draws the image onto an offscreen HTML5 Canvas, samples each pixel's perceived brightness locally in JavaScript, and maps luminance to your chosen character density ramp. Zero files are uploaded to any server.",
  },
  {
    question: "Why does my ASCII art look misaligned when pasted into Discord or Slack?",
    answer:
      "Standard chat messages use proportional fonts where 'i' is narrower than 'W'. Click the Copy ``` Code Block button to wrap your ASCII art inside triple backticks so Discord, Slack, GitHub READMEs, and Notion render it in an aligned monospace font.",
  },
  {
    question: "When should I enable Invert Brightness on Image to ASCII?",
    answer:
      "Leave Invert Brightness OFF when pasting onto dark terminals, Discord dark mode, or dark-themed code editors (where dense characters like '@' and '█' appear brightest). Turn Invert Brightness ON when pasting onto white documents, Google Docs, or Classic Light PNG exports so dense characters represent dark shadows.",
  },
  {
    question: "Can I download my ASCII art as a transparent or themed PNG image?",
    answer:
      "Yes. Pick Cyber Dark, Matrix Green, Amber CRT, Classic Light, or Transparent in the Theme bar and click Download PNG. The tool renders a sharp, auto-scaled monospace PNG image directly in your browser—ready for thumbnails, GitHub headers, or social posts.",
  },
  {
    question: "Does this ASCII art generator use AI or require an account?",
    answer:
      "No. Both the 8-font FIGlet text renderer and the Canvas Image-to-ASCII engine run 100% deterministically in client-side JavaScript with zero AI calls, zero sign-up, and no daily limits.",
  },
];

const SSR_FONT_SAMPLES = ASCII_FONTS.map((f) => ({
  meta: f,
  sample: renderTextAscii("ASCII", { font: f.id, letterSpacing: 1, frame: "none", maxLineChars: 0 })
    .art,
}));

export default function AsciiArtGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="ASCII Art Generator"
      heading={["ASCII Art", "Generator"]}
      intro="Turn any text into 8 classic FIGlet & Unicode banner fonts or convert local images into real-time ASCII art in your browser—100% zero AI, one-click copy, and PNG export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          A free, <strong>100% browser-local ASCII art generator</strong> with two real-time
          engines: a <strong>Text-to-ASCII FIGlet studio</strong> featuring{" "}
          <strong>8 built-in ASCII &amp; Unicode fonts</strong> (Standard, Slant, Solid Block, 3D
          Shadow, Unix Banner, Double Box, Compact Mini, and Braille Dots) plus a{" "}
          <strong>local Canvas Image-to-ASCII converter</strong> with adjustable column width
          (24–160), 6 character density ramps, contrast boost, and brightness inversion. Copy plain
          text, copy Discord/Markdown <code>```</code> code blocks, or download a high-res PNG with
          zero uploads and zero AI.
        </>
      }
      related={[
        { href: "/pixel-font-generator", label: "Pixel font generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/glitch-text-generator", label: "Glitch text generator" },
        { href: "/small-caps-generator", label: "Small caps generator" },
        { href: "/case-converter", label: "Case converter" },
        { href: "/character-counter", label: "Character counter" },
        { href: "/weird-text-generator", label: "Weird text generator" },
        { href: "/wingding-translator", label: "Wingding translator" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>8 built-in FIGlet &amp; Unicode ASCII banner fonts</SectionTitle>
          <p>
            Every font below renders instantaneously in your browser with fixed-width alignment
            across A–Z, 0–9, and common punctuation. Compare all 8 styles live on the word{" "}
            <strong className="text-[#eef2ff]">ASCII</strong>:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SSR_FONT_SAMPLES.map(({ meta, sample }) => (
              <div
                key={meta.id}
                className="rounded-xl border border-white/15 bg-slate-950/85 p-3.5 space-y-2 min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#eef2ff]">{meta.name}</h3>
                  <span className="text-xs font-semibold text-cyan-300">
                    {meta.style} · {meta.height} rows
                  </span>
                </div>
                <div className="overflow-x-auto max-w-full rounded-lg bg-slate-900/90 p-2.5 border border-white/10">
                  <pre className="font-mono text-[10px] sm:text-[11px] leading-[1.15] text-cyan-300 whitespace-pre m-0">
                    {sample}
                  </pre>
                </div>
                <p className="text-xs text-slate-300">{meta.bestFor}</p>
              </div>
            ))}
          </div>

          <SectionTitle>Image-to-ASCII character density sets explained</SectionTitle>
          <p>
            The local Canvas engine converts each sampled block of pixels into perceived grayscale
            luminance (<code>0.299R + 0.587G + 0.114B</code>) and maps brightness onto one of six
            character ramps:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Density Set</th>
                  <th scope="col" className="py-2 pr-3">Character Ramp</th>
                  <th scope="col" className="py-2">Best Used For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {ASCII_DENSITY_SETS.map((d) => (
                  <tr key={d.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">
                      {d.name}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-cyan-300 break-all max-w-[200px]">
                      {d.ramp}
                    </td>
                    <td className="py-2.5 text-slate-300">{d.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Tips for pasting ASCII art into Discord, GitHub &amp; terminals</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-200">
            <li>
              <strong className="text-[#eef2ff]">Always wrap chat art in triple backticks:</strong>{" "}
              Use <strong>Copy ``` Code Block</strong> before pasting into Discord, Slack, or
              Markdown so monospace spacing stays locked and line wrapping stays clean.
            </li>
            <li>
              <strong className="text-[#eef2ff]">Match column width to the platform:</strong> Use{" "}
              <strong>40 cols</strong> for mobile Discord/WhatsApp, <strong>64 cols</strong> for
              desktop chat messages, <strong>80 cols</strong> for classic terminal MOTDs and GitHub
              READMEs, and <strong>120–160 cols</strong> for PNG poster downloads.
            </li>
            <li>
              <strong className="text-[#eef2ff]">Flip brightness for light vs. dark screens:</strong>{" "}
              Dark terminals display dense ink characters (<code>@</code>, <code>#</code>,{" "}
              <code>█</code>) as bright highlights; light-mode documents display them as dark
              shadows. Toggle <strong>Invert Brightness</strong> in one click to match your target
              background.
            </li>
          </ul>

          <SectionTitle>Pair with more zero-AI text &amp; typography tools</SectionTitle>
          <p className="text-slate-200">
            Building a retro game title, bio, or developer README? Export crisp 8-bit bitmap letters
            with our{" "}
            <a href="/pixel-font-generator" className={linkClass}>
              Pixel Font Generator
            </a>
            , copy 34 Unicode bio styles in the{" "}
            <a href="/fancy-text-generator" className={linkClass}>
              Fancy Text Generator
            </a>
            , add Zalgo distortion in the{" "}
            <a href="/glitch-text-generator" className={linkClass}>
              Glitch Text Generator
            </a>
            , or style compact headings with the{" "}
            <a href="/small-caps-generator" className={linkClass}>
              Small Caps Generator
            </a>
            . Polishing documentation copy? Format titles with our{" "}
            <a href="/case-converter" className={linkClass}>
              Case Converter
            </a>{" "}
            and verify platform limits in the{" "}
            <a href="/character-counter" className={linkClass}>
              Character Counter
            </a>
            , or explore symbol encoding with the{" "}
            <a href="/weird-text-generator" className={linkClass}>
              Weird Text Generator
            </a>{" "}
            and{" "}
            <a href="/wingding-translator" className={linkClass}>
              Wingding Translator
            </a>
            .
          </p>
        </div>
      }
    >
      <AsciiArtGeneratorTool />
    </GeneratorPageShell>
  );
}

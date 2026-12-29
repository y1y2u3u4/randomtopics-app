import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import PixelFontGenerator from "@/components/generators/PixelFontGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import { PIXEL_FONTS, pixelGlyph, type PixelFont } from "@/lib/generators/pixelFont";

const PATH = "/pixel-font-generator";
const TITLE = "Pixel Font Generator: 8-Bit Text to PNG + Copy & Paste";
const DESCRIPTION = "Turn text into an original 5×7 or 3×5 bitmap PNG with pixel styling, or copy blocky Unicode letters for chats and bios.";
const SOCIAL = generatorSocial({ card: "pixel-font-generator", title: TITLE, description: DESCRIPTION, alt: "Pixel Font Generator" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};


const FAQ = [
  { question: "How do I make a transparent pixel PNG?", answer: "Select Pixel image, enable Transparent and press Download PNG. The background stays clear around the visible pixels." },
  { question: "What is the difference between the tabs?", answer: "Pixel image draws a bitmap you can download. Copy & paste makes Unicode characters you can use in plain-text fields." },
  { question: "What fonts come with the tool?", answer: "Classic 5×7 and Tiny 3×5 are original grids with uppercase, lowercase, digits and common punctuation." },
  { question: "What happens to unsupported characters?", answer: "The bitmap renderer uses a simple box for unsupported glyphs, keeping the preview and export aligned." },
  { question: "Can I resize the PNG without blur?", answer: "Choose an integer scale up to 12× before export. In an image editor, use nearest-neighbor resizing to keep square edges." },
];

export default function PixelFontGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Pixel Font Generator"
      heading={["Pixel Font", "Generator"]}
      intro="Make a crisp bitmap PNG for your game or copy blocky Unicode letters."
      description={DESCRIPTION}
      updated="2026-12-06"
      compactHeroOnMobile
      faq={FAQ}
      related={[
        { href: "/ambigram-generator", label: "Ambigram generator" },
        { href: "/morse-code-generator", label: "Morse code generator" },
        { href: "/ascii-art-generator", label: "ASCII art generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/roblox-font-generator", label: "Roblox font generator" },
        { href: "/adopt-me-font-generator", label: "Adopt Me font generator" },
        { href: "/small-caps-generator", label: "Small caps generator" },
      ]}
      inShort="Render letters on a pixel grid for PNG export, or switch to Copy & paste for blocky Unicode characters that fit plain-text fields."
      content={
        <>
          <SectionTitle>How pixel fonts work</SectionTitle>
          <p>Each glyph is a rectangle of individual cells. The grid below uses the same on/off rows as the PNG renderer. Integer scaling turns each lit cell into a larger square.</p>
          <SectionTitle>A–Z bitmap atlas</SectionTitle>
          {(Object.keys(PIXEL_FONTS) as PixelFont[]).map((id) => (
            <div key={id} className="mb-4">
              <h3 className="mb-2 font-bold">{PIXEL_FONTS[id].label}</h3>
              <ul className="grid grid-cols-5 gap-2 sm:grid-cols-9">
                {Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ", (letter) => (
                  <li key={letter} className="grid justify-items-center gap-1 rounded-lg border border-white/15 p-1">
                    <div aria-hidden="true" className="grid" style={{ gridTemplateColumns: `repeat(${PIXEL_FONTS[id].width}, 3px)` }}>
                      {pixelGlyph(id, letter).flatMap((row) => Array.from(row)).map((bit, i) => <span key={i} className={`h-[3px] w-[3px] ${bit === "1" ? "bg-[var(--neon-cyan)]" : "bg-white/10"}`} />)}
                    </div>
                    <span className="text-xs">{letter}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <SectionTitle>Pixel text for games and profiles</SectionTitle>
          <p>Use Damage number for short combat callouts, Dialogue box for a framed prompt, or Title banner for a larger heading. For profiles, try squared letters in Copy &amp; paste and preview how your app displays them.</p>
        </>
      }
    >
      <PixelFontGenerator />
    </GeneratorPageShell>
  );
}

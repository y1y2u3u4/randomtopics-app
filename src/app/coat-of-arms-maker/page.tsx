/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import CoatOfArmsMaker from "@/components/generators/CoatOfArmsMaker";
import { CHARGES, RANDOM_POOLS, TOPS, chargeById } from "@/data/coatOfArms/catalog";
import glyphs from "@/data/coatOfArms/glyphs.json";
import { DIVISIONS, ORDINARIES, SHIELDS, TINCTURES, blazon, randomCoat, renderCoat, type CoatArt, type FigureArt } from "@/lib/coatOfArms";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/coat-of-arms-maker";
const TITLE = "Free Coat of Arms Maker: No Sign-Up, No Watermark";
const DESCRIPTION =
  "Free coat of arms maker and family crest generator. Get a finished design in one tap, change every part, download PNG or SVG. No sign-up, no watermark.";
const FIRST_SEED = 0; // set below the catalog is final

const SOCIAL = generatorSocial({ card: "coat-of-arms-maker", title: TITLE, description: DESCRIPTION, alt: "Three coats of arms made with the free coat of arms maker" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["coat of arms maker", "coat of arms generator", "family crest maker", "coat of arms creator", "family crest generator", "free coat of arms maker", "random coat of arms"],
  robots: { index: true, follow: true },
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

/** The first design is drawn at build time, so the arms are on screen before any script runs. */
function firstSvg(): string {
  const c = randomCoat(FIRST_SEED, RANDOM_POOLS);
  const figure = (id: string) => JSON.parse(readFileSync(join(process.cwd(), "public/coat-of-arms", `${id}.json`), "utf8")) as FigureArt;
  const figures = Object.fromEntries([c.charge, c.top].filter((id) => id !== "none").map((id) => [id, figure(id)]));
  return renderCoat(c, { figures, glyphs: glyphs as unknown as CoatArt["glyphs"] }, { idPrefix: "stage", title: blazon(c, chargeById(c.charge)) });
}

const FAQ = [
  {
    question: "Is this coat of arms maker really free?",
    answer: "Yes. Every shield, symbol and color is free, and so are the PNG, SVG and printable downloads. There is no account, no watermark and no daily limit. The page is paid for by ads.",
  },
  {
    question: "Can I look up my real family crest here?",
    answer: "No. This tool makes a new design and does not search historical records. In most heraldic traditions arms belong to a person and their descendants, not to everyone with the same surname. To research real arms, contact the heraldic authority of the country, such as the College of Arms in London.",
  },
  {
    question: "What is the difference between a coat of arms and a family crest?",
    answer: "The coat of arms is the design on the shield. The crest is only the part that sits above it, such as a crown or a helmet. In everyday speech people say family crest for the whole thing, and this maker lets you design both parts.",
  },
  {
    question: "Which download should I choose, PNG or SVG?",
    answer: "Choose PNG for documents, chat apps and game tables: it is 2,400 pixels wide and can have a transparent background. Choose SVG for printing on shirts, cutting or engraving, because it stays sharp at any size and every shape can be edited.",
  },
  {
    question: "Can I use my design commercially?",
    answer: "Yes, you can use what you make here, including on things you sell. The animal and object drawings are public domain, most of them from heraldry books printed in the early 1900s. Because everyone can use the same drawings, you cannot claim exclusive rights to a single symbol, and you should check for existing trademarks before using a design as a logo.",
  },
  {
    question: "How does the random coat of arms generator pick colors?",
    answer: "It follows the rule of tincture: gold and silver go on red, blue, green, black or purple, and the other way around. That contrast is why the random designs stay readable at small sizes. You can break the rule by hand, and the page will tell you when a pair is hard to see.",
  },
];

export default function CoatOfArmsMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Coat of Arms Maker"
      heading={["Free coat of arms", "and family crest maker"]}
      compactHeroOnMobile
      intro="Tap for a finished design, then change any part. No sign-up, no watermark."
      description={DESCRIPTION}
      updated="2026-12-31"
      faq={FAQ}
      inShort={
        <>
          This free coat of arms maker runs in your browser and starts with a finished design. Pick from {SHIELDS.length} shields, {DIVISIONS.length} color
          layouts, {ORDINARIES.length - 1} bands, {CHARGES.length} symbols and {TOPS.length} crowns and helmets, add a motto, then download a 2,400-pixel PNG
          or an SVG with no sign-up and no watermark.
        </>
      }
      related={[
        { href: "/fantasy-city-name-generator", label: "Fantasy city name generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/dnd-character-generator", label: "D&D character generator" },
        { href: "/classroom-packs", label: "Printable classroom packs" },
      ]}
      content={
        <div className="space-y-6">
          <SectionTitle>How to make a coat of arms</SectionTitle>
          <ol className="list-decimal space-y-1.5 pl-5">
            <li><strong>Start with a random one.</strong> Keep tapping until a shield catches your eye. Undo brings back the last one.</li>
            <li><strong>Set two main colors.</strong> One should be gold or silver and the other a strong color.</li>
            <li><strong>Choose one symbol.</strong> A single large animal reads better than several small ones.</li>
            <li><strong>Add a crown, a helmet and a motto</strong> if you want them. Your family name also fits on the scroll.</li>
            <li><strong>Download it.</strong> PNG for screens, SVG for print, or a coloring page for class.</li>
          </ol>

          <SectionTitle>What the colors are called</SectionTitle>
          <p>Heraldry has its own color names, taken from Old French. The line under your design uses them.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-white/20"><th scope="col" className="py-2 pr-3">Color</th><th scope="col" className="py-2 pr-3">Heraldic name</th><th scope="col" className="py-2">Pairs with</th></tr></thead>
              <tbody className="divide-y divide-white/10">
                {TINCTURES.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2 pr-3"><span className="mr-2 inline-block h-3.5 w-3.5 rounded-full border border-white/30 align-[-2px]" style={{ background: t.hex }} />{t.label}</td>
                    <td className="py-2 pr-3">{t.blazon}</td>
                    <td className="py-2">{t.kind === "metal" ? "Red, blue, green, black, purple" : "Gold, silver"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>A coat of arms lesson in one page</SectionTitle>
          <p>
            Print the blank shield and ask each student for one color, one animal and one short motto that say something about them. The printout has
            space for a name and for the reasons behind each choice. It fits both Letter and A4 paper. For a fantasy campaign, pair the shield with
            a name from the <a href="/fantasy-city-name-generator" className={linkClass}>fantasy city name generator</a>.
          </p>

          <SectionTitle>Where the drawings come from</SectionTitle>
          <p>
            The symbols are public-domain or CC0 drawings from Wikimedia Commons, most of them from <em>A Complete Guide to Heraldry</em> by Arthur Charles
            Fox-Davies (1909). We traced them again so they can be recolored. The motto lettering is Cinzel, an open font. The full list, with the source file of every
            drawing, is in the <a href="/coat-of-arms/SOURCES.txt" className={linkClass}>source list</a>.
          </p>
        </div>
      }
    >
      <CoatOfArmsMaker initialSvg={firstSvg()} initialSeed={FIRST_SEED} />
    </GeneratorPageShell>
  );
}

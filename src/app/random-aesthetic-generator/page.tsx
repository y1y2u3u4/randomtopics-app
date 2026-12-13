import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RandomAestheticGenerator from "@/components/generators/RandomAestheticGenerator";
import { AESTHETIC_CATEGORIES, AESTHETIC_STYLES } from "@/data/aesthetics";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-aesthetic-generator";
const UPDATED = "2026-12-13";
const TITLE = "Random Aesthetic Generator: 66+ Styles & Color Palettes";
const DESCRIPTION =
  "Free random aesthetic generator with 66+ styles across 6 categories, 5-color HEX palettes, outfit, room decor & OC art prompts. 1-click copy.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free random aesthetic generator with 66+ aesthetic styles across 6 categories, 5-color HEX palettes, outfit ideas, room decor and OC art prompts",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random aesthetic generator",
    "aesthetic generator",
    "aesthetic color palette generator",
    "random aesthetic wheel",
    "oc aesthetic generator",
    "room aesthetic ideas",
    "outfit aesthetic generator",
    "aesthetic hex color palettes",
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
    question: "How many aesthetics and categories are in this random aesthetic generator?",
    answer: `This free random aesthetic generator includes ${AESTHETIC_STYLES.length} curated aesthetics across 6 categories: Cozy & Nature, Vintage & Academia, Futuristic & Cyber, Soft & Dreamy, Dark & Moody, and Street & Pop.`,
  },
  {
    question: "What does each generated aesthetic inspiration card include?",
    answer:
      "Every draw gives you the aesthetic name, a concise vibe description, a curated 5-color HEX palette (click any swatch to copy its HEX code), plus core element keywords for Outfit & Fashion, Room Decor, and OC & Art Prompts.",
  },
  {
    question: "Can I copy individual HEX color codes or the full aesthetic card?",
    answer:
      "Yes. Click any of the 5 color swatches to copy its exact #HEX code in one tap, click 'Copy all 5 HEX' for the full color row, or click 'Copy Card' to copy the entire inspiration card with vibe, HEX palette, outfit, room, and OC prompts.",
  },
  {
    question: "How can artists and OC creators use a random aesthetic generator?",
    answer:
      "Use the 5-color HEX palette directly in Procreate, Clip Studio Paint, Photoshop, or Figma as your character's base color sheet, then combine the Outfit Elements and OC & Art Prompts to design cohesive silhouettes, lighting, and props.",
  },
  {
    question: "Does the generator repeat aesthetics while I'm browsing?",
    answer:
      "No. Each roll pulls from a no-repeat session deck and saves your rolls in the History tab until you have explored every aesthetic in the active category, then reshuffles automatically (or you can click Reset Deck anytime).",
  },
  {
    question: "Is this random aesthetic generator free with no sign-up?",
    answer:
      "Yes — 100% free, instant in-browser generation with zero sign-up, zero AI wait time, local browser favorites, and one-click HEX and card copying.",
  },
];

export default function RandomAestheticGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Aesthetic Generator"
      heading={["Random Aesthetic", "Generator"]}
      intro={`Roll instant visual inspiration from ${AESTHETIC_STYLES.length} curated aesthetics across 6 categories — complete with click-to-copy 5-color HEX palettes, outfit ideas, room decor cues, and OC art prompts.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>random aesthetic generator</strong> features {AESTHETIC_STYLES.length} curated styles across
          6 categories (Cozy &amp; Nature, Vintage &amp; Academia, Futuristic &amp; Cyber, Soft &amp; Dreamy, Dark &amp;
          Moody, and Street &amp; Pop). Every aesthetic comes with a mood summary, 5 click-to-copy HEX color swatches,
          outfit and room decor keywords, OC art prompts, no-repeat history, and saved favorites.
        </>
      }
      related={[
        { href: "/instagram-font-generator", label: "Instagram Font Generator" },
        { href: "/freaky-font-generator", label: "Freaky Font Generator" },
        { href: "/witch-name-generator", label: "Witch Name Generator" },
        { href: "/team-name-generator", label: "Team Name Generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Mainstream aesthetic categories quick-reference table</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-aesthetic-category-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2 pr-3">Signature Mood</th>
                  <th className="py-2">Popular Aesthetics</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {AESTHETIC_CATEGORIES.map((cat) => {
                  const samples = AESTHETIC_STYLES.filter((s) => s.category === cat.id)
                    .slice(0, 3)
                    .map((s) => s.name)
                    .join(", ");
                  return (
                    <tr key={cat.id}>
                      <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {cat.emoji} {cat.label}
                      </td>
                      <td className="py-2 pr-3">{cat.bestFor}</td>
                      <td className="py-2 pr-3 text-[var(--neon-cyan)] whitespace-nowrap">
                        {cat.signatureMood}
                      </td>
                      <td className="py-2">{samples}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>Featured aesthetics &amp; 5-color HEX palettes by category</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {AESTHETIC_CATEGORIES.map((cat) => {
              const items = AESTHETIC_STYLES.filter((s) => s.category === cat.id);
              const samples = items.slice(0, 2);
              return (
                <div
                  key={cat.id}
                  className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5"
                >
                  <p className="font-bold text-[var(--text-primary)]">
                    {cat.emoji} {cat.label} ({items.length})
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{cat.vibeSummary}</p>
                  <ul className="mt-2.5 space-y-2 text-xs sm:text-sm">
                    {samples.map((s) => (
                      <li key={s.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-[var(--text-primary)]">
                            {s.emoji} {s.name}
                          </strong>
                          <span className="flex items-center gap-1" aria-hidden="true">
                            {s.palette.map((c) => (
                              <span
                                key={c.hex}
                                className="inline-block h-3 w-3 rounded-full border border-white/20"
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] font-mono">
                          {s.palette.map((c) => c.hex).join(" · ")}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <SectionTitle>How to use your aesthetic palette for OCs, outfits &amp; room decor</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              <strong>OC character sheets &amp; illustration:</strong> Use the 5 HEX colors in a 60-30-10 ratio (base
              outfit, secondary fabric, accent jewelry/eyes) and pair with the OC &amp; Art Prompts for instant
              lighting and silhouette direction.
            </li>
            <li>
              <strong>Wardrobe &amp; capsule styling:</strong> Filter to <em>Cozy &amp; Nature</em>,{" "}
              <em>Vintage &amp; Academia</em>, or <em>Street &amp; Pop</em>, then mix 2–3 Outfit Elements into a
              cohesive everyday look.
            </li>
            <li>
              <strong>Bedroom &amp; desk makeovers:</strong> Save 2–3 favorite palettes, pick one dominant wall or
              bedding shade, and layer the listed Room Decor cues (lamps, textiles, framed prints) to lock in the vibe.
            </li>
          </ol>

          <SectionTitle>More creative aesthetic, font &amp; character tools</SectionTitle>
          <p>
            Matching your new aesthetic to a social profile? Pair your palette with copy-and-paste bio fonts from our{" "}
            <Link prefetch={false} href="/instagram-font-generator" className={linkClass}>
              Instagram Font Generator
            </Link>{" "}
            or{" "}
            <Link prefetch={false} href="/freaky-font-generator" className={linkClass}>
              Freaky Font Generator
            </Link>
            . Building an original character or group? Roll a fitting name with the{" "}
            <Link prefetch={false} href="/witch-name-generator" className={linkClass}>
              Witch Name Generator
            </Link>{" "}
            or{" "}
            <Link prefetch={false} href="/team-name-generator" className={linkClass}>
              Team Name Generator
            </Link>
            , or browse all free generators on the{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topic Generator
            </Link>{" "}
            homepage.
          </p>
        </>
      }
    >
      <RandomAestheticGenerator />
    </GeneratorPageShell>
  );
}

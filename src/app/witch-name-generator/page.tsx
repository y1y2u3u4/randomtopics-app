import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import NameClusterGenerator from "@/components/generators/NameClusterGenerator";
import { WITCH_STYLES, generateWitchNames } from "@/lib/generators/witchNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/witch-name-generator";
const TITLE = "Witch Name Generator: Gothic, Herbal & Moon Names, Free";
const DESCRIPTION =
  "Free witch name generator for gothic, green, celestial, cozy & folklore covens. Roll 1–10 witch names with familiars, copy & save favorites.";

const SOCIAL = generatorSocial({
  card: "fantasy-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Witch Name Generator — gothic, green, celestial, cozy, sea and folklore witch names",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "witch name generator",
    "random witch name generator",
    "fantasy witch names",
    "gothic witch names",
    "green witch names",
    "female witch names",
    "dnd witch name generator",
    "witch oc name generator",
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

const STYLE_SAMPLES = WITCH_STYLES.map((style) => ({
  style,
  samples: generateWitchNames([style.id], "any", 3, 600 + style.id.length * 23).map((item) => item.name),
}));

const FAQ = [
  {
    question: "How does this witch name generator create names?",
    answer:
      "Each result pairs a coven-matched first name and surname or title — such as Vespera Nightshade (Gothic), Willow Mossbrook (Green & Herbal), or Luna Starweaver (Celestial) — along with a matching familiar and magical specialty.",
  },
  {
    question: "Can I filter witch names by gender or vibe?",
    answer:
      "Yes. Alongside the 6 coven styles (Gothic, Green & Herbal, Celestial, Cozy & Cottage, Sea & Storm, and Ancient Folklore), you can filter by Feminine, Masculine, Gender-neutral, or Any gender.",
  },
  {
    question: "Are these witch names good for D&D, Sims, and fantasy novels?",
    answer:
      "Yes. Every combination is original and ready for D&D warlocks, Pathfinder witches, Sims spellcasters, Halloween personas, and fantasy OCs — completely free with no sign-up.",
  },
  {
    question: "What makes a good witch name?",
    answer:
      "Memorable witch names blend an evocative given name (botanical, lunar, or antique) with a surname rooted in craft or landscape, like Kettlewell, Blackthorn, or Tidecaller.",
  },
  {
    question: "Can I save multiple witch names for a whole coven?",
    answer:
      "Yes. Roll 5 or 10 names at a time, click Save on your favorites to collect them in the Saved Favorites tray, and copy your whole coven list in one tap.",
  },
];

const yes = <span className="text-[var(--neon-cyan)]">Yes</span>;
const no = <span className="text-[var(--text-muted)]">No</span>;
const COMPARE: [string, React.ReactNode, React.ReactNode][] = [
  ["6 witch covens: Gothic, Herbal, Celestial, Cozy, Sea & Folklore", yes, "Single mixed list"],
  ["Gender / vibe filter (Feminine, Masculine, Gender-neutral)", yes, "Usually feminine-only"],
  ["Matching familiar + magical specialty on every result", yes, no],
  ["1 / 5 / 10 batch generator + single copy + Favorites + History", yes, no],
  ["Instant browser-side rolls with no repeats", yes, "Frequent duplicates"],
];

export default function WitchNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Witch Name Generator"
      heading={["Witch Name", "Generator"]}
      intro="Generate gothic, green, celestial, cozy, sea, and folklore witch names — each paired with a familiar, magical specialty, one-tap copy, and saved favorites."
      description={DESCRIPTION}
      updated="2026-12-13"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>witch name generator</strong> rolls unique full witch names across 6 coven styles (Gothic, Green &amp; Herbal,
          Celestial, Cozy, Sea &amp; Storm, and Folklore) with gender filters. Generate 1, 5, or 10 names at once—each with a familiar and
          craft specialty—plus one-click copy and a favorites list.
        </>
      }
      related={[
        { href: "/demon-name-generator", label: "Demon name generator" },
        { href: "/wizard-name-generator", label: "Wizard name generator" },
        { href: "/vampire-name-generator", label: "Vampire name generator" },
        { href: "/village-name-generator", label: "Village name generator" },
        { href: "/town-name-generator", label: "Town name generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
      ]}
      content={
        <>
          <SectionTitle>Six witch covens &amp; sample names</SectionTitle>
          <p>
            Pick a single coven to build a cohesive family or circle of witches, or leave all six styles on to discover unexpected
            combinations for your story or tabletop campaign.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15">
                  <th className="py-2 pr-3">Coven style</th>
                  <th className="py-2 pr-3">Sample witch names</th>
                </tr>
              </thead>
              <tbody>
                {STYLE_SAMPLES.map(({ style, samples }) => (
                  <tr key={style.id} className="border-b border-white/10 align-top">
                    <td className="py-2 pr-3 font-medium whitespace-nowrap">{style.label}</td>
                    <td className="py-2 pr-3">{samples.join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How this witch name generator compares</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15">
                  <th className="py-2 pr-3">Feature</th>
                  <th className="py-2 pr-3">RandomTopics</th>
                  <th className="py-2 pr-3">Typical generators</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([feat, us, them]) => (
                  <tr key={feat} className="border-b border-white/10 align-top">
                    <td className="py-2 pr-3">{feat}</td>
                    <td className="py-2 pr-3">{us}</td>
                    <td className="py-2 pr-3">{them}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>More magic &amp; worldbuilding generators</SectionTitle>
          <p>
            Naming a rival tower mage? Try the{" "}
            <Link prefetch={false} href="/wizard-name-generator" className={linkClass}>
              wizard name generator
            </Link>
            . Need a haunted hamlet or gothic town for your coven to watch over? Open the{" "}
            <Link prefetch={false} href="/village-name-generator" className={linkClass}>
              village name generator
            </Link>{" "}
            or{" "}
            <Link prefetch={false} href="/town-name-generator" className={linkClass}>
              town name generator
            </Link>
            .
          </p>
        </>
      }
    >
      <NameClusterGenerator mode="witch" />
    </GeneratorPageShell>
  );
}

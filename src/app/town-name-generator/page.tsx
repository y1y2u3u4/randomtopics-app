import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import NameClusterGenerator from "@/components/generators/NameClusterGenerator";
import { TOWN_STYLES, generateTownNames } from "@/lib/generators/townNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/town-name-generator";
const TITLE = "Town Name Generator: Fantasy, Cozy & Medieval Towns";
const DESCRIPTION =
  "Free town name generator with fantasy, medieval, cozy, coastal, gothic & modern styles. Generate 1–10 town names with story hooks & one-tap copy.";

const SOCIAL = generatorSocial({
  card: "dnd-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Town Name Generator — fantasy, cozy, medieval, coastal, gothic and modern town names",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "town name generator",
    "fantasy town name generator",
    "random town name generator",
    "small town name generator",
    "medieval town names",
    "cozy town names",
    "coastal town name generator",
    "dnd town name generator",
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

const STYLE_SAMPLES = TOWN_STYLES.map((style) => ({
  style,
  samples: generateTownNames([style.id], 3, 400 + style.id.length * 17).map((item) => item.name),
}));

const FAQ = [
  {
    question: "How does this town name generator work?",
    answer:
      "Each town name pairs a place-root and ending from the same naming tradition — such as Silver + brook for fantasy, Kings + bridge for medieval, or Honey + creek for cozy — then adds a town tier, realistic population, and one-line story hook.",
  },
  {
    question: "Can I generate fantasy, cozy, and modern town names on one page?",
    answer:
      "Yes. Pick any combination of the six style filters — Fantasy, Medieval, Cozy, Coastal, Gothic, and Modern — and generate 1, 5, or 10 unique town names at a time with zero repeats in your session.",
  },
  {
    question: "Can I use these town names for D&D, novels, or games like Stardew Valley?",
    answer:
      "Yes. Every generated town name is free to use in tabletop RPG campaigns, fiction, cozy farm sims, Animal Crossing islands, and worldbuilding maps with no sign-up or attribution required.",
  },
  {
    question: "What makes a memorable fictional town name?",
    answer:
      "Great town names hint at geography or history in two or three syllables — a river crossing (-ford, -bridge), a harbor (-port, -cove), or a local crop (Applewood, Barleybrook). Sticking to one style per region makes a map feel cohesive.",
  },
  {
    question: "How do I save my favorite town names while re-rolling?",
    answer:
      "Tap Save on any row to add it to your Saved Favorites tray, then keep rolling new batches. You can copy individual names, the full batch, or your entire favorites list in one click.",
  },
];

const yes = <span className="text-[var(--neon-cyan)]">Yes</span>;
const no = <span className="text-[var(--text-muted)]">No</span>;
const COMPARE: [string, React.ReactNode, React.ReactNode][] = [
  ["6 distinct town styles (Fantasy, Medieval, Cozy, Coastal, Gothic, Modern)", yes, "1–2 generic styles"],
  ["Batch selector: 1, 5, or 10 town names per click", yes, "Fixed list"],
  ["Population tier & one-line story hook for every town", yes, no],
  ["One-click single copy + Favorites tray + Roll history", yes, no],
  ["No-repeat session pool & instant browser-side generation", yes, "Frequent repeats"],
];

export default function TownNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Town Name Generator"
      heading={["Town Name", "Generator"]}
      intro="Generate authentic fantasy, medieval, cozy, coastal, gothic, and modern town names — each with a population tier, story hook, one-tap copy, and favorites tray."
      description={DESCRIPTION}
      updated="2026-12-13"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>town name generator</strong> creates instant, non-repeating town names across 6 styles (Fantasy, Medieval, Cozy,
          Coastal, Gothic, and Modern) in batches of 1, 5, or 10. Every result includes a realistic population and a one-line story hook,
          plus one-click copy, saved favorites, and roll history.
        </>
      }
      related={[
        { href: "/fantasy-city-name-generator", label: "Fantasy city name generator" },
        { href: "/village-name-generator", label: "Village name generator" },
        { href: "/city-name-generator", label: "City name generator" },
        { href: "/witch-name-generator", label: "Witch name generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
      ]}
      content={
        <>
          <SectionTitle>Town name styles &amp; real examples</SectionTitle>
          <p>
            Whether you are sketching a D&amp;D regional map, naming a cozy autumn setting for a novel, or starting a new simulation game,
            matching the town name to the terrain makes your world feel lived-in immediately.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Example town names</th>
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

          <SectionTitle>How this town name generator compares</SectionTitle>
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

          <SectionTitle>Build out the rest of your map</SectionTitle>
          <p>
            Need smaller rural hamlets around your market town? Try the{" "}
            <Link prefetch={false} href="/village-name-generator" className={linkClass}>
              village name generator
            </Link>
            . Scaling up to regional capitals? Use the{" "}
            <Link prefetch={false} href="/city-name-generator" className={linkClass}>
              city name generator
            </Link>
            , or populate your town with local folklore using the{" "}
            <Link prefetch={false} href="/witch-name-generator" className={linkClass}>
              witch name generator
            </Link>
            .
          </p>
        </>
      }
    >
      <NameClusterGenerator mode="town" />
    </GeneratorPageShell>
  );
}

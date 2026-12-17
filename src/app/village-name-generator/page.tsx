import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import NameClusterGenerator from "@/components/generators/NameClusterGenerator";
import { VILLAGE_STYLES, generateVillageNames } from "@/lib/generators/villageNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/village-name-generator";
const TITLE = "Village Name Generator: Fantasy, Cozy & Rustic Names";
const DESCRIPTION =
  "Generate fantasy, cozy, medieval, coastal, alpine & haunted village names in one click. Batch 1–10 names with population, landmarks & favorites.";

const SOCIAL = generatorSocial({
  card: "dnd-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Village Name Generator — fantasy, cozy, medieval, coastal, alpine and haunted village names",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "village name generator",
    "fantasy village name generator",
    "medieval village name generator",
    "cozy village names",
    "random village name generator",
    "dnd village names",
    "hamlet name generator",
    "minecraft village names",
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

const STYLE_SAMPLES = VILLAGE_STYLES.map((style) => ({
  style,
  samples: generateVillageNames([style.id], 3, 500 + style.id.length * 19).map((item) => item.name),
}));

const FAQ = [
  {
    question: "How is a village name different from a town or city name?",
    answer:
      "Village names usually sound smaller, older, and tied to a single feature of the land — a hollow, brook, mill, thatch roof, or sheepfold (-wick, -croft, -dell, -thorpe). Every result here also carries a realistic hamlet or village population (45–650) and a local landmark.",
  },
  {
    question: "Which styles are included in this village name generator?",
    answer:
      "You can mix and match six styles: Cozy & Rustic, Fantasy, Medieval, Coastal (fishing coves), Alpine (mountain valleys), and Haunted (misty gothic hamlets).",
  },
  {
    question: "Can I use these names for D&D, Minecraft, or fantasy novels?",
    answer:
      "Yes. All generated village names and landmark hooks are completely free for tabletop RPGs, Minecraft worlds, Stardew-style games, and fiction with no sign-up required.",
  },
  {
    question: "How do I generate multiple village names at once?",
    answer:
      "Use the Count selector (1, 5, or 10) above the results to generate a single standout village or a full regional cluster of 10 non-repeating village names in one click.",
  },
  {
    question: "Can I bookmark favorite village names while rolling?",
    answer:
      "Yes. Click Save on any village you like to keep it in your Saved Favorites tray while you roll more names, then copy the entire list with one tap.",
  },
];

const yes = <span className="text-[var(--neon-cyan)]">Yes</span>;
const no = <span className="text-[var(--text-muted)]">No</span>;
const COMPARE: [string, React.ReactNode, React.ReactNode][] = [
  ["6 rural styles: Cozy, Fantasy, Medieval, Coastal, Alpine & Haunted", yes, "Generic city list"],
  ["Realistic village population (45–650) + local landmark hook", yes, no],
  ["1 / 5 / 10 batch rolling with zero session repeats", yes, "Fixed output"],
  ["Single-row one-click Copy + Favorites tray + History", yes, no],
  ["100% browser-side, instant & free with no login", yes, "Often rate-limited"],
];

export default function VillageNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Village Name Generator"
      heading={["Village Name", "Generator"]}
      intro="Roll rustic, fantasy, medieval, coastal, alpine, and haunted village names — complete with hamlet populations, memorable landmarks, one-tap copy, and favorites."
      description={DESCRIPTION}
      updated="2026-12-13"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>village name generator</strong> creates non-repeating hamlet and village names across 6 styles (Cozy, Fantasy,
          Medieval, Coastal, Alpine, and Haunted) in batches of 1, 5, or 10. Every name comes with a village-scale population, a signature
          landmark hook, one-click copy, and a favorites tray.
        </>
      }
      related={[
        { href: "/fantasy-city-name-generator", label: "Fantasy city name generator" },
        { href: "/town-name-generator", label: "Town name generator" },
        { href: "/city-name-generator", label: "City name generator" },
        { href: "/witch-name-generator", label: "Witch name generator" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/dnd-name-generator", label: "D&D name generator" },
      ]}
      content={
        <>
          <SectionTitle>Village styles &amp; sample names</SectionTitle>
          <p>
            A good starting village anchors the opening chapter of a campaign or novel. Choose one style to keep a valley linguistically
            consistent, or combine two styles for a frontier region.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Sample village names</th>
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

          <SectionTitle>How this village name generator compares</SectionTitle>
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

          <SectionTitle>Expand your world beyond the village</SectionTitle>
          <p>
            Need a bigger market hub down the road? Open the{" "}
            <Link prefetch={false} href="/town-name-generator" className={linkClass}>
              town name generator
            </Link>{" "}
            or{" "}
            <Link prefetch={false} href="/city-name-generator" className={linkClass}>
              city name generator
            </Link>
            . Adding a mysterious cottage on the edge of the woods? Try the{" "}
            <Link prefetch={false} href="/witch-name-generator" className={linkClass}>
              witch name generator
            </Link>
            .
          </p>
        </>
      }
    >
      <NameClusterGenerator mode="village" />
    </GeneratorPageShell>
  );
}

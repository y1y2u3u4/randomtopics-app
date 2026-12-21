/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomBirdGenerator from "@/components/generators/RandomBirdGenerator";
import {
  BIRD_CATEGORIES,
  BIRD_HABITATS,
  getRandomBirdTotalCount,
} from "@/data/randomBirds";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-bird-generator";
const UPDATED = "2026-12-21";
const TITLE = "Random Bird Generator — 120 Species, Habitats & Fun Facts";
const DESCRIPTION =
  "Free random bird generator with 120 curated species, habitats, plumage colors, wingspans & fun facts. Filter by category or habitat, copy & save favorites.";

const SOCIAL = generatorSocial({
  card: "random-word-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random Bird Generator featuring 120 bird species across 6 categories and 7 habitats with plumage, wingspan, fun facts, and favorites",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random bird generator",
    "random bird species generator",
    "bird generator",
    "random birds to draw",
    "bird facts generator",
    "random bird picker",
    "bird species finder",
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

const TOTAL_BIRDS = getRandomBirdTotalCount();

const FAQ = [
  {
    question: "How does this random bird generator work?",
    answer: `Pick a bird category (such as Songbirds, Raptors, Waterbirds, Tropical, Owls & Night Birds, or Flightless & Ground), optionally filter by habitat, choose 1 to 12 birds, and click Generate Random Birds. Every draw pulls from ${TOTAL_BIRDS} curated real species with scientific names, plumage, wingspan, and behavior facts.`,
  },
  {
    question: "How many bird species are included?",
    answer: `The generator currently includes ${TOTAL_BIRDS} curated real-world bird species—20 in each of the 6 categories across 7 major habitats (${BIRD_HABITATS.join(", ")}).`,
  },
  {
    question: "Can I generate multiple birds without repeats?",
    answer:
      "Yes. Choose 1, 3, 6, 9, or 12 birds in the How Many Birds dropdown and keep No repeats checked so every card in your batch is unique until the filtered pool resets.",
  },
  {
    question: "Is this random bird generator good for drawing or writing prompts?",
    answer:
      "Yes. Artists love the plumage color notes, size tags, and wingspans for quick sketchbook studies or character inspiration. Writers and RPG creators use the habitat and quirky habit facts to design fantasy creatures and familiars.",
  },
  {
    question: "Does this bird generator use AI?",
    answer:
      "No. Everything runs 100% client-side in your browser from a curated dataset of real bird species—instant results, no login, and no wait times.",
  },
  {
    question: "Can I save and copy my favorite birds?",
    answer:
      "Yes. Click Save ☆ on any card to build a local shortlist stored in your browser, or use Copy and Copy All to grab species names, scientific names, plumage, wingspan, and facts in one click.",
  },
];

const CATEGORY_GUIDE = [
  {
    category: "Songbirds",
    bestFor: "Vibrant color studies, backyard birding & melodic lore",
    sample: "Northern Cardinal, Superb Fairywren, Painted Bunting",
  },
  {
    category: "Raptors",
    bestFor: "Dramatic silhouettes, speed stats & heroic mascots",
    sample: "Peregrine Falcon, Harpy Eagle, Secretarybird",
  },
  {
    category: "Waterbirds",
    bestFor: "Graceful poses, coastal scenes & striking beaks",
    sample: "Atlantic Puffin, Mandarin Duck, Shoebill",
  },
  {
    category: "Tropical",
    bestFor: "Bold color palettes, illustration warm-ups & exotic facts",
    sample: "Scarlet Macaw, Resplendent Quetzal, Toco Toucan",
  },
  {
    category: "Owls & Night Birds",
    bestFor: "Fantasy familiars, spooky storytelling & camouflage",
    sample: "Snowy Owl, Tawny Frogmouth, Kakapo",
  },
  {
    category: "Flightless & Ground",
    bestFor: "Quirky trivia, unusual adaptations & kids' quizzes",
    sample: "Emperor Penguin, Brown Kiwi, Southern Cassowary",
  },
];

export default function RandomBirdGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Random Bird Generator"
      heading={["Random Bird", "Generator"]}
      intro={`Roll 1 to 12 real bird species in one click from ${TOTAL_BIRDS} curated birds across ${BIRD_CATEGORIES.join(", ")} — with habitat, plumage colors, wingspan, quirky habits, copy & saved favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>random bird generator</strong> draws 1–12 real bird species per click
          from <strong>{TOTAL_BIRDS} curated birds</strong> across 6 categories and 7 habitats,
          complete with scientific names, plumage colors, wingspan, fun habits, one-click copy, and
          saved favorites.
        </>
      }
      related={[
        { href: "/random-animal-generator", label: "Random animal generator" },
        { href: "/random-thing-generator", label: "Random thing generator" },
        { href: "/art-prompt-generator", label: "Art prompt generator" },
        { href: "/random-object-generator", label: "Random object generator" },
        { href: "/podcast-name-generator", label: "Podcast name generator" },
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>6 bird categories compared</SectionTitle>
          <p>
            Whether you are practicing wildlife illustration, hosting a trivia round, or hunting for
            a unique D&amp;D animal companion, each category brings a distinct silhouette and color
            palette:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-bird-categories-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Best Used For</th>
                  <th className="py-2">Sample Species</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CATEGORY_GUIDE.map((row) => (
                  <tr key={row.category}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.category}
                    </td>
                    <td className="py-2 pr-3">{row.bestFor}</td>
                    <td className="py-2">{row.sample}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>3 fun ways to use a random bird generator</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>10-Minute Color Palette Study:</strong> Draw one <strong>Tropical</strong> or{" "}
              <strong>Songbird</strong> species and paint a character or poster using only its
              plumage colors.
            </li>
            <li>
              <strong>Classroom &amp; Family Trivia:</strong> Read the habitat, wingspan, and quirky
              habit aloud and see who can guess the species first.
            </li>
            <li>
              <strong>Creature &amp; Mascot Design:</strong> Roll two birds from different habitats
              and blend their traits into a fresh mascot, logo, or fantasy familiar.
            </li>
          </ul>

          <SectionTitle>Explore more randomizers</SectionTitle>
          <p>
            Want more wildlife, drawing sparks, or creative lists? Try our{" "}
            <a href="/random-animal-generator" className={linkClass}>
              random animal generator
            </a>
            ,{" "}
            <a href="/random-thing-generator" className={linkClass}>
              random thing generator
            </a>
            ,{" "}
            <a href="/art-prompt-generator" className={linkClass}>
              art prompt generator
            </a>
            ,{" "}
            <a href="/random-object-generator" className={linkClass}>
              random object generator
            </a>
            , or head back to the{" "}
            <a href="/" className={linkClass}>
              Random Topic Generator
            </a>
            .
          </p>
        </>
      }
    >
      <RandomBirdGenerator />
    </GeneratorPageShell>
  );
}

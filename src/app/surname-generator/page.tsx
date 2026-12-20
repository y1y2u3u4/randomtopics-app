/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import SurnameGenerator from "@/components/generators/SurnameGenerator";
import {
  SURNAME_CATALOG,
  SURNAME_ORIGINS,
  SURNAME_RARITIES,
} from "@/data/surnameCatalog";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/surname-generator";
const UPDATED = "2026-12-15";
const TITLE = "Surname Generator — Random Last Names by Origin & Rarity";
const DESCRIPTION =
  "Free surname generator with 260+ real family names from 12 origins. Filter by origin, A–Z letter & Common or Rare tier, copy & save favorites. No signup.";

const SOCIAL = generatorSocial({
  card: "last-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Surname generator with 12 global origins, A-Z letter filter, common/uncommon/rare tiers, meanings, and saved favorites",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "surname generator",
    "random surname generator",
    "rare surname generator",
    "family name generator",
    "surnames by origin",
    "surnames with meanings",
    "character surname generator",
    "last name ideas",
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
    question: "How does this surname generator work?",
    answer:
      "Pick an origin (12 global regions from English and French to Nordic, Slavic, East Asian, and South Asian), optionally narrow by starting letter (A–Z) and rarity tier (Common, Uncommon, or Rare), choose 1 to 20 surnames per batch, and press Generate. Every card displays the family name's heritage, etymology type, and meaning, with instant copy and browser-saved favorites.",
  },
  {
    question: "What is the difference between Common, Uncommon, and Rare surnames?",
    answer:
      "Common surnames are everyday household names (such as Bennett, Garcia, Mueller, Kim, or Patel) that ground realistic modern casts. Uncommon surnames feel distinct without sounding invented (such as Blackwood, Delacroix, Forsberg, or Bellini). Rare surnames (such as Ashworth, Archambault, Urquhart, or Hoshino) give lead characters, nobles, and mystery protagonists immediate memorability.",
  },
  {
    question: "Can I generate surnames starting with a specific letter A–Z?",
    answer:
      "Yes. Use the Starting Letter dropdown to filter across every letter from A to Z—ideal when matching alliterative character names, balancing a novel's cast roster so characters do not share initials, or naming alphabetical families.",
  },
  {
    question: "Are all surnames in this generator real family names?",
    answer:
      "Yes. Every surname in the catalog is an authentic historical or contemporary family name paired with its recognized linguistic origin and meaning, covering occupational, topographic, patronymic, descriptive, and noble traditions.",
  },
  {
    question: "How do I save and export my favorite surnames?",
    answer:
      "Click Save on any surname card to pin it to the Saved Surnames shortlist below the generator. Your picks stay stored locally in your browser across page visits, and you can copy the entire shortlist (with origins and meanings) in one click.",
  },
  {
    question: "Is this surname generator free with no sign-up?",
    answer:
      "Yes. It runs 100% locally in your browser with instant generation, no-repeat pool tracking, zero AI latency, and no account required.",
  },
];

const ORIGIN_PREVIEW = SURNAME_ORIGINS.map((origin) => {
  const pool = SURNAME_CATALOG.filter((s) => s.origin === origin);
  const common = pool.find((s) => s.rarity === "Common")?.surname ?? pool[0]?.surname ?? "";
  const uncommon = pool.find((s) => s.rarity === "Uncommon")?.surname ?? pool[1]?.surname ?? "";
  const rare = pool.find((s) => s.rarity === "Rare")?.surname ?? pool[pool.length - 1]?.surname ?? "";
  return { origin, count: pool.length, common, uncommon, rare };
});

export default function SurnameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Surname Generator"
      heading={["Surname", "Generator"]}
      intro={`Explore ${SURNAME_CATALOG.length}+ authentic global surnames across ${SURNAME_ORIGINS.length} cultural origins. Filter by Origin, starting letter A–Z, and ${SURNAME_RARITIES.join(" / ")} rarity tiers, generate up to 20 at once, copy in one click, and save your favorites.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free surname generator lets you roll 1–20 authentic family names per click from{" "}
          {SURNAME_CATALOG.length}+ real surnames across {SURNAME_ORIGINS.length} origins, filtered by
          region, A–Z starting letter, and Common, Uncommon, or Rare frequency tiers. Every result shows
          its etymology and meaning with one-click copy and browser-saved favorites — no sign-up required.
        </>
      }
      related={[
        { href: "/italian-name-generator", label: "Italian name generator" },
        { href: "/middle-name-generator", label: "Middle name generator" },
        { href: "/last-name-generator", label: "Last name generator" },
        { href: "/french-name-generator", label: "French name generator" },
        { href: "/roman-name-generator", label: "Roman name generator" },
        { href: "/random-name-generator", label: "Random full name generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/english-name-generator", label: "English name generator" },
        { href: "/german-name-generator", label: "German name generator" },
        { href: "/fake-name-generator", label: "Fake name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Five ways real surnames were born</SectionTitle>
          <p>
            Almost every family name in the world grew out of one of five historical naming habits. Knowing which
            tradition a surname comes from helps writers, RPG gamemasters, and worldbuilders match a character&apos;s
            last name to their background without leaning on clichés:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Occupational:</strong> Trades passed across generations—<em>Fletcher</em> (arrow maker),{" "}
              <em>Mercier</em> (silk merchant), <em>Kowalski</em> (blacksmith), or <em>Haddad</em> (ironworker).
            </li>
            <li>
              <strong>Topographic:</strong> Landmarks near a family&apos;s homestead—<em>Ashworth</em> (ash-tree farm),{" "}
              <em>Lindqvist</em> (linden twig), <em>Yamamoto</em> (base of the mountain), or <em>Fontaine</em> (spring).
            </li>
            <li>
              <strong>Patronymic:</strong> Ancestral lineage—<em>O&apos;Connor</em>, <em>Fernandez</em>,{" "}
              <em>Johansen</em>, or <em>Dimitriou</em>.
            </li>
            <li>
              <strong>Descriptive:</strong> Physical or personality nicknames—<em>Rossi</em> (red-haired),{" "}
              <em>Novak</em> (newcomer), <em>Sokolov</em> (falcon), or <em>Sterling</em>.
            </li>
            <li>
              <strong>Noble &amp; Estate:</strong> Titles and manor holdings—<em>Beaumont</em>, <em>Sinclair</em>,{" "}
              <em>Orsini</em>, or <em>Salazar</em>.
            </li>
          </ul>

          <SectionTitle>Common, Uncommon &amp; Rare surnames across 12 origins</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-surname-origin-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Origin</th>
                  <th className="py-2 pr-3">Common</th>
                  <th className="py-2 pr-3">Uncommon</th>
                  <th className="py-2">Rare</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {ORIGIN_PREVIEW.map((row) => (
                  <tr key={row.origin}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.origin}
                    </td>
                    <td className="py-2 pr-3">{row.common}</td>
                    <td className="py-2 pr-3">{row.uncommon}</td>
                    <td className="py-2">{row.rare}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Pair your surname with a full character identity</SectionTitle>
          <p>
            Need a matching given name? Pair your shortlisted family names with our{" "}
            <a href="/french-name-generator" className={linkClass}>
              French name generator
            </a>
            ,{" "}
            <a href="/english-name-generator" className={linkClass}>
              English name generator
            </a>
            , or{" "}
            <a href="/german-name-generator" className={linkClass}>
              German name generator
            </a>
            . Want instant first-and-last combos or multi-origin rosters? Try the{" "}
            <a href="/random-name-generator" className={linkClass}>
              random name generator
            </a>
            ,{" "}
            <a href="/last-name-generator" className={linkClass}>
              last name generator
            </a>
            , or{" "}
            <a href="/character-name-generator" className={linkClass}>
              character name generator
            </a>
            .
          </p>
        </>
      }
    >
      <SurnameGenerator />
    </GeneratorPageShell>
  );
}

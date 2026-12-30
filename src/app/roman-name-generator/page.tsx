/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RomanNameGenerator from "@/components/generators/RomanNameGenerator";
import {
  ROMAN_COGNOMINA,
  ROMAN_GLADIATORS,
  ROMAN_NOMINA,
  ROMAN_PRAENOMINA,
  getRomanPoolSize,
} from "@/data/romanNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/roman-name-generator";
const UPDATED = "2026-12-16";
const TITLE = "Roman Name Generator — Authentic Latin Tria Nomina & Lore";
const DESCRIPTION =
  "Free historically researched Roman name generator with authentic Tria Nomina (Praenomen, Nomen, Cognomen) for Male, Female, Senator, Gladiator & Imperial.";

const SOCIAL = generatorSocial({
  card: "viking-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Historically researched Roman name generator with authentic Tria Nomina (Praenomen, Nomen, Cognomen) for Male, Female, Senator, Gladiator, and Imperial characters with Latin meanings",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "roman name generator",
    "ancient roman name generator",
    "latin name generator",
    "tria nomina generator",
    "roman gladiator name generator",
    "roman senator name generator",
    "roman female name generator",
    "roman emperor name generator",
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

const TOTAL_COMBOS = getRomanPoolSize("all");

const FAQ = [
  {
    question: "What is the Roman Tria Nomina naming system?",
    answer:
      "Classical Roman male citizens used three names—the Tria Nomina: a Praenomen (personal given name like Marcus or Gaius, often abbreviated M. or C. in stone inscriptions), a Nomen Gentilicium (hereditary clan or gens name like Julius, Cornelius, or Aurelius), and a Cognomen (family branch or personal epithet like Maximus, Severus, or Scipio).",
  },
  {
    question: "How were ancient Roman women named?",
    answer:
      "During the Republic and early Empire, Roman women did not typically use a masculine praenomen. Instead, a daughter received the feminine form of her father's clan nomen—for example, a daughter of gens Cornelia was named Cornelia—often followed by a feminine cognomen or birth-order identifier such as Sabina, Maxima, Prisca, or Secunda.",
  },
  {
    question: "How do Senatorial and Imperial Roman names differ from citizen names?",
    answer:
      "Senatorial names highlight Rome's ancient patrician and consular gentes (such as Cornelii, Valerii, Fabii, and Claudii) paired with classic senatorial cognomina like Scipio, Cato, or Pulcher. Imperial names pair major dynastic gentes (Julius, Claudius, Flavius, Ulpius, Aelius, Aurelius, Septimius) with imperial honorific titles such as Augustus, Germanicus, Dacicus, or Invictus.",
  },
  {
    question: "Are the Gladiator names based on real historical inscriptions?",
    answer:
      "Yes. Real Roman gladiators fought under punchy single stage-names (nomina de guerre) rather than citizen Tria Nomina—including documented historical fighters such as Flamma, Spiculus, Priscus, Verus, and Celadus—paired with their authentic arena class like Murmillo, Secutor, Thraex, or Retiarius.",
  },
  {
    question: "Why is Gaius abbreviated 'C.' and Gnaeus abbreviated 'Cn.'?",
    answer:
      "The Latin alphabet originally used the letter C for both the /k/ and /g/ sounds before G was introduced in the 3rd century BCE. Roman stonecutters and legal scribes preserved the archaic abbreviations C. for Gaius and Cn. for Gnaeus for centuries.",
  },
  {
    question: "Can I use these Roman names for historical fiction, Latin class, or RPGs?",
    answer:
      "Yes. Every card breaks down the exact Praenomen, Nomen, and Cognomen with literal Latin meanings and clan history—making it fast to cast authentic senators, legionaries, matrons, or arena champions and save your shortlist locally in your browser.",
  },
];

const TRIA_NOMINA_TABLE = [
  {
    element: "Praenomen",
    role: "Personal given name (abbreviated in inscriptions)",
    samples: "Marcus (M.), Gaius (C.), Lucius (L.), Publius (P.), Quintus (Q.)",
    count: `${ROMAN_PRAENOMINA.length} attested`,
  },
  {
    element: "Nomen (Gens)",
    role: "Hereditary clan name (-ius male / -ia female)",
    samples: "Julius / Julia, Cornelius / Cornelia, Aurelius / Aurelia, Flavius / Flavia",
    count: `${ROMAN_NOMINA.length} historic gentes`,
  },
  {
    element: "Cognomen",
    role: "Branch surname, trait, or victory honorific",
    samples: "Maximus, Severus, Scipio, Sabina, Augustus, Germanicus",
    count: `${ROMAN_COGNOMINA.length} attested`,
  },
  {
    element: "Gladiator Stage Name",
    role: "Single arena epithet + combat class",
    samples: "Flamma (Secutor), Priscus (Murmillo), Fulgur (Retiarius)",
    count: `${ROMAN_GLADIATORS.length} arena fighters`,
  },
];

export default function RomanNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Roman Name Generator"
      heading={["Roman Name", "Generator"]}
      intro={`Generate historically researched ancient Roman names from ${TOTAL_COMBOS.toLocaleString("en-US")} authentic Tria Nomina combinations (Praenomen + Nomen + Cognomen) across Male, Female, Senator, Gladiator & Imperial roles — complete with Latin meanings and historical context.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This historically researched <strong>Roman name generator</strong> builds authentic Latin
          names following classical <em>Tria Nomina</em> rules (Praenomen, Nomen, Cognomen) across
          five roles—Male citizens, Female matrons (feminine <em>gens</em> + cognomen), Senators,
          Gladiators (with arena fighting classes), and Imperial dynasties. Every card includes
          literal Latin etymologies, epigraphic abbreviations, and historical clan context.
        </>
      }
      related={[
        { href: "/greek-name-generator", label: "Greek name generator" },
        { href: "/medieval-name-generator", label: "Medieval name generator" },
        { href: "/italian-name-generator", label: "Italian name generator" },
        { href: "/viking-name-generator", label: "Viking name generator" },
        { href: "/god-name-generator", label: "God name generator" },
        { href: "/french-name-generator", label: "French name generator" },
        { href: "/german-name-generator", label: "German name generator" },
        { href: "/surname-generator", label: "Surname generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/star-wars-name-generator", label: "Star Wars name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Anatomy of an authentic Roman name (Tria Nomina)</SectionTitle>
          <p>
            In ancient Rome, a person&apos;s name immediately revealed their gender, legal
            citizenship, ancestral clan (<em>gens</em>), and often their family&apos;s military or
            political prestige. Rather than inventing pseudo-Latin syllables, this generator combines
            attested Republican and Imperial praenomina, patrician and plebeian clan names, and
            genuine Latin cognomina:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-roman-anatomy-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Name Element</th>
                  <th className="py-2 pr-3">Historical Role</th>
                  <th className="py-2 pr-3">Examples</th>
                  <th className="py-2">Bank</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {TRIA_NOMINA_TABLE.map((row) => (
                  <tr key={row.element}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.element}
                    </td>
                    <td className="py-2 pr-3">{row.role}</td>
                    <td className="py-2 pr-3">{row.samples}</td>
                    <td className="py-2 whitespace-nowrap">{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Classical Latin pronunciation tips</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Hard C and G:</strong> In Classical Latin, <em>C</em> is always hard like{" "}
              <em>k</em> (<em>Cicero</em> = KEE-keh-roh, <em>Caesar</em> = KYE-sahr) and{" "}
              <em>G</em> is always hard as in <em>Gaius</em>.
            </li>
            <li>
              <strong>Consonantal V and I:</strong> Classical <em>V</em> sounded like English{" "}
              <em>w</em> (<em>Valerius</em> = wah-LEH-ree-oos), and initial <em>I/J</em> before a
              vowel sounded like <em>y</em> (<em>Julius</em> = YOO-lee-oos).
            </li>
            <li>
              <strong>Diphthong AE:</strong> Pronounced like English <em>eye</em> (<em>Aemilius</em>{" "}
              = eye-MEE-lee-oos, <em>Aelia</em> = EYE-lee-ah).
            </li>
          </ul>

          <SectionTitle>Explore more historical &amp; mythological name generators</SectionTitle>
          <p>
            Populating an ancient or medieval world? Pair Roman patricians and gladiators with Old
            Norse raiders from our{" "}
            <a href="/viking-name-generator" className={linkClass}>
              Viking name generator
            </a>
            , craft mythic pantheons in the{" "}
            <a href="/god-name-generator" className={linkClass}>
              god name generator
            </a>
            , roll Romance and Germanic descendants in the{" "}
            <a href="/french-name-generator" className={linkClass}>
              French name generator
            </a>{" "}
            and{" "}
            <a href="/german-name-generator" className={linkClass}>
              German name generator
            </a>
            , or explore family lineages in the{" "}
            <a href="/surname-generator" className={linkClass}>
              surname generator
            </a>
            .
          </p>
        </>
      }
    >
      <RomanNameGenerator />
    </GeneratorPageShell>
  );
}

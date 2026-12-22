import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import HeadcanonGenerator from "@/components/generators/HeadcanonGenerator";
import GeneratorExamples from "@/components/generators/GeneratorExamples";
import { HEADCANONS, headcanonGenerator } from "@/lib/generators/headcanons";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/headcanon-generator";
// Old title (rollback, 2026-12-05, 54 chars): `Headcanon Generator — ${HEADCANONS.length} Headcanons for Any Character`
// Old title (rollback, 2026-12-11, 57 chars): `Character Headcanon Generator — ${HEADCANONS.length} Free Ideas (Any Name)`
// Old description (rollback, 2026-12-05, 147 chars): `Free headcanon generator with ${HEADCANONS.length} original character headcanons for OCs, ships & fandoms. Type any name across 6 moods — copy or reroll. No signup.`
// Old description (rollback, 2026-12-11, 151 chars): `Type any name to roll ${HEADCANONS.length} original character headcanons across 6 moods—wholesome, funny, angsty & more for OCs, ships & fandoms. Free, no signup.`
// Rollback 2026-12-22 (Item #1978 Wave-48):
// Old title (rollback, 2026-12-22, 55 chars): `Headcanon Generator: ${HEADCANONS.length} Free Character Ideas (Instant)`
// Old description (rollback, 2026-12-22, 153 chars): `Free instant headcanon generator with ${HEADCANONS.length} original character ideas across 6 moods for OCs, ships & fandoms. Type any name, copy 1–10. No signup.`
// Old title (rollback, 2026-12-22 Wave-46 #1987, 55 chars): `Headcanon Generator: Type Any Name (${HEADCANONS.length} Free, No Login)`
// Old description (rollback, 2026-12-22 Wave-46 #1987, 143 chars): `Free headcanon generator: type any name to roll 1–10 of ${HEADCANONS.length} original OC, ship & fandom headcanons across 6 moods. 1-click copy, free, no login.`
const TITLE = `Headcanon Generator: ${HEADCANONS.length} Free OC & Ship Ideas (Any Name)`;
const DESCRIPTION = `Free headcanon generator: enter any character name for 1–10 of ${HEADCANONS.length} original OC, ship & fandom headcanons in 6 moods. 1-click copy, no login.`;

const SOCIAL = generatorSocial({ card: "headcanon-generator", title: TITLE, description: DESCRIPTION, alt: "Headcanon Generator — headcanons for any character" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["headcanon generator", "head canon generator", "headcanons", "random headcanon generator", "oc headcanons", "character headcanon ideas", "found family headcanons", "ship headcanon generator", "character headcanon template"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const countByCat = (cat: string) => HEADCANONS.filter((h) => h.cat === cat).length;

const EXAMPLES = [
  { label: "Wholesome", results: headcanonGenerator.generate({ cat: ["wholesome"] }, 2, [], 71).results },
  { label: "Funny", results: headcanonGenerator.generate({ cat: ["funny"] }, 2, [], 72).results },
  { label: "Angsty-lite", results: headcanonGenerator.generate({ cat: ["angsty-lite"] }, 2, [], 74).results },
  { label: "Habits & quirks", results: headcanonGenerator.generate({ cat: ["habits"] }, 2, [], 75).results },
  { label: "Found family", results: headcanonGenerator.generate({ cat: ["relationships"] }, 2, [], 76).results },
  { label: "Modern AU", results: headcanonGenerator.generate({ cat: ["modern-au"] }, 2, [], 73).results },
];

const FAQ = [
  { question: "What is a headcanon?", answer: "A headcanon is a detail about a character that fans imagine and treat as true for themselves, even though the original story never says it, such as a favourite food, a nervous habit or what they do on weekends." },
  { question: "How do I use it for my own character?", answer: "Type your character's name in the box and every headcanon is rewritten with it. Leave the box empty and they read as 'Your character...' so you can copy them for anyone." },
  { question: "How many headcanons are there?", answer: `There are ${HEADCANONS.length} original headcanons in six categories: wholesome (${countByCat("wholesome")}), funny (${countByCat("funny")}), angsty-lite (${countByCat("angsty-lite")}), habits and quirks (${countByCat("habits")}), found family (${countByCat("relationships")}) and modern AU (${countByCat("modern-au")}).` },
  { question: "What does angsty-lite mean?", answer: "Soft sad: the emotional, rainy-day side of a character, such as keeping an old letter or hating goodbyes. It stays gentle and never graphic, so it suits all readers." },
  { question: "Can I use them for fanfiction or an OC?", answer: "Yes. They are written for this site and free to use as prompts, character sheet notes or social posts. Edit them to fit your story." },
  { question: "Is a head canon generator the same as a headcanon generator?", answer: "Yes — 'headcanon' and 'head canon' mean the exact same thing: an unofficial character detail you imagine for a story, OC or fandom. This head canon generator works with any character name (or blank) across six moods." },
  { question: "Can I generate ship or two-character headcanons?", answer: "Yes. Enter Character A's name and roll Found family or Wholesome prompts, then swap in Character B's name to compare how they contrast — or type a duo label like 'Alex & Sam' for shared moments. You can also map pairings on our ship dynamic template." },
  { question: "How do I use headcanons for D&D, TTRPG or OC character sheets?", answer: "A quick three-line character sheet formula is one Habits & quirks roll for everyday texture, one Wholesome or Found family roll for party bonds, and one Angsty-lite roll for a quiet flaw or backstory hook." },
  { question: "Can I combine multiple headcanon categories in one roll?", answer: "Yes. Tap two or more category chips to mix only the moods you want (for example Funny + Modern AU), or leave All selected to draw across all six categories in batches of 1, 3, 5 or 10." },
  { question: "Do they mention specific shows or books?", answer: "No. They are fandom-neutral, so they fit any character from any series or one you invented." },
  { question: "Is this headcanon generator free to use with any character name and no login?", answer: `Yes. Type any OC, ship, or fandom character name (or leave the box blank) to roll 1, 3, 5, or 10 original ideas from ${HEADCANONS.length} headcanons across 6 moods, with 1-click copy and no login or sign-up.` },
];

export default function HeadcanonGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Headcanon Generator"
      heading={["Headcanon Generator:", `${HEADCANONS.length} Free Character & OC Ideas`]}
      intro={`Type any character name (or leave blank) to roll 1–10 of ${HEADCANONS.length} original character headcanons across 6 moods — wholesome, funny, angsty-lite, habits, found family & modern AU. 1-click copy, free with no login.`}
      description={DESCRIPTION}
      updated="2026-12-22"
      faq={FAQ}
      inShort={
        <>
          Type any character name (or leave the box blank) to roll from {HEADCANONS.length} original headcanons across six moods — wholesome, funny,
          angsty-lite, habits &amp; quirks, found family and modern AU. Pick 1, 3, 5 or 10 results at once and copy one line or the full set for OCs,
          fanfiction, TTRPG sheets or fandom posts.
        </>
      }
      related={[
        { href: "/incorrect-quote-generator", label: "Incorrect quote generator" },
        { href: "/ship-dynamic-template", label: "Ship dynamic template" },
        { href: "/scenario-generator", label: "Random scenario generator" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/character-name-generator", label: "Character name generator" },
      ]}
      content={
        <>
          <SectionTitle>Headcanons that feel like a person, not a list</SectionTitle>
          <p>
            Good headcanons are small and specific: how a character takes their tea, who they call at night, what they do when they are
            nervous. This <strong>headcanon generator</strong> writes in that voice, so each result can drop straight into a character sheet,
            a fic or a fan post.
          </p>
          <SectionTitle>Six category templates explained</SectionTitle>
          <p>
            Every prompt in the pool is tagged by mood so you can match the tone of your story or combine multiple chips into a custom mix:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Wholesome ({countByCat("wholesome")} prompts)</strong> — quiet kindnesses, comfort rituals and the small ways a character looks out for people. Best for fluff drabbles, cosy OCs and softening a stoic character.</li>
            <li><strong>Funny ({countByCat("funny")} prompts)</strong> — harmless chaos, stubborn opinions and running gags. Best for group-chat banter, comedy beats and contrast against serious canon arcs.</li>
            <li><strong>Angsty-lite ({countByCat("angsty-lite")} prompts)</strong> — tender, rainy-day vulnerability that stays gentle and never graphic. Best for quiet backstory hooks, unresolved feelings and late-night conversations.</li>
            <li><strong>Habits &amp; quirks ({countByCat("habits")} prompts)</strong> — concrete daily routines, tells and odd preferences. Best for filling out OC bios, roleplay profiles and body-language details in prose.</li>
            <li><strong>Found family ({countByCat("relationships")} prompts)</strong> — how a character shows up for friends, rivals and chosen family. Best for ensemble casts, D&amp;D parties and ship dynamics.</li>
            <li><strong>Modern AU ({countByCat("modern-au")} prompts)</strong> — coffee-shop, college and everyday-life setups with phones, jobs and rent. Best for reimagining fantasy or sci-fi characters in a contemporary setting.</li>
          </ul>
          <SectionTitle>Three ready-to-use headcanon templates</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>3-Line OC Starter Template:</strong> select <em>Habits &amp; quirks</em> + <em>Wholesome</em> + <em>Angsty-lite</em>, draw 3, and paste them into a character sheet for an instant everyday trait, soft spot and flaw.</li>
            <li><strong>Ship &amp; Duo Contrast Template:</strong> run Character A and Character B separately with <em>Found family</em> + <em>Funny</em> turned on, then pick one pair of opposites to anchor a scene or fill out a{" "}
              <Link prefetch={false} href="/ship-dynamic-template" className={linkClass}>ship dynamic template</Link>.</li>
            <li><strong>Modern AU Snapshot Template:</strong> filter to <em>Modern AU</em> only, draw 5 prompts and stitch two of them into a 300-word coffee-shop or roommate drabble.</li>
          </ul>
          <SectionTitle>Scenario examples: where to use generated headcanons</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>OC profiles &amp; worldbuilding:</strong> flesh out a brand-new cast after rolling traits in the{" "}
              <Link prefetch={false} href="/random-character-generator" className={linkClass}>random character generator</Link> or picking names with the{" "}
              <Link prefetch={false} href="/character-name-generator" className={linkClass}>character name generator</Link>.</li>
            <li><strong>Fanfiction &amp; scene warm-ups:</strong> drop a character&apos;s name into the box, roll 5 prompts and pick the one that clashes with canon — then pair it with dialogue from the{" "}
              <Link prefetch={false} href="/incorrect-quote-generator" className={linkClass}>incorrect quote generator</Link> or a setup from the{" "}
              <Link prefetch={false} href="/scenario-generator" className={linkClass}>random scenario generator</Link>.</li>
            <li><strong>D&amp;D, TTRPG &amp; roleplay sessions:</strong> roll 1–3 prompts before Session 0 or a long-rest campfire scene so every party member has a memorable habit on day one.</li>
            <li><strong>Fandom threads &amp; art prompts:</strong> generate 10 lines for a favourite character, tap <em>Copy all</em>, and turn the best one into a sketch, Tumblr post or short TikTok slide.</li>
          </ul>
          <SectionTitle>Head canon generator for OCs, ships and fandoms</SectionTitle>
          <p>
            Whether you spell it <strong>headcanon generator</strong> or <strong>head canon generator</strong>, the tool works the same way:
            type a character name (or leave it blank), filter by vibe and roll fresh character details in one tap. Every prompt is written to
            feel specific rather than generic, so it fits original characters, roleplay profiles and fandom prompts alike.
          </p>
          <SectionTitle>Examples across all six categories</SectionTitle>
          <GeneratorExamples note={"Real output from the generator with no name entered:"} sets={EXAMPLES} />
        </>
      }
    >
      <HeadcanonGenerator />
    </GeneratorPageShell>
  );
}

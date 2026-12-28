/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import CatchphraseGenerator from "@/components/generators/CatchphraseGenerator";
import { CATCH_CATS, CATCH_TOTAL, catchGenerator } from "@/lib/generators/catchphrase";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import GeneratorExamples from "@/components/generators/GeneratorExamples";

const PATH = "/catchphrase-generator";
// Old title (rollback, 2026-12-28 Item #2333, 57 chars): `Catchphrase Generator: ${CATCH_TOTAL.toLocaleString("en-US")} Catchphrases in ${CATCH_CATS.length} Categories`
// Old desc  (rollback, 2026-12-28 Item #2333, 139 chars): `Free catchphrase generator with ${CATCH_TOTAL.toLocaleString("en-US")} original lines across ${CATCH_CATS.length} categories: hero, villain, sidekick, streamer, announcer, motto & brand slogan.`
const TITLE = `Catchphrase Generator: ${CATCH_TOTAL.toLocaleString("en-US")} Original Catchphrases (Free)`;
const DESCRIPTION = `Free catchphrase generator: roll 10 of ${CATCH_TOTAL.toLocaleString("en-US")} original lines in ${CATCH_CATS.length} styles (hero, villain, funny, streamer, motto & brand slogan). 1 click, no signup.`;

const SOCIAL = generatorSocial({ card: "character-name-generator", title: TITLE, description: DESCRIPTION, alt: "Catchphrase Generator — signature lines for characters, streamers and brands" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["catchphrase generator", "catchphrase ideas", "character catchphrase generator", "funny catchphrases", "streamer catchphrase", "hero catchphrases", "villain catchphrases", "slogan ideas", "invent catchphrases", "invent a catchphrase", "catchphrase maker", "make up a catchphrase"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

// Real output from the generator with fixed seeds.
const EXAMPLES = [
  { label: "Hero lines", results: catchGenerator.generate({ category: ["hero"] }, 3, [], 31).results },
  { label: "Streamer sign-offs", results: catchGenerator.generate({ category: ["streamer"] }, 3, [], 32).results },
  { label: "Villain lines", results: catchGenerator.generate({ category: ["villain"] }, 3, [], 33).results },
];

const FAQ = [
  {
    question: "What makes a good catchphrase?",
    answer:
      "A good catchphrase is short enough to say in one breath, fits the speaker's personality and is easy to repeat. It works best when the same words can show up in different situations. Test yours by saying it out loud: if it sounds natural coming from that character, streamer or brand, keep it.",
  },
  {
    question: "Who is this catchphrase generator for?",
    answer:
      "Writers and game masters who need a signature line for a hero or villain, streamers and YouTubers looking for a sign-off, sports and event hosts who want an announcer call, teams that need a motto, and small brands brainstorming a slogan. Each result tells you the kind of speaker it suits.",
  },
  {
    question: "Are these catchphrases original?",
    answer:
      "Yes. Every line is built from hand-written templates and word pools, not copied from films, shows or ads. That means you can adapt them freely, but also run a quick search before you print one on merchandise or register it as a trademark, since a short phrase can accidentally match an existing one.",
  },
  {
    question: "How many different catchphrases can it make?",
    answer:
      `There are ${CATCH_TOTAL.toLocaleString("en-US")} distinct lines across ${CATCH_CATS.length} categories. Each template has one or two slots that are filled from a pool, so the same structure produces many different lines, and generating again gives you ten new ones without repeats in the same session.`,
  },
  {
    question: "How do I invent a catchphrase?",
    answer:
      "Start with who says it and when: a hero before a fight, a streamer at the end of every stream, a shop on its sign. Generate ten lines in that category, keep the two that sound most like the speaker, then change one word to something only they would say, such as a nickname, a place or a running joke. Say it out loud three times; if it still sounds natural, you have your catchphrase.",
  },
  {
    question: "Is this the same as the party game Catch Phrase?",
    answer:
      "No. Catch Phrase is a word-guessing party game where you describe a word without saying it. This tool makes signature lines for characters, streamers and brands. If you are looking for party-game prompts to act out, the charades page has word lists made for that.",
  },
  {
    question: "How do I make a catchphrase my own?",
    answer:
      "Swap in words from your own world: a place, a nickname, an inside joke. Change the rhythm so it sounds like how you actually talk, and say it the same way every time. A catchphrase becomes memorable through repetition, not through clever wording alone.",
  },
];

export default function CatchphraseGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Catchphrase Generator"
      heading={["Catchphrase", "Generator"]}
      intro={`Generate original catchphrases for heroes, villains, streamers, announcers and brands, each with a note on who would say it. ${CATCH_TOTAL.toLocaleString("en-US")} lines, free, no sign-up.`}
      description={DESCRIPTION}
      updated="2026-12-28"
      compactHeroOnMobile
      faq={FAQ}
      inShort={
        <>
          A catchphrase generator creates a signature line a character, streamer, mascot or brand can repeat. This one writes original
          lines in seven categories (hero, villain, funny sidekick, streamer sign-off, sports announcer, personal motto, brand slogan)
          from hand-written templates, and every result says who would say it. It is free, shows 10 lines per click and needs no
          sign-up.
        </>
      }
      related={[
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/superhero-character-builder", label: "Superhero character builder" },
        { href: "/random-superpower-generator", label: "Random superpower generator" },
        { href: "/username-generator", label: "Username generator" },
        { href: "/nickname-generator", label: "Nickname generator" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/band-name-generator", label: "Band name generator" },
        { href: "/charades", label: "Charades word generator" },
      ]}
      content={
        <>
          <SectionTitle>Seven kinds of catchphrase</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Hero</strong> — steady, protective lines for the character who steps forward.</li>
            <li><strong>Villain</strong> — smug, theatrical lines for the monologue and the finale.</li>
            <li><strong>Funny sidekick</strong> — nervous, snack-loving, always-right-about-the-bad-feeling humor.</li>
            <li><strong>Streamer sign-off</strong> — greetings and goodbyes for a channel that wants a repeatable ending.</li>
            <li><strong>Sports announcer</strong> — big calls for a fast break, a last-second finish or a roaring crowd.</li>
            <li><strong>Personal motto</strong> — short rules to live by, for a bio, a desk card or a team wall.</li>
            <li><strong>Brand slogan</strong> — benefit-first taglines for a shop, app or service.</li>
          </ul>
          <SectionTitle>Invent catchphrases galore</SectionTitle>
          <p>
            Need to invent catchphrases in bulk, for a cast of characters, a game night or a brainstorm? Each click gives you 10 new lines,
            and you won&apos;t see a repeat in the same session, so ten clicks means a hundred catchphrases to choose from. Mix categories to
            give every character a different voice: a hero line for the lead, a villain line for the rival and a sidekick line for comic
            relief. Then make each one yours in three steps:
          </p>
          <ol className="list-decimal pl-5 space-y-1">
            <li><strong>Pick the speaker</strong> — choose the category that matches who will say it and when.</li>
            <li><strong>Shortlist</strong> — keep the lines you can say in one breath and would remember tomorrow.</li>
            <li><strong>Personalise</strong> — swap one word for a name, place or in-joke from your own story or channel.</li>
          </ol>
          <SectionTitle>How the lines are made</SectionTitle>
          <p>
            Each category has several templates written to sound like that kind of speaker. A template has a slot or two, and each slot
            draws from a short word pool picked so that every combination still reads naturally, for example <em>&quot;Hold the
            line. The old bridge is counting on us.&quot;</em> or <em>&quot;Real flavor, for real life.&quot;</em> Because the
            structure is fixed and the words change, you get hundreds of variations without gibberish.
          </p>
          <SectionTitle>Using a catchphrase well</SectionTitle>
          <p>
            Pick the version that sounds most like how the speaker already talks, then use it consistently. A streamer might say the
            same sign-off every night, a villain should deliver the line at the same dramatic moment, and a brand should print it in the
            same place. If you are building the character first, the{" "}
            <a href="/character-name-generator" className={linkClass}>character name generator</a>,{" "}
            <a href="/superhero-character-builder" className={linkClass}>superhero character builder</a> and{" "}
            <a href="/random-superpower-generator" className={linkClass}>random superpower generator</a> give you a name, profile and ability to build the
            voice around.
          </p>
          <SectionTitle>Streamer and online-handle ideas</SectionTitle>
          <p>
            Building a channel or band? Pair your sign-off with a handle from the{" "}
            <a href="/username-generator" className={linkClass}>username generator</a> or{" "}
            <a href="/band-name-generator" className={linkClass}>band name generator</a>. And if you were looking for
            the party game with a similar name, where you describe a word without saying it, the{" "}
            <a href="/charades" className={linkClass}>charades word generator</a> has prompts for that.
          </p>
          <SectionTitle>Examples</SectionTitle>
          <GeneratorExamples note="Real output for three categories:" sets={EXAMPLES} />
        </>
      }
    >
      <CatchphraseGenerator />
    </GeneratorPageShell>
  );
}

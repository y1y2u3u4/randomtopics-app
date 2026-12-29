/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import FaqSchema from "@/components/FaqSchema";
import YoMamaRandomizer from "@/components/YoMamaRandomizer";
import { YO_MAMA_JOKES, YO_MAMA_THEMES, YO_MAMA_SETUPS, YO_MAMA_ENDINGS } from "@/data/yoMama";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import KeepPlaying from "@/components/KeepPlaying";
import TryNext from "@/components/TryNext";
import TryOneMoreBar from "@/components/TryOneMoreBar";
import ToolSidebar, { TOOL_DESKTOP_SHELL_CLASS } from "@/components/ToolSidebar";

const path = "/yo-mama-randomizer";
// Old title (rollback, 2026-10-26): "Yo Mama Randomizer: 72 Clean Yo Mama Jokes + Joke Remixer"
// Old title/meta (rollback, 2026-11-03): `Yo Mama Randomizer & Generator: ${n} Clean Yo Mama Jokes + Joke Remixer` /
// `Free yo mama joke generator: one click for a clean yo mama joke, or remix original setups and absurd endings. ${n} written jokes, six themes, easy copying, no sign-up and no repeats within your round.`
// Old title/meta (rollback, 2026-11-06): `Yo Mama Randomizer: Free Yo Mama Joke Generator (${YO_MAMA_JOKES.length} Clean Jokes + Remix)` /
// `Spin the yo mama randomizer for a random clean yo mama joke, or remix a setup with an absurd ending. ${YO_MAMA_JOKES.length} jokes, six themes, ${YO_MAMA_SETUPS.length * YO_MAMA_ENDINGS.length} remix pairs, one-tap copy, no repeats in a round. Free text tool, no sign-up.`
// Old title (2026-11-23, 73 chars > 70): `Yo Mama Randomizer: Yo Mama Joke Generator, ${n} Clean Jokes + Remix (Free)`
// Old title/meta (rollback, 2026-12-02): `Yo Mama Randomizer: Yo Mama Joke Generator + ${YO_MAMA_JOKES.length} Clean Jokes`
// Old title (rollback, 2026-12-05, 58 chars): `Yo Mama Randomizer: Free Clean & Funny Joke Generator (${YO_MAMA_JOKES.length})`
// Old desc  (rollback, 2026-12-05, 155 chars): `Free yo mama randomizer & joke generator: tap for ${YO_MAMA_JOKES.length} clean, funny yo mama jokes or ${combinations} absurd remixes with instant copy. No repeats, no sign-up.`
// Old title (rollback, 2026-12-08, 56 chars): `Yo Mama Randomizer — ${YO_MAMA_JOKES.length} Funny Jokes & ${combinations} Remixes (Free)`
// Old desc  (rollback, 2026-12-08, 159 chars): `Spin this free yo mama randomizer for instant, clean & funny yo mama jokes! Roll ${YO_MAMA_JOKES.length} one-liners or remix ${combinations} absurd pairs—1-click copy, no signup.`
// Old title (rollback, 2026-12-12, 55 chars): `Yo Mama Randomizer (Free): ${YO_MAMA_JOKES.length} Funny Jokes + ${combinations} Remixes`
// Old desc  (rollback, 2026-12-12, 141 chars): `Spin our free yo mama randomizer for instant funny jokes! Roll ${YO_MAMA_JOKES.length} clean one-liners or ${combinations} absurd remixes in 6 themes—1-click copy, no signup.`
// Old title (rollback, 2026-12-14, 58 chars): `Yo Mama Randomizer: Instant Funny Jokes (${YO_MAMA_JOKES.length} + ${combinations} Remixes)`
// Old desc  (rollback, 2026-12-14, 146 chars): `Free yo mama randomizer & joke generator: roll ${YO_MAMA_JOKES.length} instant clean funny jokes or ${combinations} absurd remixes in 6 themes—no repeats, 1-click copy, no signup.`
// Old title (rollback, 2026-12-14 #1458, 56 chars): `Yo Mama Joke Generator & Randomizer: ${YO_MAMA_JOKES.length} + ${combinations} Free Jokes`
// Old desc  (rollback, 2026-12-14 #1458, 154 chars): `Instant Yo Mama joke generator & randomizer: ${YO_MAMA_JOKES.length} clean jokes & ${combinations} absurd remixes in 6 categories. No repeats, 1-click copy. Free, no sign-up.`
// Old title (rollback, 2026-12-14 #1486, 55 chars): `Yo Mama Joke Randomizer — Free Instant Jokes (${YO_MAMA_JOKES.length} + ${combinations})`
// Old desc  (rollback, 2026-12-14 #1486, 146 chars): `Free instant Yo Mama joke randomizer & generator (2026): ${YO_MAMA_JOKES.length} fresh clean jokes + ${combinations} absurd remixes in 6 categories. 1-click copy, no signup.`
// Old title (rollback, 2026-12-15 #1538, 56 chars): `Yo Mama Randomizer: ${totalJokes} Free Instant Clean & Funny Jokes`
// Old desc  (rollback, 2026-12-15 #1538, 141 chars): `Free instant Yo Mama joke randomizer & generator: ${YO_MAMA_JOKES.length} clean funny jokes + ${combinations} absurd remixes in 6 themes. 1-click copy, no repeats, no signup.`
// Old title (rollback, 2026-12-16 #1603, 59 chars): `Yo Mama Randomizer: ${totalJokes} Instant Jokes (Free, No Login)`
// Old desc  (rollback, 2026-12-16 #1603, 148 chars): `Spin our free Yo Mama randomizer for instant funny jokes! Roll ${YO_MAMA_JOKES.length} clean jokes or ${combinations} absurd remixes in 6 themes. 1-click copy, no repeats, no login.`
// Old title (rollback, 2026-12-17 #1644, 53 chars): `Yo Mama Randomizer: Free Instant Joke Generator (${totalJokes})`
// Old desc  (rollback, 2026-12-17 #1644, 144 chars): `1-click free instant Yo Mama randomizer & joke generator: roll ${YO_MAMA_JOKES.length} clean funny jokes or ${combinations} absurd remixes in 6 themes. Instant copy, no signup.`
// Old title (rollback, 2026-12-18 #1735 Wave-17, 58 chars): `Yo Mama Randomizer: ${totalJokes} Free Funny Jokes & Remix (1-Click)`
// Old desc  (rollback, 2026-12-18 #1735 Wave-17, 141 chars): `Tap this free Yo Mama randomizer for instant funny jokes—roll ${YO_MAMA_JOKES.length} clean one-liners or ${combinations} absurd remixes in 6 themes. 1-click copy, no signup.`
// Old title (rollback, 2026-12-19 #1772 Wave-27, 58 chars): `Yo Mama Randomizer: Free Joke Generator (${totalJokes} Jokes, 1-Tap)`
// Old desc  (rollback, 2026-12-19 #1772 Wave-27, 154 chars): `Roll instant clean Yo Mama jokes in 1 tap! Free Yo Mama randomizer & joke generator with ${YO_MAMA_JOKES.length} funny lines + ${combinations} absurd remixes in 6 themes. No signup.`
// Old title (rollback, 2026-12-19 #1850 pre-Wave-37, 57 chars): `Yo Mama Randomizer: Free Joke Generator — ${totalJokes} Jokes, Fast`
// Old desc  (rollback, 2026-12-19 #1850 pre-Wave-37, 148 chars): `Get instant clean Yo Mama jokes in 1 tap! Free Yo Mama randomizer with ${YO_MAMA_JOKES.length} funny lines & ${combinations} absurd remixes in 6 themes—no repeats, no signup.`
// Old title (rollback, 2026-12-19 #1850 Wave-37, 56 chars): `Yo Mama Randomizer: ${totalJokes} Free Funny Jokes (1-Click Remix)`
// Old desc  (rollback, 2026-12-19 #1850 Wave-37, 146 chars): `Spin this free Yo Mama randomizer & joke generator in 1 click! Roll ${YO_MAMA_JOKES.length} clean funny jokes or ${combinations} absurd remixes in 6 themes—no repeats, no login.`
// Old title (rollback, 2026-12-20 Wave-44 pre-Wave-45, 53 chars): `Yo Mama Randomizer: Free Yo Mama Joke Generator (${totalJokes})`
// Old desc  (rollback, 2026-12-20 Wave-44 pre-Wave-45, 142 chars): `Free Yo Mama randomizer & Yo Mama joke generator: roll ${YO_MAMA_JOKES.length} clean funny jokes or ${combinations} absurd remixes in 6 themes—no repeats, easy copy, no login.`
// Old title (rollback, 2026-12-21 Wave-45 #1930, 51 chars): `Yo Mama Randomizer: ${totalJokes} Free Funny Jokes (No Login)`
// Old desc  (rollback, 2026-12-21 Wave-45 #1930, 147 chars): `Free yo mama randomizer & joke generator: roll ${YO_MAMA_JOKES.length} clean funny jokes or ${combinations} absurd remixes across 6 themes—1-click copy, no repeats & no login.`
// Old title (rollback, 2026-12-21 Wave-46 #1965, 56 chars): `Yo Mama Randomizer: Spin ${totalJokes} Funny Jokes Free (1-Click)`
// Old desc  (rollback, 2026-12-21 Wave-46 #1965, 145 chars): `Spin this free yo mama randomizer & joke generator: ${YO_MAMA_JOKES.length} clean funny jokes or ${combinations} absurd remixes in 6 themes—1-click copy, no repeats, no login.`
const combinations = YO_MAMA_SETUPS.length * YO_MAMA_ENDINGS.length;
const totalJokes = YO_MAMA_JOKES.length + combinations;
const title = `Yo Mama Randomizer: ${totalJokes} Funny Jokes — Free, No Sign-Up`;
const description = `Spin ${YO_MAMA_JOKES.length} clean, family-friendly Yo Mama jokes or ${combinations} absurd remixes in 1 tap. Filter 6 themes, save a 1080×1350 PNG card & copy free—no sign-up.`;
export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: path, languages: hreflangAlternates(path) },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: SITE_URL + path, type: "website", siteName: "Random Topics" },
};
const faq = [
  ["What does this yo mama joke randomizer make?", "This free Yo Mama joke randomizer makes instant original text jokes. Clean jokes draws a complete one-liner. Absurd remix combines a written setup with a separately written ending, so you can keep one part and change the other. The All themes option allows deliberately ridiculous cross-theme combinations."],
  ["Is this the viral Yo Mama video randomizer?", "This is an independent text tool, not a video player or clip mixer. It does not play or splice existing animations, imitate a narrator's voice, or use characters from a Yo Mama channel. Random Topics is not officially affiliated with those channels or video randomizers."],
  ["Are the jokes clean?", "The collection uses imaginary situations, everyday mix-ups and exaggerated harmless habits. It avoids body-shaming, slurs and sexual jokes. Humor still depends on the audience: use the format with people who enjoy it, and switch to an ordinary funny question if someone would rather pass."],
  ["Will I get the same joke twice?", "Each style remembers the results shown during this visit. Changing themes keeps that history. Clean jokes will not repeat a line, and Absurd remix will not repeat a setup-and-ending pair, until the matching pool is exhausted. A part can recur in a different remix. Choose Start a new round to reset that style; reloading the page also resets progress."],
  ["Why is New setup or New ending sometimes disabled?", "You have seen all combinations that keep the other part fixed within the current theme. Remix both can still find unseen pairs, or you can choose another theme. The tool does not silently repeat a pair to fill the gap."],
  ["Is it free, and does it use AI?", "It is free and needs no sign-up. The tool selects and combines this page's written collection in your browser. It does not call a paid model or ask you to enter personal information. Copy joke copies the visible sentence; if automatic copying is blocked, a selectable text box is provided."],
  ["Is a yo momma joke generator a different tool?", "Yo momma and yo mama are spelling variants of the same joke format. Both refer to this single page. Choose Clean jokes for a finished sentence or Absurd remix for a deliberately nonsensical combination."],
  ["Can I filter yo mama jokes by theme and copy them with no signup?", "Yes. Choose any of the 6 themes—Tech trouble, Snack time, Very organized, Big entrance, Game night, or Space nonsense—or pick All themes for cross-theme remixes, then tap Copy joke in 1 click for texting, Discord, or party games. Everything runs free in your browser with no signup."],
  ["How do I generate a random yo mama joke or remix in 1 tap?", `Tap Another joke right at the top to draw a random clean one-liner from ${YO_MAMA_JOKES.length} authored jokes, or switch to Absurd remix to combine ${YO_MAMA_SETUPS.length} setups and ${YO_MAMA_ENDINGS.length} endings into ${combinations} funny pairs across 6 themes. Every line is 1-click copyable with no repeats and no signup.`],
  ["Can I get instant clean Yo Mama jokes with no login or repeats?", `Yes. Click Another joke at the top for instant clean Yo Mama jokes from ${YO_MAMA_JOKES.length} original one-liners, or switch to Absurd remix for ${combinations} setup-and-ending combos across 6 themes. Every result has 1-click copy, zero repeats in your round, and no login.`],
] as const;

export default function Page() {
  return <><FaqSchema items={faq.map(([question, answer]) => ({ question, answer }))} /><Navbar /><main className="flex-1 mv-content mv-content-yo-mama-randomizer">
    <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Funny topics", href: "/funny" }, { label: "Yo Mama Randomizer" }]} />
    <div className={TOOL_DESKTOP_SHELL_CLASS}>
      <div className="min-w-0 flex-1 xl:max-w-[calc(100%-332px)]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 pb-12">
          <header className="py-3 sm:py-5 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-pink)]">Instant 1-click yo mama randomizer · {totalJokes} clean jokes &amp; remixes · Free, no sign-up</p>
            <h1 className="mt-1.5 text-2xl sm:text-4xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes</h1>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">Tap Another joke below to spin {YO_MAMA_JOKES.length} clean, family-friendly Yo Mama one-liners or remix {combinations} playful absurd pairs across 6 themes. Every pick includes 1-click copy, roll history, and a clean 1080×1350 PNG share card—free with no sign-up and zero repeats.</p>
          </header>
          <YoMamaRandomizer />
          <TryOneMoreBar path="/yo-mama-randomizer" />
          <div className="mt-2 text-center">
            <a href="#joke-collection" className="inline-flex min-h-11 items-center text-xs text-[var(--neon-cyan)] underline underline-offset-4">Browse all {YO_MAMA_JOKES.length} clean jokes and the remix parts ↓</a>
          </div>
          <TryNext path="/yo-mama-randomizer" />

          <article aria-label="Yo Mama Randomizer guide, jokes and FAQ" className="mt-8 space-y-10 mv-article-body entry-content leading-7">
            <section className="glass-card p-5 sm:p-7" aria-labelledby="how-it-works">
              <h2 id="how-it-works" className="text-xl font-bold">A quick joke, or a little nonsense engineering</h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div><h3 className="font-semibold text-[var(--neon-cyan)]">Clean jokes</h3><p className="mt-2 text-sm text-[var(--text-secondary)]">Choose from {YO_MAMA_JOKES.length} complete lines across six themes. Tap Another joke, pause before the punchline, and read it as playfully as you like.</p></div>
                <div><h3 className="font-semibold text-[var(--neon-pink)]">Absurd remix</h3><p className="mt-2 text-sm text-[var(--text-secondary)]">Our {YO_MAMA_SETUPS.length} setups and {YO_MAMA_ENDINGS.length} endings make {combinations} possible text pairings with All themes. New setup keeps the ending; New ending keeps the setup. A single theme has 16 pairings.</p></div>
              </div>
              <p className="mt-4 text-sm text-[var(--text-secondary)]">For a friendly game, take turns keeping one half and changing the other. Vote on the strangest imaginary scene, not on a real person. Copy the final line when you find one you like.</p>
            </section>

            <section id="joke-collection" className="scroll-mt-24" aria-labelledby="collection-heading">
              <h2 id="collection-heading" className="text-2xl font-bold">All {YO_MAMA_JOKES.length} clean yo mama jokes</h2>
              <p className="mt-3 text-sm text-[var(--text-secondary)]">Written for this collection in the familiar yo mama format. The punchlines play with gadgets, snack rituals and impossible situations. Every complete joke is below, so you can browse without running the generator.</p>
              <div className="mt-5 space-y-4">{YO_MAMA_THEMES.map(theme => {
                const jokes = YO_MAMA_JOKES.filter(joke => joke.theme === theme.id);
                return <section key={theme.id} className="glass-card p-5 sm:p-6"><h3 className="text-lg font-bold"><span aria-hidden="true">{theme.emoji} </span>{theme.label} <span className="text-sm font-normal text-[var(--text-secondary)]">· {jokes.length} jokes</span></h3>
                  <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">{jokes.map(joke => <li key={joke.id} data-yo-mama-joke={joke.id}>{joke.text}</li>)}</ol>
                </section>;
              })}</div>
            </section>

            <section aria-labelledby="remix-library">
              <h2 id="remix-library" className="text-2xl font-bold">Inside the absurd remix pool</h2>
              <p className="mt-3 text-sm text-[var(--text-secondary)]">The recipe is “Yo mama [setup] — now [ending].” These are authored text fragments, not clips from a show. Cross-theme pairings are intentionally odd; choose a single theme for a more connected scene.</p>
              <div className="mt-5 space-y-3">{YO_MAMA_THEMES.map(theme => <details key={theme.id} className="glass-card p-5">
                <summary className="min-h-11 cursor-pointer font-semibold">{theme.label} · 4 setups + 4 endings</summary>
                <div className="grid gap-4 sm:grid-cols-2"><div><h3 className="text-sm font-bold text-[var(--neon-cyan)]">Yo mama…</h3><ul className="mt-2 space-y-2 text-sm text-[var(--text-secondary)]">{YO_MAMA_SETUPS.filter(part => part.theme === theme.id).map(part => <li key={part.id} data-remix-setup={part.id}>{part.text}</li>)}</ul></div>
                  <div><h3 className="text-sm font-bold text-[var(--neon-pink)]">…now…</h3><ul className="mt-2 space-y-2 text-sm text-[var(--text-secondary)]">{YO_MAMA_ENDINGS.filter(part => part.theme === theme.id).map(part => <li key={part.id} data-remix-ending={part.id}>{part.text}</li>)}</ul></div></div>
              </details>)}</div>
            </section>

            <section className="glass-card p-5 sm:p-7"><h2 className="text-xl font-bold">Keep it playful</h2><p className="mt-3 text-sm text-[var(--text-secondary)]">A good round needs people who want to join in. Keep the joke about the imaginary scene, skip personal insecurities, and let anyone pass. For a classroom, workplace or unfamiliar group, a <a href="/funny-question-of-the-day" className="text-[var(--neon-cyan)] underline">funny question of the day</a> may be a better opener.</p>
              <p className="mt-3 text-xs text-[var(--text-secondary)]">Collection written and reviewed by Random Topics. Updated <time dateTime="2026-12-21">December 21, 2026</time>. <a href="/how-we-curate" className="underline">How we curate</a></p>
            </section>
            <section><h2 className="text-xl font-bold">Questions about the randomizer</h2><div className="mt-4 space-y-4">{faq.map(([question, answer]) => <div key={question} className="glass-card p-5"><h3 className="font-semibold">{question}</h3><p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{answer}</p></div>)}</div></section>
          </article>
          <section className="mt-8"><h2 className="font-bold">Keep the conversation going</h2><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--neon-cyan)]">
            {[
              { href: "/funny", label: "Funny conversation topics" },
              { href: "/funny-question-of-the-day", label: "Funny question of the day" },
              { href: "/roast-me-in-one-sentence", label: "One-sentence roast generator" },
              { href: "/would-you-rather", label: "Would you rather?" },
              { href: "/this-or-that", label: "This or that questions" },
              { href: "/wheel-of-names", label: "Wheel of names" },
              { href: "/wu-tang-name-generator", label: "Wu-Tang name generator" },
              { href: "/truth-or-dare", label: "Truth or dare generator" },
              { href: "/most-likely-to", label: "Most likely to questions" },
              { href: "/hot-seat-questions", label: "Hot seat questions" },
            ].map((item) => (
              <a key={item.href} href={item.href} className="inline-flex min-h-11 items-center underline">{item.label}</a>
            ))}
          </div></section>
        </div>
        <KeepPlaying path="/yo-mama-randomizer" />
      </div>
      <ToolSidebar path="/yo-mama-randomizer" />
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebApplication", name: "Yo Mama Randomizer", url: SITE_URL + path, description, applicationCategory: "EntertainmentApplication", operatingSystem: "Any", inLanguage: "en", isAccessibleForFree: true, dateModified: "2026-12-21", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }) }} />
      </main><Footer /></>;
}

/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import RandomPicker from "@/components/RandomPicker";
import { pickerItems, type PickerKind } from "@/data/randomPickers";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import KeepPlaying from "@/components/KeepPlaying";
import TryNext from "@/components/TryNext";
import ToolSidebar, { TOOL_DESKTOP_SHELL_CLASS } from "@/components/ToolSidebar";
import FaqSchema from "@/components/FaqSchema";
import { getMainSemanticClassName } from "@/lib/semanticClasses";
// Rollback 2026-12-14 (Item #1476):
// object old title (56): "Random Object Generator: Free Instant 72 Everyday Things"
// object old desc  (147): "Free instant Random Object Generator: draw 1–10 everyday things in 1 click for drawing, writing or guessing games. 72 items, no repeats, no signup."
// Rollback 2026-12-16 (Item #1616):
// object old title (51): "Random Object Generator — Free Instant Thing Picker"
// object old desc  (147): "Free instant random object generator: pick 1–10 things by category for drawing, writing & guessing games. 72 everyday items, no repeats, no login."
// Rollback 2026-12-17 (Item #1641 Wave-7):
// object old title (58): "Random Object Generator: Pick 1–10 Things (Free, No Login)"
// object old desc  (147): "Free instant random object generator: roll 1–10 everyday things from 72 items in 6 categories for drawing, writing, Pictionary & games. No login."
// Rollback 2026-12-17 (Item #1688 Wave-13):
// object old title (57): "Random Object Generator: Instant 1–10 Things (Free, Copy)"
// object old desc  (146): "Instant random object generator: roll 1–10 things from 72 filterable items (6 categories). 1-click copy for drawing, Pictionary & games. No sign-up."
// Rollback 2026-12-18 (Item #1749 pre-Wave-20):
// object old title (54): "Random Object Generator: 72 Things, 1-Click (No Login)"
// object old desc  (146): "Free random object generator: roll 1–10 things in 1 click from 72 items (6 categories). Copy for drawing, Pictionary & games, no repeats. No login."
// Rollback 2026-12-19 (Item #1789 pre-Wave-30):
// object old title (54): "Random Object Generator: Free Random Thing Picker (72)"
// object old desc  (145): "Free random object & random thing generator: roll 1–10 of 72 items (6 categories) for drawing & Pictionary. No repeats, 1-click copy, no login."
// Rollback 2026-12-19 (Item #1802 Wave-32):
// object old title (58): "Random Object Generator: 72 Random Things (Free, No Login)"
// object old desc  (144): "Free random object & random thing generator: pick 1–10 of 72 things (6 categories) for drawing & Pictionary. No repeats, 1-click copy, no login."
// Rollback 2026-12-19 (Item #1875 pre-Wave-40):
// object old title (57): "Random Object & Thing Generator: 72 Free Items (No Login)"
// object old desc  (147): "Free random object & thing generator: pick 1–10 random things from 72 items (6 categories) for drawing, writing & Pictionary—no repeats, no login."
// country old title (53): "Country Name Generator: 144 Fictional & Fantasy Names"
// country old desc  (138): "Free fictional country name generator with 144 Fantasy, Modern & Sci-fi ideas. Add Kingdom or Republic forms and copy non-repeating batches."
// Rollback 2026-12-16 (Item #1625 Wave-5):
// country old title (57): "Country Name Generator — Fantasy, Modern & Sci-Fi Nations"
// country old desc  (146): "Free country name generator: 144 instant fictional nation names (Fantasy, Modern, Sci-Fi) for worldbuilding, stories & RPGs. No repeats, no login."
// Rollback 2026-12-17 (Item #1678 Wave-11):
// country old title (58): "Country Name Generator: 144 Instant Fictional Names (Free)"
// country old desc  (152): "Generate 1–10 fictional country names in 1 click! 144 Fantasy, Modern & Sci-Fi nation ideas with Kingdom/Republic forms for maps & RPGs. Free, no login."
// Rollback 2026-12-30 (Item #2487 Batch 6):
// object old title (55): "Random Object & Random Thing Generator: 72 Items (Free)"
// object old desc  (145): "Free random thing & object generator: roll 1–10 random things in 1 click (72 items, 6 categories) for drawing & Pictionary—no repeats, no login."
// state old title (54): "Random State Generator: Pick Any of 50 US States (Free)"
// state old desc  (140): "Pick a random US state from all 50 with capital, region & abbreviation. Filter by Census region or lower 48, no repeats. Free, no signup."
export const PICKER_PAGES = {
  object: { slug:"random-object-generator", name:"Random Object Generator", title:"Random Object Generator: 72 Free Random Things (1-Tap)", h1:"Random Object & Random Thing Generator: 1-Click 72 Items", description:"Spin 1–10 random objects & things from 72 items (6 categories) for drawing & Pictionary—no repeats, 1-tap copy & 1080×1350 PNG. Free, no login.", intro:"Tap Pick to gimme a random object or random thing in 1 click! Roll 1–10 of 72 everyday items (6 categories) for drawing & Pictionary—no repeats, no login.", steps:["Choose a category or leave all six mixed together.","Pick one object for a sketch, or draw a batch for a guessing game.","Copy the names, then use your own descriptions or drawings."], faq:[ ["Can you gimme a random object right now?","Yes. Tap the button above to get a random physical object instantly — like a stapler, teapot, or flashlight — or roll 3, 5, or 10 objects in one click with no repeats and no login."], ["Can I use this as a free random thing generator with no repeats?","Yes. It works as both a random object generator and a random thing generator for real physical items—roll 1, 3, 5, or 10 everyday things from 72 items across 6 categories (Home, Kitchen, Desk & school, Workshop, Outdoors, Travel) with zero abstract words, no repeats, and 1-click copy, free with no login."], ["What is the difference between a random object generator and a random thing generator?","This free picker covers both: every roll gives you real physical everyday things (from kitchen gear to travel items) with zero abstract words. Filter all 72 items across 6 categories, draw 1–10 random things with no repeats, and copy your list in 1 click for drawing, writing, or Pictionary — free with no login."], ["Which object categories can I filter by?","Filter 72 distinct everyday physical objects across 6 categories — Home, Kitchen, Desk & school, Workshop, Outdoors, and Travel — or keep All categories selected to roll from the full pool. No people, places, or abstract words are mixed in."], ["Can I get several random objects without repeats?","Yes. Choose 1, 3, 5, or 10 results per draw. Your browser tab tracks every shown object across filter changes and never pads a batch with duplicates; start a fresh round whenever you want to reset."], ["Can I use this random object generator for drawing, Pictionary, or classroom games?","Yes. Pick 1 object for a 60-second sketch or Pictionary round, or roll 3 to 5 everyday things for a creative writing mashup, ESL vocabulary warm-up, or classroom storytelling challenge — completely free with no login."], ["Can I copy random objects in bulk with no login?","Yes. Draw 1, 3, 5, or 10 objects from any of the 6 categories and hit Copy name or Copy all names in one click to paste straight into your drawing prompt, story notes, or Pictionary list — free, with no account or sign-up."] ] },
  state: { slug:"random-state-generator", name:"Random State Generator", title:"Random State Generator: 50 US States & Capitals (Free)", description:"Spin any of 50 US states with region & lower-48 filters, tap-to-reveal capitals quiz, no repeats & 1080×1350 state postcard PNG. Free, no sign-up.", intro:"Pick a random US state from all 50, free and instant. Try naming the capital before you reveal it.", steps:["Start with all 50 states, or choose a Census region.","For a lower-48 exercise, turn on Contiguous 48 states only.","Guess the capital, reveal the answer, and pick another state."], faq:[ ["Which states are included?","All 50 states, including Alaska and Hawaii. Washington means Washington state; its capital is Olympia. Washington, DC and the US territories are not states and are not in this pool."], ["What regions does the filter use?","The four Census regions: Northeast has 9 states, Midwest 12, South 16 and West 13. DC appears in Census geography, but is excluded here because this tool draws states only."], ["Can I use this for capital practice?","Yes. Each result shows the state and its USPS abbreviation. Use Reveal capital after making your guess. Copy name includes the state, abbreviation and region, leaving the capital for your own quiz."] ] },
  country: { slug:"country-name-generator", name:"Country Name Generator", title:"Country Name Generator: Fictional & Fantasy (Free, Copy)", h1:"Country Name Generator: Fictional & Fantasy World Names", description:"Generate 1–10 fictional country names for fantasy worlds & RPGs: 144 Fantasy, Modern & Sci-Fi ideas, Kingdom/Republic & 1-click copy. Free, no login.", intro:"Need a fictional country name for a fantasy world, map, or RPG? Roll 1–10 instant names from 144 Fantasy, Modern & Sci-Fi nations, toggle Kingdom or Republic forms & 1-click copy. Free, no login.", steps:["Pick Fantasy, Modern or Sci-fi for a different naming sound.","Keep just the name, or use Kingdom of… or Republic of… for your setting.","Say the name aloud and decide whether it fits your map and story."], faq:[ ["Are these real country names?","No. They are fictional suggestions made from our own naming combinations. Exact English country and territory names are screened out. Similarity to existing names, brands or fictional works is still possible."], ["Can I generate fantasy, modern, or sci-fi country names in batches?","Yes. Filter by Fantasy, Modern, or Sci-fi (or mix all 144 fictional nation names) and draw 1, 3, 5, or 10 non-repeating results in one click to fill out a map, novel, or tabletop RPG campaign."], ["How do I format Kingdom or Republic country names for maps and RPGs?","Use the built-in form toggle to switch between plain nation names, Kingdom of…, or Republic of… instantly, then copy your shortlist with one click—free with no login."], ["Can I copy fictional country names in 1 click without logging in?","Yes. Roll 1, 3, 5, or 10 fictional country names, toggle plain, Kingdom of…, or Republic of… forms, and hit Copy name or Copy all names in one click to paste into your fantasy world notes or map — completely free with no login."], ["How do I name a fantasy world or fictional empire with this country name generator?","Choose the Fantasy filter (48 names) or mix all 144 Fantasy, Modern, and Sci-Fi nation ideas, then toggle Kingdom of… or Republic of… to match your setting's government. Every draw avoids repeats within your round until you reset."], ["Does adding Kingdom or Republic create a new unique name?","No. These are optional forms of the same name. Changing the form or style does not reset the round, so a name already shown stays out until you explicitly start a fresh round."], ["Are the suggestions unique and ready to publish?","They are unique within the tool’s current pool, not guaranteed globally unique or trademark-cleared. Check a chosen name in the context of your work before publishing it. This is a naming aid, not an AI image or geopolitical fact tool."] ] },
} as const;
export function pickerMetadata(kind: PickerKind): Metadata {
  const c=PICKER_PAGES[kind],path=`/${c.slug}`;
  return {title:{absolute:c.title},description:c.description,alternates:{canonical:path,languages:hreflangAlternates(path)},openGraph:{title:c.title,description:c.description,url:SITE_URL+path,type:"website",siteName:"Random Topics"}};
}
export default function RandomPickerPage({kind}: {kind: PickerKind}) {
  const c=PICKER_PAGES[kind],items=pickerItems(kind),groups=[...new Set(items.map(p=>p.group))];
  const extraLinks = kind === "object"
    ? [
        { href: "/random-drawing-generator", name: "Random Drawing Generator" },
        { href: "/pictionary-word-generator", name: "Pictionary Word Generator" },
        { href: "/random-word-generator", name: "Random Word Generator" },
        { href: "/random-noun-generator", name: "Random Noun Generator" },
        { href: "/charades", name: "Charades Generator" },
        { href: "/random-person-generator", name: "Random Person Generator" },
        { href: "/random-place-generator", name: "Random Place Generator" },
        { href: "/random-animal-generator", name: "Random Animal Generator" },
        { href: "/random-food-generator", name: "Random Food Generator" },
        { href: "/story-prompt-generator", name: "Story Prompt Generator" },
      ]
    : kind === "country"
    ? [
        { href: "/random-country-generator", name: "Random Country Generator (Real World)" },
        { href: "/fantasy-world-generator", name: "Fantasy World Generator" },
        { href: "/fantasy-name-generator", name: "Fantasy Name Generator" },
        { href: "/fantasy-map-maker", name: "Fantasy Map Maker" },
        { href: "/planet-name-generator", name: "Planet Name Generator" },
        { href: "/character-name-generator", name: "Character Name Generator" },
        { href: "/random-place-generator", name: "Random Place Generator" },
      ]
    : [{ href: "/random-drawing-generator", name: "Random Drawing Generator" }];
  return <><FaqSchema items={c.faq.map(([question,answer])=>({question,answer}))} /><Navbar /><main className={`flex-1 ${getMainSemanticClassName(`/${c.slug}`)}`}><Breadcrumb items={[{label:"Home",href:"/"},{label:c.name}]} /><div className={TOOL_DESKTOP_SHELL_CLASS}><div className="min-w-0 flex-1 xl:max-w-[calc(100%-332px)]"><div className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
    <header className="pt-3 pb-3 sm:py-6 text-center"><h1 className="text-3xl sm:text-4xl font-extrabold" style={{fontFamily:"var(--font-display)"}}>{"h1" in c ? c.h1 : c.name}</h1><p className="text-base text-[var(--text-secondary)] mt-3">{c.intro}</p><p className="mt-2 text-xs text-[var(--text-secondary)]">{items.length} choices · Free · No account</p></header>
    <RandomPicker
      key={kind}
      kind={kind}
      toyMode={
        kind === "object"
          ? {
              route: "/random-object-generator",
              toolType: "random_object_generator",
              playNextHeading: "Play Next · More Drawing & Prompt Toys",
              badgeEmoji: "📦",
              badgeLabel: "Object Toy Studio",
            }
          : kind === "state"
            ? {
                route: "/random-state-generator",
                toolType: "random_state_generator",
                playNextHeading: "Play Next · More Geography & Map Toys",
                badgeEmoji: "🗺️",
                badgeLabel: "US State Road-Trip",
              }
            : {
                route: "/country-name-generator",
                toolType: "country_name_generator",
                playNextHeading: "Play Next · Worldbuilding & Map Toys",
                badgeEmoji: "🛂",
                badgeLabel: "Passport Stamp Studio",
              }
      }
    />
    <TryNext path={`/${c.slug}`} />
    <article aria-label={`${c.name} guide and FAQ`} className="mt-8 space-y-8 mv-article-body entry-content leading-7">
      <section className="glass-card p-5 sm:p-8"><h2 className="text-xl font-bold">Make your next pick useful</h2><ol className="list-decimal pl-5 mt-3 space-y-2">{c.steps.map(s=><li key={s}>{s}</li>)}</ol><p className="text-sm text-[var(--text-secondary)] mt-4 leading-relaxed">The starting example counts in your round. Progress restores in the same tab when browser storage is available; a new tab has its own round.</p>{kind === "object" && <p className="text-sm text-[var(--text-secondary)] mt-3 leading-relaxed">Pair your random object with a character from our <a href="/random-person-generator" className="underline text-[var(--neon-cyan)]">random person generator</a>, set the scene in the <a href="/random-place-generator" className="underline text-[var(--neon-cyan)]">random place generator</a>, or switch to the <a href="/random-drawing-generator" className="underline text-[var(--neon-cyan)]">random drawing generator</a> and <a href="/pictionary-word-generator" className="underline text-[var(--neon-cyan)]">Pictionary word generator</a>.</p>}</section>
      <section><h2 className="text-xl font-bold">{kind === "country" ? "Browse the fictional name pool" : kind === "state" ? "The 50-state reference" : "Browse the object collection"}</h2><div className="mt-4 space-y-3">{groups.map(group=><details key={group} className="glass-card p-4"><summary className="capitalize font-semibold cursor-pointer min-h-11">{group === "scifi" ? "Sci-fi" : group} · {items.filter(p=>p.group===group).length} choices</summary><ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-sm">{items.filter(p=>p.group===group).map(p=><li key={p.id}>{p.name}{kind === "state" && <> ({p.id}) · Capital: {p.capital}</>}</li>)}</ul></details>)}</div>
        {kind === "state" && <p className="text-xs text-[var(--text-secondary)] mt-4">Regions follow the <a href="https://www2.census.gov/geo/pdfs/maps-data/maps/reference/us_regdiv.pdf" className="underline">US Census region map</a>; abbreviations follow <a href="https://pe.usps.com/text/pub28/28apb.htm" className="underline">USPS</a>. This pool excludes DC and territories.</p>}
      </section>
      <section className="glass-card p-5 sm:p-8"><h2 className="text-xl font-bold">Questions about this picker</h2>{c.faq.map(([q,a])=><div key={q} className="mt-5"><h3 className="font-bold">{q}</h3><p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{a}</p></div>)}</section>
    </article>
    <section className="mt-8"><h2 className="font-bold">Choose another kind of inspiration</h2><div className="flex flex-wrap gap-4 mt-3">{[...Object.entries(PICKER_PAGES).filter(([k])=>k!==kind).map(([,p])=>({href:`/${p.slug}`,name:p.name})),...extraLinks].map((item)=><a key={item.href} href={item.href} className="underline text-[var(--neon-cyan)]">{item.name}</a>)}</div></section>
  </div><KeepPlaying path={`/${c.slug}`} /></div><ToolSidebar path={`/${c.slug}`} /></div><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"WebApplication",name:c.name,url:`${SITE_URL}/${c.slug}`,description:c.description,applicationCategory:kind==="state"?"EducationalApplication":"EntertainmentApplication",operatingSystem:"Any",isAccessibleForFree:true,offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}})}} /></main><Footer /></>;
}

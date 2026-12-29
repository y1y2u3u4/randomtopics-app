import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import DecisionMaker from "@/components/generators/DecisionMaker";
import FactTable from "@/components/FactTable";
import QuickSet, { QuickRow } from "@/components/generators/QuickSet";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/decision-maker";
const TITLE = "Decision Maker & Choice Maker: Free Instant Wheel, Yes/No, No Sign-Up";
const DESCRIPTION =
  "Can't decide? Use this free instant decision wheel & choice maker: spin weighted odds, draw lots with no repeats, or flip yes/no. Free, no login.";

const SOCIAL = generatorSocial({ card: "decision-maker", title: TITLE, description: DESCRIPTION, alt: "Decision maker — a decision wheel, a cup of drawing lots and a yes-or-no coin" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["decision maker", "choice maker", "random choice maker", "choice maker wheel", "decider machine", "random decider", "random decision maker", "decision maker wheel", "yes or no decision maker", "choose between two things", "help me decide", "make a decision for me", "decision wheel", "draw lots"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "What is a decider machine?", answer: "A decider machine is a tool that makes a choice for you: you give it the options and it picks one at random, so nobody has to argue or overthink it. This page is a free online decider machine with three ways to pick — a spinning wheel, a cup of drawing lots and a yes-or-no coin." },
  { question: "Is this a choice maker?", answer: "Yes. A choice maker and a decision maker are the same tool: list your choices, press Decide and one is chosen at random. Use the wheel to pick one of several choices, Draw lots to go through every choice once, or Yes or no when there is only one question. You can make a favourite choice twice or three times as likely." },
  { question: "How does the random decision maker work?", answer: "Type a question, add two or more options (or pick a starter list), choose a mode and press the button. The wheel spins and stops on one option, Draw lots pulls one stick from the cup, and Yes or no flips a coin. Every option has an equal chance unless you give it extra weight." },
  { question: "Can you make a decision for me?", answer: "Yes. If you are stuck between choices — what to eat, which movie, who does the dishes — add them and let the wheel or the lots pick. For a single question such as “Should I go out tonight?”, use the Yes or no mode." },
  { question: "Is there a yes or no decision maker?", answer: "Yes — switch to the Yes or no tab, type your question and flip. Yes and No each have a 50% chance; tick “Add Maybe” to make it a three-way coin with a third each." },
  { question: "Can I make one option more likely than the others?", answer: "Yes. Tap the ×1 next to an option to make it ×2 or ×3. Its slice on the wheel grows to match, so a ×2 option is exactly twice as likely as a ×1 option." },
  { question: "What is the difference between the wheel and drawing lots?", answer: "The wheel can land on the same option twice in a row. Draw lots works like pulling sticks from a cup: with “No repeats” on, a drawn option stays out until every option has been drawn — handy for taking turns or working through a list." },
  { question: "Is the decision really random?", answer: "Yes. Each decision uses your browser's random number generator. Nothing is pre-set, and nobody — including us — can steer the result." },
  { question: "Can I share my wheel or my result?", answer: "Yes. “Copy link to these options” makes a link that opens the same question and options for friends. “Share result card” makes an image of the answer for a group chat or story." },
  { question: "How do I decide between two things?", answer: "Tap Between 2 options below the tool, or type your two options and press Decide. The wheel picks one with a 50/50 chance. Rename the options to your own, for example Pizza and Tacos, and spin again." },
  { question: "How can I choose between two things fairly?", answer: "To choose between two things with zero bias, tap Decide between 2 below the wheel (or enter your two choices directly) and press Decide for an exact 50/50 pick. If you lean slightly toward one option, tap ×2 or ×3 to weight it." },
  { question: "I can't decide at all. What should I do?", answer: "Add every option you are considering, press Decide, and notice how you feel about the answer. Relief means go with it; disappointment shows what you really wanted. Use Draw lots if you need to work through the whole list in order." },
  { question: "Can I use it for big decisions?", answer: "Use it as a nudge, not a verdict. For big, hard-to-reverse choices, list the options, weight the ones you lean toward, and treat the result as a tie-breaker after you have done the thinking." },
  { question: "Is it free, and are my options saved?", answer: "It is free with no account. Your options and your last six decisions are saved only in this browser so they are there next time; nothing is uploaded." },
];

export default function DecisionMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Decision Maker"
      heading={["Decision Maker", "& Choice Wheel"]}
      intro="Can't decide? Enter your choices and let this free decision maker & choice wheel spin weighted odds, draw lots with no repeats, or flip yes/no — instant, no signup."
      description={DESCRIPTION}
      updated="2026-12-28"
      faq={FAQ}
      hero={{ src: "/generators/hero/decide.webp", alt: "A spinning decision wheel, a cup of drawing lots and a tossed coin" }}
      heroHideOnShort
      inShort="This decision maker picks for you in three ways: spin a wheel of your options, draw lots from a cup without repeats, or flip a yes-or-no coin for a single question. You can make some options twice or three times as likely, load a starter list, decide the daily question and share the answer as a card or link. It is free, needs no account and runs entirely in your browser."
      related={[
        { href: "/coin-flip", label: "3D Coin Flip" },
        { href: "/heads-or-tails", label: "Heads or tails coin flip" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/scattergories-list-generator", label: "Scattergories list generator" },
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/spin-the-wheel", label: "Spin the wheel (topics)" },
        { href: "/date-ideas-generator", label: "Date ideas generator" },
        { href: "/random-name-picker", label: "Random name picker" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/number-randomizer", label: "Number randomizer" },
        { href: "/random-food-generator", label: "Random food generator" },
        { href: "/random-group-generator", label: "Random group generator" },
      ]}
      afterTool={
        <FactTable
          heading="Which decision mode should you use?"
          columns={["", "🎡 Wheel", "🥢 Draw lots", "🪙 Yes or no"]}
          rows={[
            ["Best for", "Picking one of several options", "Taking turns or working through a list", "One question you keep going back and forth on"],
            ["Can repeat?", "Yes, every spin is fresh", "No — with “No repeats” on, drawn lots stay out", "Yes, every flip is fresh"],
            ["Weights", "×1, ×2 or ×3 per option", "×1, ×2 or ×3 per option", "Equal: 50/50 (or thirds with Maybe)"],
            ["Options", "2 to 24", "2 to 24", "Yes / No (+ Maybe)"],
          ]}
        />
      }
      content={
        <>
          <SectionTitle>How to use the decision maker</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li><strong>Ask the question</strong> — “What should we eat tonight?” or “Should I go to the party?”</li>
            <li><strong>Add your options</strong> — type them one at a time, paste a comma-separated list, or tap a starter list such as Dinner, Movie night or Who does it.</li>
            <li><strong>Pick a mode</strong> — Wheel for one pick from many, Draw lots to take turns without repeats, Yes or no for a single question.</li>
            <li><strong>Decide and share</strong> — copy the answer, save a result card for the group chat, or send a link so friends can spin the same options.</li>
          </ol>
          <SectionTitle>Decider Machine</SectionTitle>
          <p>
            Looking for a decider machine? This is one: put in the choices, press Decide, and the machine picks — no bias, no second
            opinions. Use the wheel when there are three or more options, draw lots when everyone needs a turn, and the coin when it is a
            straight yes or no. Each pick is made fresh by your browser, so the result is random every time.
          </p>
          <QuickRow>
            <QuickSet tool="decision" id="weighted">Run the decider machine</QuickSet>
          </QuickRow>
          <SectionTitle>Choice Maker</SectionTitle>
          <p>
            Need a random choice maker? Type each choice on its own line or paste them separated by commas, then press Decide. The wheel
            gives every choice an equal slice, so a list of four means a 25% chance each, and the ×2 and ×3 buttons let you tip the odds
            toward a favourite. Two choices? Use the <strong>Decide between 2</strong> button below. Choosing a person rather than a thing? The{" "}
            <Link prefetch={false} href="/random-name-picker" className={linkClass}>random name picker</Link> removes each winner as you go.
          </p>
          <QuickRow>
            <QuickSet tool="decision" id="two">Make a choice between 2</QuickSet>
          </QuickRow>
          <SectionTitle>Yes or no decision maker</SectionTitle>
          <p>Stuck on one question? Tap the button, then press Decide: the coin says Yes or No with an equal 50% chance. Type your question first if you want it on the result card.</p>
          <QuickRow>
            <QuickSet tool="decision" id="yesno">Flip yes or no</QuickSet>
          </QuickRow>
          <SectionTitle>Choose between two things (Decide between 2 options)</SectionTitle>
          <p>
            Need to <strong>choose between two things</strong> without overthinking? This loads Stay in or Go out into the wheel for a fair
            50/50 spin — edit the labels to your own two choices (such as Pizza vs. Tacos or Movie A vs. Movie B) and spin again. Planning an outing instead? Filter real plans by budget with the{" "}
            <Link prefetch={false} href="/date-ideas-generator" className={linkClass}>date ideas generator</Link>.
          </p>
          <QuickRow>
            <QuickSet tool="decision" id="two">Decide between 2</QuickSet>
          </QuickRow>
          <SectionTitle>Weighted decisions</SectionTitle>
          <p>
            When you lean one way but want chance to have a say, give the favourite more weight. In the example, Pizza has weight 3 and Tacos and Salad weight 1, so Pizza wins
            3 times in 5 on average (60%), and Tacos and Salad 20% each. Tap ×1 beside any option to change its weight.
          </p>
          <QuickRow>
            <QuickSet tool="decision" id="weighted">Try weighted dinner</QuickSet>
          </QuickRow>
          <SectionTitle>Draw lots, no repeats</SectionTitle>
          <p>For taking turns or working through a list: each option is drawn once before any can come back.</p>
          <QuickRow>
            <QuickSet tool="decision" id="lots">Draw lots</QuickSet>
          </QuickRow>
          <SectionTitle>When a random decision actually helps</SectionTitle>
          <p>
            Random choice is best for small decisions where every option is fine and the real cost is the time spent deciding: dinner, a
            movie, the order of turns, which chore to do first. A useful trick: spin, then notice how you feel about the answer. If you are
            relieved, go with it; if you are disappointed, you have just found out what you really wanted. For big, hard-to-reverse
            decisions, use the result as a nudge, not a verdict.
          </p>
          <SectionTitle>Need a different picker?</SectionTitle>
          <p>
            Picking a person from a class list? The <Link prefetch={false} href="/random-name-picker" className={linkClass}>random name picker</Link> removes
            each winner and can put everyone in a random order. Need a topic to talk about instead of a choice? <Link prefetch={false} href="/spin-the-wheel" className={linkClass}>Spin the topic wheel</Link>.
            Can&apos;t pick a number? Try the <Link prefetch={false} href="/number-randomizer" className={linkClass}>number randomizer</Link> (pick a number 1 or 2). Splitting a group? Use the <Link prefetch={false} href="/random-team-generator" className={linkClass}>random team generator</Link>, and for “what should I eat”
            with real dishes, try the <Link prefetch={false} href="/random-food-generator" className={linkClass}>random food generator</Link>.
          </p>
        </>
      }
    >
      <DecisionMaker />
    </GeneratorPageShell>
  );
}

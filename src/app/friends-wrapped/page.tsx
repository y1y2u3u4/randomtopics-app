import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import FriendsWrapped from "@/components/generators/FriendsWrapped";
import { AWARDS, PERSONALITIES } from "@/data/generators/friendsWrapped";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/friends-wrapped";
const TITLE = "Friends Wrapped Generator 2026: Free Year in Review Cards";
const DESCRIPTION = "Free Friends Wrapped generator for your friend group or best friend: 7 Wrapped-style 1080×1920 story cards with stats, an award for each friend, song, inside joke and group personality. No sign-up, no watermark.";
const SOCIAL = generatorSocial({ card: "friends-wrapped", title: TITLE, description: DESCRIPTION, alt: "Friends Wrapped — a 2026 year-in-review story card for a friend group" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["friends wrapped", "friends wrapped generator", "friend wrapped", "friendship wrapped", "best friend wrapped", "friends wrapped template", "wrapped for friends", "friend group year in review", "spotify wrapped for friends"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "What is Friends Wrapped?",
    answer: "Friends Wrapped is a year-in-review for your friend group, in the style of the music-app Wrapped recaps that come out every December. Instead of your top artists it shows how many times you hung out, your group chat's message count, your song and inside joke of the year, the moment everyone still talks about, an award for each friend and your friend group's personality.",
  },
  {
    question: "How do I make a Friends Wrapped?",
    answer: "Type your group name and add 2–8 friends, fill in hangouts and a rough message count, then add your top spot, song, inside joke, moment of the year and next year's goal (or press \"Fill the rest for me\"). The 7 cards update as you type. Press \"Save all 7 cards\" to download them, or share them straight to Instagram Stories from your phone.",
  },
  {
    question: "Can I make a Wrapped for just my best friend?",
    answer: "Yes. Add exactly two names and the cards switch to best-friend wording — \"Our year as best friends\", \"Messages between us\", \"Your friendship personality\" and \"The duo\" on the summary card.",
  },
  {
    question: "What size are the cards? Will they fit Instagram Stories?",
    answer: "Every card is 1080×1920 PNG, the exact size of an Instagram, TikTok or Snapchat story, so nothing gets cropped. On a phone, \"Save all 7 cards\" opens the share sheet with all seven images; on a computer they download one after another.",
  },
  {
    question: "Do I need to connect Spotify, Instagram or my group chat?",
    answer: "No. Nothing is connected or uploaded — you type the numbers yourself (a rough guess is fine) and the cards are drawn in your browser. It's free, with no sign-up and no watermark. Friends Wrapped isn't affiliated with Spotify.",
  },
  {
    question: "Can my friends see the same Wrapped?",
    answer: "Press \"Copy link\". Everything you typed is stored inside the link itself (after the #), so when your friends open it they see the same cards and can save them too. We don't keep a copy on a server.",
  },
  {
    question: "How are the awards and group personality picked?",
    answer: `There are ${AWARDS.length} awards (Group Therapist, Always Fashionably Late, Group Chat Ghost, Aux Cord Royalty…). Each friend gets a different one at random; tap an award to swap it or press "Shuffle awards". The group personality is one of ${PERSONALITIES.length} — it's matched to the vibe chips you pick, such as cozy nights in, chaotic plans or deep talks.`,
  },
];

export default function FriendsWrappedPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Friends Wrapped"
      heading={["Friends Wrapped", "Generator 2026"]}
      intro="Your friend group's year in review: hangouts, inside jokes, song of the year and an award for everyone — 7 story cards to post or send to the group chat."
      description={DESCRIPTION}
      updated="2026-12-02"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/most-likely-to", label: "Most likely to questions" },
        { href: "/topics/random-questions-to-ask-friends", label: "Questions to ask friends" },
        { href: "/group-date-ideas", label: "Group hangout ideas" },
      ]}
      inShort={
        <>
          This Friends Wrapped generator is free, needs no sign-up and adds no watermark. It works for a friend group (3–8 people) or a best
          friend (2 names). Add the names, your hangouts and message count, top spot, song
          and inside joke of the year, and it makes 7 story cards (1080×1920): cover, by the numbers, awards for each friend, soundtrack and joke,
          moment of the year, your friend group personality and a summary card. Save them as PNG images or share one link — nothing is uploaded.
        </>
      }
      content={
        <>
          <SectionTitle>How to make your Friends Wrapped</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li><strong>Name the group and add friends</strong> — 2–8 people. Two names makes it a best-friend Wrapped.</li>
            <li><strong>Guess the numbers</strong> — times you hung out and roughly how many messages the group chat sent. Nobody&apos;s checking.</li>
            <li><strong>Add the highlights</strong> — top spot, song of the year, inside joke, moment of the year and a goal for next year. Stuck? Tap a suggestion or &quot;Fill the rest for me&quot;.</li>
            <li><strong>Hand out awards</strong> — everyone gets one. Tap to swap until the Group Chat Ghost is the right person.</li>
            <li><strong>Save all 7 cards</strong> and post them as a story, or send the link so everyone gets a copy.</li>
          </ol>

          <SectionTitle>The 7 cards</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]"><th className="py-2 pr-3">Card</th><th className="py-2 pr-3">What&apos;s on it</th><th className="py-2">Comes from</th></tr>
              </thead>
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                <tr><td>1. Cover</td><td>Year, group name, everyone&apos;s names</td><td>Your names</td></tr>
                <tr><td>2. By the numbers</td><td>Hangouts, ≈ hours together, messages, ≈ per day, top spot</td><td>Your guesses</td></tr>
                <tr><td>3. Awards</td><td>One superlative per friend with a one-line roast</td><td>{AWARDS.length} awards, random or hand-picked</td></tr>
                <tr><td>4. Song &amp; joke</td><td>&quot;On repeat&quot; song of the year and the inside joke</td><td>You (or a suggestion)</td></tr>
                <tr><td>5. Moment of the year</td><td>The night everyone still talks about + next year&apos;s goal</td><td>You</td></tr>
                <tr><td>6. Group personality</td><td>e.g. The Side Quest Squad, The 2am Philosophers</td><td>{PERSONALITIES.length} personalities matched to your vibe</td></tr>
                <tr><td>7. Summary</td><td>The crew, awards, stats, song and personality on one card</td><td>Everything above</td></tr>
              </tbody>
            </table>
          </div>

          <SectionTitle>Friends Wrapped generator vs other options</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]"><th className="py-2 pr-3"></th><th className="py-2 pr-3">This generator</th><th className="py-2 pr-3">Single-card makers</th><th className="py-2">Editable template</th></tr>
              </thead>
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                <tr><td>Free cards</td><td>7 story cards</td><td>1 card (multi-card packs often paid)</td><td>Depends on the template</td></tr>
                <tr><td>Time to make</td><td>About 2 minutes</td><td>About 2 minutes</td><td>20–40 minutes of dragging text boxes</td></tr>
                <tr><td>An award for each friend</td><td>Yes, {AWARDS.length} to pick from</td><td>Rarely</td><td>Type them yourself</td></tr>
                <tr><td>Ideas when you&apos;re stuck</td><td>Suggestions + random fill</td><td>Some</td><td>Blank boxes</td></tr>
                <tr><td>Best-friend version</td><td>Automatic with 2 names</td><td>Sometimes</td><td>Separate template</td></tr>
                <tr><td>Share with the group</td><td>One link, everyone sees the same cards</td><td>Send the image</td><td>Send images by hand</td></tr>
                <tr><td>Sign-up / watermark</td><td>No / no</td><td>Varies</td><td>Usually an account</td></tr>
              </tbody>
            </table>
          </div>

          <SectionTitle>Ideas for your highlights</SectionTitle>
          <p>
            Not sure what to put? Good moments of the year are the ones with a story: the road trip that went sideways, the concert you screamed
            through, someone moving in, the 3am diner run. For the inside joke, pick the one you&apos;d have to explain to anyone outside the chat.
            Want more to talk about at the next hangout? Try{" "}
            <Link prefetch={false} href="/most-likely-to" className={linkClass}>most likely to questions</Link>,{" "}
            <Link prefetch={false} href="/topics/random-questions-to-ask-friends" className={linkClass}>random questions to ask friends</Link> or plan the
            next one with{" "}
            <Link prefetch={false} href="/group-date-ideas" className={linkClass}>group hangout ideas</Link>. Doing a music recap too? Make a{" "}
            <Link prefetch={false} href="/my-9-albums" className={linkClass}>My 9 albums grid</Link>.
          </p>
          <p className="text-xs text-[var(--text-muted)]">Friends Wrapped is an independent fan-made tool and is not affiliated with or endorsed by Spotify.</p>
        </>
      }
    >
      <FriendsWrapped />
    </GeneratorPageShell>
  );
}

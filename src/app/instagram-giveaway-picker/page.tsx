/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import InstagramGiveawayPicker from "@/components/generators/InstagramGiveawayPicker";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/instagram-giveaway-picker";
const UPDATED = "2026-12-27";
// Old title (rollback, 2026-12-15, 57 chars): "Instagram Giveaway Picker — Free Comment Winner Generator"
// Old desc  (rollback, 2026-12-15, 150 chars): "Free Instagram giveaway picker with no login. Paste comments or @handles, remove duplicates, filter #hashtags, pick 1–10 winners & backup certificate."
const TITLE = "Instagram Giveaway Picker: Free Comment Picker (No Login)";
const DESCRIPTION =
  "Free Instagram giveaway picker—no login or IG app. Paste comments, dedupe @handles, filter #hashtags, draw 1–10 winners + PNG certificate & backups.";

const SOCIAL = generatorSocial({
  card: "raffle-wheel",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Free Instagram Giveaway Picker — paste comments or @handles, remove duplicates, filter by #hashtag, pick 1 to 10 winners with backup winners and shareable certificate",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "instagram giveaway picker",
    "free instagram giveaway picker",
    "instagram comment picker",
    "ig giveaway picker no login",
    "random instagram winner picker",
    "instagram raffle picker",
    "pick instagram giveaway winner free",
    "instagram comment winner generator",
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
    question: "Do I need to log into Instagram or connect Facebook to use this giveaway picker?",
    answer:
      "No. This Instagram giveaway picker requires zero Instagram login, zero Facebook Business linking, and zero OAuth tokens. Simply copy and paste your comment list or @usernames (or import a CSV/TXT file) and run the draw 100% locally in your browser—keeping your creator account completely safe from third-party API permissions.",
  },
  {
    question: "How does the parser read pasted Instagram comments and @handles?",
    answer:
      "Paste one @username per line, @username: comment text, comma-separated handles, or raw comment blocks copied straight from Instagram on desktop. The parser automatically extracts each @handle, strips Instagram UI labels like 'Reply', '2h', or '12 likes', and pairs comments with their authors.",
  },
  {
    question: "How does Remove Duplicates work with a #hashtag or keyword filter?",
    answer:
      "Your keyword or #hashtag filter runs first, and Remove Duplicates runs second (case-insensitively on each @handle). That means if an entrant left one comment with your required #hashtag and a second casual reply without it, they still qualify once—and spamming multiple comments never buys extra odds when Remove Duplicates is checked.",
  },
  {
    question: "Can I pick multiple winners and backup winners in one draw?",
    answer:
      "Yes. Pick anywhere from 1 to 10 primary winners plus 0 to 5 backup (reserve) winners in a single cryptographically random draw. Backups are pulled from the remaining non-winning pool so a primary winner can never appear twice, giving you ready-to-contact alternates if someone does not claim their prize within 24–48 hours.",
  },
  {
    question: "How do I prove my Instagram giveaway draw was fair?",
    answer:
      "Every draw generates an Official Winner Certificate card showing the Giveaway Title, unique Draw ID, exact timestamp, total comments parsed, eligible entrant count, deduplication status, active #hashtag filter, winners, and backups. You can screenshot the card, click Save Certificate PNG for an Instagram Story image, or click Copy Announcement to paste into your caption.",
  },
  {
    question: "Is the winner selection truly random and private?",
    answer:
      "Yes. Winners are shuffled inside your browser using the Web Crypto API (window.crypto.getRandomValues) with unbiased rejection sampling—the same randomness source browsers use for encryption. Your pasted comments and CSV files are never uploaded to any server.",
  },
  {
    question: "How many comments can I paste for free?",
    answer:
      "You can paste or import up to 5,000 comments completely free with no paywall, no watermark, and no signup. Want to test the flow first? Click 'Try 100 Sample Entries' to run an instant demo draw.",
  },
];

const COMPARE_ROWS: [string, string, string][] = [
  ["Instagram / Facebook login required", "No login — paste or CSV", "Requires Business IG + FB login"],
  ["Free comment limit", "Up to 5,000 entries free", "Often capped at 50–100 comments"],
  ["One-click Remove Duplicates", "Included (case-insensitive @handle)", "Often paywalled"],
  ["Keyword & #hashtag filter", "Included + quick hashtag chips", "Pro plan on many apps"],
  ["Multiple winners (1–10) + Backups", "Included in one fair draw", "Usually 1 winner free"],
  ["Shareable Winner Certificate", "Screenshot card + PNG + Copy text", "Watermarked or paid"],
  ["Privacy", "100% browser-local Web Crypto", "Uploads account & comment data"],
];

export default function InstagramGiveawayPickerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Instagram Giveaway Picker"
      heading={["Instagram Giveaway", "Picker"]}
      intro="Pick fair Instagram giveaway winners with zero login. Paste comments or @handles, remove duplicates, filter by keyword or #hashtag, draw 1–10 winners plus backup winners, and export a timestamped Winner Certificate."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free, no-login <strong>Instagram giveaway picker</strong> turns any pasted list of Instagram
          comments or <code>@usernames</code> into a fair Web Crypto draw in seconds. Remove duplicate
          commenters in one click, filter by required keywords or <code>#hashtags</code>, choose 1–10 winners
          plus up to 5 backup winners, and copy or download a timestamped Winner Certificate card for your
          Instagram Story — 100% private in your browser.
        </>
      }
      related={[
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/random-name-picker", label: "Random name picker" },
        { href: "/instagram-font-generator", label: "Instagram font generator" },
        { href: "/raffle-wheel", label: "Raffle wheel" },
        { href: "/spin-the-wheel", label: "Spin the wheel" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/aesthetic-bio-maker", label: "Aesthetic bio maker" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>How to pick an Instagram giveaway winner without logging in</SectionTitle>
          <p>
            Many creators and small shops hesitate to hand Instagram account permissions to third-party
            giveaway apps—or run into strict 100-comment paywalls right before announcing a winner. Running
            a paste-and-pick draw locally in your browser avoids account risk and keeps the whole workflow
            transparent:
          </p>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Collect your entries:</strong> Copy your post&apos;s comment list or exported{" "}
              <code>@handle</code> sheet (CSV or TXT) and paste it into the box above. You can also click{" "}
              <em>Try 100 Sample Entries</em> to preview a complete draw immediately.
            </li>
            <li>
              <strong>Set fair rules:</strong> Keep <em>Remove Duplicates</em> checked for one entry per
              person (or uncheck it if every comment counts as a bonus entry), enter any required{" "}
              <code>#hashtag</code> or keyword, and exclude your own host handle if needed.
            </li>
            <li>
              <strong>Choose winners &amp; backups:</strong> Select 1–10 primary winners and 1–5 reserve
              backup winners so you already have a fair replacement if a winner misses the claim window.
            </li>
            <li>
              <strong>Announce with proof:</strong> Click <em>Pick Random Winner</em> to run the rolling
              draw, then share the timestamped <strong>Winner Certificate</strong> by copying the
              announcement text, saving the 1080px Certificate PNG, or screenshotting the card for your
              Instagram Story.
            </li>
          </ol>

          <SectionTitle>Why creators use a no-login Instagram comment picker</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-ig-giveaway-compare>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Feature</th>
                  <th className="py-2 pr-3">RandomTopics Picker</th>
                  <th className="py-2">Login-Wall IG Apps</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {COMPARE_ROWS.map(([feature, ours, theirs]) => (
                  <tr key={feature}>
                    <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">{feature}</td>
                    <td className="py-2 pr-3 text-[var(--neon-cyan)]">{ours}</td>
                    <td className="py-2 text-[var(--text-muted)]">{theirs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Giveaway transparency checklist before you post the winner</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Record your screen or share the Winner Certificate:</strong> Showing the total
              comments parsed, duplicates removed, Draw ID, and exact timestamp builds immediate trust with
              your followers.
            </li>
            <li>
              <strong>Always draw at least one backup winner:</strong> Setting 1–2 backups upfront avoids
              having to stage a second awkward draw if the first winner has closed DMs or never replies.
            </li>
            <li>
              <strong>Double-check Instagram&apos;s promotion rules:</strong> Include a quick note in your
              giveaway caption stating that your promotion is not sponsored, endorsed, or administered by
              Instagram. (RandomTopics is an independent browser tool and is not affiliated with Instagram
              or Meta.)
            </li>
          </ul>

          <SectionTitle>More free picker &amp; Instagram creator tools</SectionTitle>
          <p>
            Want to spin entrants live on Instagram Live or screen-record a colorful spinning wheel? Drop
            your list into our{" "}
            <a href="/wheel-of-names" className={linkClass}>
              Wheel of Names
            </a>{" "}
            or{" "}
            <a href="/raffle-wheel" className={linkClass}>
              raffle wheel
            </a>
            . Running a quick classroom or community draw without comments? Try the{" "}
            <a href="/random-name-picker" className={linkClass}>
              random name picker
            </a>
            . Polishing your giveaway post caption, headline, or creator profile? Style your text with the{" "}
            <a href="/instagram-font-generator" className={linkClass}>
              Instagram font generator
            </a>
            , or explore fresh content angles with the{" "}
            <a href="/" className={linkClass}>
              Random Topic Generator
            </a>
            .
          </p>
        </>
      }
    >
      <InstagramGiveawayPicker />
    </GeneratorPageShell>
  );
}

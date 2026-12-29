import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import NineGridMaker from "@/components/generators/NineGridMaker";
import NineGridTabs from "@/components/generators/NineGridTabs";
import NineGridExamples from "@/components/generators/NineGridExamples";
import EXAMPLES from "@/data/generators/my9Examples.json";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/my-9-albums";
// Old title (rollback, 2026-12-02): "My 9 Albums Template (My9Albums) — Make Your 3×3 Album Grid Free"
// Old title (rollback, 2026-12-05, 58 chars): "My 9 Albums: Top 9 Albums Grid Maker (Free 3×3 PNG Export)"
// Old desc  (rollback, 2026-12-05, 149 chars): "Make your My 9 Albums 3×3 grid free: search real album covers, tap 9 favorites and export a 1080×1080 or story PNG instantly. No signup, no watermark."
// Old title (rollback, 2026-12-06, 57 chars): "My 9 Albums (My9Albums) — Free 3×3 Album Grid Maker (PNG)"
// Old desc  (rollback, 2026-12-06, 149 chars): "Make your My 9 Albums (My9Albums) 3×3 grid free! Search real album covers, tap 9 picks & export an instant 1080×1080 HD PNG. No signup, no watermark."
const TITLE = "My 9 Albums: Free 1-Click 3×3 Album Grid Maker (No Signup)";
const DESCRIPTION =
  "Build your My 9 Albums (My9Albums) 3×3 grid now! Search real covers, tap 9 picks & export a free HD PNG in 1 click—instant, no signup, no watermark.";

const SOCIAL = generatorSocial({ card: "my-9-albums", title: TITLE, description: DESCRIPTION, alt: "My 9 Albums template — a 3×3 grid of album covers" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["my 9 albums", "my 9 albums template", "top 9 albums grid maker", "my 9 favorite albums", "3x3 album grid maker", "3x3 album chart", "9 albums that made me", "album grid maker"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "How do I make my 9 albums grid?", answer: "Type an album or artist into the search box and tap a cover to drop it into the next empty square. When all nine squares are filled, press Download PNG (or Share image on your phone) and post it." },
  { question: "Can I use this as a top 9 albums or 3×3 album chart maker?", answer: "Yes. Pick your top 9 albums of all time, the 9 albums that made you, or your top 9 of the year, customize the grid title, toggle captions on or off, and export a crisp 1080×1080 square or 1080×1920 story PNG in one click." },
  { question: "Can I change the order?", answer: "Yes. Tap one square, then tap another to swap them, or drag a cover onto another square on a computer. To replace a cover, tap its square first and then pick the new album." },
  { question: "What size is the image?", answer: "1080×1080 pixels by default — the square size Instagram, X and Threads show best. Tick Story size for a 1080×1920 image for Instagram or TikTok stories. There is no watermark." },
  { question: "Where do the covers come from?", answer: "Album art comes from Deezer's and Apple's public music catalogs and loads straight into your browser. We don't upload or store your grid. If an album is missing, upload your own picture for that square." },
  { question: "Can I share the grid as a link?", answer: "Copy link keeps your nine picks in the page address, so anyone who opens it sees the same grid and can download it too. Pictures you upload stay on your device and are not part of the link." },
  { question: "Is there a my9albums alternative with no watermark?", answer: "This page is one: it is free, needs no account and adds no watermark. It searches two album catalogs (Deezer and Apple), lets you upload a cover for anything missing, exports a square or story-size PNG and saves your grid in a share link. The same template also works for movies, games, anime, books, songs and shows." },
];

export default function MyNineAlbumsPage() {
  return (
    <GeneratorPageShell
      locale="en"
      compactHeroOnMobile
      path={PATH}
      name="My 9 Albums"
      heading={["My 9 Albums", "Free 3×3 Grid Maker"]}
      intro="Build your Top 9 Albums 3×3 grid in seconds: search real album covers, tap 9 picks, reorder effortlessly, and export a 1080×1080 or story PNG in one click — free, no signup, no watermark."
      description={DESCRIPTION}
      updated="2026-12-02"
      faq={FAQ}
      related={[{ href: "/tier-list-maker", label: "Free Tier List Maker" }, { href: "/random-album-generator", label: "Random Album Generator" }, { href: "/my-9-songs", label: "My 9 Songs" }, { href: "/my-9-artists", label: "My 9 Artists" }, { href: "/games-that-shaped-me", label: "Games That Shaped Me" }, { href: "/my-9-movies", label: "My 9 Movies" }, { href: "/my-9-grid", label: "My 9 grid from your own pictures" }, { href: "/friends-wrapped", label: "Friends Wrapped ideas" }]}
      inShort="Search any album, tap nine covers into the 3×3 top 9 albums grid, reorder by tapping two squares, and download a 1080×1080 PNG or 1080×1920 story image in one click. Free, no account, no watermark — real album art loads straight from Deezer's and Apple's catalogs in your browser."
      afterTool={<NineGridExamples kind="albums" path={PATH} examples={EXAMPLES.albums} />}
      content={
        <>
          <SectionTitle>What is My 9 Albums?</SectionTitle>
          <p dangerouslySetInnerHTML={{ __html: "<strong>My 9 Albums</strong> is a social trend: a 3×3 grid of the nine albums that made you, shared on X, Threads, Instagram and Reddit. This free top 9 albums grid maker does the fiddly part — finding crisp square cover art, aligning your 3×3 album chart and exporting a watermark-free PNG — so you only have to choose." }} />
          <SectionTitle>How to make your 3×3 album grid in 3 steps</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li><strong>Search real album art</strong> — type an album or artist name (or upload your own cover for local releases).</li>
            <li><strong>Fill and reorder 9 squares</strong> — tap a cover to place it; tap any two squares to swap positions.</li>
            <li><strong>Export or share in one click</strong> — download a 1080×1080 square PNG, switch to 1080×1920 story size, or copy a shareable link.</li>
          </ol>
          <SectionTitle>Ideas for your grid</SectionTitle>
          <p dangerouslySetInnerHTML={{ __html: "Nine albums that made me · top 9 albums of all time · nine albums I'd take to a desert island · my 9 albums of the year · my 9 albums from high school · nine perfect albums with no skips · 9 albums to introduce someone to a genre." }} />
          <p>
            Doing a full year-in-review with your group chat? Pair your album chart with{" "}
            <Link prefetch={false} href="/friends-wrapped" className={linkClass}>Friends Wrapped ideas</Link>{" "}
            for slide categories, funny friend awards, and group chat recap prompts — or discover fresh classics to add to your grid with our{" "}
            <Link prefetch={false} href="/random-album-generator" className={linkClass}>random album generator</Link>.
          </p>
        </>
      }
    >
      <NineGridTabs current="albums" />
      <NineGridMaker kind="albums" />
    </GeneratorPageShell>
  );
}

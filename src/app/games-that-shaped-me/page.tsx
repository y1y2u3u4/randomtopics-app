/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import NineGridMaker from "@/components/generators/NineGridMaker";
import NineGridTabs from "@/components/generators/NineGridTabs";
import NineGridExamples from "@/components/generators/NineGridExamples";
import EXAMPLES from "@/data/generators/my9Examples.json";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/games-that-shaped-me";
const TITLE = "Games That Shaped Me: Free 3x3 Video Game Grid Maker";
const DESCRIPTION =
  "Pick 9 video games that shaped you. Search to auto-fill box art, drag to rank your grid and export a free HD PNG or Story. No watermark, no login.";

const SOCIAL = generatorSocial({ card: "games-that-shaped-me", title: TITLE, description: DESCRIPTION, alt: "Games That Shaped Me template — a 3×3 grid of video game covers" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["Games That Shaped Me", "video game grid maker", "top 9 games template", "3x3 games grid", "9 games that made me"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "Do I need to log in or sign up to make and export a Games That Shaped Me 3×3 grid?", answer: "No login or account is required. Search nine video games to auto-fill Wikipedia box art in about 1 minute, drag or tap to reorder your 3×3 grid, and 1-click export a watermark-free 1080×1080 HD PNG, 1080×1920 Story image, or shareable link straight from your browser." },
  { question: "How do I make a Games That Shaped Me grid?", answer: "Search each game and tap its cover into the 3×3 grid, put your earliest or most important game first, then Download PNG or Share image. It takes about one minute with no login and the title is printed on the image." },
  { question: "Which games can I find?", answer: "Search covers games with a Wikipedia article — Nintendo, PlayStation, Xbox, PC and retro titles. A few famous games have no cover there (Minecraft is one); for those, upload your own picture for that square." },
  { question: "Can I rearrange the games?", answer: "Tap one square and then another to swap them, or drag a cover onto another square. Tap a square first if you want the next game to go exactly there." },
  { question: "What size is the image?", answer: "1080×1080 pixels by default — the square size Instagram, X and Threads show best. Tick Story size for a 1080×1920 image for Instagram or TikTok stories. There is no watermark." },
  { question: "Can I share the grid as a link?", answer: "Copy link keeps your nine picks in the page address, so anyone who opens it sees the same grid and can download it too. Pictures you upload stay on your device and are not part of the link." },
  { question: "Is this a 9 games that define me template too?", answer: "Yes. “9 games that define me”, “9 games that shaped me”, “9 games that shaped who I am”, “9 games that made me”, “top 9 games”, and “9 favorite games” are all the same 3×3 template — type your own title above the grid (for example “9 games that shaped me”) and it is printed on the image." },
  { question: "Is there a 9 Games That Shaped Who I Am template?", answer: "This is it. Type “9 games that shaped who I am” as the title, fill the nine squares in the order the games came into your life, and download the 3×3 image. The title is printed on the picture, so the grid explains itself when you post it." },
  { question: "Is this a top 9 games maker?", answer: "Yes — a top 9 is the same 3×3 grid. Type “My top 9 games” as the title, put your number one game in the top-left square and rank the rest left to right, then download the PNG." },
  { question: "Does the Games That Shaped Me template work on a phone?", answer: "Yes. Everything runs in your phone browser: search a game, tap its cover into the 3×3 grid, then tap Share image to send the picture straight to Instagram, X, Threads or TikTok, or Download PNG to save it. Nothing to install and no signup." },
  { question: "How do I make an “about me” videogames grid?", answer: "Type “About me: videogames” (or “About me — games”) as the title, search the nine video games that say the most about you and tap their covers into the 3×3 grid, then Download PNG or Share image. It is the same Games That Shaped Me grid people pin to their profile as an about-me post." },
  { question: "Games That Shaped Me or My 9 grid — which should I use?", answer: "Use this Games That Shaped Me template when your picks are video games: it searches games and adds the box art for you. Use the My 9 grid maker when you want to fill the squares with your own photos or screenshots — anything at all." },
  { question: "Does this Games That Shaped Me template auto-fill video game box art for free?", answer: "Yes. Search any game title above the 3×3 grid and tap a match to auto-fill its box art into the next square—covering Nintendo, PlayStation, Xbox, PC, indie, and retro titles—or upload your own image for any square. Export a watermark-free 1080×1080 HD PNG, Story, or share link with no login." },
  { question: "How do I download my Games That Shaped Me 3×3 grid as an HD PNG without a watermark?", answer: "Fill all nine squares by searching game titles (or uploading your own cover), drag or tap two squares to set your order, then click Download PNG for a crisp 1080×1080 square—or tick Story size for 1080×1920. Every export is 100% watermark-free with no login or signup." },
  { question: "Can I make a Top 9 Games or Games That Shaped Me 3×3 grid in 60 seconds with no login?", answer: "Yes. Type nine video game titles into the search box above to auto-fill box art into your 3×3 grid, drag or tap squares to rank them, and export a crisp 1080×1080 HD PNG, 1080×1920 Story, or shareable link in 1 click—100% free, no watermark, and no login." },
];

export default function GamesThatShapedMePage() {
  return (
    <GeneratorPageShell
      locale="en"
      compactHeroOnMobile
      path={PATH}
      name="Games That Shaped Me"
      heading={["Games That Shaped Me:", "Free 3×3 Video Game Grid Maker"]}
      intro="Build your Games That Shaped Me grid. Search for nine video games and tap each match to auto-fill box art. Drag to rank your picks, then export a free 1080×1080 HD PNG or Story image with no watermark or login."
      description={DESCRIPTION}
      updated="2026-12-19"
      faq={FAQ}
      related={[
        { href: "/my-9-albums", label: "My 9 Albums" },
        { href: "/my-9-movies", label: "My 9 Movies" },
        { href: "/my-9-characters", label: "My 9 Characters" },
        { href: "/my-9-anime", label: "My 9 Anime" },
        { href: "/my-9-books", label: "My 9 Books" },
        { href: "/my-9-grid", label: "My 9 grid from your own pictures" },
        { href: "/4-characters-i-like", label: "4 Characters I Like template" },
        { href: "/roll-a-username-codes", label: "Roll a Username codes" },
        { href: "/would-you-rather", label: "Would You Rather generator" },
        { href: "/question-of-the-day", label: "Question of the Day" },
      ]}
      inShort="Search any video game, tap nine covers into the 3×3 grid, reorder them, and download a 1080×1080 PNG or a story-size image. Box art comes from each game's Wikipedia article — Nintendo, PlayStation, Xbox, PC and retro — and you can upload your own picture for anything missing."
      afterTool={<NineGridExamples kind="games" path={PATH} examples={EXAMPLES.games} />}
      content={
        <>
          <SectionTitle>What is Games That Shaped Me?</SectionTitle>
          <p><strong>Games That Shaped Me</strong> is a 3×3 grid of nine video games that changed how you play. The maker finds the box art and turns your picks into one image.</p>
          <SectionTitle>About me videogames: a 3×3 grid that introduces you</SectionTitle>
          <p>
            The <strong>about me videogames</strong> template is the same nine-square grid used as a profile intro: instead of a bio, you post the nine video games that
            tell people who you are — the one you grew up with, your comfort game, the one you have the most hours in. Set the title to &ldquo;About me: videogames&rdquo;, fill
            the grid and pin the image to your X, Threads or Instagram profile.
          </p>
          <SectionTitle>How to choose your nine games</SectionTitle>
          <p>
            Start with the first game you owned. Add one you played with a sibling or friend, one that got you through a hard year,
            one that made you love a genre and one you still return to. Arrange them in the order you discovered them.
          </p>
          <SectionTitle>How to make your Games That Shaped Me grid</SectionTitle>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Keep “Games That Shaped Me” or enter your own title above the grid.</li>
            <li>Search a game and tap its cover; it drops into the next empty square.</li>
            <li>Fill all nine, then tap two squares to swap them until the order tells your story.</li>
            <li>Press Download PNG for a 1080×1080 square, tick Story size for 1080×1920, or Copy link to share the grid itself.</li>
          </ol>
          <SectionTitle>Games That Shaped Me template vs My 9 grid</SectionTitle>
          <p>
            This page is the <strong>Games That Shaped Me template</strong>: search a game and its box art drops into the grid, so you never hunt for covers. For a grid of your own photos, screenshots or anything that is not a game, use the <a href="/my-9-grid" className={linkClass}>My 9 grid maker</a>. Albums, movies, anime and characters have their own templates in the tabs above the grid.
          </p>
          <SectionTitle>Ideas for your grid</SectionTitle>
          <p>Try a theme like childhood games, indie favorites or nine games you would replay forever.</p>
        </>
      }
    >
      <NineGridTabs current="games" />
      <NineGridMaker kind="games" />
    </GeneratorPageShell>
  );
}

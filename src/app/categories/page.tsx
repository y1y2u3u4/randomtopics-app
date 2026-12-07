import RandomGeneratorsGroup from "@/components/generators/RandomGeneratorsGroup";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { CATEGORIES } from "@/data/types";
import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";

const PARTY_GAMES = [
  { href: "/pictionary-word-generator", emoji: "✏️", label: "Pictionary Word Generator", detail: "Easy to hard words, timer and teams" },
  { href: "/pictionary-phrase-generator", emoji: "🖌️", label: "Pictionary Phrases", detail: "2–4 word phrases and idioms" },
  { href: "/pictionary-words", emoji: "🖍️", label: "Pictionary Word List", detail: "Printable words by theme" },
  { href: "/21-questions", emoji: "🔍", label: "21 Questions", detail: "Friends, couples, kids + guessing" },
];

const CHRISTMAS_PICKS = [
  { href: "/charades/christmas", emoji: "🎅", label: "Christmas Charades", detail: "272 holiday words, movies, songs & timer" },
  { href: "/question-of-the-day/christmas", emoji: "🎄", label: "Christmas Question of the Day", detail: "40 December QOTD prompts for class, family & work" },
  { href: "/trivia-questions/christmas", emoji: "❓", label: "Christmas Trivia", detail: "Holiday Q&As with timer & team scoreboard" },
  { href: "/secret-santa-generator", emoji: "🎁", label: "Secret Santa Generator", detail: "Name draw with exclusions & private links" },
];

export const metadata: Metadata = withSocial({
  title: { absolute: "Browse Random Topics by 16 Categories — Free Directory" },
  description:
    "Browse free random topics across 16 categories: science, philosophy, psychology, history, tech & more. Pick any category for instant conversation ideas.",
  alternates: { canonical: "/categories" },
});

export default function CategoriesPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 mv-content mv-content-topic">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <h1
            className="text-3xl sm:text-4xl font-bold text-center mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Browse Topics by <span className="gradient-text">Category</span>
          </h1>
          <p className="text-center text-[var(--text-muted)] mb-12 max-w-2xl mx-auto">
            Explore our collection of random topics organized into 16 categories.
            Click any category to generate topics from that area.
          </p>
          <div className="glass-card p-5 sm:p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-[var(--neon-cyan)]/20">
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Not sure which subject to choose?</p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                Let the dedicated picker assign one of these 16 subjects instantly.
              </p>
            </div>
            <Link prefetch={false}
              href="/random-subject-generator"
              className="text-sm font-semibold text-[var(--neon-cyan)] whitespace-nowrap hover:underline"
            >
              Open the Random Subject Generator →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <Link prefetch={false}
                key={cat.id}
                href={`/categories/${cat.id}`}
                className="glass-card p-6 hover:border-[var(--accent-blue)]/30 transition-all hover:translate-y-[-2px] group"
              >
                <span className="text-3xl mb-3 block">{cat.emoji}</span>
                <h2
                  className="text-lg font-semibold mb-2 group-hover:text-[var(--accent-blue)] transition-colors"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {cat.label}
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  {cat.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-10" data-categories-christmas>
          <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>🎄 December &amp; Christmas games</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CHRISTMAS_PICKS.map((g) => (
              <Link prefetch={false} key={g.href} href={g.href} className="glass-card p-4 border-[var(--neon-pink)]/20 hover:border-[var(--neon-cyan)]/40 transition-all">
                <span className="font-semibold">{g.emoji} {g.label}</span>
                <span className="block text-sm text-[var(--text-muted)] mt-1">{g.detail}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12" data-categories-games>
          <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>Party games</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PARTY_GAMES.map((g) => (
              <Link prefetch={false} key={g.href} href={g.href} className="glass-card p-4 hover:border-[var(--accent-blue)]/30 transition-all">
                <span className="font-semibold">{g.emoji} {g.label}</span>
                <span className="block text-sm text-[var(--text-muted)] mt-1">{g.detail}</span>
              </Link>
            ))}
          </div>
        </section>
        <RandomGeneratorsGroup locale="en" />
      </main>
      <Footer />
    </>
  );
}

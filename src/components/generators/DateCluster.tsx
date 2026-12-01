import Link from "next/link";
import { DATE_IDEAS, VIBE_LABELS, type DateIdea } from "@/data/generators/dateIdeas";
import { costLabel, WHERE_LABEL } from "@/lib/generators/dateIdeas";
import { SectionTitle, linkClass } from "./GeneratorPageShell";

// Shared pieces for the date ideas cluster (2026-12-01).

export const DATE_CLUSTER = [
  { href: "/date-ideas-generator", label: "Date ideas generator", emoji: "🎟️" },
  { href: "/date-night-generator", label: "Date night generator", emoji: "🌙" },
  { href: "/cheap-date-ideas", label: "Cheap date ideas", emoji: "💸" },
  { href: "/double-date-ideas", label: "Double date ideas", emoji: "👯" },
  { href: "/group-date-ideas", label: "Group date ideas", emoji: "🧑‍🤝‍🧑" },
] as const;

export const TINDER_SOURCE = "https://www.tinderpressroom.com/2026-12-01-TINDERS-YEAR-IN-SWIPE-TM-2026";

/** Facts from Tinder's Year in Swipe 2026 (Censuswide survey of 4,000 singles, published 2026-12-01). */
export function DatingTrends({ focus }: { focus: "group" | "cheap" | "effort" | "all" }) {
  const rows = [
    { key: "group", stat: "59%", text: "of singles went on a double date in the past year, and 48% brought a friend along on a first date." },
    { key: "group", stat: "63%", text: "introduced a match to their friend group — Tinder calls it “friendsourcing”." },
    { key: "cheap", stat: "63%", text: "prefer inexpensive or casual dates — the “downsized dating” trend for 2027." },
    { key: "effort", stat: "2027", text: "“Effort signaling”: actually planning the date (a time, a place, a plan) is what reads as interest." },
  ];
  const ordered = focus === "all" ? rows : [...rows.filter((r) => r.key === focus), ...rows.filter((r) => r.key !== focus)];
  return (
    <>
      <SectionTitle>What daters want in 2027</SectionTitle>
      <ul className="grid gap-2 sm:grid-cols-2 not-prose">
        {ordered.map((r) => (
          <li key={r.text} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <span className="block text-2xl font-extrabold text-[#ff8aa8]" style={{ fontFamily: "var(--font-display)" }}>{r.stat}</span>
            <span className="text-sm">{r.text}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-[var(--text-muted)]">
        Source: <a href={TINDER_SOURCE} className={linkClass} rel="noopener" target="_blank">Tinder Year in Swipe 2026</a> (Censuswide survey of 4,000 singles plus Tinder platform data, Jan–Sep 2026).
      </p>
    </>
  );
}

/** The full idea list as plain HTML, so the page is useful (and crawlable) without JavaScript. */
export function IdeaTable({ ideas, title }: { ideas: DateIdea[]; title: string }) {
  return (
    <>
      <SectionTitle>{title}</SectionTitle>
      <ol className="space-y-2 list-decimal pl-5">
        {ideas.map((i) => (
          <li key={i.id}>
            <strong className="text-[var(--text-primary)]">{i.title}</strong> — {i.pitch}{" "}
            <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">({costLabel(i.usd)} · {WHERE_LABEL[i.where]} · {i.vibes.map((v) => VIBE_LABELS[v].split(" ").slice(1).join(" ")).join(", ")})</span>
          </li>
        ))}
      </ol>
    </>
  );
}

export function ClusterLinks({ path }: { path: string }) {
  return (
    <>
      <SectionTitle>More date tools</SectionTitle>
      <ul className="grid gap-2 sm:grid-cols-2">
        {DATE_CLUSTER.filter((c) => c.href !== path).map((c) => (
          <li key={c.href}><Link prefetch={false} href={c.href} className={linkClass}>{c.emoji} {c.label}</Link></li>
        ))}
        <li><Link prefetch={false} href="/topics/first-date-conversation-topics" className={linkClass}>☕ First date conversation topics</Link></li>
        <li><Link prefetch={false} href="/topics/conversation-starters-for-couples" className={linkClass}>💬 Conversation starters for couples</Link></li>
        <li><Link prefetch={false} href="/couples-daily-question" className={linkClass}>💞 Couples daily question</Link></li>
        <li><Link prefetch={false} href="/this-or-that/couples" className={linkClass}>⚖️ This or That for couples</Link></li>
      </ul>
    </>
  );
}

export const IDEA_COUNT = DATE_IDEAS.length;

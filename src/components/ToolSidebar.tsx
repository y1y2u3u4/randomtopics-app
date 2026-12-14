import { keepPlaying } from "@/data/relatedTools";
import { esNext } from "@/data/nextCards";
import { generatorsFor } from "@/data/generators/registry";

export interface SidebarItem {
  href: string;
  label: string;
  emoji: string;
}

/**
 * Shared desktop 2-column flex shell (Item #1482):
 * - Below xl (<1280px): untouched single-column flow, zero horizontal overflow.
 * - Desktop xl (>=1280px): left main content column (min-w-0 flex-1) + fixed 300px right <aside>
 *   stretching to the full content height (xl:items-stretch) so Mediavine can anchor a
 *   300x600 sticky sidebar unit below the compact link card with CLS <= 0.1.
 */
export const TOOL_DESKTOP_SHELL_CLASS =
  "xl:max-w-[1320px] xl:mx-auto xl:px-6 xl:flex xl:items-stretch xl:gap-8";

const POPULAR_EN: SidebarItem[] = [
  { href: "/wheel-of-names", label: "Wheel of Names", emoji: "🎡" },
  { href: "/spin-the-wheel", label: "Spin the Wheel", emoji: "🎯" },
  { href: "/random-word-generator", label: "Random Word Generator", emoji: "🔠" },
  { href: "/random-number-generator", label: "Random Number Generator", emoji: "🔢" },
  { href: "/random-country-generator", label: "Random Country Generator", emoji: "🌍" },
  { href: "/wu-tang-name-generator", label: "Wu-Tang Name Generator", emoji: "🥋" },
  { href: "/random-object-generator", label: "Random Object Generator", emoji: "🧸" },
  { href: "/random-nfl-team-generator", label: "Random NFL Team Generator", emoji: "🏈" },
  { href: "/date-calculator", label: "Date Calculator", emoji: "🗓️" },
  { href: "/charades", label: "Charades Generator", emoji: "🎭" },
];

const POPULAR_ID: SidebarItem[] = [
  { href: "/id/generator-nama-china", label: "Generator Nama China", emoji: "🏮" },
  { href: "/id/generator-nama-jepang", label: "Generator Nama Jepang", emoji: "🎌" },
  { href: "/id/generator-nama-korea", label: "Generator Nama Korea", emoji: "🇰🇷" },
  { href: "/wheel-of-names", label: "Wheel of Names", emoji: "🎡" },
  { href: "/random-word-generator", label: "Random Word Generator", emoji: "🔠" },
];

const HEADINGS = {
  en: { label: "Popular & Related", sub: "Jump to another free tool" },
  es: { label: "Populares y relacionados", sub: "Abre otra herramienta gratis" },
  id: { label: "Populer & Terkait", sub: "Coba generator gratis lainnya" },
} as const;

function buildSidebarItems(path: string, locale: "en" | "es" | "id"): SidebarItem[] {
  const seen = new Set<string>([path]);
  const out: SidebarItem[] = [];
  const push = (item: SidebarItem) => {
    if (seen.has(item.href) || out.length >= 7) return;
    seen.add(item.href);
    out.push(item);
  };

  if (locale === "es") {
    for (const t of esNext(path)) push({ href: t.href, label: t.label, emoji: t.emoji });
    for (const g of generatorsFor("es", { crossLinks: true })) {
      push({ href: g.href, label: g.label, emoji: g.emoji });
    }
    return out;
  }

  if (locale === "id") {
    for (const item of POPULAR_ID) push(item);
    return out;
  }

  for (const t of keepPlaying(path, 5)) {
    push({ href: t.href, label: t.label, emoji: t.emoji });
  }
  for (const item of POPULAR_EN) push(item);
  return out;
}

/**
 * Desktop-only (xl >= 1280px) 300px semantic <aside> sidebar.
 * Renders a compact Popular/Related native <a href> card at the top followed by
 * clean vertical runway for Mediavine's automatic sticky sidebar unit.
 * Never injects manual ad scripts or placeholder ad boxes.
 */
export default function ToolSidebar({
  path,
  locale = "en",
}: {
  path: string;
  locale?: "en" | "es" | "id";
}) {
  const items = buildSidebarItems(path, locale);
  if (items.length === 0) return null;
  const copy = HEADINGS[locale];

  return (
    <aside
      aria-label={copy.label}
      data-mv-sidebar="true"
      className="hidden xl:flex xl:flex-col xl:w-[300px] xl:shrink-0 xl:min-h-[800px] xl:pt-10 xl:pb-16 mv-sidebar sidebar print:hidden"
    >
      <section className="glass-card p-5">
        <h2
          className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {copy.label}
        </h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{copy.sub}</p>
        <ul className="mt-3 space-y-1.5">
          {items.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                data-mv-sidebar-link="true"
                className="group flex items-center gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--neon-cyan)]/30 hover:bg-white/[0.04] hover:text-[var(--neon-cyan)]"
              >
                <span className="shrink-0 text-base" aria-hidden="true">
                  {item.emoji}
                </span>
                <span className="min-w-0 truncate font-medium text-[var(--text-primary)] group-hover:text-[var(--neon-cyan)]">
                  {item.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}

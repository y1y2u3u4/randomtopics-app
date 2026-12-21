import NextLink from "@/components/NextLink";
import { TRY_ONE_MORE } from "@/data/tryOneMore";

// Static SSR "Try One More · Popular Next Picks" bar rendered immediately below
// the main result area on high-traffic US English tool pages. Uses native <a href>
// via NextLink for full-document navigation and zero CLS (fixed min-heights,
// static server HTML, no post-interaction pop-in).
export default function TryOneMoreBar({ path }: { path: string }) {
  const picks = TRY_ONE_MORE[path];
  if (!picks?.length) return null;

  return (
    <nav
      aria-label="Try One More · Popular Next Picks"
      data-try-one-more={path}
      className="max-w-3xl mx-auto px-4 sm:px-6 pt-3 pb-2 print:hidden"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--neon-cyan)]">
          Try One More · Popular Next Picks
        </p>
        <span className="hidden sm:inline text-[11px] text-[var(--text-muted)]">
          Free · Instant · No login
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
        {picks.map((pick, i) => (
          <NextLink
            key={pick.href}
            event="next_card_click"
            from={path}
            href={pick.href}
            slot={`try_one_more_${i + 1}`}
            className="glass-card group flex min-h-[60px] items-center gap-2.5 px-3 py-2.5 transition-colors hover:border-[var(--neon-cyan)]/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]"
          >
            <span className="shrink-0 text-xl leading-none" aria-hidden="true">
              {pick.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs sm:text-[13px] font-bold leading-tight text-[var(--text-primary)] group-hover:text-[var(--neon-cyan)]">
                {pick.label}
              </span>
              <span className="mt-0.5 block truncate text-[11px] leading-tight text-[var(--text-muted)]">
                {pick.hook}
              </span>
            </span>
          </NextLink>
        ))}
      </div>
    </nav>
  );
}

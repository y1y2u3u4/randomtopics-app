import { track, type GtagParams } from "./track";

export const CANONICAL_ORIGIN = "https://randomtopics.app";
export const EMBED_BREAKOUT_FROM = "embed_breakout";
export const EMBED_BREAKOUT_SRC = "iframe";
export const EMBED_PREVIEW_PARAM = "embed_preview";
export const EMBED_LANDING_STORAGE_KEY = "rt_embed_landing_reported";

export type BreakoutNavMethod = "top" | "blank" | "location" | "native" | "none";

export type TrackFn = (eventName: string, params?: GtagParams) => void;

export interface BreakoutWindowLike {
  self?: unknown;
  top?: { location?: { href: string } } | null;
  open?: (url?: string | URL, target?: string, features?: string) => Window | null;
  location?: { href: string; pathname?: string; search?: string };
}

export interface BreakoutMouseEventLike {
  preventDefault?: () => void;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  button?: number;
}

const EXCLUDED_BREAKOUT_PATH = /^\/(?:embed|internal)(?:\/|$)|^\/(?:(?:es|tr|pt|fr|de|ja)\/)?privacy(?:\/|$)/i;
const SAFE_SRC_TOKEN = /^[a-z0-9_-]{1,32}$/i;

let sessionLandingReported = false;

/** True when running inside an iframe (cross-origin SecurityError counts as framed). */
export function isFramed(
  win: Pick<BreakoutWindowLike, "self" | "top"> | undefined = typeof window !== "undefined" ? window : undefined,
): boolean {
  if (!win) return false;
  try {
    return win.self !== win.top;
  } catch {
    return true;
  }
}

/** True when ?embed_preview=1 is present for QA verification. */
export function isEmbedPreview(search?: string): boolean {
  const raw = search ?? (typeof window !== "undefined" ? window.location.search : "");
  if (!raw) return false;
  try {
    return new URLSearchParams(raw).get(EMBED_PREVIEW_PARAM) === "1";
  } catch {
    return false;
  }
}

/** True when either framed inside an iframe or previewed via ?embed_preview=1. */
export function isEmbedded(
  win?: Pick<BreakoutWindowLike, "self" | "top">,
  search?: string,
): boolean {
  return isFramed(win) || isEmbedPreview(search);
}

/** Dedicated iframe widgets (/embed*), internal dashboards, and privacy pages skip the breakout banner. */
export function isBreakoutExcludedPath(pathname?: string): boolean {
  const raw = pathname ?? (typeof window !== "undefined" ? window.location.pathname : "");
  if (!raw) return false;
  return EXCLUDED_BREAKOUT_PATH.test(raw);
}

export function normalizeBreakoutPath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function sanitizeBreakoutSrc(raw: string | null | undefined): string {
  if (raw && SAFE_SRC_TOKEN.test(raw)) return raw;
  return EMBED_BREAKOUT_SRC;
}

/**
 * Build the canonical https://randomtopics.app breakout URL for the current page.
 * Strips embed_preview, attaches ?from=embed_breakout&src=iframe, and preserves
 * any other query params and hash fragment.
 */
export function buildEmbedBreakoutUrl(
  inputHref?: string,
  canonicalOrigin: string = CANONICAL_ORIGIN,
): string {
  const rawHref = inputHref ?? (typeof window !== "undefined" ? window.location.href : `${canonicalOrigin}/`);
  const base = new URL(canonicalOrigin);
  const current = new URL(rawHref, base);
  const pathname = normalizeBreakoutPath(current.pathname);
  const target = new URL(pathname, base);
  const params = new URLSearchParams(current.search);
  params.delete(EMBED_PREVIEW_PARAM);
  params.set("from", EMBED_BREAKOUT_FROM);
  params.set("src", EMBED_BREAKOUT_SRC);
  target.search = params.toString();
  target.hash = current.hash;
  return target.toString();
}

/**
 * Remove embed breakout query parameters (from, src) when from=embed_breakout
 * and return a relative URL suitable for history.replaceState.
 */
export function stripEmbedLandingParams(inputHref: string): string {
  const parsed = new URL(inputHref, CANONICAL_ORIGIN);
  const params = new URLSearchParams(parsed.search);
  if (params.get("from") === EMBED_BREAKOUT_FROM) {
    params.delete("from");
    params.delete("src");
  }
  const qs = params.toString();
  return `${parsed.pathname}${qs ? `?${qs}` : ""}${parsed.hash}`;
}

/**
 * Navigate the top window to the canonical URL. If a sandboxed iframe blocks
 * _top navigation, gracefully fall back to window.open(url, '_blank', 'noopener,noreferrer').
 */
export function openBreakoutUrl(
  url: string,
  win: BreakoutWindowLike | undefined = typeof window !== "undefined" ? window : undefined,
): Exclude<BreakoutNavMethod, "native"> {
  if (!win) return "none";

  if (typeof win.open === "function") {
    try {
      const topOpened = win.open(url, "_top");
      if (topOpened) return "top";
    } catch {
      // Blocked by iframe sandbox; fall through to _blank fallback.
    }

    try {
      // Per HTML spec, 'noopener,noreferrer' opens the tab and returns null.
      win.open(url, "_blank", "noopener,noreferrer");
      return "blank";
    } catch {
      // Fall through to location fallbacks.
    }
  }

  try {
    if (win.top && win.top !== win.self && win.top.location) {
      win.top.location.href = url;
      return "top";
    }
  } catch {
    // Cross-origin top.location blocked.
  }

  try {
    if (win.location) {
      win.location.href = url;
      return "location";
    }
  } catch {
    // Ignore navigation errors.
  }

  return "none";
}

export function handleEmbedBreakoutClick(
  e: BreakoutMouseEventLike | null | undefined,
  opts: {
    url: string;
    path: string;
    locale?: string;
    win?: BreakoutWindowLike;
    trackFn?: TrackFn;
  },
): BreakoutNavMethod {
  const emit = opts.trackFn ?? track;
  emit("embed_breakout_click", {
    path: normalizeBreakoutPath(opts.path),
    src: EMBED_BREAKOUT_SRC,
    locale: opts.locale ?? (typeof document !== "undefined" ? document.documentElement.lang || "en" : "en"),
  });

  if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (typeof e.button === "number" && e.button !== 0))) {
    return "native";
  }

  e?.preventDefault?.();
  return openBreakoutUrl(opts.url, opts.win);
}

/**
 * When landing top-level on the main domain with ?from=embed_breakout:
 * 1. Report `embed_landing` (GA4 + Umami) at most once per browser session.
 * 2. Clean `from` & `src` via history.replaceState so refreshes and shared URLs
 *    stay clean and never double-count.
 */
export function trackEmbedLandingIfNeeded(opts: {
  href?: string;
  win?: Pick<BreakoutWindowLike, "self" | "top">;
  storage?: Pick<Storage, "getItem" | "setItem"> | null;
  hist?: Pick<History, "state" | "replaceState"> | null;
  locale?: string;
  trackFn?: TrackFn;
} = {}): boolean {
  if (isFramed(opts.win)) return false;

  const rawHref = opts.href ?? (typeof window !== "undefined" ? window.location.href : "");
  if (!rawHref) return false;

  let parsed: URL;
  try {
    parsed = new URL(rawHref, CANONICAL_ORIGIN);
  } catch {
    return false;
  }

  if (parsed.searchParams.get("from") !== EMBED_BREAKOUT_FROM) return false;

  const store =
    opts.storage !== undefined
      ? opts.storage
      : (() => {
          try {
            return typeof sessionStorage !== "undefined" ? sessionStorage : null;
          } catch {
            return null;
          }
        })();

  const hist =
    opts.hist !== undefined
      ? opts.hist
      : typeof history !== "undefined"
        ? history
        : null;

  let alreadyReported = sessionLandingReported;
  if (!alreadyReported) {
    try {
      alreadyReported = store?.getItem(EMBED_LANDING_STORAGE_KEY) === "1";
    } catch {
      alreadyReported = false;
    }
  }

  const cleanedUrl = stripEmbedLandingParams(rawHref);
  const path = normalizeBreakoutPath(parsed.pathname);
  const src = sanitizeBreakoutSrc(parsed.searchParams.get("src"));
  const locale =
    opts.locale ?? (typeof document !== "undefined" ? document.documentElement.lang || "en" : "en");

  // Always clean breakout query parameters via history.replaceState so reloads
  // and shared links stay canonical and never re-trigger landing attribution.
  try {
    if (hist?.replaceState) {
      hist.replaceState(hist.state ?? null, "", cleanedUrl);
    }
  } catch {
    // Ignore history API restrictions.
  }

  if (alreadyReported) {
    sessionLandingReported = true;
    return false;
  }

  sessionLandingReported = true;
  try {
    store?.setItem(EMBED_LANDING_STORAGE_KEY, "1");
  } catch {
    // Ignore storage write errors (e.g. private browsing restrictions).
  }

  const emit = opts.trackFn ?? track;
  emit("embed_landing", {
    path,
    src,
    locale,
  });

  return true;
}

export function resetEmbedLandingStateForTest(): void {
  sessionLandingReported = false;
}

"use client";

import { useEffect, useSyncExternalStore, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import {
  buildEmbedBreakoutUrl,
  handleEmbedBreakoutClick,
  isBreakoutExcludedPath,
  isEmbedded,
  trackEmbedLandingIfNeeded,
} from "@/lib/embedBreakout";

function subscribeLocation(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("popstate", callback);
  };
}

function getClientEmbeddedSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const currentPath = window.location.pathname || "/";
  return !isBreakoutExcludedPath(currentPath) && isEmbedded(window, window.location.search);
}

function getServerEmbeddedSnapshot(): boolean {
  return false;
}

/**
 * Lightweight iframe breakout bar (G-RA-06).
 * Renders ZERO DOM nodes during SSR and on normal top-level visits so layout
 * and CLS are completely untouched.
 */
export default function EmbedBreakoutBanner() {
  const pathname = usePathname();
  const showBanner = useSyncExternalStore(
    subscribeLocation,
    getClientEmbeddedSnapshot,
    getServerEmbeddedSnapshot,
  );

  useEffect(() => {
    trackEmbedLandingIfNeeded();
  }, [pathname]);

  if (!showBanner) return null;

  const currentPath = window.location.pathname || pathname || "/";
  const breakoutUrl = buildEmbedBreakoutUrl(window.location.href);
  const locale = document.documentElement.lang || "en";

  const onBreakoutClick = (e: MouseEvent<HTMLAnchorElement>) => {
    handleEmbedBreakoutClick(e, {
      url: breakoutUrl,
      path: currentPath,
      locale,
      win: window,
    });
  };

  return (
    <div
      data-embed-breakout="topbar"
      role="region"
      aria-label="Open full version on RandomTopics.app"
      className="w-full bg-[#0e0e1a]/95 border-b border-white/10 text-[#eef2ff] px-3 py-2 print:hidden"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-center sm:justify-between gap-2 text-xs sm:text-sm">
        <span className="hidden sm:inline text-[#c5cde6] truncate">
          Viewing embedded preview — get the full experience on RandomTopics.app
        </span>
        <a
          href={breakoutUrl}
          target="_top"
          rel="noopener noreferrer"
          data-embed-breakout-cta="topbar"
          onClick={onBreakoutClick}
          className="inline-flex items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-bold text-white whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2d78]"
          style={{ background: "linear-gradient(135deg, #ff2d78 0%, #ff6b35 100%)" }}
        >
          Open Full Version on RandomTopics.app ↗
        </a>
      </div>
    </div>
  );
}

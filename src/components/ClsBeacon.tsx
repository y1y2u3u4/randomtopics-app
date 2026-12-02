"use client";
import { useEffect } from "react";
import { isProductionHost } from "@/lib/analyticsEnvironment";
import { createClsSessionTracker, cwvClsProps, cwvClsSampled } from "@/lib/cwvCls";

const SESSION_KEY = "__rt_cwv_cls_sampled";

function isSessionSampled(): boolean {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing === "1") return true;
    if (existing === "0") return false;
    const sampled = cwvClsSampled(Math.random());
    window.sessionStorage.setItem(SESSION_KEY, sampled ? "1" : "0");
    return sampled;
  } catch {
    return cwvClsSampled(Math.random());
  }
}

type LayoutShiftEntry = PerformanceEntry & {
  value?: number;
  hadRecentInput?: boolean;
};

// Lightweight real-visitor CLS sampler (G-05). Reports at most one `cwv_cls`
// event per page view on visibilitychange (hidden) or pagehide for a 10%
// session sample. Renders nothing and adds zero blocking scripts.
export default function ClsBeacon() {
  useEffect(() => {
    const path = location.pathname;
    if (!isProductionHost(location.hostname) || path.startsWith("/internal")) return;
    if (typeof PerformanceObserver === "undefined") return;
    if (!isSessionSampled()) return;

    const tracker = createClsSessionTracker();
    const ingest = (entries: readonly PerformanceEntry[]) => {
      for (const raw of entries) {
        const entry = raw as LayoutShiftEntry;
        tracker.add({
          value: typeof entry.value === "number" ? entry.value : 0,
          startTime: entry.startTime,
          hadRecentInput: Boolean(entry.hadRecentInput),
        });
      }
    };

    let observer: PerformanceObserver | null = null;
    try {
      observer = new PerformanceObserver((list) => ingest(list.getEntries()));
      observer.observe({ type: "layout-shift", buffered: true });
    } catch {
      return;
    }

    let sent = false;
    const send = () => {
      if (sent || location.pathname !== path) return;
      try {
        if (observer) ingest(observer.takeRecords());
      } catch {
        /* ignore takeRecords errors */
      }
      const track = window.umami?.track;
      if (!track) return;
      sent = true;
      try {
        track("cwv_cls", cwvClsProps({ path, cls: tracker.value(), width: window.innerWidth }));
      } catch {
        /* analytics must never break the page */
      }
    };

    const hidden = () => {
      if (document.visibilityState === "hidden") send();
    };
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", send);

    return () => {
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", send);
      try {
        observer?.disconnect();
      } catch {
        /* ignore */
      }
    };
  }, []);

  return null;
}

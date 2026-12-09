"use client";
import { useEffect, type ReactNode } from "react";
import { INITIAL_HISTORY_READY } from "@/lib/initialHistoryGuard";

export default function AdDocumentBoundary({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Parent router effects register popstate in this same effect flush. Defer
    // the handoff until they have run; normal hydrated navigation stays with Next.
    queueMicrotask(() => window.dispatchEvent(new Event(INITIAL_HISTORY_READY)));
  }, []);
  return children;
}

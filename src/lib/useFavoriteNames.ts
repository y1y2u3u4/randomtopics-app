import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";

const CHANGE = "rt:favorite-names-change";

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(CHANGE, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(CHANGE, refresh);
  };
}

function parse(raw: string | null): string[] {
  try {
    const data = JSON.parse(raw ?? "[]");
    return Array.isArray(data) ? [...new Set<string>(data.filter(n => typeof n === "string"))] : [];
  } catch {
    return [];
  }
}

/** Starred names kept in localStorage; they stay in memory when storage rejects writes. */
export function useFavoriteNames(key: string) {
  const raw = useSyncExternalStore(subscribe, () => {
    try { return localStorage.getItem(key); } catch { return null; }
  }, () => null);
  const [pending, setPending] = useState<string[] | null>(null);
  const favorites = pending ?? parse(raw);

  useLayoutEffect(() => {
    if (!pending) return;
    try { localStorage.setItem(key, JSON.stringify(pending)); } catch { return; }
    window.dispatchEvent(new Event(CHANGE));
  }, [key, pending]);
  useEffect(() => subscribe(() => setPending(null)), []);

  const toggle = (name: string) => setPending(prev => {
    const names = prev ?? parse(raw);
    return names.includes(name) ? names.filter(n => n !== name) : [...names, name];
  });
  return { favorites, toggle, unsaved: pending !== null };
}

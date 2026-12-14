"use client";

import { useState, useSyncExternalStore } from "react";

// A one-time snapshot after mount. Later edits belong to the component,
// so unrelated renders and storage writes must not restore the initial value.
export function useBrowserSnapshot<T>(read: () => T) {
  const [store] = useState(() => {
    let initialized = false;
    let value: T | undefined;
    return {
      subscribe(notify: () => void) {
        if (!initialized) {
          value = read();
          initialized = true;
          notify();
        }
        return () => {};
      },
      getSnapshot: () => value,
    };
  });
  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => undefined);
}

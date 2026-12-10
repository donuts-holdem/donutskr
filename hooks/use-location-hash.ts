"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("hashchange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("hashchange", listener);
  };
}

/** location.hash를 읽고, 기록을 남기지 않고(replaceState) 바꾼다. */
export function useLocationHash() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const replace = useCallback((next: string) => {
    history.replaceState(null, "", next);
    listeners.forEach(listener => listener());
  }, []);
  return [hash, replace] as const;
}

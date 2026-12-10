"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(key: string) {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

/** 같은 기기·브라우저에서 유지되는 완료 표시. 저장소를 쓸 수 없으면 false로 동작한다. */
export function useStoredFlag(key: string) {
  const value = useSyncExternalStore(subscribe, () => read(key), () => false);
  const set = useCallback(() => {
    try {
      localStorage.setItem(key, "1");
    } catch {
      // 사생활 보호 모드 등: 완료 화면은 이번 방문에서만 보인다.
    }
    listeners.forEach(listener => listener());
  }, [key]);
  return [value, set] as const;
}

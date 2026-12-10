"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * 단계가 바뀌면 화면 맨 위로 올리고 새 단계 영역으로 포커스를 옮긴다.
 * 첫 렌더에서는 아무것도 하지 않는다.
 */
export function useStepFocus(step: number) {
  const regionRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    regionRef.current?.focus({ preventScroll: true });
  }, [step]);
  const markMoved = useCallback(() => { moved.current = true; }, []);
  return { regionRef, markMoved };
}

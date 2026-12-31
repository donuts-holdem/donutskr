"use client";

import { useEffect, useRef } from "react";

/** 달력 자리. 달력은 첫 화면보다 늦게 도착해 브라우저가 #calendar를 찾지 못하므로, 도착했을 때 그 자리로 내려간다. */
export function CalendarAnchor({ className, children }: { className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 기다리는 동안 이미 스크롤했으면 옮기지 않는다.
    if (window.location.hash === "#calendar" && window.scrollY === 0) ref.current?.scrollIntoView();
  }, []);

  return <div ref={ref} id="calendar" className={className}>{children}</div>;
}

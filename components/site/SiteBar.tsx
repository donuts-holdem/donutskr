"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 위에 붙어 따라오는 머리 영역. 화면 맨 위의 표식이 보이지 않을 만큼 내려가면 떠 있는 알약으로 바뀌고,
 * 다시 올라오면 흰 띠로 돌아온다. 모양과 움직임은 app/globals.css의 .site-bar가 정한다.
 */
export function SiteBar({ children }: { children: React.ReactNode }) {
  const markerRef = useRef<HTMLDivElement>(null);
  const [floating, setFloating] = useState(false);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;
    const observer = new IntersectionObserver(([entry]) => setFloating(!entry.isIntersecting));
    observer.observe(marker);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={markerRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-24 w-px" />
      <header className="site-bar" data-floating={floating || undefined}>
        <div aria-hidden="true" className="site-bar-surface" />
        <div className="site-bar-inner">{children}</div>
      </header>
    </>
  );
}

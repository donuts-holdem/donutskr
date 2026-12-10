"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { useLocationHash } from "@/hooks/use-location-hash";
import { cn } from "@/lib/utils";

type Program = "apl" | "join";

const TABS: { id: Program; label: string }[] = [
  { id: "apl", label: "APL INTERCOLLEGIATE" },
  { id: "join", label: "DO:NUTS 가입신청" },
];

/** #join(이전 주소 #school 포함)이면 가입신청, 그 밖에는 APL 참가신청을 연다. */
export function ProgramTabs({ apl, join }: { apl: ReactNode; join: ReactNode }) {
  const [hash, replaceHash] = useLocationHash();
  const selected: Program = hash === "#join" || hash === "#school" ? "join" : "apl";
  const tabRefs = useRef<Record<Program, HTMLButtonElement | null>>({ apl: null, join: null });

  function select(program: Program) {
    replaceHash(program === "apl" ? "#apl" : "#join");
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.code)) return;
    event.preventDefault();
    const index = TABS.findIndex(tab => tab.id === selected);
    const nextIndex =
      event.code === "Home" ? 0
        : event.code === "End" ? TABS.length - 1
          : (index + (event.code === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    const next = TABS[nextIndex].id;
    select(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <>
      <div
        role="tablist"
        aria-label="참가 프로그램"
        onKeyDown={onKeyDown}
        className="mx-auto mt-4.5 flex w-full max-w-tabs gap-2.5 px-5 sm:mt-6 sm:px-3"
      >
        {TABS.map(tab => {
          const active = tab.id === selected;
          return (
            <button
              key={tab.id}
              ref={element => { tabRefs.current[tab.id] = element; }}
              type="button"
              role="tab"
              id={`${tab.id}-tab`}
              aria-selected={active}
              aria-controls={`${tab.id}-panel`}
              tabIndex={active ? 0 : -1}
              onClick={() => select(tab.id)}
              className={cn(
                "flex-1 rounded-md border px-1.5 py-3.5 text-micro font-bold transition-colors sm:px-2.5 sm:py-4 sm:text-small",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange",
                active ? "border-orange bg-orange-wash text-orange" : "border-line bg-bg text-ink hover:border-ink-faint",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <main id="main-content">
        <div role="tabpanel" id="apl-panel" aria-labelledby="apl-tab" hidden={selected !== "apl"}>{apl}</div>
        <div role="tabpanel" id="join-panel" aria-labelledby="join-tab" hidden={selected !== "join"}>{join}</div>
      </main>
    </>
  );
}

"use client";

import { useOptimistic, useTransition } from "react";
import { setProfilePublic } from "@/app/members/actions";

export function PublicToggle({ isPublic, approved }: { isPublic: boolean; approved: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(isPublic);
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      setOptimistic(!optimistic);
      await setProfilePublic(!optimistic);
    });
  }

  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={optimistic}
        aria-busy={pending}
        onClick={toggle}
        className="inline-flex items-center gap-3 rounded-md text-small font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
      >
        <span className={`relative h-6 w-11 rounded-pill transition-colors ${optimistic ? "bg-orange-ink" : "bg-line"}`}>
          <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow-feed transition-all ${optimistic ? "left-5.5" : "left-0.5"}`} />
        </span>
        프로필 공개
      </button>
      <p className="mt-1.5 text-micro text-ink-mute">
        {!optimistic ? "지금은 나만 볼 수 있습니다." : approved ? "누구나 공개 프로필 주소로 볼 수 있습니다." : "운영진 승인 후 공개됩니다."}
      </p>
    </div>
  );
}

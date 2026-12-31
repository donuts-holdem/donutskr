"use client";

import { useState, useTransition } from "react";
import { recordNoticeRoomRequest } from "@/app/members/actions";
import { cn } from "@/lib/utils";

export const NOTICE_ROOM_URL = "https://invite.kakao.com/tc/mIklG8Acbj";

/** 누른 기록을 남기고 공지톡방 초대 링크를 새 창으로 연다. 기록이 실패해도 링크는 연다. */
export function NoticeRoomButton({ requestedAt }: { requestedAt: string | null }) {
  const [pending, startTransition] = useTransition();
  const [requested, setRequested] = useState(requestedAt);

  function open() {
    window.open(NOTICE_ROOM_URL, "_blank", "noopener,noreferrer");
    startTransition(async () => {
      const result = await recordNoticeRoomRequest();
      if (result.ok) setRequested(new Date().toISOString());
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={open}
        aria-busy={pending}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-pill bg-kakao px-6 py-3.5 text-lead font-bold text-kakao-ink transition-transform",
          "hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange",
        )}
      >
        도너츠 공지톡방 입장 신청 <span aria-hidden="true">↗</span><span className="sr-only">(새 창)</span>
      </button>
      {requested && (
        <p role="status" className="mt-3 text-small text-ink-mute">
          {new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(requested))}에 입장을 신청했습니다.
        </p>
      )}
    </div>
  );
}

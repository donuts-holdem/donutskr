"use client";

import { StatusView } from "@/components/site/StatusView";

export default function SiteError({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return (
    <div role="alert">
      <StatusView title="페이지를 불러오지 못했습니다." body="잠시 후 다시 시도해 주세요. 계속 안 되면 인스타그램 DM으로 알려 주세요.">
        <button
          type="button"
          onClick={() => unstable_retry()}
          className="rounded-control bg-orange-ink px-6 py-4 text-small font-bold text-white transition-colors hover:bg-orange-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
        >
          다시 시도
        </button>
      </StatusView>
    </div>
  );
}

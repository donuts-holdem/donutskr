"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="space-y-4 py-16 text-center">
      <p className="text-sm text-muted-foreground">신청 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
      <Button variant="outline" onClick={reset}>다시 시도</Button>
    </div>
  );
}

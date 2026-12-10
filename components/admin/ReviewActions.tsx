"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { reviewResult } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ReviewActions({ resultId, label }: { resultId: string; label: string }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(approve: boolean) {
    startTransition(async () => {
      const result = await reviewResult(resultId, approve, approve ? "" : reason);
      if (result.error) toast.error(result.error);
      else toast.success(approve ? `${label} 승인했습니다.` : `${label} 반려했습니다.`);
    });
  }

  if (rejecting) {
    return (
      <div className="w-full space-y-2 sm:w-72">
        <Textarea
          aria-label={`${label} 반려 사유`}
          placeholder="회원에게 보여 줄 반려 사유"
          maxLength={300}
          value={reason}
          onChange={event => setReason(event.target.value)}
          autoFocus
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => setRejecting(false)} disabled={pending}>취소</Button>
          <Button type="button" variant="destructive" size="sm" onClick={() => submit(false)} disabled={pending || !reason.trim()}>반려</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-2">
      <Button type="button" size="sm" onClick={() => submit(true)} disabled={pending}>승인</Button>
      <Button type="button" size="sm" variant="outline" onClick={() => setRejecting(true)} disabled={pending}>반려</Button>
    </div>
  );
}

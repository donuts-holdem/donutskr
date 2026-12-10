"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { setMemberApproval } from "@/app/admin/actions";
import { Switch } from "@/components/ui/switch";

export function MemberApprovalSwitch({ memberId, name, approved }: { memberId: string; name: string; approved: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(approved);
  const [, startTransition] = useTransition();
  return (
    <Switch
      checked={optimistic}
      aria-label={`${name} 공지톡방 입장 승인`}
      onCheckedChange={next => startTransition(async () => {
        setOptimistic(next);
        const result = await setMemberApproval(memberId, next);
        if (result.error) toast.error(result.error);
      })}
    />
  );
}

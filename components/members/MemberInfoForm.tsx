"use client";

import { useActionState } from "react";
import { updateMemberInfo, type ActionState } from "@/app/members/actions";
import { FieldError, NextButton } from "@/components/apply/primitives";
import { MemberInfoFields, type MemberDefaults } from "@/components/members/MemberInfoFields";

export function MemberInfoForm({ defaults }: { defaults: MemberDefaults }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(updateMemberInfo, {});
  return (
    <form action={action} aria-describedby="member-info-status">
      <MemberInfoFields defaults={defaults} />
      <div className="mt-6 flex items-center justify-end gap-4">
        {state.ok && !pending && <span role="status" className="text-small text-orange-ink">저장했습니다.</span>}
        <NextButton type="submit" disabled={pending}>{pending ? "저장 중…" : "정보 저장"}</NextButton>
      </div>
      <FieldError id="member-info-status">{state.error}</FieldError>
    </form>
  );
}

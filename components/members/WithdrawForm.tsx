"use client";

import { useActionState } from "react";
import { withdraw, type ActionState } from "@/app/members/actions";
import { FieldError, FieldLabel, TextInput } from "@/components/apply/primitives";

export function WithdrawForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(withdraw, {});
  return (
    <form action={action} aria-describedby="withdraw-error">
      <FieldLabel htmlFor="withdraw-confirm">확인을 위해 ‘탈퇴’를 입력해 주세요.</FieldLabel>
      <TextInput id="withdraw-confirm" name="confirm" autoComplete="off" required />
      <button
        type="submit"
        disabled={pending}
        className="mt-6 rounded-control bg-error px-6 py-4 text-small font-bold text-white hover:bg-orange-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange disabled:cursor-wait"
      >
        {pending ? "탈퇴 처리 중…" : "탈퇴하고 모든 정보 삭제"}
      </button>
      <FieldError id="withdraw-error">{state.error}</FieldError>
    </form>
  );
}

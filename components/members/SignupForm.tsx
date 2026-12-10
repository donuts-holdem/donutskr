"use client";

import { useActionState } from "react";
import { completeSignup, type ActionState } from "@/app/members/actions";
import { Card, Choice, FieldError, Hint, NextButton } from "@/components/apply/primitives";
import { MemberInfoFields } from "@/components/members/MemberInfoFields";

export function SignupForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(completeSignup, {});
  return (
    <form action={action} aria-describedby="signup-error">
      <Card>
        <MemberInfoFields />
      </Card>
      <Card>
        <h3>개인정보 수집·이용 안내</h3>
        <p>
          운영 주체: 도너츠<br />
          이용 목적: 가입 확인, 회원 관리, 공지톡방 입장 승인 및 활동 안내<br />
          필수 항목: 이름, 대학(소속), 재학 여부, 전화번호, 생년월일, 소셜 로그인 식별 정보<br />
          선택 항목: 프로필 사진, 입상 기록과 증빙 자료<br />
          보유 기간: 회원 탈퇴 시까지 (탈퇴하면 바로 삭제)
        </p>
        <Hint>동의를 거부할 수 있으나, 필수 항목에 동의하지 않으면 가입할 수 없습니다. 자세한 내용은 개인정보처리방침에서 확인할 수 있습니다.</Hint>
        <Choice type="checkbox" name="consent" required>개인정보 수집·이용 안내를 확인했으며 동의합니다.</Choice>
      </Card>
      <div className="mt-6 flex justify-end">
        <NextButton type="submit" disabled={pending} aria-busy={pending}>{pending ? "저장 중…" : "가입 신청 완료하기"}</NextButton>
      </div>
      <FieldError id="signup-error">{state.error}</FieldError>
    </form>
  );
}

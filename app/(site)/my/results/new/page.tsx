import type { Metadata } from "next";
import { Lead, StepTitle } from "@/components/apply/primitives";
import { ResultForm } from "@/components/members/ResultForm";
import { requireMember } from "@/lib/members/server";

export const metadata: Metadata = { title: "입상 기록 제출 | DO:NUTS", robots: { index: false } };

export default async function NewResultPage() {
  const { member } = await requireMember();
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-10 pb-16 sm:px-9 sm:pt-14">
      <StepTitle>입상 기록 제출</StepTitle>
      <Lead>운영진이 증빙을 확인한 뒤 승인하면 프로필에 표시됩니다. <span className="text-orange-ink">*</span> 필수 항목</Lead>
      <ResultForm memberId={member.id} />
    </div>
  );
}

import type { Metadata } from "next";
import { Lead } from "@/components/apply/primitives";
import { ResultForm } from "@/components/members/ResultForm";
import { PageBand } from "@/components/site/PageBand";
import { requireMember } from "@/lib/members/server";

export const metadata: Metadata = { title: "입상 기록 제출", robots: { index: false } };

export default async function NewResultPage() {
  const { member } = await requireMember();
  return (
    <>
      <PageBand>
        <h1 className="text-4xl leading-tight font-bold tracking-title break-keep sm:text-display sm:leading-display sm:tracking-display">입상 기록 제출</h1>
      </PageBand>
      <div className="mx-auto w-full max-w-page px-5 pt-8 pb-20 sm:px-9 sm:pt-12 sm:pb-28">
        <div className="max-w-3xl">
          <Lead>운영진이 증빙을 확인한 뒤 승인하면 프로필에 표시됩니다. <span className="text-orange-ink">*</span> 필수 항목</Lead>
          <ResultForm memberId={member.id} />
        </div>
      </div>
    </>
  );
}

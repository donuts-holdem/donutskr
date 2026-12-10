import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Lead, StepTitle } from "@/components/apply/primitives";
import { ResultForm } from "@/components/members/ResultForm";
import { ResultStatus } from "@/components/members/ResultStatus";
import { RESULT_COLUMNS, requireMember, type TournamentResult } from "@/lib/members/server";

export const metadata: Metadata = { title: "입상 기록 수정 | DO:NUTS", robots: { index: false } };

export default async function EditResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, member } = await requireMember();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await supabase.from("tournament_results").select(RESULT_COLUMNS).eq("id", id).eq("member_id", member.id).maybeSingle();
  if (!data) notFound();
  const result = data as TournamentResult;
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-10 pb-16 sm:px-9 sm:pt-14">
      <div className="mb-3"><ResultStatus status={result.status} /></div>
      <StepTitle>입상 기록 수정</StepTitle>
      <Lead>
        {result.status === "rejected" && result.reject_reason
          ? <>반려 사유: <strong className="text-error">{result.reject_reason}</strong> — 고쳐서 다시 제출해 주세요.</>
          : "수정하면 다시 운영진 검토를 거칩니다."}
      </Lead>
      <ResultForm memberId={member.id} result={result} />
    </div>
  );
}

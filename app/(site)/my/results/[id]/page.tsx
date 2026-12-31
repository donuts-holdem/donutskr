import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Lead } from "@/components/apply/primitives";
import { ResultForm } from "@/components/members/ResultForm";
import { ResultStatus } from "@/components/members/ResultStatus";
import { PageBand } from "@/components/site/PageBand";
import { RESULT_COLUMNS, requireMember, type TournamentResult } from "@/lib/members/server";

export const metadata: Metadata = { title: "입상 기록 수정", robots: { index: false } };

export default async function EditResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, member } = await requireMember();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await supabase.from("tournament_results").select(RESULT_COLUMNS).eq("id", id).eq("member_id", member.id).maybeSingle();
  if (!data) notFound();
  const result = data as TournamentResult;
  return (
    <>
      <PageBand>
        <h1 className="text-4xl leading-tight font-bold tracking-title break-keep sm:text-display sm:leading-display sm:tracking-display">입상 기록 수정</h1>
      </PageBand>
      <div className="mx-auto w-full max-w-page px-5 pt-8 pb-20 sm:px-9 sm:pt-12 sm:pb-28">
        <div className="max-w-3xl">
          <div className="mb-3"><ResultStatus status={result.status} /></div>
          <Lead>
            {result.status === "rejected" && result.reject_reason
              ? <>반려 사유: <strong className="text-error">{result.reject_reason}</strong> — 고쳐서 다시 제출해 주세요.</>
              : "수정하면 다시 운영진 검토를 거칩니다."}
          </Lead>
          <ResultForm memberId={member.id} result={result} />
        </div>
      </div>
    </>
  );
}

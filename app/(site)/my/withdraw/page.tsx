import type { Metadata } from "next";
import { Card, Lead } from "@/components/apply/primitives";
import { WithdrawForm } from "@/components/members/WithdrawForm";
import { PageBand } from "@/components/site/PageBand";
import { requireMember } from "@/lib/members/server";

export const metadata: Metadata = { title: "회원 탈퇴", robots: { index: false } };

export default async function WithdrawPage() {
  await requireMember();
  return (
    <>
      <PageBand>
        <h1 className="text-4xl leading-tight font-bold tracking-title break-keep sm:text-display sm:leading-display sm:tracking-display">회원 탈퇴</h1>
      </PageBand>
      <div className="mx-auto w-full max-w-page px-5 pt-8 pb-20 sm:px-9 sm:pt-12 sm:pb-28">
        <div className="max-w-3xl">
          <Lead>탈퇴하면 아래 정보가 바로 삭제되고 되돌릴 수 없습니다.</Lead>
          <Card>
            <ul className="list-disc space-y-1 pl-5 text-small text-ink-soft">
              <li>가입 정보(이름, 대학, 재학 여부, 전화번호, 생년월일)</li>
              <li>프로필 사진과 공개 프로필</li>
              <li>입상 기록과 올린 증빙 사진</li>
              <li>카카오·구글 로그인 연결</li>
            </ul>
            <p>공지톡방에서 나가는 것은 카카오톡에서 직접 해 주세요.</p>
          </Card>
          <div className="mt-6"><WithdrawForm /></div>
        </div>
      </div>
    </>
  );
}

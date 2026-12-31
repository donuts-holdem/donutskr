import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/members/actions";
import { EmptyHand } from "@/components/activities/EmptyHand";
import { Card, primaryButton } from "@/components/apply/primitives";
import { AvatarUploader } from "@/components/members/AvatarUploader";
import { DeleteResultButton } from "@/components/members/DeleteResultButton";
import { MemberInfoForm } from "@/components/members/MemberInfoForm";
import { ProfileTable } from "@/components/members/ProfileTable";
import { PublicToggle } from "@/components/members/PublicToggle";
import { ResultStatus } from "@/components/members/ResultStatus";
import { ShareImageButton } from "@/components/members/ShareImageButton";
import { listMyResults, requireMember, totalApprovedPrize } from "@/lib/members/server";
import { formatWon } from "@/lib/members/validation";
import { publicStorageUrl } from "@/lib/storage";

export const metadata: Metadata = { title: "마이페이지", robots: { index: false } };

const textLink = "text-small font-bold text-orange-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange";

export default async function MyPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { member } = await requireMember();
  const results = await listMyResults();
  const { saved } = await searchParams;
  const total = totalApprovedPrize(results);
  const approved = results.filter(result => result.status === "approved");
  const avatarUrl = publicStorageUrl("avatars", member.avatar_path);
  const publicLive = member.profile_public && member.approved_at;

  return (
    <>
      <ProfileTable
        name={member.name}
        detail={`${member.school} · ${member.enrollment_status}`}
        status={member.approved_at ? "운영진 승인 완료" : "운영진 승인 대기 중"}
        total={total}
        approvedCount={approved.length}
        card={<AvatarUploader memberId={member.id} url={avatarUrl} name={member.name} />}
      />
      <div className="mx-auto w-full max-w-page px-5 pb-20 sm:px-9 sm:pb-28">
        <div className="flex flex-col gap-6 border-b border-line py-8 sm:flex-row sm:items-center sm:justify-between">
          <PublicToggle isPublic={member.profile_public} approved={Boolean(member.approved_at)} />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {publicLive && (
              <Link href={`/u/${member.id}`} className={textLink}>공개 프로필 보기</Link>
            )}
            <ShareImageButton
              name={member.name}
              school={member.school}
              avatarUrl={avatarUrl}
              total={total}
              results={approved.map(result => ({ tournament_name: result.tournament_name, rank: result.rank, prize_krw: Number(result.prize_krw), event_date: result.event_date }))}
            />
          </div>
        </div>

        {saved === "result" && (
          <p role="status" className="mt-8 rounded-card bg-orange-wash px-5 py-4 text-small text-orange-deep">입상 기록을 제출했습니다. 운영진 검토 후 프로필에 표시됩니다.</p>
        )}

        <section aria-labelledby="results-title" className="mt-12 sm:mt-16">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <div>
              <h2 id="results-title" className="text-2xl font-bold tracking-title sm:text-step">입상 기록</h2>
              <p className="mt-2 text-small text-ink-mute break-keep">운영진이 확인해 승인하면 프로필에 표시되고 누적 상금에 더해집니다.</p>
            </div>
            {results.length > 0 && <Link href="/my/results/new" className={primaryButton}>입상 기록 제출</Link>}
          </div>
          {results.length === 0 ? (
            <div className="mt-6">
              <EmptyHand action={{ href: "/my/results/new", label: "입상 기록 제출" }}>아직 제출한 입상 기록이 없습니다.</EmptyHand>
            </div>
          ) : (
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {results.map(result => (
                <li key={result.id} className="flex gap-4 py-5 sm:gap-6">
                  <span className="w-16 shrink-0 text-xl font-bold tracking-title whitespace-nowrap text-orange-ink tabular-nums sm:w-24 sm:text-2xl">{result.rank}위</span>
                  <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold break-keep">{result.tournament_name}</span>
                        <ResultStatus status={result.status} />
                      </div>
                      <p className="mt-1 text-small text-ink-mute tabular-nums">
                        {formatWon(Number(result.prize_krw))}
                        {result.event_date && <> · {result.event_date.replaceAll("-", ".")}</>}
                      </p>
                      {result.status === "rejected" && result.reject_reason && (
                        <p className="mt-2 text-small text-error break-keep">반려 사유: {result.reject_reason}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-5">
                      <Link href={`/my/results/${result.id}`} className={textLink}>
                        {result.status === "rejected" ? "수정 후 재신청" : "수정"}<span className="sr-only"> ({result.tournament_name})</span>
                      </Link>
                      <DeleteResultButton id={result.id} name={result.tournament_name} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="info-title" className="mt-16 grid gap-x-12 gap-y-4 sm:mt-20 lg:grid-cols-3">
          <h2 id="info-title" className="text-2xl font-bold tracking-title sm:text-step">가입 정보</h2>
          <div className="lg:col-span-2">
            <Card className="my-0">
              <MemberInfoForm defaults={member} />
            </Card>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-small">
              <form action={signOut}>
                <button type="submit" className="min-h-11 font-bold text-ink-soft underline-offset-2 hover:underline">로그아웃</button>
              </form>
              <Link href="/my/withdraw" className="inline-flex min-h-11 items-center text-ink-mute underline-offset-2 hover:text-error hover:underline">회원 탈퇴</Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

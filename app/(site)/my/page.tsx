import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/members/actions";
import { Card } from "@/components/apply/primitives";
import { AvatarUploader } from "@/components/members/AvatarUploader";
import { DeleteResultButton } from "@/components/members/DeleteResultButton";
import { MemberInfoForm } from "@/components/members/MemberInfoForm";
import { PublicToggle } from "@/components/members/PublicToggle";
import { ResultStatus } from "@/components/members/ResultStatus";
import { ShareImageButton } from "@/components/members/ShareImageButton";
import { listMyResults, requireMember, totalApprovedPrize } from "@/lib/members/server";
import { formatWon } from "@/lib/members/validation";
import { publicStorageUrl } from "@/lib/storage";

export const metadata: Metadata = { title: "마이페이지 | DO:NUTS", robots: { index: false } };

export default async function MyPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { member } = await requireMember();
  const results = await listMyResults();
  const { saved } = await searchParams;
  const total = totalApprovedPrize(results);
  const approved = results.filter(result => result.status === "approved");
  const avatarUrl = publicStorageUrl("avatars", member.avatar_path);
  const publicLive = member.profile_public && member.approved_at;

  return (
    <div className="mx-auto w-full max-w-page px-5 pt-10 pb-16 sm:px-9 sm:pt-14">
      {saved === "result" && (
        <p role="status" className="mb-6 rounded-card bg-orange-wash px-5 py-4 text-small text-orange-deep">입상 기록을 제출했습니다. 운영진 검토 후 프로필에 표시됩니다.</p>
      )}

      <section aria-labelledby="profile-title" className="rounded-feature border border-orange p-6 sm:p-10">
        <p className="text-micro font-bold tracking-eyebrow text-orange">POKER PROFILE</p>
        <div className="mt-5 flex flex-col gap-8 sm:flex-row sm:items-center">
          <AvatarUploader memberId={member.id} url={avatarUrl} name={member.name} />
          <div className="min-w-0 flex-1">
            <h1 id="profile-title" className="text-3xl font-bold tracking-title">{member.name}</h1>
            <p className="mt-1 text-small text-ink-mute">{member.school} · {member.enrollment_status}</p>
            <p className="mt-2 text-micro font-bold">
              {member.approved_at
                ? <span className="text-orange">운영진 승인 완료</span>
                : <span className="text-ink-mute">운영진 승인 대기 중</span>}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-micro font-bold tracking-eyebrow text-ink-mute">TOTAL EARNINGS</p>
            <p className="mt-1 text-4xl font-bold tracking-title text-orange tabular-nums">{formatWon(total)}</p>
            <p className="mt-1 text-micro text-ink-mute">승인된 입상 기록 {approved.length}건의 합계</p>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-6 border-t border-line-soft pt-6 sm:flex-row sm:items-start sm:justify-between">
          <PublicToggle isPublic={member.profile_public} approved={Boolean(member.approved_at)} />
          <div className="flex flex-wrap items-center gap-4">
            {publicLive && (
              <Link href={`/u/${member.id}`} className="text-small font-bold text-orange underline-offset-2 hover:underline">공개 프로필 보기 →</Link>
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
      </section>

      <section aria-labelledby="results-title" className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="results-title" className="text-xl font-bold tracking-title">입상 기록</h2>
            <p className="mt-1 text-small text-ink-mute">운영진이 확인해 승인하면 프로필에 표시되고 누적 상금에 더해집니다.</p>
          </div>
          <Link href="/my/results/new" className="rounded-control bg-orange px-5 py-3 text-small font-bold text-white hover:bg-orange-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange">
            + 입상 기록 제출
          </Link>
        </div>
        {results.length === 0 ? (
          <p className="mt-6 rounded-card border border-dashed border-line px-6 py-12 text-center text-small text-ink-mute">아직 제출한 입상 기록이 없습니다.</p>
        ) : (
          <ul className="mt-6 divide-y divide-line-soft border-y border-line-soft">
            {results.map(result => (
              <li key={result.id} className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <ResultStatus status={result.status} />
                    <span className="font-bold break-keep">{result.tournament_name}</span>
                  </div>
                  <p className="mt-1 text-small text-ink-mute">
                    {result.rank}위 · {formatWon(Number(result.prize_krw))}
                    {result.event_date && <> · {result.event_date.replaceAll("-", ".")}</>}
                  </p>
                  {result.status === "rejected" && result.reject_reason && (
                    <p className="mt-2 rounded-md bg-orange-wash px-3 py-2 text-small text-error">반려 사유: {result.reject_reason}</p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <Link href={`/my/results/${result.id}`} className="text-small font-bold text-orange underline-offset-2 hover:underline">
                    {result.status === "rejected" ? "수정 후 재신청" : "수정"}
                  </Link>
                  <DeleteResultButton id={result.id} name={result.tournament_name} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="info-title" className="mt-14">
        <h2 id="info-title" className="text-xl font-bold tracking-title">가입 정보</h2>
        <Card>
          <MemberInfoForm defaults={member} />
        </Card>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-small">
          <form action={signOut}>
            <button type="submit" className="font-bold text-ink-soft underline-offset-2 hover:underline">로그아웃</button>
          </form>
          <Link href="/my/withdraw" className="text-ink-mute underline-offset-2 hover:text-error hover:underline">회원 탈퇴</Link>
        </div>
      </section>
    </div>
  );
}

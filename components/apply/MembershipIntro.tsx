import type { ReactNode } from "react";
import Link from "next/link";
import { Prose } from "@/components/apply/primitives";
import { CLUB_FACTS } from "@/lib/site/facts";
import { InstagramIcon } from "@/components/site/InstagramIcon";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site/links";
import { cn } from "@/lib/utils";

const linkClass =
  "text-small font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange";

/** 가입 화면 아래 클럽 소개. 사실 세 줄과 링크만 펼쳐 두고, 나머지 이야기와 활동 계획은 접어 둔다. */
export function MembershipIntro() {
  return (
    <Prose aria-labelledby="club-title" className="mt-12">
      <h2 id="club-title">대학생 포커 클럽, 도너츠</h2>
      <dl className="mt-2 max-w-2xl divide-y divide-line-soft">
        {CLUB_FACTS.map(fact => (
          <div key={fact.term} className="flex items-baseline gap-5 py-3">
            <dt className="w-14 shrink-0 text-lg font-bold tracking-title text-orange-ink">{fact.term}</dt>
            <dd className="text-base leading-copy text-ink-soft break-keep">{fact.detail}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={cn(linkClass, "inline-flex items-center gap-2")}>
          <InstagramIcon />
          {INSTAGRAM_HANDLE}<span className="sr-only"> 인스타그램 (새 창)</span>
        </a>
        <Link href="/programs" className={linkClass}>프로그램 보기</Link>
      </div>

      <details open className="group mt-8 max-w-2xl border-t border-line-soft pt-2">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-control py-3 text-base font-bold text-ink hover:text-orange-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange [&::-webkit-details-marker]:hidden">
          앞으로 함께할 활동
          <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" className="shrink-0 transition-transform group-open:rotate-180">
            <path d="M3.5 6 8 10.5 12.5 6" />
          </svg>
        </summary>
        <div className="pb-2">
          <p>DO:NUTS는 도전을 뜻하는 ‘Do’와 포커에서 가장 강한 패를 뜻하는 ‘Nuts’를 합친 이름입니다. 2027년에는 대학생 포커 커뮤니티이자 플랫폼으로 확장해 나갑니다.</p>
          <ActivityGroup title="2026 APL 기간">
            <Activity title="도너츠 팀으로 대회에 도전">
              APL INTERCOLLEGIATE 팀 이벤트, APL × POKERLULU, APL × WPF 등 다양한 팀 이벤트 출전을 준비합니다. 국가대표전으로 이어지는 WPF 서울시티컵은 8인 1팀으로 구성해, 도너츠를 함께 이끌어 갈 분들과 도전할 예정입니다.
            </Activity>
            <Activity title="매주 금·토·일, ROAD TO APL">
              두랩 도너츠 사당에서 APL 티켓에 도전하며 실전 경험을 쌓을 수 있습니다.
            </Activity>
          </ActivityGroup>
          <ActivityGroup title="그 후, 방학부터는">
            <Activity title="함께 배우고 만나는 오프라인 활동">
              대학 리그, 도너츠 스쿨, 딜러 트레이닝, 홀덤 스터디와 친구·동아리 소모임을 위한 자유 대관을 운영할 예정입니다.
            </Activity>
            <Activity title="어디서든 참여하는 온라인 활동">
              일일 퀴즈와 일일 토너먼트, 참가자들과 순위를 겨루는 리더보드를 준비하고 있습니다.
            </Activity>
            <Activity title="나만의 포커 프로필과 대회 동료">
              입상 기록을 인증해 프로필에 남기고, 제휴한 국내외 대회에 함께 출전할 친구와 팀원을 만날 수 있는 기능을 준비합니다.
            </Activity>
          </ActivityGroup>
        </div>
      </details>
    </Prose>
  );
}

function ActivityGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-6 border-line-soft not-first-of-type:border-t not-first-of-type:pt-6">
      <h3 className="mb-3 text-base font-bold leading-normal text-orange-ink">{title}</h3>
      {children}
    </div>
  );
}

function Activity({ title, children }: { title: string; children: ReactNode }) {
  return (
    <p>
      <strong className="text-ink-strong">{title}</strong>
      <br />
      {children}
    </p>
  );
}

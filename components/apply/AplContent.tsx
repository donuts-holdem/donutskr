import Image from "next/image";
import type { ReactNode } from "react";
import { Prose } from "@/components/apply/primitives";
import poster from "@/public/apl-intercollegiate-poster.png";
import cartoonTables from "@/public/apl-event-cartoon-01-v2.png";
import cartoonBanners from "@/public/apl-event-cartoon-02-v2.png";
import kaist from "@/public/qualified-kaist-emblem.png";
import snu from "@/public/qualified-snu-emblem.png";
import yonsei from "@/public/qualified-yonsei-emblem.png";

/* DO:NUTS × APL INTERCOLLEGIATE 안내 본문. 정적 내용이라 서버에서 렌더한다. */

const OVERVIEW_FACTS = [
  { term: "본선", detail: "2026년 12월 23일 수요일 오후 7시 30분" },
  { term: "장소", detail: "세종대학교 광개토홀" },
  { term: "장학금", detail: "1위 300만 원 · 2위 200만 원 · 3위 100만 원" },
  { term: "신청", detail: "2026년 11월 15일~12월 17일" },
] as const;

/**
 * 1단계 첫 화면: 포스터와 핵심 정보. 신청 시작 버튼은 AplFlow가 바로 아래에 붙인다.
 * 휴대폰은 포스터 옆에 제목을, 그 아래 전체 폭으로 핵심 정보를 둔다. 더 넓으면 정보의 마지막 줄을 포스터 아래 끝에 맞춘다.
 */
export function AplOverview({ closed = false }: { closed?: boolean }) {
  return (
    <section aria-labelledby="apl-overview-title" className="grid grid-cols-3 gap-x-5 gap-y-6 sm:grid-cols-12 sm:gap-x-8 lg:gap-x-12">
      <Image
        src={poster}
        alt="APL Intercollegiate Team Event. 12월 23일 수요일 19시 30분 시작. 세종대학교 광개토홀. 대학 장학금 총 6,000,000원."
        sizes="(min-width: 640px) 256px, 33vw"
        priority
        className="block h-auto w-full rounded-control sm:col-span-4 sm:row-span-2 sm:rounded-card lg:col-span-3"
      />
      <div className="col-span-2 self-center sm:col-span-8 sm:self-start lg:col-span-9">
        <h2 id="apl-overview-title" className="text-xl font-bold tracking-title break-keep sm:text-step">
          학교의 이름을 걸고, <br className="sm:hidden" />하나의 팀으로.
        </h2>
        {!closed && (
          <p className="mt-2 max-w-2xl text-small leading-copy text-ink-soft break-keep sm:mt-3 sm:text-base">
            각 학교를 대표하는 4인 1팀, 총 10개 학교의 10개 팀이 출전하여 총 600만 원의 장학금을 두고 경쟁합니다.
          </p>
        )}
      </div>
      <dl className="col-span-3 divide-y divide-line-soft border-y border-line-soft sm:col-span-8 sm:self-end lg:col-span-9">
        {OVERVIEW_FACTS.map(fact => (
          <div key={fact.term} className="flex items-baseline gap-5 py-3 sm:gap-8 lg:py-4">
            <dt className="w-14 shrink-0 text-small font-bold text-ink sm:text-base">{fact.term}</dt>
            <dd className="text-small leading-copy text-ink-soft break-keep sm:text-base">{fact.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** 1단계 아래쪽 읽을거리: 지난 대회 사진과 이어 온 이야기. */
export function AplStory({ closed = false }: { closed?: boolean }) {
  return (
    <Prose aria-labelledby="apl-story-title">
      <div className="grid gap-4 sm:grid-cols-2">
        <Image src={cartoonTables} alt="대학 포커 이벤트에서 테이블에 둘러앉아 플레이하는 참가자들의 카툰 일러스트" sizes="(min-width: 640px) 50vw, 100vw" className="block h-auto w-full rounded-xl sm:h-full sm:object-cover" />
        <Image src={cartoonBanners} alt="대학별 배너가 있는 대회장에서 함께 플레이하는 참가자들의 카툰 일러스트" sizes="(min-width: 640px) 50vw, 100vw" className="block h-auto w-full rounded-xl sm:h-full sm:object-cover" />
      </div>
      <h2 id="apl-story-title" className="mt-8">대학 홀덤의 역사를 이어, APL과 함께.</h2>
      <p>2023년과 2024년 삼성동 COEX에서 열린 한국 대학 홀덤 대회를 계승하는 이벤트입니다. 2026년에는 대한민국을 대표하는 포커 대회 APL과 함께 새로운 무대를 만들어 갑니다.</p>
      {!closed && <p>학교별 신청 인원에 맞춰 일정을 조율한 뒤 예선전을 진행할 예정입니다.</p>}
    </Prose>
  );
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-line-soft not-first:mt-7 not-first:border-t not-first:pt-7">
      <h3 className="text-orange-ink">{title}</h3>
      {children}
    </section>
  );
}

export function AplDetails() {
  return (
    <Prose className="mt-6 border-t-0 pt-0">
      <DetailSection title="신청 기간 · 참가 신청">
        <p><strong>2026년 11월 15일~12월 17일</strong><br />학교별 모집 상황에 따라 조기 마감될 수 있습니다.</p>
        <p>같은 학교 학생 4명이 한 팀으로 신청합니다. 4명을 채우지 못한 경우에도 신청할 수 있으며, 신청자 정보를 취합해 같은 학교 참가자끼리 팀 구성을 도와드립니다.</p>
        <p>단, 팀 매칭이 완료되기 전에 해당 학교 모집이 마감되면 참가가 어려울 수 있습니다.</p>
      </DetailSection>
      <DetailSection title="참가자격">
        <p>현재 대학 또는 대학원에 재학 중이거나 휴학 중인 분이 참가할 수 있습니다. 현장에서 인증 절차가 진행될 예정입니다.</p>
      </DetailSection>
      <DetailSection title="예선 일정 및 장소">
        <p><strong>1차 예선 · 11월 21일~12월 6일</strong><br />시험기간 전까지 본선 진출 8팀을 우선 확정합니다.</p>
        <p><strong>2차 예선 · 12월 18일~20일</strong><br />본선 진출팀이 확정되지 않은 대학을 대상으로 나머지 2팀을 선발해 총 10팀을 확정합니다.</p>
        <p><strong>① 13:00~18:00　② 18:00~23:00</strong><br />학교 동아리 대표분들과 참가 가능한 날짜 및 시간대를 우선 협의해 세부 일정을 개설합니다.</p>
        <p>한 학교에서 8개 팀이 신청하면 해당 학교의 신청을 마감하며, 신청 현황에 따라 팀을 나누어 예선을 진행합니다. 해당 학교의 본선 진출팀이 확정되면 그 학교의 추가 모집은 마감됩니다.</p>
        <p><strong>두랩 도너츠 사당점 · 사당역 8번 출구 앞</strong><br />서울 동작구 동작대로1길 16, 4층</p>
      </DetailSection>
      <DetailSection title="예선 진행 방식">
        <p>팀당 4명으로 구성하며, 경기는 3개 테이블에서 동시에 진행합니다. 각 테이블에 1명씩 총 3명이 출전하고, 나머지 1명은 교체 인원으로 운영할 수 있어 4명 모두 정시에 참여해야 하는 부담을 줄였습니다.</p>
        <p>각 테이블에서 획득한 승점을 합산해 팀 순위를 결정합니다. 테이블별 경기 방식은 사전 별도 안내드립니다.</p>
        <p>합산 승점이 같으면 동점 팀 대표자 간 별도 토너먼트로 순위를 결정합니다.</p>
      </DetailSection>
      <DetailSection title="참가 회비 · 예선 시상">
        <p><strong>1인 50,000원 / 팀당 200,000원</strong></p>
        <p>1위 · 12월 23일 INTERCOLLEGIATE 본선 진출<br />2위 · APL 8장 — 팀원당 2장</p>
        <p>예선 각 경기 우승자 개인에게 APL 1장씩, 총 3장을 지급합니다.</p>
        <p>입상팀에게는 단체복과 동아리 패치를 제공합니다.</p>
      </DetailSection>
      <DetailSection title="본선 안내">
        <p><strong>12월 23일 수요일 오후 7시 30분</strong><br />세종대학교 광개토홀 · 총 10개 팀 출전</p>
        <p>총 상금 600만원 상당의 장학금</p>
        <p><strong>1위 팀 300만 원 · 2위 팀 200만 원 · 3위 팀 100만 원</strong></p>
      </DetailSection>
    </Prose>
  );
}

export function AplQualified() {
  return (
    <Prose className="mt-6 border-t-0 pt-0">
      <h3 className="text-ink">본선 진출 현황</h3>
      <ul className="my-6 grid grid-cols-3 items-center gap-3 sm:gap-5">
        <li className="flex justify-center"><Image src={kaist} alt="KAIST" sizes="160px" className="aspect-square h-auto w-full max-w-30 object-contain sm:max-w-40" /></li>
        <li className="flex justify-center"><Image src={snu} alt="서울대학교" sizes="160px" className="aspect-square h-auto w-full max-w-30 object-contain sm:max-w-40" /></li>
        <li className="flex justify-center"><Image src={yonsei} alt="연세대학교" sizes="160px" className="aspect-square h-auto w-full max-w-30 object-cover object-left sm:max-w-40" /></li>
      </ul>
      <p className="text-ink-strong!">*현재 KAIST, 서울대학교, 연세대학교는 진출이 확정되어 이후 예선에 참가하실 수 없습니다.</p>
    </Prose>
  );
}

import { PokerChip } from "@/components/site/PokerChip";
import { formatWon } from "@/lib/members/validation";

/** 포커 프로필 머리: 주황 테이블 위에 이름·누적 상금과 회원 카드 한 장을 놓는다. 마이페이지와 공개 프로필이 함께 쓴다. */
export function ProfileTable({ name, detail, status, total, approvedCount, card }: {
  name: string;
  detail: string;
  status?: string;
  total: number;
  approvedCount: number;
  /** PortraitCard 또는 사진을 바꾸는 AvatarUploader. */
  card: React.ReactNode;
}) {
  return (
    <section aria-labelledby="profile-title" className="relative isolate overflow-hidden bg-orange-ink text-white">
      <PokerChip
        className="absolute -right-24 -bottom-48 -z-10 size-120 text-orange-deep motion-safe:animate-chip-in"
        cutClassName="fill-orange-ink"
      />
      <div className="mx-auto grid w-full max-w-page grid-cols-3 items-start gap-x-5 gap-y-10 px-5 py-12 sm:gap-x-10 sm:px-9 sm:py-20">
        <div className="col-span-2">
          <h1 id="profile-title" className="text-4xl leading-tight font-bold tracking-title break-words sm:text-display sm:tracking-display">{name}</h1>
          <p className="mt-2 text-base break-keep sm:mt-3 sm:text-lg">{detail}</p>
          {status && <p className="mt-2 text-small font-bold">{status}</p>}
        </div>
        <div className="w-full max-w-56 rotate-4 justify-self-end sm:row-span-2 sm:mr-8">{card}</div>
        <dl className="col-span-3 sm:col-span-2 sm:self-end">
          <dt className="text-small font-bold">누적 상금</dt>
          <dd className="mt-1 text-4xl leading-tight font-bold tracking-title break-words tabular-nums sm:text-display">{formatWon(total)}</dd>
          <dd className="mt-2 text-small">승인된 입상 기록 {approvedCount}건의 합계</dd>
        </dl>
      </div>
    </section>
  );
}

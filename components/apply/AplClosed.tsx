import { EmptyHand } from "@/components/activities/EmptyHand";
import { AplOverview, AplStory } from "@/components/apply/AplContent";
import { AplTitle } from "@/components/apply/AplTitle";
import { PageBand } from "@/components/site/PageBand";

/** 신청 기간이 지난 뒤의 /apl. 신청 단계 없이 끝났다는 사실과 대회 기록만 보여 준다. */
export function AplClosed({ ended }: { ended: boolean }) {
  return (
    <>
      <PageBand>
        <AplTitle />
        <p className="mt-5 text-lead leading-copy font-bold break-keep sm:text-lg">
          {ended ? "대회가 끝났습니다." : "참가 신청이 끝났습니다. 예선 일정은 개별 연락으로 안내합니다."}
        </p>
      </PageBand>
      <div className="mx-auto w-full max-w-page px-5 pt-10 pb-20 sm:px-9 sm:pt-14 sm:pb-28">
        <AplOverview closed />
        <AplStory closed />
        <div className="mt-14">
          <EmptyHand>다음 대회 소식은 가입 후 공지톡방에서 가장 먼저 알려 드립니다.</EmptyHand>
        </div>
      </div>
    </>
  );
}

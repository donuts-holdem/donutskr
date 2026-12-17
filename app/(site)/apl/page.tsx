import type { Metadata } from "next";
import { connection } from "next/server";
import { AplDetails, AplOverview, AplQualified, AplStory } from "@/components/apply/AplContent";
import { AplFlow } from "@/components/apply/AplFlow";
import { getAplSchedule } from "@/lib/applications/apl-schedule";

export const metadata: Metadata = { title: "DO:NUTS × APL INTERCOLLEGIATE 참가신청" };

export default async function AplPage() {
  // 예선 슬롯 마감과 신청 기간은 요청 시각(KST)으로 정한다.
  await connection();
  return (
    <AplFlow
      overview={<AplOverview />}
      story={<AplStory />}
      details={<AplDetails />}
      qualified={<AplQualified />}
      schedule={getAplSchedule(new Date())}
    />
  );
}

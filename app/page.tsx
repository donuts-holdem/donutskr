import { connection } from "next/server";
import { AplDetails, AplOverview, AplQualified } from "@/components/apply/AplContent";
import { AplFlow } from "@/components/apply/AplFlow";
import { MembershipFlow } from "@/components/apply/MembershipFlow";
import { MembershipIntro } from "@/components/apply/MembershipIntro";
import { ProgramTabs } from "@/components/apply/ProgramTabs";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { getAplSchedule } from "@/lib/applications/apl-schedule";

export default async function HomePage() {
  // 예선 슬롯 마감과 신청 기간은 요청 시각(KST)으로 정한다.
  await connection();
  const schedule = getAplSchedule(new Date());

  return (
    <>
      <SiteHeader />
      <ProgramTabs
        apl={<AplFlow overview={<AplOverview />} details={<AplDetails />} qualified={<AplQualified />} schedule={schedule} />}
        join={<MembershipFlow intro={<MembershipIntro />} />}
      />
      <SiteFooter />
    </>
  );
}

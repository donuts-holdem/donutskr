import type { Metadata } from "next";
import { connection } from "next/server";
import { AplDetails, AplOverview, AplQualified, AplStory } from "@/components/apply/AplContent";
import { AplClosed } from "@/components/apply/AplClosed";
import { AplFlow } from "@/components/apply/AplFlow";
import { APL_ACTIVITY, aplEventActive } from "@/lib/applications/apl-event";
import { getAplSchedule } from "@/lib/applications/apl-schedule";
import { JsonLd } from "@/components/site/JsonLd";
import { eventJsonLd, pageMetadata, siteUrl } from "@/lib/site/seo";

export const metadata: Metadata = pageMetadata({
  absoluteTitle: "DO:NUTS × APL INTERCOLLEGIATE",
  description: "2026년 12월 23일 세종대학교 광개토홀. 10개 대학이 학교의 이름을 걸고 총 600만 원의 장학금을 두고 겨루는 대학 대항 홀덤 대회 APL INTERCOLLEGIATE.",
  path: "/apl",
});

export default async function AplPage() {
  // 예선 슬롯 마감과 신청 기간은 요청 시각(KST)으로 정한다.
  await connection();
  const now = new Date();
  const schedule = getAplSchedule(now);
  const base = siteUrl();
  return (
    <>
    <JsonLd data={eventJsonLd(base, { name: APL_ACTIVITY.title, url: `${base}${APL_ACTIVITY.href}`, startDate: APL_ACTIVITY.starts_at, location: APL_ACTIVITY.location, description: APL_ACTIVITY.summary })} />
    {schedule.applicationOpen ? (
      <AplFlow
        overview={<AplOverview />}
        story={<AplStory />}
        details={<AplDetails />}
        qualified={<AplQualified />}
        schedule={schedule}
      />
    ) : (
      <AplClosed ended={!aplEventActive(now)} />
    )}
    </>
  );
}

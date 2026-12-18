import { describe, expect, it } from "vitest";
import { eventJsonLd, organizationJsonLd, pageMetadata, serializeJsonLd, siteUrl } from "@/lib/site/seo";

describe("siteUrl", () => {
  it("Vercel 운영 도메인을 https 주소로 쓴다", () => {
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "donutskr.vercel.app" })).toBe("https://donutskr.vercel.app");
  });
  it("Vercel 밖에서는 do-nuts.kr로 둔다", () => {
    expect(siteUrl({})).toBe("https://do-nuts.kr");
  });
});

describe("pageMetadata", () => {
  it("canonical과 공유 정보를 함께 채운다", () => {
    const meta = pageMetadata({ title: "가입", description: "설명", path: "/join" });
    expect(meta.title).toBe("가입");
    expect(meta.alternates?.canonical).toBe("/join");
    expect(meta.openGraph).toMatchObject({ url: "/join", title: "가입 | DO:NUTS", description: "설명", locale: "ko_KR" });
  });
  it("absoluteTitle은 템플릿을 거치지 않는다", () => {
    expect(pageMetadata({ absoluteTitle: "홈", path: "/" }).title).toEqual({ absolute: "홈" });
  });
});

describe("JSON-LD", () => {
  const base = "https://do-nuts.kr";
  it("장소가 없는 일정은 Event로 내지 않는다", () => {
    expect(eventJsonLd(base, { name: "모임", url: `${base}/a`, startDate: "2026-12-01T10:00:00+09:00", location: null })).toBeNull();
  });
  it("Event는 단체를 주최자로 가리킨다", () => {
    const event = eventJsonLd(base, { name: "대회", url: `${base}/apl`, startDate: "2026-12-23T19:30:00+09:00", location: "세종대학교 광개토홀" });
    expect(event).toMatchObject({ "@type": "Event", organizer: { "@id": organizationJsonLd(base)["@id"] } });
  });
  it("스크립트 태그를 닫는 문자열을 막는다", () => {
    expect(serializeJsonLd({ name: "</script><script>alert(1)</script>" })).not.toContain("<");
  });
});

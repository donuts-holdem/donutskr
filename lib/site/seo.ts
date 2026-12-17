import type { Metadata } from "next";
import { INSTAGRAM_URL } from "@/lib/site/links";

/**
 * 검색엔진·SNS에 알리는 대표 주소. Vercel이 고른 운영 도메인(커스텀 도메인이 있으면 그중 가장 짧은 것,
 * 없으면 vercel.app)을 따르므로 do-nuts.kr을 이 프로젝트로 옮기면 저절로 바뀐다. 로컬은 do-nuts.kr로 둔다.
 */
export function siteUrl(env: Record<string, string | undefined> = process.env) {
  const host = env.VERCEL_PROJECT_PRODUCTION_URL;
  return host ? `https://${host}` : "https://do-nuts.kr";
}

export const SITE_NAME = "DO:NUTS";
export const SITE_DESCRIPTION =
  "2022년 시작한 대학생 포커(텍사스 홀덤) 연합 동아리 도너츠. 대회·모임 일정과 사진, APL 대학 대항전, 운영진이 확인한 포커 프로필.";

export const OG_IMAGE = { url: "/donuts-logo.png", width: 1600, height: 1132, alt: "DO:NUTS 로고" };

/**
 * 공개 페이지 metadata. 자식 페이지의 openGraph는 부모 것을 통째로 덮으므로 공통 값을 여기서 다시 채운다.
 * `title`은 layout 템플릿("%s | DO:NUTS")을 거치고, `absoluteTitle`은 그대로 쓴다.
 */
export function pageMetadata({ title, absoluteTitle, description = SITE_DESCRIPTION, path, image }: {
  title?: string;
  absoluteTitle?: string;
  description?: string;
  path: string;
  image?: string | null;
}): Metadata {
  const shownTitle = absoluteTitle ?? `${title} | ${SITE_NAME}`;
  const images = image ? [image] : [OG_IMAGE];
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "ko_KR", url: path, title: shownTitle, description, images },
    twitter: { card: "summary_large_image", title: shownTitle, description, images },
  };
}

type JsonLd = Record<string, unknown>;

/** 루트에 두는 단체 정보. 같은 내용이 홈 본문에도 보인다. */
export function organizationJsonLd(base: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: SITE_NAME,
    alternateName: ["도너츠", "DO:NUTS 대학생 포커 클럽"],
    url: base,
    logo: `${base}/donuts-logo.png`,
    description: SITE_DESCRIPTION,
    foundingDate: "2022",
    sameAs: [INSTAGRAM_URL],
  };
}

export type EventInput = {
  name: string;
  url: string;
  startDate: string;
  endDate?: string | null;
  location?: string | null;
  description?: string | null;
  image?: string | null;
};

/** 대회·모임 한 건. 장소가 없는 일정은 Event로 내지 않는다(Google 필수 항목). */
export function eventJsonLd(base: string, event: EventInput): JsonLd | null {
  if (!event.location) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.name,
    url: event.url,
    startDate: event.startDate,
    ...(event.endDate ? { endDate: event.endDate } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: event.location, address: event.location },
    ...(event.description ? { description: event.description } : {}),
    ...(event.image ? { image: [event.image] } : {}),
    organizer: { "@id": `${base}/#organization` },
  };
}

/** `<script type="application/ld+json">` 안에 넣을 문자열. `<`를 바꿔 스크립트 탈출을 막는다. */
export function serializeJsonLd(data: JsonLd) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

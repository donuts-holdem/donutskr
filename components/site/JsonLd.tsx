import { serializeJsonLd } from "@/lib/site/seo";

/** 검색엔진용 구조화 데이터. 화면에는 보이지 않는다. */
export function JsonLd({ data }: { data: Record<string, unknown> | null }) {
  if (!data) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}

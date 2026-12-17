import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site/seo";

/**
 * 검색엔진과 AI 검색 봇(Googlebot, Yeti, Bingbot, OAI-SearchBot, PerplexityBot, Claude-SearchBot 등)을
 * 모두 허용한다. 로그인 뒤 화면과 운영진 화면만 막는다.
 */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/my", "/auth", "/members"] },
    sitemap: `${base}/sitemap.xml`,
  };
}

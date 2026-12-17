import type { MetadataRoute } from "next";
import { listSitemapActivities } from "@/lib/activities/server";
import { aplEventActive } from "@/lib/applications/apl-event";
import { siteUrl } from "@/lib/site/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const activities = await listSitemapActivities();
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    ...(aplEventActive(new Date()) ? [{ url: `${base}/apl`, changeFrequency: "daily" as const, priority: 0.9 }] : []),
    { url: `${base}/join`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/programs`, changeFrequency: "weekly", priority: 0.7 },
    ...activities.map(activity => ({
      url: `${base}/activities/${activity.id}`,
      lastModified: new Date(activity.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}

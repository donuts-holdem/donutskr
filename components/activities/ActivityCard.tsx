import Link from "next/link";
import { formatPeriod } from "@/lib/activities/calendar";
import type { Activity } from "@/lib/activities/types";
import { cn } from "@/lib/utils";

export function KindBadge({ kind, className }: { kind: string; className?: string }) {
  return (
    <span className={cn("inline-flex rounded-sm bg-orange-wash px-2 py-0.5 text-micro font-bold text-orange-deep", className)}>
      {kind}
    </span>
  );
}

/** 진행 중 목록 카드. 카드 전체가 상세로 가는 링크다. */
export function ActivityCard({ activity, href, eyebrow, headingLevel = "h3" }: { activity: Pick<Activity, "title" | "kind" | "starts_at" | "ends_at" | "location" | "summary" | "is_recruiting">; href: string; eyebrow?: string; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-card border border-orange bg-bg p-5 transition-colors hover:bg-orange-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <KindBadge kind={activity.kind} />
        {activity.is_recruiting && <span className="text-micro font-bold text-orange-ink">모집 중</span>}
        {eyebrow && <span className="text-micro font-bold text-orange-ink">{eyebrow}</span>}
      </div>
      <Heading className="mt-3 text-lg font-bold leading-snug tracking-title text-ink break-keep">{activity.title}</Heading>
      <p className="mt-2 text-small text-ink-mute">
        {formatPeriod(activity.starts_at, activity.ends_at)}
        {activity.location && <> · {activity.location}</>}
      </p>
      {activity.summary && <p className="mt-3 text-small leading-copy text-ink-soft break-keep">{activity.summary}</p>}
      <span aria-hidden="true" className="mt-auto self-end pt-4 text-lg text-orange-ink transition-transform group-hover:translate-x-1">→</span>
    </Link>
  );
}

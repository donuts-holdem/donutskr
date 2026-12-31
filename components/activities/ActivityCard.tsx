import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { PokerChip } from "@/components/site/PokerChip";
import { formatPeriod, kstDay } from "@/lib/activities/calendar";
import type { Activity, ActivityPhoto } from "@/lib/activities/types";
import { publicStorageUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";

export function KindBadge({ kind, className }: { kind: string; className?: string }) {
  return (
    <span className={cn("inline-flex rounded-pill bg-orange-wash px-3 py-1 text-micro font-bold text-orange-deep", className)}>
      {kind}
    </span>
  );
}

/** 활동의 대표 사진 주소. 사진이 없으면 null. */
export function coverUrl(photos: readonly Pick<ActivityPhoto, "path">[]) {
  return publicStorageUrl("activity-photos", photos[0]?.path ?? null);
}

/** 활동 카드. 사진이 앞서고, 사진이 없으면 날짜를 크게 보여 준다. 카드 전체가 상세로 가는 링크다. */
export function ActivityCard({ activity, href, cover, status, note, headingLevel = "h3" }: {
  activity: Pick<Activity, "title" | "kind" | "starts_at" | "ends_at" | "location" | "summary" | "is_recruiting">;
  href: string;
  cover?: StaticImageData | string | null;
  /** 모집 중이 아닐 때 붙이는 상태(예: 예정). */
  status?: string;
  /** 제휴사와 혜택처럼 한 줄로 덧붙이는 내용. */
  note?: string;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const badge = activity.is_recruiting ? "모집 중" : status;
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange"
    >
      <div className="relative isolate aspect-4/3 overflow-hidden rounded-card bg-orange-ink">
        {cover
          ? <Image src={cover} alt="" fill sizes="(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-103" />
          : <DateFace startsAt={activity.starts_at} />}
        {badge && <span className="absolute top-4 left-4 rounded-pill bg-bg px-3 py-1 text-micro font-bold text-orange-ink">{badge}</span>}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <Heading className="text-lg leading-snug font-bold tracking-title text-ink break-keep group-hover:text-orange-ink">{activity.title}</Heading>
        <span className="shrink-0 text-small text-ink-mute">{activity.kind}</span>
      </div>
      <p className="mt-1 text-small text-ink-mute">
        {formatPeriod(activity.starts_at, activity.ends_at)}
        {activity.location && <> · {activity.location}</>}
      </p>
      {note && <p className="mt-1 text-small font-bold text-orange-ink break-keep">{note}</p>}
      {activity.summary && <p className="mt-2 line-clamp-2 text-small leading-relaxed text-ink-soft break-keep">{activity.summary}</p>}
    </Link>
  );
}

/** 사진 없는 활동의 카드 면. 날짜는 옆 글에도 있어 읽어 주지 않는다. */
export function DateFace({ startsAt }: { startsAt: string }) {
  const [, month, day] = kstDay(startsAt).split("-").map(Number);
  return (
    <div aria-hidden="true" className="size-full text-white">
      <PokerChip
        className="absolute -right-12 -bottom-16 -z-10 size-56 text-orange-deep transition-transform duration-700 ease-out group-hover:rotate-36"
        cutClassName="fill-orange-ink"
      />
      <p className="absolute bottom-4 left-5 text-display leading-none font-bold tracking-display tabular-nums">{month}.{day}</p>
    </div>
  );
}

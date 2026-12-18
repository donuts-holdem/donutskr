import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ActivityCard } from "@/components/activities/ActivityCard";
import { MonthCalendar } from "@/components/activities/MonthCalendar";
import { PhotoGallery } from "@/components/activities/PhotoGallery";
import { kstDay, parseMonth } from "@/lib/activities/calendar";
import { listMonthActivities, listOpenActivities } from "@/lib/activities/server";
import { isCurrent } from "@/lib/activities/types";
import { APL_ACTIVITY, aplEventActive } from "@/lib/applications/apl-event";
import { CLUB_FACTS } from "@/lib/site/facts";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site/links";
import { InstagramIcon } from "@/components/site/InstagramIcon";
import { PokerChip } from "@/components/site/PokerChip";
import { RecoveryRedirect } from "@/components/site/RecoveryRedirect";
import { pageMetadata } from "@/lib/site/seo";
import { publicStorageUrl } from "@/lib/storage";

export const metadata: Metadata = pageMetadata({ absoluteTitle: "DO:NUTS · 대학생 포커 클럽 도너츠", path: "/" });

export default async function HomePage({ searchParams }: { searchParams: Promise<{ month?: string; withdrawn?: string }> }) {
  await connection();
  const now = new Date();
  const params = await searchParams;
  const month = parseMonth(params.month, now);
  const [open, monthActivities] = await Promise.all([listOpenActivities(now), listMonthActivities(month)]);
  const current = open.filter(activity => isCurrent(activity, now));
  const upcoming = open.filter(activity => !isCurrent(activity, now));
  const showApl = aplEventActive(now);
  const withPhotos = monthActivities.filter(activity => activity.activity_photos.length > 0);
  const calendarItems = [
    ...monthActivities.map(activity => ({ ...activity, href: `/activities/${activity.id}` })),
    ...(showApl ? [APL_ACTIVITY] : []),
  ];
  const hasOpen = current.length + upcoming.length > 0 || showApl;

  return (
    <>
      <RecoveryRedirect />
      {/* 첫 화면: 화면 끝까지 차는 주황 면. 로고의 칩을 크게 걸쳐 클럽의 얼굴로 쓴다. */}
      <section aria-labelledby="club-title" className="relative isolate overflow-hidden bg-orange-ink text-white">
        <PokerChip
          className="absolute -right-24 -bottom-32 -z-10 size-96 text-orange-deep motion-safe:animate-chip-in sm:-right-20 sm:-bottom-40 sm:size-chip lg:-right-16"
          cutClassName="fill-orange-ink"
        />
        <div className="mx-auto grid w-full max-w-page gap-x-16 gap-y-12 px-5 pt-14 pb-16 sm:px-9 sm:pt-20 sm:pb-24 xl:grid-cols-2">
          <h1 id="club-title" className="text-hero leading-display font-bold tracking-display break-keep xl:col-span-2">
            대학생 포커 클럽,<br />도너츠
          </h1>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4 xl:self-end">
            <Link
              href="/join"
              className="rounded-control bg-white px-7 py-4 text-sm font-bold text-orange-ink transition-colors hover:bg-orange-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              가입하기
            </Link>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <InstagramIcon />
              {INSTAGRAM_HANDLE}<span className="sr-only"> 인스타그램 (새 창)</span>
            </a>
          </div>
          <dl className="max-w-2xl divide-y divide-white/25 border-t border-white/25 xl:border-t-0">
            {CLUB_FACTS.map(fact => (
              <div key={fact.term} className="flex items-baseline gap-6 py-4 xl:first:pt-0 xl:last:pb-0 lg:py-5">
                <dt className="w-20 shrink-0 text-2xl font-bold tracking-title sm:text-step">{fact.term}</dt>
                <dd className="text-base leading-copy text-white break-keep sm:text-lg">{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mx-auto w-full max-w-page px-5 pb-16 sm:px-9">
      {params.withdrawn && (
        <p role="status" className="mt-10 rounded-card bg-quiet px-5 py-4 text-small text-ink-soft">탈퇴가 완료되었습니다. 그동안 함께해 주셔서 고맙습니다.</p>
      )}

      <section aria-labelledby="now-title" className="mt-14">
        <h2 id="now-title" className="text-2xl font-bold tracking-title sm:text-step">지금 모집·진행 중</h2>
        {!hasOpen ? (
          <p className="mt-4 text-small text-ink-mute">
            지금 모집 중인 활동이 없습니다. 새 활동은 <Link href="/join" className="font-bold text-orange-ink underline-offset-2 hover:underline">가입</Link> 후 공지톡방에서 가장 먼저 알려 드립니다.
          </p>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {showApl && (
              <li>
                <ActivityCard href={APL_ACTIVITY.href} activity={APL_ACTIVITY} />
              </li>
            )}
            {[...current, ...upcoming].map(activity => (
              <li key={activity.id}>
                <ActivityCard activity={activity} href={`/activities/${activity.id}`} eyebrow={isCurrent(activity, now) ? undefined : "예정"} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div id="calendar" className="mt-20 scroll-mt-6">
        <MonthCalendar month={month} items={calendarItems} today={kstDay(now.toISOString())} />
      </div>

      {withPhotos.length > 0 && (
        <section aria-labelledby="gallery-title" className="mt-14">
          <h2 id="gallery-title" className="text-xl font-bold tracking-title">{month.month}월의 순간들</h2>
          <div className="mt-6 space-y-10">
            {withPhotos.map(activity => (
              <article key={activity.id} aria-labelledby={`gallery-${activity.id}`}>
                <h3 id={`gallery-${activity.id}`} className="mb-3 text-base font-bold">
                  <Link href={`/activities/${activity.id}`} className="underline-offset-4 hover:text-orange-ink hover:underline">{activity.title}</Link>
                  <span className="ml-2 text-small font-normal text-ink-mute">{activity.activity_photos.length}장</span>
                </h3>
                <PhotoGallery
                  title={activity.title}
                  photos={activity.activity_photos.slice(0, 8)}
                  urls={Object.fromEntries(activity.activity_photos.map(photo => [photo.id, publicStorageUrl("activity-photos", photo.path)!]))}
                />
              </article>
            ))}
          </div>
        </section>
      )}
      </div>
    </>
  );
}

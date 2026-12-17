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
import { publicStorageUrl } from "@/lib/storage";

export const metadata: Metadata = { title: "DO:NUTS · 대학생 포커 클럽" };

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
    <div className="mx-auto w-full max-w-page px-5 pt-10 pb-16 sm:px-9 sm:pt-16">
      {params.withdrawn && (
        <p role="status" className="mb-8 rounded-card bg-quiet px-5 py-4 text-small text-ink-soft">탈퇴가 완료되었습니다. 그동안 함께해 주셔서 고맙습니다.</p>
      )}

      <section aria-labelledby="club-title" className="grid gap-10 border-b border-line pb-12 lg:pb-16 xl:grid-cols-2 xl:gap-16">
        {/* 넓은 화면에서는 제목을 연혁 첫 줄에, 버튼을 연혁 마지막 줄에 맞춘다. */}
        <div className="xl:flex xl:flex-col xl:justify-between">
          <h1 id="club-title" className="text-display leading-display font-bold tracking-display break-keep">
            대학생 포커 클럽,<br />도너츠
          </h1>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/join"
              className="rounded-control bg-orange-ink px-6 py-4 text-small font-bold text-white transition-colors hover:bg-orange-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
            >
              가입하기
            </Link>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-small font-bold text-ink-soft underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
            >
              <InstagramIcon />
              {INSTAGRAM_HANDLE}<span className="sr-only"> 인스타그램 (새 창)</span>
            </a>
          </div>
        </div>
        <dl className="max-w-2xl divide-y divide-line">
          {CLUB_FACTS.map(fact => (
            <div key={fact.term} className="flex items-baseline gap-6 py-4 first:pt-0 last:pb-0 lg:py-5">
              <dt className="w-20 shrink-0 text-2xl font-bold tracking-title text-orange-ink sm:text-step">{fact.term}</dt>
              <dd className="text-base leading-copy text-ink-soft break-keep sm:text-lg">{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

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
  );
}

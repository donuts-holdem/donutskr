import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ActivityCard, coverUrl } from "@/components/activities/ActivityCard";
import { CalendarAnchor } from "@/components/activities/CalendarAnchor";
import { EmptyHand } from "@/components/activities/EmptyHand";
import { MonthCalendar } from "@/components/activities/MonthCalendar";
import { PhotoGallery } from "@/components/activities/PhotoGallery";
import { kstDay, latestMonthBefore, monthKey, parseMonth } from "@/lib/activities/calendar";
import { lastStartBefore, listMonthActivities, listOpenActivities, listRecentPhotoPaths } from "@/lib/activities/server";
import { isCurrent } from "@/lib/activities/types";
import { APL_ACTIVITY, aplEventActive } from "@/lib/applications/apl-event";
import { CLUB_FACTS } from "@/lib/site/facts";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site/links";
import { InstagramIcon } from "@/components/site/InstagramIcon";
import { CardTable, PICTURE_SLOTS } from "@/components/site/CardTable";
import { RecoveryRedirect } from "@/components/site/RecoveryRedirect";
import { pageMetadata } from "@/lib/site/seo";
import { publicStorageUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";
import eventScene from "@/public/apl-event-cartoon-02-v2.png";
import aplPoster from "@/public/apl-intercollegiate-poster.png";

export const metadata: Metadata = pageMetadata({ absoluteTitle: "DO:NUTS · 대학생 포커 클럽 도너츠", path: "/" });

type HomeSearchParams = Promise<{ month?: string; withdrawn?: string }>;

/** 첫 화면과 클럽 소개를 먼저 보내고, 활동 조회가 필요한 부분은 준비되는 대로 이어 보낸다. */
export default async function HomePage({ searchParams }: { searchParams: HomeSearchParams }) {
  await connection();
  const photos = listRecentPhotoPaths(PICTURE_SLOTS).then(paths => paths.map(path => publicStorageUrl("activity-photos", path)!));

  return (
    <>
      <RecoveryRedirect />
      {/* 첫 화면: 화면 끝까지 차는 주황 테이블. 대회 그림과 활동 사진이 든 카드가 오른쪽에 깔린다. */}
      <section aria-labelledby="club-title" className="relative isolate overflow-hidden bg-orange-ink text-white">
        <div className="mx-auto w-full max-w-page px-5 pt-14 sm:px-9 sm:pt-20 md:flex md:min-h-160 md:flex-col md:justify-center md:py-20">
          <h1 id="club-title" className="text-hero leading-display font-bold tracking-display break-keep">
            대학생<br />포커 클럽,<br />도너츠
          </h1>
          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href="/join"
              className="inline-flex min-h-13 items-center rounded-pill bg-white px-8 text-base font-bold text-orange-ink transition-colors hover:bg-orange-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              가입하기
            </Link>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <InstagramIcon />
              {INSTAGRAM_HANDLE}<span className="sr-only"> 인스타그램 (새 창)</span>
            </a>
          </div>
        </div>
        <CardTable
          photos={photos}
          className="-z-10 mt-4 -mb-24 -ml-8 h-120 md:absolute md:top-1/2 md:left-1/2 md:m-0 md:h-auto md:-translate-y-1/2"
        />
      </section>

      <div className="mx-auto flow-root w-full max-w-page px-5 pb-20 sm:px-9 sm:pb-28">
      {/* 한 화면 높이를 비워 두어 활동이 들어올 때 보이는 내용이 밀리지 않게 한다. */}
      <Suspense fallback={<div className="min-h-dvh"><p role="status" className="sr-only">활동을 불러오는 중입니다.</p></div>}>
        <Activities searchParams={searchParams} />
      </Suspense>

      {/* 클럽 소개. 지난 대회 그림을 크게 두고 사실 세 줄을 나란히 놓는다. */}
      <section aria-label="클럽 소개" className="mt-20 grid gap-8 sm:mt-28 lg:grid-cols-12 lg:items-end lg:gap-12">
        <Image
          src={eventScene}
          alt="2024년 COEX 대학 홀덤 대회에서 대학별 배너 앞 테이블에 둘러앉은 참가자들의 일러스트"
          sizes="(min-width: 1024px) 640px, 100vw"
          className="h-auto w-full rounded-feature lg:col-span-7"
        />
        <dl className="divide-y divide-line border-y border-line lg:col-span-5">
          {CLUB_FACTS.map(fact => (
            <div key={fact.term} className="py-6 sm:py-7">
              <dt className="text-3xl leading-none font-bold tracking-title text-orange-ink sm:text-4xl">{fact.term}</dt>
              <dd className="mt-3 text-base leading-relaxed text-ink-soft break-keep sm:text-lg">{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </section>
      </div>
    </>
  );
}

async function Activities({ searchParams }: { searchParams: HomeSearchParams }) {
  const now = new Date();
  const params = await searchParams;
  const month = parseMonth(params.month, now);
  const [open, monthActivities, lastStart] = await Promise.all([listOpenActivities(now), listMonthActivities(month), lastStartBefore(month)]);
  const current = open.filter(activity => isCurrent(activity, now));
  const upcoming = open.filter(activity => !isCurrent(activity, now));
  const showApl = aplEventActive(now);
  const withPhotos = monthActivities.filter(activity => activity.activity_photos.length > 0);
  const calendarItems = [
    ...monthActivities.map(activity => ({ ...activity, href: `/activities/${activity.id}` })),
    APL_ACTIVITY,
  ];
  const hasOpen = current.length + upcoming.length > 0 || showApl;
  const emptyMonth = monthActivities.length === 0 && !kstDay(APL_ACTIVITY.starts_at).startsWith(monthKey(month));
  const lastMonth = emptyMonth
    ? latestMonthBefore(month, [APL_ACTIVITY.starts_at, lastStart].filter(startsAt => startsAt !== null))
    : null;
  const lastMonthLink = lastMonth && { href: `/?month=${monthKey(lastMonth)}#calendar`, label: `${lastMonth.month}월 활동 보기` };

  return (
    <>
      {params.withdrawn && (
        <p role="status" className="mt-10 rounded-card bg-quiet px-5 py-4 text-small text-ink-soft">탈퇴가 완료되었습니다. 그동안 함께해 주셔서 고맙습니다.</p>
      )}

      {/* 달력 위에는 보고 있는 달에 따라 달라지는 것을 두지 않는다. 달을 넘길 때 화살표가 밀린다. */}
      {hasOpen && (
        <section aria-labelledby="now-title" className="mt-16 sm:mt-24">
          <h2 id="now-title" className="text-2xl font-bold tracking-title sm:text-step">지금 모집·진행 중</h2>
          <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {showApl && (
              <li>
                <ActivityCard href={APL_ACTIVITY.href} activity={APL_ACTIVITY} cover={aplPoster} />
              </li>
            )}
            {[...current, ...upcoming].map(activity => (
              <li key={activity.id}>
                <ActivityCard activity={activity} href={`/activities/${activity.id}`} cover={coverUrl(activity.activity_photos)} status={isCurrent(activity, now) ? "진행 중" : "예정"} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <CalendarAnchor className="mt-20 sm:mt-28">
        <MonthCalendar month={month} items={calendarItems} today={kstDay(now.toISOString())} />
        {/* 휴대폰의 빈 달에는 달력이 없어 안내가 달 제목 바로 아래로 온다. */}
        <div className={cn("sm:mt-8", !emptyMonth && "mt-8")}>
          {!hasOpen ? (
            <EmptyHand more={lastMonthLink}>지금 모집 중인 활동이 없습니다. 새 활동은 가입 후 공지톡방에서 가장 먼저 알려 드립니다.</EmptyHand>
          ) : emptyMonth && (
            <p className="text-base text-ink-soft">
              {month.month}월에 등록된 활동이 없습니다.{" "}
              {lastMonthLink && <Link href={lastMonthLink.href} scroll={false} className="font-bold text-orange-ink underline-offset-2 hover:underline">{lastMonthLink.label}</Link>}
            </p>
          )}
        </div>
      </CalendarAnchor>

      {withPhotos.length > 0 && (
        <section aria-labelledby="gallery-title" className="mt-20 sm:mt-28">
          <h2 id="gallery-title" className="text-2xl font-bold tracking-title sm:text-step">{month.month}월의 순간들</h2>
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
    </>
  );
}

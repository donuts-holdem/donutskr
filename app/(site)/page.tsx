import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ActivityCard } from "@/components/activities/ActivityCard";
import { MonthCalendar } from "@/components/activities/MonthCalendar";
import { PhotoGallery } from "@/components/activities/PhotoGallery";
import { kstDay, parseMonth } from "@/lib/activities/calendar";
import { listMonthActivities, listOpenActivities } from "@/lib/activities/server";
import { isCurrent } from "@/lib/activities/types";
import { aplEventActive } from "@/lib/applications/apl-event";
import { publicStorageUrl } from "@/lib/storage";

export const metadata: Metadata = { title: "함께하는 즐거운 성장 DO:NUTS" };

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

  return (
    <div className="mx-auto w-full max-w-page px-5 pt-10 pb-16 sm:px-9 sm:pt-14">
      {params.withdrawn && (
        <p role="status" className="mb-8 rounded-card bg-quiet px-5 py-4 text-small text-ink-soft">탈퇴가 완료되었습니다. 그동안 함께해 주셔서 고맙습니다.</p>
      )}

      <section aria-labelledby="now-title">
        <p className="text-micro font-bold tracking-eyebrow text-orange">NOW</p>
        <h1 id="now-title" className="mt-2 text-display leading-display font-bold tracking-display">
          지금, <span className="text-orange">도너츠</span>
        </h1>
        <p className="mt-4 max-w-xl text-small leading-copy text-ink-mute break-keep">
          모집 중이거나 진행 중인 대회·모임·프로그램입니다. 참여하려면 각 활동의 카카오톡 링크로 들어와 주세요.
        </p>

        {current.length + upcoming.length === 0 && !showApl ? (
          <p className="mt-8 rounded-card border border-dashed border-line px-6 py-12 text-center text-small text-ink-mute">
            지금 모집 중인 활동이 없습니다. 새 소식은 <Link href="/join" className="font-bold text-orange underline-offset-2 hover:underline">가입</Link> 후 공지톡방에서 가장 먼저 받아 보세요.
          </p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {showApl && (
              <li>
                <ActivityCard
                  href="/apl"
                  eyebrow="참가 신청"
                  activity={{
                    title: "DO:NUTS × APL INTERCOLLEGIATE",
                    kind: "대회",
                    starts_at: "2026-12-23T19:30:00+09:00",
                    ends_at: null,
                    location: "세종대학교 광개토홀",
                    summary: "학교의 이름을 걸고, 하나의 팀으로. 10개 학교가 총 600만 원의 장학금을 두고 겨룹니다.",
                    is_recruiting: true,
                  }}
                />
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
        <MonthCalendar month={month} activities={monthActivities} today={kstDay(now.toISOString())} />
      </div>

      <section aria-labelledby="gallery-title" className="mt-14">
        <h2 id="gallery-title" className="text-xl font-bold tracking-title">{month.month}월의 순간들</h2>
        {withPhotos.length === 0 ? (
          <p className="mt-4 text-small text-ink-mute">이 달에 올라온 사진이 없습니다.</p>
        ) : (
          <div className="mt-6 space-y-10">
            {withPhotos.map(activity => (
              <article key={activity.id} aria-labelledby={`gallery-${activity.id}`}>
                <h3 id={`gallery-${activity.id}`} className="mb-3 text-base font-bold">
                  <Link href={`/activities/${activity.id}`} className="underline-offset-4 hover:text-orange hover:underline">{activity.title}</Link>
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
        )}
      </section>
    </div>
  );
}

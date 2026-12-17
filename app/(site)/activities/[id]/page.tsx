import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KindBadge } from "@/components/activities/ActivityCard";
import { PhotoGallery } from "@/components/activities/PhotoGallery";
import { KakaoLink } from "@/components/apply/primitives";
import { formatPeriod, kstDay } from "@/lib/activities/calendar";
import { getActivity } from "@/lib/activities/server";
import { JsonLd } from "@/components/site/JsonLd";
import { eventJsonLd, pageMetadata, siteUrl } from "@/lib/site/seo";
import { publicStorageUrl } from "@/lib/storage";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const activity = await getActivity((await params).id);
  if (!activity) return {};
  const photo = activity.activity_photos[0];
  return {
    ...pageMetadata({
      title: activity.title,
      description: activity.summary ?? `${formatPeriod(activity.starts_at, activity.ends_at)}${activity.location ? ` · ${activity.location}` : ""} 도너츠 ${activity.kind}.`,
      path: `/activities/${activity.id}`,
      image: photo ? publicStorageUrl("activity-photos", photo.path) : null,
    }),
    // 운영진이 미리 보는 비공개 활동은 검색에 내지 않는다.
    ...(activity.published ? {} : { robots: { index: false } }),
  };
}

export default async function ActivityPage({ params }: Props) {
  const activity = await getActivity((await params).id);
  if (!activity) notFound();
  const photos = activity.activity_photos;
  const base = siteUrl();
  const event = activity.published && activity.kind !== "프로그램"
    ? eventJsonLd(base, {
      name: activity.title,
      url: `${base}/activities/${activity.id}`,
      startDate: activity.starts_at,
      endDate: activity.ends_at,
      location: activity.location,
      description: activity.summary,
      image: photos[0] ? publicStorageUrl("activity-photos", photos[0].path) : null,
    })
    : null;

  return (
    <article className="mx-auto w-full max-w-page px-5 pt-10 pb-16 sm:px-9 sm:pt-14">
      <JsonLd data={event} />
      <Link href={`/?month=${kstDay(activity.starts_at).slice(0, 7)}#calendar`} className="text-small font-bold text-ink-mute hover:text-orange-ink">← 캘린더</Link>
      <header className="mt-6 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <KindBadge kind={activity.kind} />
          {activity.is_recruiting && <span className="text-micro font-bold text-orange-ink">모집 중</span>}
          {!activity.published && <span className="text-micro font-bold text-error">비공개(운영진만 보임)</span>}
        </div>
        <h1 className="mt-3 text-3xl font-bold leading-tight tracking-title break-keep sm:text-4xl">{activity.title}</h1>
        <dl className="mt-5 space-y-2 text-small">
          <Fact label="일시">{formatPeriod(activity.starts_at, activity.ends_at)}</Fact>
          {activity.location && <Fact label="장소">{activity.location}</Fact>}
          {activity.partner_name && <Fact label="제휴">{activity.partner_name}{activity.partner_benefit && ` · ${activity.partner_benefit}`}</Fact>}
        </dl>
        {activity.summary && <p className="mt-5 text-base leading-copy text-ink-soft break-keep">{activity.summary}</p>}
        {activity.kakao_link && <div className="mt-6"><KakaoLink href={activity.kakao_link}>카카오톡으로 참여하기</KakaoLink></div>}
      </header>

      {activity.body_html && (
        <div className="rich-text mt-10 max-w-3xl border-t border-line-soft pt-8" dangerouslySetInnerHTML={{ __html: activity.body_html }} />
      )}

      {photos.length > 0 && (
        <section aria-labelledby="photos-title" className="mt-12">
          <h2 id="photos-title" className="mb-4 text-xl font-bold tracking-title">사진 <span className="text-small font-normal text-ink-mute">{photos.length}장</span></h2>
          <PhotoGallery
            title={activity.title}
            photos={photos}
            urls={Object.fromEntries(photos.map(photo => [photo.id, publicStorageUrl("activity-photos", photo.path)!]))}
          />
        </section>
      )}
    </article>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <dt className="w-10 shrink-0 text-ink-mute">{label}</dt>
      <dd className="min-w-0 break-keep">{children}</dd>
    </div>
  );
}

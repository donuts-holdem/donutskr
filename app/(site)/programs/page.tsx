import type { Metadata } from "next";
import { ActivityCard, coverUrl } from "@/components/activities/ActivityCard";
import { EmptyHand } from "@/components/activities/EmptyHand";
import { PageBand } from "@/components/site/PageBand";
import { listPrograms } from "@/lib/activities/server";
import { pageMetadata } from "@/lib/site/seo";

export const metadata: Metadata = pageMetadata({
  title: "추천 프로그램",
  description: "대학생 포커 클럽 도너츠가 직접 운영하는 포커 프로그램과 제휴 프로그램.",
  path: "/programs",
});

export default async function ProgramsPage() {
  const programs = await listPrograms();
  const own = programs.filter(program => !program.partner_name);
  const partner = programs.filter(program => program.partner_name);
  return (
    <>
      <PageBand>
        <h1 className="text-display leading-display font-bold tracking-display">추천 프로그램</h1>
        <p className="mt-5 max-w-xl text-lead leading-copy break-keep sm:text-lg">
          도너츠가 직접 운영하는 프로그램과 제휴 프로그램입니다.
        </p>
      </PageBand>
      <div className="mx-auto w-full max-w-page px-5 pb-20 sm:px-9 sm:pb-28">
        {programs.length === 0 ? (
          <div className="mt-14">
            <EmptyHand>지금 열린 프로그램이 없습니다. 새 프로그램은 공지톡방에서 먼저 알려 드립니다.</EmptyHand>
          </div>
        ) : (
          <>
            <ProgramSection title="도너츠 프로그램" items={own} empty="지금 열린 도너츠 프로그램이 없습니다." />
            <ProgramSection title="제휴 프로그램" items={partner} empty="지금 열린 제휴 프로그램이 없습니다." />
          </>
        )}
      </div>
    </>
  );
}

function ProgramSection({ title, items, empty }: { title: string; items: Awaited<ReturnType<typeof listPrograms>>; empty: string }) {
  return (
    <section className="mt-14" aria-label={title}>
      <h2 className="mb-6 text-2xl font-bold tracking-title sm:text-step">{title}</h2>
      {items.length === 0 ? (
        <p className="border-t border-line pt-5 text-small text-ink-mute">{empty}</p>
      ) : (
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(item => (
            <li key={item.id}>
              <ActivityCard activity={item} href={`/activities/${item.id}`} cover={coverUrl(item.activity_photos)} note={item.partner_name ? `${item.partner_name}${item.partner_benefit ? ` · ${item.partner_benefit}` : ""}` : undefined} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

import type { Metadata } from "next";
import { ActivityCard } from "@/components/activities/ActivityCard";
import { listPrograms } from "@/lib/activities/server";

export const metadata: Metadata = { title: "추천 프로그램 | DO:NUTS" };

export default async function ProgramsPage() {
  const programs = await listPrograms();
  const own = programs.filter(program => !program.partner_name);
  const partner = programs.filter(program => program.partner_name);
  return (
    <div className="mx-auto w-full max-w-page px-5 pt-10 pb-16 sm:px-9 sm:pt-14">
      <p className="text-micro font-bold tracking-eyebrow text-orange">PROGRAMS</p>
      <h1 className="mt-2 text-display leading-display font-bold tracking-display">추천 프로그램</h1>
      <p className="mt-4 max-w-xl text-small leading-copy text-ink-mute break-keep">
        도너츠가 직접 운영하는 프로그램과 제휴 프로그램입니다. 앞으로는 포커 수준과 관심사에 맞춰 골라 드릴 예정입니다.
      </p>
      <ProgramSection title="도너츠 프로그램" items={own} empty="준비 중인 프로그램이 곧 올라옵니다." />
      <ProgramSection title="제휴 프로그램" items={partner} empty="제휴 프로그램을 준비하고 있습니다." />
    </div>
  );
}

function ProgramSection({ title, items, empty }: { title: string; items: Awaited<ReturnType<typeof listPrograms>>; empty: string }) {
  return (
    <section className="mt-12" aria-label={title}>
      <h2 className="mb-5 text-xl font-bold tracking-title">{title}</h2>
      {items.length === 0 ? (
        <p className="rounded-card border border-dashed border-line px-6 py-10 text-center text-small text-ink-mute">{empty}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(item => (
            <li key={item.id}>
              <ActivityCard activity={item} href={`/activities/${item.id}`} eyebrow={item.partner_name ? `${item.partner_name}${item.partner_benefit ? ` · ${item.partner_benefit}` : ""}` : undefined} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

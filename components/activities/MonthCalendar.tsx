import Link from "next/link";
import { activityDays, kstDay, monthGrid, monthKey, shiftMonth, type MonthKey } from "@/lib/activities/calendar";
import type { Activity } from "@/lib/activities/types";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function MonthCalendar({ month, activities, today }: {
  month: MonthKey;
  activities: Pick<Activity, "id" | "title" | "kind" | "starts_at" | "ends_at">[];
  today: string;
}) {
  const byDay = new Map<string, typeof activities>();
  for (const activity of activities) {
    for (const day of activityDays(activity.starts_at, activity.ends_at)) {
      byDay.set(day, [...(byDay.get(day) ?? []), activity]);
    }
  }
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);

  return (
    <section aria-labelledby="calendar-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="calendar-title" className="text-2xl font-bold tracking-title sm:text-step">
          {month.year}년 {month.month}월
        </h2>
        <nav aria-label="달 이동" className="flex gap-2">
          <MonthLink href={`/?month=${monthKey(prev)}#calendar`} label={`${prev.month}월로 이동`}>←</MonthLink>
          <MonthLink href={`/#calendar`} label="이번 달로 이동">오늘</MonthLink>
          <MonthLink href={`/?month=${monthKey(next)}#calendar`} label={`${next.month}월로 이동`}>→</MonthLink>
        </nav>
      </div>

      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">{month.year}년 {month.month}월 활동 캘린더</caption>
        <thead>
          <tr>
            {WEEKDAYS.map((day, index) => (
              <th key={day} scope="col" className={cn("pb-2 text-center text-micro font-bold text-ink-mute", index === 0 && "text-orange-deep")}>{day}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthGrid(month).map((week, weekIndex) => (
            <tr key={weekIndex}>
              {week.map((day, dayIndex) => {
                const items = day ? byDay.get(day) ?? [] : [];
                return (
                  <td key={dayIndex} className="h-20 border border-line-soft p-1 align-top sm:h-28 sm:p-1.5">
                    {day && (
                      <>
                        <span
                          className={cn(
                            "grid size-6 place-items-center rounded-full text-micro tabular-nums",
                            day === today ? "bg-orange-ink font-bold text-white" : "text-ink-soft",
                          )}
                        >
                          {Number(day.slice(8))}
                        </span>
                        <ul className="mt-1 space-y-0.5">
                          {items.slice(0, 3).map(item => (
                            <li key={item.id}>
                              <Link
                                href={`/activities/${item.id}`}
                                title={item.title}
                                className={cn(
                                  "block truncate rounded-sm px-1 py-0.5 text-micro leading-tight font-bold focus-visible:outline-2 focus-visible:outline-orange",
                                  kstDay(item.starts_at) === day ? "bg-orange-ink text-white" : "bg-orange-wash text-orange-deep",
                                )}
                              >
                                {item.title}
                              </Link>
                            </li>
                          ))}
                          {items.length > 3 && <li className="px-1 text-micro text-ink-mute">+{items.length - 3}</li>}
                        </ul>
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function MonthLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-label={label}
      scroll={false}
      className="grid h-9 min-w-9 place-items-center rounded-md border border-line px-2.5 text-small font-bold text-ink-soft hover:border-orange hover:text-orange-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
    >
      {children}
    </Link>
  );
}

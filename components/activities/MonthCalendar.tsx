import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { activityDays, formatPeriod, kstDay, monthGrid, monthKey, shiftMonth, type MonthKey } from "@/lib/activities/calendar";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export type CalendarItem = { id: string; title: string; starts_at: string; ends_at: string | null; href: string };

/** 그 달 활동. 데스크톱은 월간 격자, 휴대폰은 날짜순 목록. 활동이 없으면 짧은 안내만. */
export function MonthCalendar({ month, items, today }: { month: MonthKey; items: readonly CalendarItem[]; today: string }) {
  const monthPrefix = monthKey(month);
  const byDay = new Map<string, CalendarItem[]>();
  for (const item of items) {
    for (const day of activityDays(item.starts_at, item.ends_at)) {
      if (day.startsWith(monthPrefix)) byDay.set(day, [...(byDay.get(day) ?? []), item]);
    }
  }
  const inMonth = items
    .filter(item => activityDays(item.starts_at, item.ends_at).some(day => day.startsWith(monthPrefix)))
    .toSorted((a, b) => a.starts_at.localeCompare(b.starts_at));
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);

  return (
    <section aria-labelledby="calendar-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="calendar-title" className="text-2xl font-bold tracking-title sm:text-step">
          {month.year}년 {month.month}월
        </h2>
        <nav aria-label="달 이동" className="flex rounded-pill border border-line p-1">
          <MonthLink href={`/?month=${monthKey(prev)}#calendar`} label={`${prev.month}월로 이동`}><ChevronLeft aria-hidden="true" className="size-4" /></MonthLink>
          <MonthLink href={`/#calendar`} label="이번 달로 이동">오늘</MonthLink>
          <MonthLink href={`/?month=${monthKey(next)}#calendar`} label={`${next.month}월로 이동`}><ChevronRight aria-hidden="true" className="size-4" /></MonthLink>
        </nav>
      </div>

      {inMonth.length === 0 ? (
        <p className="border-t border-line py-8 text-base text-ink-soft">
          {month.month}월에 등록된 활동이 없습니다.{" "}
          <Link href={`/?month=${monthKey(prev)}#calendar`} scroll={false} className="font-bold text-orange-ink underline-offset-2 hover:underline">
            {prev.month}월 보기
          </Link>
        </p>
      ) : (
        <>
          <ol className="divide-y divide-line border-y border-line sm:hidden">
            {inMonth.map(item => (
              <li key={item.id}>
                <Link href={item.href} className="flex items-baseline gap-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange">
                  <span className="w-10 shrink-0 text-xl font-bold tabular-nums tracking-title text-orange-ink">{Number(kstDay(item.starts_at).slice(8))}</span>
                  <span className="min-w-0">
                    <span className="block font-bold text-ink break-keep">{item.title}</span>
                    <span className="mt-0.5 block text-small text-ink-mute">{formatPeriod(item.starts_at, item.ends_at)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>

          <div className="hidden overflow-hidden rounded-card border border-line sm:block">
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">{month.year}년 {month.month}월 활동 캘린더</caption>
              <thead>
                <tr>
                  {WEEKDAYS.map((day, index) => (
                    <th key={day} scope="col" className={cn("bg-panel py-3 text-center text-micro font-bold text-ink-mute", index === 0 && "text-orange-deep")}>{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthGrid(month).map((week, weekIndex) => (
                  <tr key={weekIndex}>
                    {week.map((day, dayIndex) => {
                      const dayItems = day ? byDay.get(day) ?? [] : [];
                      return (
                        <td key={dayIndex} className="h-28 border-t border-line-soft p-2 align-top not-first:border-l">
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
                                {dayItems.slice(0, 3).map(item => (
                                  <li key={item.id}>
                                    <Link
                                      href={item.href}
                                      title={item.title}
                                      className={cn(
                                        "block truncate rounded-md px-2 py-1 text-micro leading-tight font-bold focus-visible:outline-2 focus-visible:outline-orange",
                                        kstDay(item.starts_at) === day ? "bg-orange-ink text-white" : "bg-orange-wash text-orange-deep",
                                      )}
                                    >
                                      {item.title}
                                    </Link>
                                  </li>
                                ))}
                                {dayItems.length > 3 && <li className="px-1 text-micro text-ink-mute">+{dayItems.length - 3}</li>}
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
          </div>
        </>
      )}
    </section>
  );
}

function MonthLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-label={label}
      scroll={false}
      className="grid h-9 min-w-10 place-items-center rounded-pill px-3 text-small font-bold text-ink-soft transition-colors hover:bg-orange-wash hover:text-orange-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
    >
      {children}
    </Link>
  );
}

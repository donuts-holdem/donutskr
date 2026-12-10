/**
 * DO:NUTS × APL INTERCOLLEGIATE 예선 접수 일정.
 * 일정이 바뀌면 이 파일만 고친다. 화면과 서버 검증이 함께 쓴다.
 */

export const APL_APPLICATION_CLOSES_AT = new Date("2026-12-17T23:59:59.999+09:00");

type ScheduleWeek = {
  title: string;
  /** 운영진이 닫은 주차. 지정하지 않은 슬롯은 날짜가 지나면 자동으로 마감된다. */
  status?: "완료" | "마감";
  slots: ReadonlyArray<readonly [date: string, time: string]>;
};

export const APL_SCHEDULE_WEEKS: readonly ScheduleWeek[] = [
  { title: "1주차 · 11/22", status: "완료", slots: [["2026-11-22", "13:00 - 18:00"]] },
  { title: "2주차 · 11/28–11/29", status: "마감", slots: [["2026-11-28", "13:00 - 18:00"], ["2026-11-29", "13:00 - 18:00"]] },
  { title: "3주차 · 12/4–12/6", slots: [["2026-12-04", "18:00 - 23:00"], ["2026-12-05", "13:00 - 18:00"], ["2026-12-06", "13:00 - 18:00"]] },
  { title: "마지막 주차 · 12/18–12/20", slots: [["2026-12-18", "18:00 - 23:00"], ["2026-12-19", "13:00 - 18:00"], ["2026-12-20", "13:00 - 18:00"]] },
];

export type AplSlot = {
  /** 제출값. 예: "2026-12-18 18:00 - 23:00" */
  value: string;
  /** 화면 표기. 예: "12/18 (금)" */
  dateLabel: string;
  time: string;
  closedLabel: string | null;
};

export type AplScheduleView = {
  applicationOpen: boolean;
  weeks: { title: string; slots: AplSlot[] }[];
};

const WEEKDAYS = "일월화수목금토";

/** KST 기준 YYYY-MM-DD. */
export function kstDate(now: Date): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function dateLabel(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()} (${WEEKDAYS[d.getUTCDay()]})`;
}

export function getAplSchedule(now: Date): AplScheduleView {
  const today = kstDate(now);
  return {
    applicationOpen: now <= APL_APPLICATION_CLOSES_AT,
    weeks: APL_SCHEDULE_WEEKS.map(week => ({
      title: week.title,
      slots: week.slots.map(([date, time]) => ({
        value: `${date} ${time}`,
        dateLabel: dateLabel(date),
        time,
        closedLabel: week.status ?? (date <= today ? "마감" : null),
      })),
    })),
  };
}

export function openSlotValues(now: Date): Set<string> {
  return new Set(
    getAplSchedule(now).weeks.flatMap(week =>
      week.slots.filter(slot => !slot.closedLabel).map(slot => slot.value)),
  );
}

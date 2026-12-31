/* KST 기준 월간 캘린더 계산. 화면과 서버 조회가 같은 경계를 쓴다. */

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export type MonthKey = { year: number; month: number }; // month: 1–12

export function parseMonth(value: string | undefined, now: Date): MonthKey {
  const match = value ? /^(\d{4})-(\d{2})$/.exec(value) : null;
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    if (year >= 2000 && year <= 2100 && month >= 1 && month <= 12) return { year, month };
  }
  const kst = new Date(now.getTime() + KST_OFFSET_MS);
  return { year: kst.getUTCFullYear(), month: kst.getUTCMonth() + 1 };
}

export function monthKey({ year, month }: MonthKey) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function shiftMonth({ year, month }: MonthKey, delta: number): MonthKey {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/** 그 달의 KST 시작·끝 시각(UTC Date). [start, end) */
export function monthRange(key: MonthKey) {
  const start = new Date(Date.UTC(key.year, key.month - 1, 1) - KST_OFFSET_MS);
  const next = shiftMonth(key, 1);
  const end = new Date(Date.UTC(next.year, next.month - 1, 1) - KST_OFFSET_MS);
  return { start, end };
}

/** ISO 시각의 KST 날짜(YYYY-MM-DD). */
export function kstDay(iso: string) {
  return new Date(new Date(iso).getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

/** 시작 시각들 가운데 그 달보다 앞선 가장 최근 달. 없으면 null. */
export function latestMonthBefore(key: MonthKey, startsAt: readonly string[]): MonthKey | null {
  const latest = startsAt.map(iso => kstDay(iso).slice(0, 7)).filter(month => month < monthKey(key)).sort().at(-1);
  return latest ? { year: Number(latest.slice(0, 4)), month: Number(latest.slice(5)) } : null;
}

/** 일요일 시작 6×7 이하 격자. 다른 달 칸은 null. */
export function monthGrid(key: MonthKey): (string | null)[][] {
  const first = new Date(Date.UTC(key.year, key.month - 1, 1));
  const days = new Date(Date.UTC(key.year, key.month, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: first.getUTCDay() }, () => null);
  for (let day = 1; day <= days; day++) {
    cells.push(`${monthKey(key)}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** 활동이 걸친 KST 날짜들(최대 31일). */
export function activityDays(startsAt: string, endsAt: string | null) {
  const first = kstDay(startsAt);
  const last = endsAt ? kstDay(endsAt) : first;
  const days: string[] = [];
  const cursor = new Date(`${first}T00:00:00Z`);
  while (days.length < 31) {
    const day = cursor.toISOString().slice(0, 10);
    days.push(day);
    if (day >= last) break;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

export function formatPeriod(startsAt: string, endsAt: string | null) {
  const format = (iso: string, withDate: boolean) => new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    ...(withDate ? { month: "long", day: "numeric", weekday: "short" } : {}),
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
  if (!endsAt) return format(startsAt, true);
  const sameDay = kstDay(startsAt) === kstDay(endsAt);
  return `${format(startsAt, true)} – ${format(endsAt, !sameDay)}`;
}

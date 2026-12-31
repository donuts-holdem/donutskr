import { describe, expect, it } from "vitest";
import { activityDays, formatPeriod, kstDay, latestMonthBefore, monthGrid, monthRange, parseMonth, shiftMonth } from "@/lib/activities/calendar";
import { sanitizeActivityHtml } from "@/lib/activities/sanitize";
import { isCurrent } from "@/lib/activities/types";
import { isoToKstLocal, kstLocalToIso, parseActivityForm } from "@/lib/activities/validation";

const NOW = new Date("2026-12-10T12:00:00+09:00");

describe("캘린더 계산", () => {
  it("월 파라미터를 해석하고 잘못된 값은 이번 달(KST)로 둔다", () => {
    expect(parseMonth("2026-11", NOW)).toEqual({ year: 2026, month: 11 });
    expect(parseMonth("2026-13", NOW)).toEqual({ year: 2026, month: 12 });
    expect(parseMonth(undefined, new Date("2026-11-30T16:00:00Z"))).toEqual({ year: 2026, month: 12 });
  });

  it("해를 넘겨 이동한다", () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
  });

  it("KST 월 경계를 UTC로 계산한다", () => {
    const { start, end } = monthRange({ year: 2026, month: 12 });
    expect(start.toISOString()).toBe("2026-11-30T15:00:00.000Z");
    expect(end.toISOString()).toBe("2026-12-31T15:00:00.000Z");
  });

  it("일요일 시작 격자를 만든다", () => {
    const grid = monthGrid({ year: 2026, month: 12 });
    expect(grid[0].slice(0, 3)).toEqual([null, null, "2026-12-01"]);
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
    expect(grid.every(week => week.length === 7)).toBe(true);
  });

  it("여러 날 활동이 걸친 날짜를 KST로 센다", () => {
    expect(kstDay("2026-12-18T16:00:00Z")).toBe("2026-12-19");
    expect(activityDays("2026-12-18T09:00:00Z", "2026-12-20T09:00:00Z")).toEqual(["2026-12-18", "2026-12-19", "2026-12-20"]);
    expect(activityDays("2026-12-18T09:00:00Z", null)).toEqual(["2026-12-18"]);
  });

  it("기간을 한국어로 표시한다", () => {
    expect(formatPeriod("2026-12-23T10:30:00Z", "2026-12-23T13:00:00Z")).toMatch(/12월 23일.*19:30 – 22:00/);
  });

  it("그 달보다 앞선 가장 최근 활동의 달을 한국 시간으로 찾는다", () => {
    const starts = ["2026-11-02T10:00:00Z", "2026-12-31T15:00:00Z", "2027-02-01T00:00:00Z"];
    expect(latestMonthBefore({ year: 2027, month: 2 }, starts)).toEqual({ year: 2027, month: 1 });
    expect(latestMonthBefore({ year: 2027, month: 1 }, starts)).toEqual({ year: 2026, month: 11 });
    expect(latestMonthBefore({ year: 2026, month: 11 }, starts)).toBeNull();
  });
});

describe("진행 중 판단", () => {
  it("모집 중이거나 기간 안이면 진행 중이다", () => {
    expect(isCurrent({ is_recruiting: true, starts_at: "2027-01-01T00:00:00Z", ends_at: null }, NOW)).toBe(true);
    expect(isCurrent({ is_recruiting: false, starts_at: "2026-12-01T00:00:00Z", ends_at: "2026-12-31T00:00:00Z" }, NOW)).toBe(true);
    expect(isCurrent({ is_recruiting: false, starts_at: "2026-12-20T00:00:00Z", ends_at: null }, NOW)).toBe(false);
  });
});

describe("활동 입력", () => {
  it("datetime-local을 KST로 해석한다", () => {
    expect(kstLocalToIso("2026-12-23T19:30")).toBe("2026-12-23T10:30:00.000Z");
    expect(isoToKstLocal("2026-12-23T10:30:00.000Z")).toBe("2026-12-23T19:30");
    expect(kstLocalToIso("2026-12-23")).toBeNull();
  });

  it("종료가 시작보다 빠르거나 링크가 https가 아니면 거절한다", () => {
    const form = new FormData();
    form.set("title", "모임");
    form.set("kind", "모임");
    form.set("startsAt", "2026-12-23T19:30");
    form.set("endsAt", "2026-12-23T18:00");
    expect(() => parseActivityForm(form)).toThrow("종료 일시");
    form.set("endsAt", "");
    form.set("kakaoLink", "http://open.kakao.com/o/x");
    expect(() => parseActivityForm(form)).toThrow("https://");
  });
});

describe("본문 HTML 정리", () => {
  it("허용 태그만 남기고 링크는 새 창으로 연다", () => {
    expect(sanitizeActivityHtml('<h1>제목</h1><p onclick="x()">본문 <img src=x onerror=alert(1)><a href="https://do-nuts.kr">링크</a></p><iframe src="https://evil"></iframe>'))
      .toBe('<h2>제목</h2><p>본문 <a href="https://do-nuts.kr" target="_blank" rel="noopener noreferrer nofollow">링크</a></p>');
  });
});

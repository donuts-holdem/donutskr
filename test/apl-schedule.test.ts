import { describe, expect, it } from "vitest";
import { getAplSchedule, kstDate, openSlotValues } from "@/lib/applications/apl-schedule";

const at = (iso: string) => new Date(iso);

describe("APL 예선 일정", () => {
  it("KST 날짜를 기준으로 한다", () => {
    expect(kstDate(at("2026-12-09T15:30:00Z"))).toBe("2026-12-10");
  });

  it("운영진이 닫은 주차와 지난 날짜를 마감으로 표시한다", () => {
    const schedule = getAplSchedule(at("2026-12-05T03:00:00+09:00"));
    const slots = schedule.weeks.flatMap(week => week.slots);
    const closed = Object.fromEntries(slots.map(slot => [slot.value, slot.closedLabel]));
    expect(closed["2026-11-22 13:00 - 18:00"]).toBe("완료");
    expect(closed["2026-11-28 13:00 - 18:00"]).toBe("마감");
    expect(closed["2026-12-04 18:00 - 23:00"]).toBe("마감");
    expect(closed["2026-12-05 13:00 - 18:00"]).toBe("마감");
    expect(closed["2026-12-06 13:00 - 18:00"]).toBeNull();
    expect(slots.find(slot => slot.value.startsWith("2026-12-18"))?.dateLabel).toBe("12/18 (금)");
  });

  it("12월 17일 KST 자정까지만 신청을 받는다", () => {
    expect(getAplSchedule(at("2026-12-17T23:59:00+09:00")).applicationOpen).toBe(true);
    expect(getAplSchedule(at("2026-12-18T00:00:00+09:00")).applicationOpen).toBe(false);
  });

  it("열린 슬롯만 돌려준다", () => {
    expect([...openSlotValues(at("2026-12-10T12:00:00+09:00"))]).toEqual([
      "2026-12-18 18:00 - 23:00",
      "2026-12-19 13:00 - 18:00",
      "2026-12-20 13:00 - 18:00",
    ]);
  });
});

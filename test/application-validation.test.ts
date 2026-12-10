import { describe, expect, it } from "vitest";
import { parseAplApplication, parseBirthDate } from "@/lib/applications/validation";

const NOW = new Date("2026-12-10T12:00:00+09:00");
const ID = "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e";

describe("생년월일 검증", () => {
  it.each(["2001/02/30", "1899/12/31", "2026/12/11", "20010131", "2001-01-31"])("잘못된 생년월일 %s를 거절한다", birth => {
    expect(parseBirthDate(birth, NOW)).toBeNull();
  });

  it("오늘(KST) 날짜와 실제 날짜는 허용한다", () => {
    expect(parseBirthDate("2026/12/10", NOW)).toBe("2026-12-10");
    expect(parseBirthDate("2001/01/31", NOW)).toBe("2001-01-31");
  });
});

const apl = {
  id: ID, consent: true, type: "complete", school: "세종대학교", phone: "010-9876-5432",
  members: ["가", "나", "다", "라"], slots: ["2026-12-18 18:00 - 23:00", "2026-12-18 18:00 - 23:00"],
};

describe("APL 참가신청 검증", () => {
  it("중복 슬롯을 합친다", () => {
    expect(parseAplApplication(apl, NOW)).toEqual({
      id: ID, type: "complete", school: "세종대학교", phone: "010-9876-5432",
      members: ["가", "나", "다", "라"], slots: ["2026-12-18 18:00 - 23:00"],
    });
  });

  it("유형별 팀원 수를 확인한다", () => {
    expect(() => parseAplApplication({ ...apl, members: ["가", "나"] }, NOW)).toThrow("팀원 수");
    expect(parseAplApplication({ ...apl, type: "matching", members: ["가", "나"] }, NOW).members).toHaveLength(2);
    expect(() => parseAplApplication({ ...apl, type: "matching", members: ["가", "나", "다", "라"] }, NOW)).toThrow("팀원 수");
    expect(() => parseAplApplication({ ...apl, members: ["가", "", "다", "라"] }, NOW)).toThrow("팀원 이름");
  });

  it("마감된 슬롯과 빈 일정을 거절한다", () => {
    expect(() => parseAplApplication({ ...apl, slots: ["2026-12-04 18:00 - 23:00"] }, NOW)).toThrow("마감");
    expect(() => parseAplApplication({ ...apl, slots: ["임의 값"] }, NOW)).toThrow("마감");
    expect(() => parseAplApplication({ ...apl, slots: [] }, NOW)).toThrow("하나 이상");
  });

  it("신청 기간이 끝나면 거절한다", () => {
    expect(() => parseAplApplication(apl, new Date("2026-12-18T00:00:01+09:00"))).toThrow("기간");
  });
});

import { describe, expect, it } from "vitest";
import { FormInputError, formatWon, parseMemberForm, parseResultForm, parseWon } from "@/lib/members/validation";
import { UNIVERSITIES } from "@/lib/members/universities";

const NOW = new Date("2026-12-10T12:00:00+09:00");
const MEMBER = "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

describe("가입 정보 검증", () => {
  const valid = { name: " 홍길동 ", school: "세종대학교", enrollmentStatus: "휴학", phone: "010-1234-5678", birth: "2001/01/31" };

  it("값을 다듬어 돌려준다", () => {
    expect(parseMemberForm(form(valid), NOW)).toEqual({
      name: "홍길동", school: "세종대학교", enrollmentStatus: "휴학", phone: "010-1234-5678", birthDate: "2001-01-31",
    });
  });

  it("재학 여부, 전화번호, 생년월일을 확인한다", () => {
    expect(() => parseMemberForm(form({ ...valid, enrollmentStatus: "졸업예정" }), NOW)).toThrow("재학 여부");
    expect(() => parseMemberForm(form({ ...valid, phone: "01012345678" }), NOW)).toThrow("전화번호");
    expect(() => parseMemberForm(form({ ...valid, birth: "2001/02/30" }), NOW)).toThrow("생년월일");
    expect(() => parseMemberForm(form({ ...valid, school: "" }), NOW)).toThrow(FormInputError);
  });

  it("학교 목록에 주요 학교가 있고 중복이 없다", () => {
    expect(UNIVERSITIES).toEqual(expect.arrayContaining(["세종대학교", "서울대학교", "한국과학기술원", "연세대학교"]));
    expect(new Set(UNIVERSITIES).size).toBe(UNIVERSITIES.length);
  });
});

describe("입상 기록 검증", () => {
  const valid = { tournamentName: "APL 서울", rank: "3", prizeKrw: "1,500,000", evidenceUrl: "https://example.com/result" };

  it("필수 항목과 선택 항목을 해석한다", () => {
    expect(parseResultForm(form({ ...valid, eventDate: "2026-11-30", buyInKrw: "330,000", fieldSize: "412", venue: "파라다이스", isOnline: "offline" }), MEMBER)).toEqual({
      tournamentName: "APL 서울", rank: 3, prizeKrw: 1_500_000, eventDate: "2026-11-30", buyInKrw: 330_000,
      fieldSize: 412, venue: "파라다이스", isOnline: false, evidencePath: null, evidenceUrl: "https://example.com/result",
    });
  });

  it("증빙이 하나도 없으면 거절한다", () => {
    expect(() => parseResultForm(form({ ...valid, evidenceUrl: "" }), MEMBER)).toThrow("바우처 사진이나");
  });

  it("다른 회원 폴더의 증빙 경로와 잘못된 링크를 거절한다", () => {
    expect(() => parseResultForm(form({ ...valid, evidencePath: "11111111-1111-4111-8111-111111111111/a.jpg" }), MEMBER)).toThrow("다시 올려");
    expect(parseResultForm(form({ ...valid, evidenceUrl: "", evidencePath: `${MEMBER}/a.jpg` }), MEMBER).evidencePath).toBe(`${MEMBER}/a.jpg`);
    expect(() => parseResultForm(form({ ...valid, evidenceUrl: "javascript:alert(1)" }), MEMBER)).toThrow("결과 링크");
  });

  it("순위와 금액을 확인한다", () => {
    expect(() => parseResultForm(form({ ...valid, rank: "0" }), MEMBER)).toThrow("순위");
    expect(() => parseResultForm(form({ ...valid, prizeKrw: "" }), MEMBER)).toThrow("상금");
    expect(() => parseResultForm(form({ ...valid, prizeKrw: "1.5억" }), MEMBER)).toThrow("숫자");
  });

  it("원화를 해석하고 표시한다", () => {
    expect(parseWon("1,000원", "상금")).toBe(1000);
    expect(parseWon("", "바이인")).toBeNull();
    expect(formatWon(1234567)).toBe("1,234,567원");
  });
});

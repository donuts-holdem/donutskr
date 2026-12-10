import { describe, expect, it } from "vitest";
import { aplCsv, formatKst, membershipCsv } from "@/lib/applications/records";

describe("신청 CSV", () => {
  it("BOM, 따옴표 이스케이프, 수식 차단을 적용한다", () => {
    const csv = membershipCsv([{
      id: "id-1", name: '=HYPERLINK("x")', school: "세종, 대학교", major: null,
      phone: "010-1234-5678", birth_date: "2001-01-31", created_at: "2026-12-10T03:00:00Z",
    }]);
    expect(csv.startsWith("﻿접수 시각(KST),이름")).toBe(true);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csv).toContain('"세종, 대학교"');
  });

  it("APL 팀원과 일정을 한 칸에 모은다", () => {
    const csv = aplCsv([{
      id: "id-2", application_type: "matching", school: "세종대학교", leader_phone: "010-1111-2222",
      members: ["가", "나"], slots: ["2026-12-18 18:00 - 23:00", "2026-12-19 13:00 - 18:00"], created_at: "2026-12-10T03:00:00Z",
    }]);
    expect(csv).toContain("팀 매칭 (2명),세종대학교,010-1111-2222,가 / 나,2026-12-18 18:00 - 23:00 / 2026-12-19 13:00 - 18:00,id-2");
  });

  it("KST로 표시한다", () => {
    expect(formatKst("2026-12-10T15:30:00Z")).toContain("12. 11.");
  });
});

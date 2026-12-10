import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => {
  const upsert = vi.fn();
  const from = vi.fn(() => ({ upsert }));
  return { upsert, from };
});
vi.mock("@/lib/supabase/service-role", () => ({ createServiceRoleSupabase: () => ({ from: db.from }) }));

import { submitAplApplication } from "@/app/apply/actions";

const ID = "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-10T12:00:00+09:00"));
  db.upsert.mockResolvedValue({ error: null });
});
afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("신청 저장 서버 액션", () => {
  it("APL 신청을 id 기준으로 한 번만 저장한다", async () => {
    const result = await submitAplApplication({
      id: ID, consent: true, type: "matching", school: "세종대학교", phone: "010-1234-5678",
      members: ["가", "나"], slots: ["2026-12-19 13:00 - 18:00"],
    });
    expect(result).toEqual({ ok: true });
    expect(db.from).toHaveBeenCalledWith("apl_applications");
    expect(db.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ id: ID, application_type: "matching", members: ["가", "나"], consented_at: expect.any(String) }),
      { onConflict: "id", ignoreDuplicates: true },
    );
  });

  it("검증 오류는 저장하지 않고 메시지를 돌려준다", async () => {
    const result = await submitAplApplication({ id: ID, consent: true, type: "complete", school: "a", phone: "1", members: ["가", "나", "다", "라"], slots: ["2026-12-19 13:00 - 18:00"] });
    expect(result).toEqual({ ok: false, error: "팀장 전화번호를 010-1234-5678 형식으로 입력해 주세요." });
    expect(db.upsert).not.toHaveBeenCalled();
  });

  it("DB 오류는 일반 안내로 바꾼다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    db.upsert.mockResolvedValue({ error: { message: "boom" } });
    const result = await submitAplApplication({
      id: ID, consent: true, type: "complete", school: "세종대학교", phone: "010-1234-5678",
      members: ["가", "나", "다", "라"], slots: ["2026-12-19 13:00 - 18:00"],
    });
    expect(result.ok).toBe(false);
    expect(db.from).toHaveBeenCalledWith("apl_applications");
    expect(result).toMatchObject({ error: expect.stringContaining("저장하지 못했습니다") });
  });
});

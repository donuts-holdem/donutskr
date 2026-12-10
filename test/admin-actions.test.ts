import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ requireAdmin: vi.fn(), revalidatePath: vi.fn(), redirect: vi.fn() }));
vi.mock("@/lib/auth", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabase: vi.fn() }));
vi.mock("@/lib/supabase/service-role", () => ({ createServiceRoleSupabase: vi.fn() }));

import { deleteAplApplication, reviewResult, saveActivity, setMemberApproval } from "@/app/admin/actions";

function deletingClient(result: { data: { id: string }[] | null; error: unknown }) {
  const select = vi.fn().mockResolvedValue(result);
  const eq = vi.fn(() => ({ select }));
  const remove = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ delete: remove }));
  return { from, eq };
}

afterEach(() => vi.clearAllMocks());

describe("운영진 액션", () => {
  it("운영진이 아니면 거절한다", async () => {
    mocks.requireAdmin.mockRejectedValue(new Error("Forbidden"));
    expect(await deleteAplApplication("id-1")).toEqual({ error: "운영진 권한이 필요합니다." });
    expect(await setMemberApproval("m-1", true)).toEqual({ error: "운영진 권한이 필요합니다." });
  });

  it("APL 신청 한 행을 지우고 목록을 갱신한다", async () => {
    const supabase = deletingClient({ data: [{ id: "id-1" }], error: null });
    mocks.requireAdmin.mockResolvedValue(supabase);
    expect(await deleteAplApplication("id-1")).toEqual({});
    expect(supabase.from).toHaveBeenCalledWith("apl_applications");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin/apl");
  });

  it("지운 행이 없으면 오류를 돌려준다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.requireAdmin.mockResolvedValue(deletingClient({ data: [], error: null }));
    expect((await deleteAplApplication("id-1")).error).toContain("삭제하지 못했습니다");
  });

  it("회원 승인은 DB 함수로 바꾼다", async () => {
    const rpc = vi.fn().mockResolvedValue({ error: null });
    mocks.requireAdmin.mockResolvedValue({ rpc });
    expect(await setMemberApproval("m-1", true)).toEqual({});
    expect(rpc).toHaveBeenCalledWith("set_member_approval", { p_member: "m-1", p_approved: true });
  });

  it("반려에는 사유가 필요하고, 이미 처리된 기록은 알려 준다", async () => {
    const rpc = vi.fn();
    mocks.requireAdmin.mockResolvedValue({ rpc });
    expect(await reviewResult("r-1", false, "  ")).toEqual({ error: "반려 사유를 입력해 주세요." });
    expect(rpc).not.toHaveBeenCalled();
    rpc.mockResolvedValue({ error: { message: "not_pending" } });
    expect((await reviewResult("r-1", true, "")).error).toContain("이미 처리되었거나");
    rpc.mockResolvedValue({ error: null });
    expect(await reviewResult("r-1", false, "증빙이 흐립니다")).toEqual({});
    expect(rpc).toHaveBeenLastCalledWith("review_tournament_result", { p_result: "r-1", p_approve: false, p_reason: "증빙이 흐립니다" });
  });

  it("활동 본문 HTML을 정리해서 저장한다", async () => {
    const single = vi.fn().mockResolvedValue({ data: { id: "a-1" }, error: null });
    const insert = vi.fn(() => ({ select: () => ({ single }) }));
    mocks.requireAdmin.mockResolvedValue({ from: vi.fn(() => ({ insert })) });
    const form = new FormData();
    form.set("title", "홀덤 스터디");
    form.set("kind", "모임");
    form.set("startsAt", "2026-12-20T19:00");
    form.set("bodyHtml", '<p>안녕<script>alert(1)</script><a href="javascript:alert(1)">x</a></p>');
    form.set("published", "on");
    await saveActivity({}, form);
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({
      title: "홀덤 스터디", kind: "모임", starts_at: "2026-12-20T10:00:00.000Z", published: true, is_recruiting: false,
      body_html: '<p>안녕<a target="_blank" rel="noopener noreferrer nofollow">x</a></p>',
    }));
    expect(mocks.redirect).toHaveBeenCalledWith("/admin/activities/a-1?saved=1");
  });
});

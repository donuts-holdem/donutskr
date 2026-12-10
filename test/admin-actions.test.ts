import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ requireAdmin: vi.fn(), revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabase: vi.fn() }));
vi.mock("@/lib/supabase/service-role", () => ({ createServiceRoleSupabase: vi.fn() }));

import { deleteApplication } from "@/app/admin/actions";

function client(result: { data: { id: string }[] | null; error: unknown }) {
  const select = vi.fn().mockResolvedValue(result);
  const eq = vi.fn(() => ({ select }));
  const remove = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ delete: remove }));
  return { from, eq };
}

afterEach(() => vi.clearAllMocks());

describe("신청 삭제", () => {
  it("운영진이 아니면 거절한다", async () => {
    mocks.requireAdmin.mockRejectedValue(new Error("Forbidden"));
    expect(await deleteApplication("membership", "id-1")).toEqual({ error: "운영진 권한이 필요합니다." });
  });

  it("알 수 없는 종류는 거절한다", async () => {
    expect(await deleteApplication("members", "id-1")).toEqual({ error: "잘못된 요청입니다." });
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
  });

  it("한 행을 지우고 목록을 갱신한다", async () => {
    const supabase = client({ data: [{ id: "id-1" }], error: null });
    mocks.requireAdmin.mockResolvedValue(supabase);
    expect(await deleteApplication("apl", "id-1")).toEqual({});
    expect(supabase.from).toHaveBeenCalledWith("apl_applications");
    expect(supabase.eq).toHaveBeenCalledWith("id", "id-1");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin/apl");
  });

  it("지운 행이 없으면 오류를 돌려준다", async () => {
    mocks.requireAdmin.mockResolvedValue(client({ data: [], error: null }));
    expect((await deleteApplication("membership", "id-1")).error).toContain("삭제하지 못했습니다");
  });
});

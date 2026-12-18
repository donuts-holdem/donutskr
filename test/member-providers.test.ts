import { describe, expect, it } from "vitest";
import { isMemberAccount } from "@/lib/members/providers";

describe("isMemberAccount", () => {
  it("카카오·구글 계정만 회원으로 본다", () => {
    expect(isMemberAccount({ app_metadata: { providers: ["kakao"] } })).toBe(true);
    expect(isMemberAccount({ app_metadata: { providers: ["email", "google"] } })).toBe(true);
    expect(isMemberAccount({ app_metadata: { providers: ["email"] } })).toBe(false);
    expect(isMemberAccount({ app_metadata: {} })).toBe(false);
    expect(isMemberAccount({})).toBe(false);
  });
});

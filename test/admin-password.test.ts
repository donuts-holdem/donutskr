import { describe, expect, it } from "vitest";
import { isRecoveryRedirect, parseRecoveryHash, passwordProblem } from "@/lib/admin-password";

describe("parseRecoveryHash", () => {
  it("재설정 링크의 토큰을 꺼낸다", () => {
    expect(parseRecoveryHash("#access_token=a.b.c&expires_in=3600&refresh_token=r1&token_type=bearer&type=recovery"))
      .toEqual({ kind: "session", access_token: "a.b.c", refresh_token: "r1" });
  });
  it("만료된 링크는 오류로 본다", () => {
    expect(parseRecoveryHash("#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid")).toEqual({ kind: "error" });
  });
  it("재설정이 아닌 주소는 무시한다", () => {
    expect(parseRecoveryHash("#calendar")).toBeNull();
    expect(parseRecoveryHash("")).toBeNull();
  });
  it("토큰이 빠진 재설정 링크는 오류다", () => {
    expect(parseRecoveryHash("#type=recovery&access_token=a")).toEqual({ kind: "error" });
  });
});

describe("isRecoveryRedirect", () => {
  it("type=recovery만 재설정 화면으로 넘긴다", () => {
    expect(isRecoveryRedirect("#access_token=x&type=recovery")).toBe(true);
    expect(isRecoveryRedirect("#type=recovery&access_token=x")).toBe(true);
    expect(isRecoveryRedirect("#type=recoveryx")).toBe(false);
    expect(isRecoveryRedirect("#calendar")).toBe(false);
  });
});

describe("passwordProblem", () => {
  it("짧거나 다르면 막는다", () => {
    expect(passwordProblem("short", "short")).toMatch("8자");
    expect(passwordProblem("longenough1", "longenough2")).toMatch("다릅니다");
    expect(passwordProblem("가".repeat(25), "가".repeat(25))).toMatch("너무 깁니다");
    expect(passwordProblem("longenough1", "longenough1")).toBeNull();
  });
});

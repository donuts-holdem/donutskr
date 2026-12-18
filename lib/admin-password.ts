/**
 * 운영진 비밀번호 재설정. Supabase 재설정 링크는 토큰을 주소 # 뒤에 붙여 돌려보낸다
 * (대시보드에서 보낸 메일). 사이트에서 요청한 메일은 /auth/callback에서 code로 세션을 만든다.
 */
export type RecoveryHash =
  | { kind: "session"; access_token: string; refresh_token: string }
  | { kind: "error" }
  | null;

export function parseRecoveryHash(hash: string): RecoveryHash {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  if (params.get("error_code") || params.get("error")) return { kind: "error" };
  if (params.get("type") !== "recovery") return null;
  const access_token = params.get("access_token");
  const refresh_token = params.get("refresh_token");
  return access_token && refresh_token ? { kind: "session", access_token, refresh_token } : { kind: "error" };
}

/** 홈으로 돌아온 재설정 링크인지(재설정 화면으로 넘길지). */
export function isRecoveryRedirect(hash: string) {
  return /(^#|&)type=recovery(&|$)/.test(hash);
}

export const PASSWORD_MIN = 8;
/** Supabase(bcrypt)는 72바이트까지만 쓴다. */
export const PASSWORD_MAX = 72;

export function passwordProblem(password: string, confirm: string): string | null {
  if (password.length < PASSWORD_MIN) return `비밀번호는 ${PASSWORD_MIN}자 이상이어야 합니다.`;
  if (new TextEncoder().encode(password).length > PASSWORD_MAX) return "비밀번호가 너무 깁니다.";
  if (password !== confirm) return "두 비밀번호가 다릅니다.";
  return null;
}

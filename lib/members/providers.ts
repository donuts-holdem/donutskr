/** 회원은 카카오·구글로만 가입한다. 이메일 계정(운영진·예전 시연 계정)은 회원 화면에서 로그인하지 않은 것으로 본다. */
export const MEMBER_PROVIDERS = ["kakao", "google"] as const;

export function isMemberAccount(user: { app_metadata?: { providers?: unknown } }) {
  const providers = user.app_metadata?.providers;
  return Array.isArray(providers) && providers.some(provider => (MEMBER_PROVIDERS as readonly unknown[]).includes(provider));
}

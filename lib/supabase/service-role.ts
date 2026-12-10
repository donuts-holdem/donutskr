import "server-only";
import { createClient } from "@supabase/supabase-js";

// 서버 전용. RLS를 우회하므로 검증을 마친 신청 저장과 어드민 로그인 시도 제한에만 쓴다.
export function createServiceRoleSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase service role is not configured.");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

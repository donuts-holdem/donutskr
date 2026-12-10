"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { APPLICATION_TABLES, isApplicationKind } from "@/lib/applications/records";
import { createServerSupabase } from "@/lib/supabase/server";
import { createServiceRoleSupabase } from "@/lib/supabase/service-role";

export type LoginState = { error?: string };

async function allowLoginAttempt(email: string) {
  const key = createHash("sha256").update(`admin-login:${email.toLowerCase()}`).digest("hex");
  const { data, error } = await createServiceRoleSupabase().rpc("consume_member_auth_attempt", { p_key: key });
  if (error) throw new Error("Login throttle unavailable.");
  return data === true;
}

export async function loginAdmin(_state: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || email.length > 254 || !password || password.length > 256) {
    return { error: "이메일과 비밀번호를 입력해 주세요." };
  }
  const supabase = await createServerSupabase();
  try {
    if (!await allowLoginAttempt(email)) return { error: "로그인 시도가 많습니다. 15분 후 다시 시도해 주세요." };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: "이메일 또는 비밀번호를 확인해 주세요." };
  } catch {
    return { error: "로그인 서비스에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  try {
    await requireAdmin();
  } catch {
    await supabase.auth.signOut({ scope: "local" }).catch(() => null);
    return { error: "운영진 계정만 로그인할 수 있습니다." };
  }
  redirect("/admin");
}

export async function signOutAdmin() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut({ scope: "local" }).catch(() => null);
  redirect("/admin/login");
}

export async function deleteApplication(kind: string, id: string): Promise<{ error?: string }> {
  if (!isApplicationKind(kind)) return { error: "잘못된 요청입니다." };
  let supabase;
  try {
    supabase = await requireAdmin();
  } catch {
    return { error: "운영진 권한이 필요합니다." };
  }
  const { data, error } = await supabase.from(APPLICATION_TABLES[kind]).delete().eq("id", id).select("id");
  if (error || data.length !== 1) return { error: "신청을 삭제하지 못했습니다. 새로고침 후 다시 시도해 주세요." };
  revalidatePath(kind === "apl" ? "/admin/apl" : "/admin");
  return {};
}

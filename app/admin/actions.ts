"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sanitizeActivityHtml } from "@/lib/activities/sanitize";
import { ActivityInputError, parseActivityForm } from "@/lib/activities/validation";
import { requireAdmin } from "@/lib/auth";
import { removeStorageFiles } from "@/lib/storage";
import { createServerSupabase } from "@/lib/supabase/server";
import { createServiceRoleSupabase } from "@/lib/supabase/service-role";

export type LoginState = { error?: string };
export type AdminResult = { error?: string };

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

async function admin() {
  try {
    return await requireAdmin();
  } catch {
    throw new ActivityInputError("운영진 권한이 필요합니다.");
  }
}

function failure(error: unknown, fallback: string): AdminResult {
  if (error instanceof ActivityInputError) return { error: error.message };
  console.error("[admin] action failed", error);
  return { error: fallback };
}

export async function deleteAplApplication(id: string): Promise<AdminResult> {
  try {
    const supabase = await admin();
    const { data, error } = await supabase.from("apl_applications").delete().eq("id", id).select("id");
    if (error || data.length !== 1) throw error ?? new Error("not found");
  } catch (error) {
    return failure(error, "신청을 삭제하지 못했습니다. 새로고침 후 다시 시도해 주세요.");
  }
  revalidatePath("/admin/apl");
  return {};
}

export async function setMemberApproval(memberId: string, approved: boolean): Promise<AdminResult> {
  try {
    const supabase = await admin();
    const { error } = await supabase.rpc("set_member_approval", { p_member: memberId, p_approved: approved });
    if (error) throw error;
  } catch (error) {
    return failure(error, "승인 상태를 바꾸지 못했습니다.");
  }
  revalidatePath("/admin");
  return {};
}

export async function reviewResult(resultId: string, approve: boolean, reason: string): Promise<AdminResult> {
  try {
    if (!approve && !reason.trim()) throw new ActivityInputError("반려 사유를 입력해 주세요.");
    if (reason.trim().length > 300) throw new ActivityInputError("반려 사유는 300자 이내로 입력해 주세요.");
    const supabase = await admin();
    const { error } = await supabase.rpc("review_tournament_result", { p_result: resultId, p_approve: approve, p_reason: reason });
    if (error) {
      if (error.message.includes("not_pending")) throw new ActivityInputError("이미 처리되었거나 회원이 수정한 기록입니다. 새로고침해 주세요.");
      throw error;
    }
  } catch (error) {
    return failure(error, "검토 결과를 저장하지 못했습니다.");
  }
  revalidatePath("/admin/results");
  revalidatePath("/admin");
  return {};
}

export async function saveActivity(_state: AdminResult, form: FormData): Promise<AdminResult> {
  let id = String(form.get("id") ?? "");
  try {
    const supabase = await admin();
    const input = parseActivityForm(form);
    const row = {
      title: input.title,
      kind: input.kind,
      starts_at: input.startsAt,
      ends_at: input.endsAt,
      location: input.location,
      summary: input.summary,
      body_html: sanitizeActivityHtml(input.bodyHtml),
      kakao_link: input.kakaoLink,
      is_recruiting: input.isRecruiting,
      show_in_programs: input.showInPrograms,
      partner_name: input.partnerName,
      partner_benefit: input.partnerBenefit,
      published: input.published,
    };
    if (id) {
      const { data, error } = await supabase.from("activities").update(row).eq("id", id).select("id");
      if (error) throw error;
      if (data.length !== 1) throw new ActivityInputError("활동을 찾을 수 없습니다.");
    } else {
      const { data, error } = await supabase.from("activities").insert(row).select("id").single();
      if (error) throw error;
      id = data.id;
    }
  } catch (error) {
    return failure(error, "활동을 저장하지 못했습니다.");
  }
  revalidatePath("/", "layout");
  redirect(`/admin/activities/${id}?saved=1`);
}

export async function deleteActivity(id: string): Promise<AdminResult> {
  try {
    const supabase = await admin();
    const { data: photos } = await supabase.from("activity_photos").select("path").eq("activity_id", id);
    const { data, error } = await supabase.from("activities").delete().eq("id", id).select("id");
    if (error) throw error;
    if (data.length !== 1) throw new ActivityInputError("활동을 찾을 수 없습니다.");
    if (photos?.length) await removeStorageFiles(supabase, "activity-photos", photos.map(photo => photo.path));
  } catch (error) {
    return failure(error, "활동을 삭제하지 못했습니다.");
  }
  revalidatePath("/", "layout");
  redirect("/admin/activities?deleted=1");
}

/** 브라우저가 activity-photos/<활동 id>/ 아래에 올린 사진을 등록한다. */
export async function addActivityPhoto(activityId: string, path: string, width: number, height: number): Promise<AdminResult> {
  try {
    const supabase = await admin();
    if (!new RegExp(`^${activityId}/[A-Za-z0-9._-]{1,100}$`).test(path)) throw new ActivityInputError("사진 경로가 올바르지 않습니다.");
    const { count } = await supabase.from("activity_photos").select("id", { count: "exact", head: true }).eq("activity_id", activityId);
    const { error } = await supabase.from("activity_photos").insert({ activity_id: activityId, path, width, height, sort: count ?? 0 });
    if (error) {
      await removeStorageFiles(supabase, "activity-photos", [path]);
      if (error.message.includes("photo_limit")) throw new ActivityInputError("사진은 활동 하나에 30장까지 올릴 수 있습니다.");
      throw error;
    }
  } catch (error) {
    return failure(error, "사진을 등록하지 못했습니다.");
  }
  revalidatePath(`/admin/activities/${activityId}`);
  revalidatePath(`/activities/${activityId}`);
  return {};
}

export async function deleteActivityPhoto(photoId: string): Promise<AdminResult> {
  let activityId = "";
  try {
    const supabase = await admin();
    const { data, error } = await supabase.from("activity_photos").delete().eq("id", photoId).select("activity_id, path");
    if (error) throw error;
    if (data.length !== 1) throw new ActivityInputError("사진을 찾을 수 없습니다.");
    activityId = data[0].activity_id;
    await removeStorageFiles(supabase, "activity-photos", [data[0].path]);
  } catch (error) {
    return failure(error, "사진을 지우지 못했습니다.");
  }
  revalidatePath(`/admin/activities/${activityId}`);
  revalidatePath(`/activities/${activityId}`);
  return {};
}

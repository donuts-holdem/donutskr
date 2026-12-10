"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMemberSession, requireMember } from "@/lib/members/server";
import { FormInputError, parseMemberForm, parseResultForm } from "@/lib/members/validation";
import { isOwnedPath, removeStorageFiles } from "@/lib/storage";
import { createServerSupabase } from "@/lib/supabase/server";
import { createServiceRoleSupabase } from "@/lib/supabase/service-role";

export type ActionState = { error?: string; ok?: boolean };

const FAILED = "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";

function failure(error: unknown): ActionState {
  if (error instanceof FormInputError) return { error: error.message };
  console.error("[members] action failed", error);
  return { error: FAILED };
}

export async function signOut() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut({ scope: "local" }).catch(() => null);
  revalidatePath("/", "layout");
  redirect("/");
}

/** 최초 가입 정보 저장. */
export async function completeSignup(_state: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, user, member } = await getMemberSession();
  if (!user) return { error: "로그인이 풀렸습니다. 다시 로그인해 주세요." };
  if (member) redirect("/join");
  try {
    if (form.get("consent") !== "on") throw new FormInputError("개인정보 수집·이용에 동의해 주세요.");
    const input = parseMemberForm(form, new Date());
    const { error } = await supabase.from("members").insert({
      id: user.id,
      name: input.name,
      school: input.school,
      enrollment_status: input.enrollmentStatus,
      phone: input.phone,
      birth_date: input.birthDate,
      consented_at: new Date().toISOString(),
    });
    if (error) throw error;
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/", "layout");
  redirect("/join");
}

/** 공지톡방 입장 신청 버튼: 누른 시각을 남긴다. 링크 이동은 화면에서 한다. */
export async function recordNoticeRoomRequest(): Promise<ActionState> {
  try {
    const { supabase, member } = await requireMember();
    const { error } = await supabase.from("members")
      .update({ notice_room_requested_at: new Date().toISOString() })
      .eq("id", member.id);
    if (error) throw error;
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function updateMemberInfo(_state: ActionState, form: FormData): Promise<ActionState> {
  try {
    const { supabase, member } = await requireMember();
    const input = parseMemberForm(form, new Date());
    const { error } = await supabase.from("members").update({
      name: input.name,
      school: input.school,
      enrollment_status: input.enrollmentStatus,
      phone: input.phone,
      birth_date: input.birthDate,
    }).eq("id", member.id);
    if (error) throw error;
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/my");
  return { ok: true };
}

export async function setProfilePublic(isPublic: boolean): Promise<ActionState> {
  try {
    const { supabase, member } = await requireMember();
    const { error } = await supabase.from("members").update({ profile_public: isPublic }).eq("id", member.id);
    if (error) throw error;
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/my");
  return { ok: true };
}

/** 브라우저가 avatars 버킷에 올린 뒤 경로를 저장한다. 이전 사진은 지운다. */
export async function setAvatar(path: string | null): Promise<ActionState> {
  try {
    const { supabase, member } = await requireMember();
    if (path !== null && !isOwnedPath(path, member.id)) throw new FormInputError("사진을 다시 올려 주세요.");
    const { error } = await supabase.from("members").update({ avatar_path: path }).eq("id", member.id);
    if (error) throw error;
    if (member.avatar_path && member.avatar_path !== path) {
      await removeStorageFiles(supabase, "avatars", [member.avatar_path]);
    }
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/my");
  return { ok: true };
}

/** 입상 기록 제출·수정. 수정하면 DB 트리거가 검토 대기로 되돌린다(재신청). */
export async function saveResult(_state: ActionState, form: FormData): Promise<ActionState> {
  const resultId = String(form.get("id") ?? "");
  try {
    const { supabase, member } = await requireMember();
    const input = parseResultForm(form, member.id);
    const row = {
      tournament_name: input.tournamentName,
      rank: input.rank,
      prize_krw: input.prizeKrw,
      event_date: input.eventDate,
      buy_in_krw: input.buyInKrw,
      field_size: input.fieldSize,
      venue: input.venue,
      is_online: input.isOnline,
      evidence_path: input.evidencePath,
      evidence_url: input.evidenceUrl,
    };
    if (resultId) {
      const { data: previous } = await supabase.from("tournament_results").select("evidence_path").eq("id", resultId).maybeSingle();
      const { data, error } = await supabase.from("tournament_results").update(row).eq("id", resultId).select("id");
      if (error) throw error;
      if (data.length !== 1) throw new FormInputError("기록을 찾을 수 없습니다.");
      if (previous?.evidence_path && previous.evidence_path !== input.evidencePath) {
        await removeStorageFiles(supabase, "evidence", [previous.evidence_path]);
      }
    } else {
      const { error } = await supabase.from("tournament_results").insert({ ...row, member_id: member.id });
      if (error) throw error;
    }
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/my");
  redirect("/my?saved=result");
}

export async function deleteResult(id: string): Promise<ActionState> {
  try {
    const { supabase } = await requireMember();
    const { data, error } = await supabase.from("tournament_results").delete().eq("id", id).select("evidence_path");
    if (error) throw error;
    if (data.length !== 1) throw new FormInputError("기록을 찾을 수 없습니다.");
    if (data[0].evidence_path) await removeStorageFiles(supabase, "evidence", [data[0].evidence_path]);
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/my");
  return { ok: true };
}

/** 회원 탈퇴: 올린 파일과 계정을 지운다. 회원·입상 기록은 계정 삭제로 함께 지워진다. */
export async function withdraw(_state: ActionState, form: FormData): Promise<ActionState> {
  try {
    const { member } = await requireMember();
    if (String(form.get("confirm") ?? "").trim() !== "탈퇴") throw new FormInputError("확인 칸에 ‘탈퇴’를 입력해 주세요.");
    const admin = createServiceRoleSupabase();
    for (const bucket of ["avatars", "evidence"] as const) {
      const { data: files } = await admin.storage.from(bucket).list(member.id, { limit: 1000 });
      if (files?.length) await removeStorageFiles(admin, bucket, files.map(file => `${member.id}/${file.name}`));
    }
    const { error } = await admin.auth.admin.deleteUser(member.id);
    if (error) throw error;
  } catch (error) {
    return failure(error);
  }
  const supabase = await createServerSupabase();
  await supabase.auth.signOut({ scope: "local" }).catch(() => null);
  revalidatePath("/", "layout");
  redirect("/?withdrawn=1");
}

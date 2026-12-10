import "server-only";
import { requireAdmin } from "@/lib/auth";
import type { AplApplicationRow, MembershipApplicationRow } from "@/lib/applications/records";

/* 운영진 전용 조회. RLS(is_admin)가 다시 한 번 막는다. */

export async function listMembershipApplications(): Promise<MembershipApplicationRow[]> {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("membership_applications")
    .select("id, name, school, major, phone, birth_date, created_at")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error("가입신청 목록을 불러오지 못했습니다.");
  return data;
}

export async function listAplApplications(): Promise<AplApplicationRow[]> {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("apl_applications")
    .select("id, application_type, school, leader_phone, members, slots, created_at")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error("APL 참가신청 목록을 불러오지 못했습니다.");
  return data as AplApplicationRow[];
}

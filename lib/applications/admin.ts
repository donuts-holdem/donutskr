import "server-only";
import { requireAdmin } from "@/lib/auth";
import type { Activity, ActivityWithPhotos } from "@/lib/activities/types";
import type { AplApplicationRow, MemberSheetRow } from "@/lib/applications/records";

/* 운영진 전용 조회. RLS·security definer 함수(is_admin)가 다시 한 번 막는다. */

export async function listMemberSheet(): Promise<MemberSheetRow[]> {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.rpc("admin_member_sheet");
  if (error) throw new Error("가입 신청 시트를 불러오지 못했습니다.");
  return data as MemberSheetRow[];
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

export type ReviewRow = {
  id: string;
  tournament_name: string;
  rank: number;
  prize_krw: number;
  event_date: string | null;
  buy_in_krw: number | null;
  field_size: number | null;
  venue: string | null;
  is_online: boolean | null;
  evidence_path: string | null;
  evidence_url: string | null;
  status: "pending" | "approved" | "rejected";
  reject_reason: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  members: { name: string; school: string } | null;
  evidence_signed_url?: string | null;
};

/** 검토 대기(오래된 순) + 최근 처리 50건. 증빙 사진은 10분짜리 서명 URL로 보여 준다. */
export async function listResultsForReview(): Promise<{ pending: ReviewRow[]; recent: ReviewRow[] }> {
  const supabase = await requireAdmin();
  const columns = "id, tournament_name, rank, prize_krw, event_date, buy_in_krw, field_size, venue, is_online, evidence_path, evidence_url, status, reject_reason, submitted_at, reviewed_at, members (name, school)";
  const [pending, recent] = await Promise.all([
    supabase.from("tournament_results").select(columns).eq("status", "pending").order("submitted_at", { ascending: true }).limit(200),
    supabase.from("tournament_results").select(columns).neq("status", "pending").order("reviewed_at", { ascending: false }).limit(50),
  ]);
  if (pending.error || recent.error) throw new Error("입상 기록을 불러오지 못했습니다.");
  const pendingRows = pending.data as unknown as ReviewRow[];
  const paths = pendingRows.map(row => row.evidence_path).filter((path): path is string => Boolean(path));
  if (paths.length) {
    const { data: signed } = await supabase.storage.from("evidence").createSignedUrls(paths, 600);
    const byPath = new Map(signed?.map(item => [item.path, item.signedUrl]) ?? []);
    for (const row of pendingRows) row.evidence_signed_url = row.evidence_path ? byPath.get(row.evidence_path) ?? null : null;
  }
  return { pending: pendingRows, recent: recent.data as unknown as ReviewRow[] };
}

const ACTIVITY_COLUMNS = "id, title, kind, starts_at, ends_at, location, summary, body_html, kakao_link, is_recruiting, show_in_programs, partner_name, partner_benefit, published";

export async function listAdminActivities(): Promise<(Activity & { photo_count: number })[]> {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("activities")
    .select(`${ACTIVITY_COLUMNS}, activity_photos (count)`)
    .order("starts_at", { ascending: false })
    .limit(500);
  if (error) throw new Error("활동 목록을 불러오지 못했습니다.");
  return (data as unknown as (Activity & { activity_photos: { count: number }[] })[]).map(row => ({
    ...row,
    photo_count: row.activity_photos[0]?.count ?? 0,
  }));
}

export async function getAdminActivity(id: string): Promise<ActivityWithPhotos | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("activities")
    .select(`${ACTIVITY_COLUMNS}, activity_photos (id, path, width, height)`)
    .eq("id", id)
    .order("sort", { referencedTable: "activity_photos" })
    .order("created_at", { referencedTable: "activity_photos" })
    .maybeSingle();
  if (error) throw new Error("활동을 불러오지 못했습니다.");
  return data as ActivityWithPhotos | null;
}

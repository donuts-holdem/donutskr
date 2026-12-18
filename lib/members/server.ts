import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isMemberAccount } from "@/lib/members/providers";
import { createServerSupabase } from "@/lib/supabase/server";

export type Member = {
  id: string;
  name: string;
  school: string;
  enrollment_status: string;
  phone: string;
  birth_date: string;
  avatar_path: string | null;
  profile_public: boolean;
  approved_at: string | null;
  notice_room_requested_at: string | null;
};

export type TournamentResult = {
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
};

const MEMBER_COLUMNS = "id, name, school, enrollment_status, phone, birth_date, avatar_path, profile_public, approved_at, notice_room_requested_at";
export const RESULT_COLUMNS = "id, tournament_name, rank, prize_krw, event_date, buy_in_krw, field_size, venue, is_online, evidence_path, evidence_url, status, reject_reason, submitted_at";

/** 요청당 한 번: 로그인 사용자와 회원 정보. 카카오·구글이 아닌 계정은 로그인 전으로 본다. */
export const getMemberSession = cache(async () => {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isMemberAccount(user)) return { supabase, user: null, member: null };
  const { data, error } = await supabase.from("members").select(MEMBER_COLUMNS).eq("id", user.id).maybeSingle();
  if (error) throw new Error("회원 정보를 불러오지 못했습니다.");
  return { supabase, user, member: data as Member | null };
});

/** 가입을 마친 회원만. 로그인 전이면 /login, 가입 정보가 없으면 /join(가입 정보 입력)으로 보낸다. */
export async function requireMember() {
  const session = await getMemberSession();
  if (!session.user) redirect("/login");
  if (!session.member) redirect("/join");
  return session as typeof session & { user: NonNullable<typeof session.user>; member: Member };
}

export async function listMyResults(): Promise<TournamentResult[]> {
  const { supabase, member } = await requireMember();
  const { data, error } = await supabase
    .from("tournament_results")
    .select(RESULT_COLUMNS)
    .eq("member_id", member.id)
    .order("submitted_at", { ascending: false });
  if (error) throw new Error("입상 기록을 불러오지 못했습니다.");
  return data as TournamentResult[];
}

export function totalApprovedPrize(results: Pick<TournamentResult, "status" | "prize_krw">[]) {
  return results.filter(result => result.status === "approved").reduce((sum, result) => sum + Number(result.prize_krw), 0);
}

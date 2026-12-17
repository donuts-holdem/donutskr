import "server-only";
import { cache } from "react";
import { createServerSupabase } from "@/lib/supabase/server";
import { monthRange, type MonthKey } from "@/lib/activities/calendar";
import type { Activity, ActivityWithPhotos } from "@/lib/activities/types";

const COLUMNS = "id, title, kind, starts_at, ends_at, location, summary, body_html, kakao_link, is_recruiting, show_in_programs, partner_name, partner_benefit, published";
const WITH_PHOTOS = `${COLUMNS}, activity_photos (id, path, width, height)`;

/** 진행 중 후보: 모집 중이거나 아직 끝나지 않은 활동. 공개된 활동만(RLS). */
export async function listOpenActivities(now: Date): Promise<Activity[]> {
  const supabase = await createServerSupabase();
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("activities")
    .select(COLUMNS)
    .eq("published", true)
    .or(`is_recruiting.eq.true,ends_at.gte.${now.toISOString()},and(ends_at.is.null,starts_at.gte.${since})`)
    .order("starts_at", { ascending: true })
    .limit(50);
  if (error) throw new Error("활동 목록을 불러오지 못했습니다.");
  return data as Activity[];
}

/** 그 달(KST)에 걸친 공개 활동과 사진. */
export async function listMonthActivities(key: MonthKey): Promise<ActivityWithPhotos[]> {
  const supabase = await createServerSupabase();
  const { start, end } = monthRange(key);
  const { data, error } = await supabase
    .from("activities")
    .select(WITH_PHOTOS)
    .eq("published", true)
    .lt("starts_at", end.toISOString())
    .or(`ends_at.gte.${start.toISOString()},and(ends_at.is.null,starts_at.gte.${start.toISOString()})`)
    .order("starts_at", { ascending: true })
    .order("sort", { referencedTable: "activity_photos" })
    .limit(200);
  if (error) throw new Error("캘린더를 불러오지 못했습니다.");
  return data as ActivityWithPhotos[];
}

export const getActivity = cache(async (id: string): Promise<ActivityWithPhotos | null> => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("activities")
    .select(WITH_PHOTOS)
    .eq("id", id)
    .order("sort", { referencedTable: "activity_photos" })
    .maybeSingle();
  if (error) throw new Error("활동을 불러오지 못했습니다.");
  return data as ActivityWithPhotos | null;
});

export async function listPrograms(): Promise<Activity[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("activities")
    .select(COLUMNS)
    .eq("published", true)
    .eq("show_in_programs", true)
    .order("starts_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("프로그램 목록을 불러오지 못했습니다.");
  return data as Activity[];
}

/** 사이트맵용 공개 활동(상세 주소와 마지막 수정 시각). */
export async function listSitemapActivities(): Promise<{ id: string; updated_at: string }[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("activities")
    .select("id, updated_at")
    .eq("published", true)
    .order("starts_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error("사이트맵 활동을 불러오지 못했습니다.");
  return data;
}

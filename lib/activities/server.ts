import "server-only";
import { cache } from "react";
import { createServerSupabase } from "@/lib/supabase/server";
import { monthRange, type MonthKey } from "@/lib/activities/calendar";
import type { ActivityWithPhotos } from "@/lib/activities/types";

const COLUMNS = "id, title, kind, starts_at, ends_at, location, summary, body_html, kakao_link, is_recruiting, show_in_programs, partner_name, partner_benefit, published";
const WITH_PHOTOS = `${COLUMNS}, activity_photos (id, path, width, height)`;

/** 진행 중 후보: 모집 중이거나 아직 끝나지 않은 활동과 대표 사진. 공개된 활동만(RLS). */
export async function listOpenActivities(now: Date): Promise<ActivityWithPhotos[]> {
  const supabase = await createServerSupabase();
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("activities")
    .select(WITH_PHOTOS)
    .eq("published", true)
    .or(`is_recruiting.eq.true,ends_at.gte.${now.toISOString()},and(ends_at.is.null,starts_at.gte.${since})`)
    .order("starts_at", { ascending: true })
    .order("sort", { referencedTable: "activity_photos" })
    .limit(1, { referencedTable: "activity_photos" })
    .limit(50);
  if (error) throw new Error("활동 목록을 불러오지 못했습니다.");
  return data as ActivityWithPhotos[];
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

export async function listPrograms(): Promise<ActivityWithPhotos[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("activities")
    .select(WITH_PHOTOS)
    .eq("published", true)
    .eq("show_in_programs", true)
    .order("starts_at", { ascending: false })
    .order("sort", { referencedTable: "activity_photos" })
    .limit(1, { referencedTable: "activity_photos" })
    .limit(100);
  if (error) throw new Error("프로그램 목록을 불러오지 못했습니다.");
  return data as ActivityWithPhotos[];
}

/** 홈 첫 화면 카드에 넣을 최근 활동 사진 경로. 장식이라 실패하면 로그만 남기고 기본 그림으로 둔다. */
export async function listRecentPhotoPaths(count: number): Promise<string[]> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("activity_photos")
    .select("path, activities!inner (published)")
    .eq("activities.published", true)
    .order("created_at", { ascending: false })
    .limit(count);
  if (error) {
    console.error("recent photos unavailable", error.message);
    return [];
  }
  return data.map(photo => photo.path);
}

/** 그 달보다 먼저 시작한 가장 최근 활동의 시작 시각. 빈 달에서 지난 활동으로 가는 링크에만 쓰므로 실패하면 null. */
export async function lastStartBefore(key: MonthKey): Promise<string | null> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("activities")
    .select("starts_at")
    .eq("published", true)
    .lt("starts_at", monthRange(key).start.toISOString())
    .order("starts_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) {
    console.error("last activity unavailable", error.message);
    return null;
  }
  return data?.starts_at ?? null;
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

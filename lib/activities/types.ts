export const ACTIVITY_KINDS = ["대회", "모임", "프로그램"] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

export type ActivityPhoto = { id: string; path: string; width: number; height: number };

export type Activity = {
  id: string;
  title: string;
  kind: ActivityKind;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  summary: string | null;
  body_html: string;
  kakao_link: string | null;
  is_recruiting: boolean;
  show_in_programs: boolean;
  partner_name: string | null;
  partner_benefit: string | null;
  published: boolean;
};

export type ActivityWithPhotos = Activity & { activity_photos: ActivityPhoto[] };

/** 진행 중: 모집 중으로 표시했거나, 지금이 시작~종료(종료가 없으면 시작일 당일) 사이. */
export function isCurrent(activity: Pick<Activity, "is_recruiting" | "starts_at" | "ends_at">, now: Date) {
  if (activity.is_recruiting) return true;
  const start = new Date(activity.starts_at);
  const end = activity.ends_at ? new Date(activity.ends_at) : new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return start <= now && now <= end;
}

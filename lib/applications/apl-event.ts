/** APL INTERCOLLEGIATE 본선이 끝나면 메뉴와 진행 중 목록에서 내린다. 캘린더에는 지난 대회로 남는다. */
export const APL_EVENT_ENDS_AT = new Date("2026-12-24T00:00:00+09:00");

export function aplEventActive(now: Date) {
  return now < APL_EVENT_ENDS_AT;
}

/** 홈 목록과 캘린더에 함께 보이는 APL 본선 일정. DB 활동이 아니라 /apl로 간다. */
export const APL_ACTIVITY = {
  id: "apl",
  href: "/apl",
  title: "DO:NUTS × APL INTERCOLLEGIATE",
  kind: "대회",
  starts_at: "2026-12-23T19:30:00+09:00",
  ends_at: null,
  location: "세종대학교 광개토홀",
  summary: "학교의 이름을 걸고, 하나의 팀으로. 10개 학교가 총 600만 원의 장학금을 두고 겨룹니다.",
  is_recruiting: true,
} as const;

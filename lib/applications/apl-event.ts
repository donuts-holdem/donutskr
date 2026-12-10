/** APL INTERCOLLEGIATE 본선이 끝나면 메뉴와 진행 중 목록에서 내린다. */
export const APL_EVENT_ENDS_AT = new Date("2026-12-24T00:00:00+09:00");

export function aplEventActive(now: Date) {
  return now < APL_EVENT_ENDS_AT;
}

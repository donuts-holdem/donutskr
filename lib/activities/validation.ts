import { ACTIVITY_KINDS, type ActivityKind } from "@/lib/activities/types";

export class ActivityInputError extends Error {}

export type ActivityInput = {
  title: string;
  kind: ActivityKind;
  startsAt: string; // ISO
  endsAt: string | null;
  location: string | null;
  summary: string | null;
  bodyHtml: string;
  kakaoLink: string | null;
  isRecruiting: boolean;
  showInPrograms: boolean;
  partnerName: string | null;
  partnerBenefit: string | null;
  published: boolean;
};

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function optional(value: string, max: number, label: string) {
  if (!value) return null;
  if (value.length > max) throw new ActivityInputError(`${label}은(는) ${max}자 이내로 입력해 주세요.`);
  return value;
}

/** datetime-local 값(KST 기준 "YYYY-MM-DDTHH:mm")을 ISO로 바꾼다. */
export function kstLocalToIso(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+09:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** ISO → datetime-local 입력값(KST). */
export function isoToKstLocal(iso: string | null) {
  if (!iso) return "";
  return new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 16);
}

export function parseActivityForm(form: FormData): Omit<ActivityInput, "bodyHtml"> & { bodyHtml: string } {
  const title = text(form, "title");
  if (!title || title.length > 120) throw new ActivityInputError("제목을 120자 이내로 입력해 주세요.");
  const kind = text(form, "kind");
  if (!ACTIVITY_KINDS.includes(kind as ActivityKind)) throw new ActivityInputError("종류를 선택해 주세요.");
  const startsAt = kstLocalToIso(text(form, "startsAt"));
  if (!startsAt) throw new ActivityInputError("시작 일시를 입력해 주세요.");
  const endsRaw = text(form, "endsAt");
  const endsAt = endsRaw ? kstLocalToIso(endsRaw) : null;
  if (endsRaw && !endsAt) throw new ActivityInputError("종료 일시를 확인해 주세요.");
  if (endsAt && endsAt < startsAt) throw new ActivityInputError("종료 일시는 시작 이후여야 합니다.");
  const kakaoLink = text(form, "kakaoLink");
  if (kakaoLink && (!/^https:\/\/\S+$/.test(kakaoLink) || kakaoLink.length > 500)) {
    throw new ActivityInputError("카카오톡 링크는 https://로 시작하는 주소로 입력해 주세요.");
  }
  const bodyHtml = text(form, "bodyHtml");
  if (bodyHtml.length > 100_000) throw new ActivityInputError("본문이 너무 깁니다.");
  return {
    title,
    kind: kind as ActivityKind,
    startsAt,
    endsAt,
    location: optional(text(form, "location"), 120, "장소"),
    summary: optional(text(form, "summary"), 300, "요약"),
    bodyHtml,
    kakaoLink: kakaoLink || null,
    isRecruiting: form.get("isRecruiting") === "on",
    showInPrograms: form.get("showInPrograms") === "on",
    partnerName: optional(text(form, "partnerName"), 80, "제휴사 이름"),
    partnerBenefit: optional(text(form, "partnerBenefit"), 200, "제휴 혜택"),
    published: form.get("published") === "on",
  };
}

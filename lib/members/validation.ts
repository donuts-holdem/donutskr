import { PHONE_PATTERN, parseBirthDate } from "@/lib/applications/validation";
import { isOwnedPath } from "@/lib/storage";

export const ENROLLMENT_STATUSES = ["재학", "휴학", "졸업", "해당 없음"] as const;
export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];

export class FormInputError extends Error {}

export type MemberInput = {
  name: string;
  school: string;
  enrollmentStatus: EnrollmentStatus;
  phone: string;
  birthDate: string; // YYYY-MM-DD
};

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function required(value: string, max: number, message: string) {
  if (!value || value.length > max) throw new FormInputError(message);
  return value;
}

export function parseMemberForm(form: FormData, now: Date): MemberInput {
  const status = field(form, "enrollmentStatus");
  if (!ENROLLMENT_STATUSES.includes(status as EnrollmentStatus)) throw new FormInputError("재학 여부를 선택해 주세요.");
  const phone = field(form, "phone");
  if (!PHONE_PATTERN.test(phone)) throw new FormInputError("전화번호를 010-1234-5678 형식으로 입력해 주세요.");
  const birthDate = parseBirthDate(field(form, "birth"), now);
  if (!birthDate) throw new FormInputError("생년월일을 확인해 주세요. 실제 생년월일을 YYYY/MM/DD 형식으로 입력해 주세요.");
  return {
    name: required(field(form, "name"), 50, "이름을 50자 이내로 입력해 주세요."),
    school: required(field(form, "school"), 100, "대학(소속)을 선택하거나 입력해 주세요."),
    enrollmentStatus: status as EnrollmentStatus,
    phone,
    birthDate,
  };
}

/** "1,234,000" → 1234000. 빈 값은 null. */
export function parseWon(value: string, label: string, { required: isRequired = false } = {}): number | null {
  const digits = value.replace(/[,\s원]/g, "");
  if (!digits) {
    if (isRequired) throw new FormInputError(`${label}을 입력해 주세요.`);
    return null;
  }
  if (!/^\d{1,12}$/.test(digits)) throw new FormInputError(`${label}은 숫자(원)로 입력해 주세요.`);
  return Number(digits);
}

function optionalInt(value: string, label: string, min: number, max: number) {
  if (!value) return null;
  const parsed = Number(value.replace(/,/g, ""));
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) throw new FormInputError(`${label}를 확인해 주세요.`);
  return parsed;
}

export type ResultInput = {
  tournamentName: string;
  rank: number;
  prizeKrw: number;
  eventDate: string | null;
  buyInKrw: number | null;
  fieldSize: number | null;
  venue: string | null;
  isOnline: boolean | null;
  evidencePath: string | null;
  evidenceUrl: string | null;
};

export function parseResultForm(form: FormData, memberId: string): ResultInput {
  const rank = optionalInt(field(form, "rank"), "순위", 1, 1_000_000);
  if (rank === null) throw new FormInputError("순위를 입력해 주세요.");
  const eventDate = field(form, "eventDate");
  if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) throw new FormInputError("대회 날짜를 확인해 주세요.");
  const venue = field(form, "venue");
  if (venue.length > 100) throw new FormInputError("장소는 100자 이내로 입력해 주세요.");
  const online = field(form, "isOnline");
  const evidenceUrl = field(form, "evidenceUrl");
  if (evidenceUrl && (!/^https?:\/\/\S+$/.test(evidenceUrl) || evidenceUrl.length > 500)) {
    throw new FormInputError("결과 링크는 http(s)://로 시작하는 주소로 입력해 주세요.");
  }
  const evidencePath = field(form, "evidencePath");
  if (evidencePath && !isOwnedPath(evidencePath, memberId)) throw new FormInputError("증빙 사진을 다시 올려 주세요.");
  if (!evidencePath && !evidenceUrl) throw new FormInputError("바우처 사진이나 온라인 결과 링크 중 하나는 꼭 제출해 주세요.");
  return {
    tournamentName: required(field(form, "tournamentName"), 100, "대회명을 100자 이내로 입력해 주세요."),
    rank,
    prizeKrw: parseWon(field(form, "prizeKrw"), "상금", { required: true })!,
    eventDate: eventDate || null,
    buyInKrw: parseWon(field(form, "buyInKrw"), "바이인"),
    fieldSize: optionalInt(field(form, "fieldSize"), "참가자 수", 1, 10_000_000),
    venue: venue || null,
    isOnline: online === "online" ? true : online === "offline" ? false : null,
    evidencePath: evidencePath || null,
    evidenceUrl: evidenceUrl || null,
  };
}

export function formatWon(value: number) {
  return `${value.toLocaleString("ko-KR")}원`;
}

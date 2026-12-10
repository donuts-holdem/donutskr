import { APL_APPLICATION_CLOSES_AT, kstDate, openSlotValues } from "@/lib/applications/apl-schedule";

export const PHONE_PATTERN = /^01[016789]-[0-9]{4}-[0-9]{4}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class ApplicationInputError extends Error {}

export type MembershipApplication = {
  id: string;
  name: string;
  school: string;
  major: string | null;
  phone: string;
  birthDate: string; // YYYY-MM-DD
};

export type AplApplication = {
  id: string;
  type: "complete" | "matching";
  school: string;
  phone: string;
  members: string[];
  slots: string[];
};

function record(input: unknown): Record<string, unknown> {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new ApplicationInputError("입력 내용을 확인해 주세요.");
  }
  return input as Record<string, unknown>;
}

function text(value: unknown, max: number, message: string): string {
  if (typeof value !== "string") throw new ApplicationInputError(message);
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) throw new ApplicationInputError(message);
  return trimmed;
}

function id(value: unknown): string {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) {
    throw new ApplicationInputError("입력 내용을 확인해 주세요.");
  }
  return value.toLowerCase();
}

function phone(value: unknown, message: string): string {
  if (typeof value !== "string" || !PHONE_PATTERN.test(value.trim())) {
    throw new ApplicationInputError(message);
  }
  return value.trim();
}

/** "YYYY/MM/DD" 실제 날짜이고 오늘(KST) 이전이면 "YYYY-MM-DD"를 돌려준다. */
export function parseBirthDate(value: string, now: Date): string | null {
  const match = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    year < 1900 ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) return null;
  const iso = `${match[1]}-${match[2]}-${match[3]}`;
  return iso <= kstDate(now) ? iso : null;
}

export function parseMembershipApplication(input: unknown, now: Date): MembershipApplication {
  const data = record(input);
  if (data.consent !== true) throw new ApplicationInputError("개인정보 수집·이용에 동의해 주세요.");
  const majorRaw = typeof data.major === "string" ? data.major.trim() : "";
  if (majorRaw.length > 100) throw new ApplicationInputError("학과는 100자 이내로 입력해 주세요.");
  const birthDate = typeof data.birth === "string" ? parseBirthDate(data.birth, now) : null;
  if (!birthDate) {
    throw new ApplicationInputError("생년월일을 확인해 주세요. 실제 생년월일을 YYYY/MM/DD 형식으로 입력해 주세요.");
  }
  return {
    id: id(data.id),
    name: text(data.name, 50, "이름을 50자 이내로 입력해 주세요."),
    school: text(data.school, 100, "학교를 100자 이내로 입력해 주세요."),
    major: majorRaw || null,
    phone: phone(data.phone, "전화번호를 010-1234-5678 형식으로 입력해 주세요."),
    birthDate,
  };
}

export function parseAplApplication(input: unknown, now: Date): AplApplication {
  const data = record(input);
  if (data.consent !== true) throw new ApplicationInputError("개인정보 수집·이용에 동의해 주세요.");
  if (now > APL_APPLICATION_CLOSES_AT) throw new ApplicationInputError("참가 신청 기간이 끝났습니다.");
  const type = data.type;
  if (type !== "complete" && type !== "matching") throw new ApplicationInputError("신청 유형을 선택해 주세요.");
  if (!Array.isArray(data.members)) throw new ApplicationInputError("팀원 이름을 입력해 주세요.");
  const members = data.members.map(member => text(member, 50, "팀원 이름을 50자 이내로 모두 입력해 주세요."));
  const sizeOk = type === "complete" ? members.length === 4 : members.length >= 1 && members.length <= 3;
  if (!sizeOk) throw new ApplicationInputError("팀원 수를 확인해 주세요.");

  if (!Array.isArray(data.slots) || data.slots.length === 0) {
    throw new ApplicationInputError("참여 가능한 날짜와 시간대를 하나 이상 선택해 주세요.");
  }
  const open = openSlotValues(now);
  const slots = [...new Set(data.slots)];
  if (!slots.every((slot): slot is string => typeof slot === "string" && open.has(slot))) {
    throw new ApplicationInputError("마감된 일정이 포함되어 있습니다. 일정을 다시 선택해 주세요.");
  }
  return {
    id: id(data.id),
    type,
    school: text(data.school, 100, "대학교를 100자 이내로 입력해 주세요."),
    phone: phone(data.phone, "팀장 전화번호를 010-1234-5678 형식으로 입력해 주세요."),
    members,
    slots,
  };
}

/* 어드민 목록과 CSV 내보내기가 함께 쓰는 신청 행 타입과 표시 규칙. */

export type MembershipApplicationRow = {
  id: string;
  name: string;
  school: string;
  major: string | null;
  phone: string;
  birth_date: string;
  created_at: string;
};

export type AplApplicationRow = {
  id: string;
  application_type: "complete" | "matching";
  school: string;
  leader_phone: string;
  members: string[];
  slots: string[];
  created_at: string;
};

export type ApplicationKind = "membership" | "apl";

export const APPLICATION_TABLES: Record<ApplicationKind, string> = {
  membership: "membership_applications",
  apl: "apl_applications",
};

export function isApplicationKind(value: string): value is ApplicationKind {
  return value === "membership" || value === "apl";
}

export function formatKst(iso: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

export function aplTypeLabel(row: Pick<AplApplicationRow, "application_type" | "members">) {
  return row.application_type === "complete" ? "4인 팀" : `팀 매칭 (${row.members.length}명)`;
}

function csvCell(value: string) {
  // 수식으로 해석될 수 있는 값은 작은따옴표로 시작해 스프레드시트 수식 실행을 막는다.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

function toCsv(rows: string[][]) {
  // BOM: 엑셀이 한글을 UTF-8로 읽게 한다.
  return "﻿" + rows.map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

export function membershipCsv(rows: MembershipApplicationRow[]) {
  return toCsv([
    ["접수 시각(KST)", "이름", "학교", "학과", "전화번호", "생년월일", "신청 ID"],
    ...rows.map(row => [formatKst(row.created_at), row.name, row.school, row.major ?? "", row.phone, row.birth_date, row.id]),
  ]);
}

export function aplCsv(rows: AplApplicationRow[]) {
  return toCsv([
    ["접수 시각(KST)", "신청 유형", "대학교", "팀장 전화번호", "팀원", "참여 가능 일정", "신청 ID"],
    ...rows.map(row => [
      formatKst(row.created_at), aplTypeLabel(row), row.school, row.leader_phone,
      row.members.join(" / "), row.slots.join(" / "), row.id,
    ]),
  ]);
}

export function kstFileDate(now: Date) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(now);
}

/* 어드민 목록과 CSV 내보내기가 함께 쓰는 행 타입과 표시 규칙. */

export type MemberSheetRow = {
  id: string;
  name: string;
  school: string;
  enrollment_status: string;
  phone: string;
  birth_date: string;
  profile_public: boolean;
  approved_at: string | null;
  notice_room_requested_at: string | null;
  created_at: string;
  providers: string[];
  last_sign_in_at: string | null;
  approved_prize_krw: number;
  pending_results: number;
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

export type ExportKind = "members" | "apl";

export function isExportKind(value: string): value is ExportKind {
  return value === "members" || value === "apl";
}

const PROVIDER_LABELS: Record<string, string> = { kakao: "카카오", google: "구글", email: "이메일" };

export function providerLabel(providers: string[]) {
  return providers.map(provider => PROVIDER_LABELS[provider] ?? provider).join(", ") || "—";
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

export function kstFileDate(now: Date) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(now);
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

export function memberCsv(rows: MemberSheetRow[]) {
  return toCsv([
    ["가입 시각(KST)", "이름", "대학(소속)", "재학 여부", "전화번호", "생년월일", "로그인", "공지톡방 입장 신청(KST)", "운영진 승인(KST)", "프로필 공개", "승인 누적 상금(원)", "회원 ID"],
    ...rows.map(row => [
      formatKst(row.created_at), row.name, row.school, row.enrollment_status, row.phone, row.birth_date,
      providerLabel(row.providers),
      row.notice_room_requested_at ? formatKst(row.notice_room_requested_at) : "",
      row.approved_at ? formatKst(row.approved_at) : "",
      row.profile_public ? "공개" : "비공개",
      String(row.approved_prize_krw), row.id,
    ]),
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

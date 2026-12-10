import { ApplicationsHeader } from "@/components/admin/ApplicationsHeader";
import { MemberApprovalSwitch } from "@/components/admin/MemberApprovalSwitch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listMemberSheet } from "@/lib/applications/admin";
import { formatKst, providerLabel } from "@/lib/applications/records";
import { formatWon } from "@/lib/members/validation";

export default async function MemberSheetPage() {
  const rows = await listMemberSheet();
  const waiting = rows.filter(row => !row.approved_at).length;
  return (
    <>
      <ApplicationsHeader
        title="가입 신청 시트"
        count={rows.length}
        exportHref="/admin/export/members"
        description={`가입을 마친 회원입니다. 공지톡방 입장을 승인하면 스위치를 켜 주세요. 승인 대기 ${waiting}명.`}
      />
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed py-16 text-center text-sm text-muted-foreground">아직 가입한 회원이 없습니다.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>승인</TableHead>
              <TableHead>가입 시각</TableHead>
              <TableHead>이름</TableHead>
              <TableHead>대학(소속)</TableHead>
              <TableHead>재학</TableHead>
              <TableHead>전화번호</TableHead>
              <TableHead>생년월일</TableHead>
              <TableHead>로그인</TableHead>
              <TableHead>공지톡방 신청</TableHead>
              <TableHead>프로필</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(row => (
              <TableRow key={row.id}>
                <TableCell><MemberApprovalSwitch memberId={row.id} name={row.name} approved={Boolean(row.approved_at)} /></TableCell>
                <TableCell className="text-muted-foreground tabular-nums">{formatKst(row.created_at)}</TableCell>
                <TableCell className="font-semibold">{row.name}</TableCell>
                <TableCell>{row.school}</TableCell>
                <TableCell>{row.enrollment_status}</TableCell>
                <TableCell className="tabular-nums"><a href={`tel:${row.phone}`} className="underline-offset-4 hover:underline">{row.phone}</a></TableCell>
                <TableCell className="tabular-nums">{row.birth_date.replaceAll("-", "/")}</TableCell>
                <TableCell>{providerLabel(row.providers)}</TableCell>
                <TableCell className="tabular-nums">
                  {row.notice_room_requested_at ? formatKst(row.notice_room_requested_at) : <span className="text-muted-foreground">안 누름</span>}
                </TableCell>
                <TableCell className="text-xs">
                  <span className="block">{row.profile_public ? "공개" : "비공개"}</span>
                  <span className="block text-muted-foreground">{formatWon(Number(row.approved_prize_krw))}{row.pending_results > 0 && ` · 검토 대기 ${row.pending_results}`}</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}

import { ApplicationsHeader } from "@/components/admin/ApplicationsHeader";
import { DeleteApplicationButton } from "@/components/admin/DeleteApplicationButton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listAplApplications } from "@/lib/applications/admin";
import { aplTypeLabel, formatKst } from "@/lib/applications/records";

export default async function AplApplicationsPage() {
  const rows = await listAplApplications();
  return (
    <>
      <ApplicationsHeader
        title="APL 참가신청"
        count={rows.length}
        exportHref="/admin/export/apl"
        description="DO:NUTS × APL INTERCOLLEGIATE 팀 신청입니다. 2026년 12월 28일 0시(KST)에 자동 삭제됩니다."
      />
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed py-16 text-center text-sm text-muted-foreground">아직 접수된 참가신청이 없습니다.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>접수 시각</TableHead>
              <TableHead>대학교</TableHead>
              <TableHead>유형</TableHead>
              <TableHead>팀원</TableHead>
              <TableHead>팀장 전화번호</TableHead>
              <TableHead>참여 가능 일정</TableHead>
              <TableHead><span className="sr-only">관리</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(row => (
              <TableRow key={row.id} className="align-top">
                <TableCell className="text-muted-foreground tabular-nums">{formatKst(row.created_at)}</TableCell>
                <TableCell className="font-semibold">{row.school}</TableCell>
                <TableCell>{aplTypeLabel(row)}</TableCell>
                <TableCell>
                  <ol className="space-y-0.5">
                    {row.members.map((member, index) => (
                      <li key={index}>{member}{index === 0 && <span className="ml-1 text-xs text-primary">팀장</span>}</li>
                    ))}
                  </ol>
                </TableCell>
                <TableCell className="tabular-nums"><a href={`tel:${row.leader_phone}`} className="underline-offset-4 hover:underline">{row.leader_phone}</a></TableCell>
                <TableCell>
                  <ul className="space-y-0.5 tabular-nums">{row.slots.map(slot => <li key={slot}>{slot}</li>)}</ul>
                </TableCell>
                <TableCell className="text-right"><DeleteApplicationButton kind="apl" id={row.id} label={`${row.school} ${row.members[0]}`} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}

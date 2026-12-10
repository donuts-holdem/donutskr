import { ApplicationsHeader } from "@/components/admin/ApplicationsHeader";
import { DeleteApplicationButton } from "@/components/admin/DeleteApplicationButton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listMembershipApplications } from "@/lib/applications/admin";
import { formatKst } from "@/lib/applications/records";

export default async function MembershipApplicationsPage() {
  const rows = await listMembershipApplications();
  return (
    <>
      <ApplicationsHeader
        title="DO:NUTS 가입신청"
        count={rows.length}
        exportHref="/admin/export/membership"
        description="공지방 입장 수락 전에 신청자를 확인합니다. 보유 기간: 도너츠 활동 종료일로부터 30일."
      />
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed py-16 text-center text-sm text-muted-foreground">아직 접수된 가입신청이 없습니다.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>접수 시각</TableHead>
              <TableHead>이름</TableHead>
              <TableHead>학교</TableHead>
              <TableHead>학과</TableHead>
              <TableHead>전화번호</TableHead>
              <TableHead>생년월일</TableHead>
              <TableHead><span className="sr-only">관리</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(row => (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground tabular-nums">{formatKst(row.created_at)}</TableCell>
                <TableCell className="font-semibold">{row.name}</TableCell>
                <TableCell>{row.school}</TableCell>
                <TableCell>{row.major ?? <span className="text-muted-foreground">—</span>}</TableCell>
                <TableCell className="tabular-nums"><a href={`tel:${row.phone}`} className="underline-offset-4 hover:underline">{row.phone}</a></TableCell>
                <TableCell className="tabular-nums">{row.birth_date.replaceAll("-", "/")}</TableCell>
                <TableCell className="text-right"><DeleteApplicationButton kind="membership" id={row.id} label={row.name} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}

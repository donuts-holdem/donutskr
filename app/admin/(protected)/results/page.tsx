import { ReviewActions } from "@/components/admin/ReviewActions";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listResultsForReview, type ReviewRow } from "@/lib/applications/admin";
import { formatKst } from "@/lib/applications/records";
import { formatWon } from "@/lib/members/validation";

export default async function ResultReviewPage() {
  const { pending, recent } = await listResultsForReview();
  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-title">입상 기록 검토 <span className="text-primary tabular-nums">{pending.length}</span></h1>
        <p className="mt-1 text-sm text-muted-foreground">증빙을 확인해 승인하면 회원 프로필과 누적 상금에 반영됩니다. 반려하면 사유가 회원에게 보입니다.</p>
      </div>
      {pending.length === 0 ? (
        <p className="rounded-lg border border-dashed py-16 text-center text-sm text-muted-foreground">검토할 기록이 없습니다.</p>
      ) : (
        <ResultTable rows={pending} review />
      )}
      {recent.length > 0 && (
        <section className="mt-14" aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="mb-4 text-lg font-bold">최근 처리</h2>
          <ResultTable rows={recent} />
        </section>
      )}
    </>
  );
}

function ResultTable({ rows, review = false }: { rows: ReviewRow[]; review?: boolean }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{review ? "제출" : "처리"}</TableHead>
          <TableHead>회원</TableHead>
          <TableHead>대회</TableHead>
          <TableHead>순위 · 상금</TableHead>
          <TableHead>증빙</TableHead>
          <TableHead>{review ? <span className="sr-only">검토</span> : "결과"}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(row => (
          <TableRow key={row.id} className="align-top">
            <TableCell className="text-muted-foreground tabular-nums">{formatKst(review ? row.submitted_at : row.reviewed_at ?? row.submitted_at)}</TableCell>
            <TableCell>
              <span className="block font-semibold">{row.members?.name ?? "—"}</span>
              <span className="block text-xs text-muted-foreground">{row.members?.school}</span>
            </TableCell>
            <TableCell className="max-w-64 whitespace-normal">
              <span className="block font-semibold">{row.tournament_name}</span>
              <span className="block text-xs text-muted-foreground">
                {[row.event_date, row.venue, row.is_online === true ? "온라인" : row.is_online === false ? "오프라인" : null,
                  row.field_size && `${row.field_size}명`, row.buy_in_krw !== null && `바이인 ${formatWon(Number(row.buy_in_krw))}`].filter(Boolean).join(" · ")}
              </span>
            </TableCell>
            <TableCell className="tabular-nums">{row.rank}위<span className="block font-semibold">{formatWon(Number(row.prize_krw))}</span></TableCell>
            <TableCell className="space-y-1 text-sm">
              {row.evidence_signed_url && <a href={row.evidence_signed_url} target="_blank" rel="noopener noreferrer" className="block text-primary underline-offset-4 hover:underline">바우처 사진 ↗</a>}
              {row.evidence_url && <a href={row.evidence_url} target="_blank" rel="noopener noreferrer nofollow" className="block max-w-48 truncate text-primary underline-offset-4 hover:underline">결과 링크 ↗</a>}
              {!review && row.evidence_path && <span className="block text-xs text-muted-foreground">사진 있음</span>}
            </TableCell>
            <TableCell>
              {review
                ? <ReviewActions resultId={row.id} label={`${row.members?.name ?? ""} ${row.tournament_name}`} />
                : <span className={row.status === "approved" ? "font-semibold text-primary" : "text-destructive"}>
                    {row.status === "approved" ? "승인" : `반려: ${row.reject_reason}`}
                  </span>}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

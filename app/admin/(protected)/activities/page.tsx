import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPeriod } from "@/lib/activities/calendar";
import { listAdminActivities } from "@/lib/applications/admin";

export default async function AdminActivitiesPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const activities = await listAdminActivities();
  const { deleted } = await searchParams;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-title">활동 <span className="text-primary tabular-nums">{activities.length}</span></h1>
          <p className="mt-1 text-sm text-muted-foreground">대회·모임·프로그램을 등록하면 홈 캘린더와 갤러리, 진행 중 목록에 나옵니다.</p>
        </div>
        <Button asChild><Link href="/admin/activities/new">새 활동</Link></Button>
      </div>
      {deleted && <p role="status" className="mb-4 text-sm text-muted-foreground">활동을 삭제했습니다.</p>}
      {activities.length === 0 ? (
        <p className="rounded-lg border border-dashed py-16 text-center text-sm text-muted-foreground">아직 등록한 활동이 없습니다.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>일시</TableHead>
              <TableHead>제목</TableHead>
              <TableHead>종류</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>사진</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activities.map(activity => (
              <TableRow key={activity.id}>
                <TableCell className="text-muted-foreground">{formatPeriod(activity.starts_at, activity.ends_at)}</TableCell>
                <TableCell className="font-semibold">
                  <Link href={`/admin/activities/${activity.id}`} className="underline-offset-4 hover:text-primary hover:underline">{activity.title}</Link>
                </TableCell>
                <TableCell>{activity.kind}</TableCell>
                <TableCell className="text-xs">
                  {[activity.published ? "공개" : "비공개", activity.is_recruiting && "모집 중", activity.show_in_programs && "프로그램"].filter(Boolean).join(" · ")}
                </TableCell>
                <TableCell className="tabular-nums">{activity.photo_count}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}

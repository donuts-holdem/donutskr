import { listAplApplications, listMembershipApplications } from "@/lib/applications/admin";
import { aplCsv, isApplicationKind, kstFileDate, membershipCsv } from "@/lib/applications/records";

export async function GET(_request: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!isApplicationKind(kind)) return new Response("Not found", { status: 404 });
  let body: string;
  try {
    body = kind === "apl" ? aplCsv(await listAplApplications()) : membershipCsv(await listMembershipApplications());
  } catch {
    return new Response("Forbidden", { status: 403 });
  }
  const name = `${kind === "apl" ? "apl-applications" : "membership-applications"}-${kstFileDate(new Date())}.csv`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

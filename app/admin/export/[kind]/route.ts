import { listAplApplications, listMemberSheet } from "@/lib/applications/admin";
import { aplCsv, isExportKind, kstFileDate, memberCsv } from "@/lib/applications/records";

export async function GET(_request: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!isExportKind(kind)) return new Response("Not found", { status: 404 });
  let body: string;
  try {
    body = kind === "apl" ? aplCsv(await listAplApplications()) : memberCsv(await listMemberSheet());
  } catch {
    return new Response("Forbidden", { status: 403 });
  }
  const name = `${kind === "apl" ? "apl-applications" : "donuts-members"}-${kstFileDate(new Date())}.csv`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

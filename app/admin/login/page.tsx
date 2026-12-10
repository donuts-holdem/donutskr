import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { SiteHeader } from "@/components/site/SiteChrome";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "운영진 로그인 | DO:NUTS", robots: { index: false } };

export default async function AdminLoginPage() {
  const isAdmin = await requireAdmin().then(() => true, () => false);
  if (isAdmin) redirect("/admin");
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-sm flex-1 px-5 py-16">
        <h1 className="mb-2 text-2xl font-bold tracking-title">운영진 로그인</h1>
        <p className="mb-8 text-sm text-muted-foreground">가입신청과 APL 참가신청 접수 내역을 확인합니다.</p>
        <AdminLoginForm />
      </main>
    </>
  );
}

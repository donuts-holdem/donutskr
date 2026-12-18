import type { Metadata } from "next";
import { PasswordReset } from "@/components/admin/PasswordReset";
import { SiteHeader } from "@/components/site/SiteChrome";

export const metadata: Metadata = { title: "운영진 비밀번호 재설정", robots: { index: false } };

export default function AdminPasswordPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-sm flex-1 px-5 py-16">
        <h1 className="mb-2 text-2xl font-bold tracking-title">비밀번호 재설정</h1>
        <p className="mb-8 text-sm text-muted-foreground">운영진 계정의 비밀번호를 새로 정합니다.</p>
        <PasswordReset />
      </main>
    </>
  );
}

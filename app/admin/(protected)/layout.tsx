import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOutAdmin } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { requireAdmin } from "@/lib/auth";
import logo from "@/public/donuts-logo.png";

export const metadata: Metadata = { title: { default: "운영진", template: "%s · 운영진 | DO:NUTS" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await requireAdmin().catch(() => null);
  if (!supabase) redirect("/admin/login");
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 sm:px-9">
          <Link href="/" className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <Image src={logo} alt="DONUTS 사이트로 이동" sizes="96px" className="h-auto w-24" />
          </Link>
          <AdminNav />
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden truncate text-xs text-muted-foreground sm:inline">{user?.email}</span>
            <form action={signOutAdmin}>
              <Button type="submit" variant="outline" size="sm">로그아웃</Button>
            </form>
          </div>
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-page flex-1 px-5 py-8 sm:px-9">{children}</main>
      <Toaster />
    </div>
  );
}

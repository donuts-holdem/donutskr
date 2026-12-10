import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { SiteNav } from "@/components/site/SiteNav";
import { aplEventActive } from "@/lib/applications/apl-event";
import { getMemberSession } from "@/lib/members/server";
import logo from "@/public/donuts-logo.png";

export async function SiteHeader() {
  await connection();
  const { user, member } = await getMemberSession().catch(() => ({ user: null, member: null }));
  const links = [
    { href: "/", label: "활동" },
    { href: "/programs", label: "프로그램" },
    ...(aplEventActive(new Date()) ? [{ href: "/apl", label: "APL 신청" }] : []),
    member
      ? { href: "/my", label: "마이페이지" }
      : { href: "/join", label: user ? "가입 마저 하기" : "가입 · 로그인" },
  ];
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex w-full max-w-header flex-wrap items-center justify-between gap-x-6 px-5 sm:px-12">
        <Link
          href="/"
          className="inline-block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
        >
          <Image src={logo} alt="DONUTS 홈" priority sizes="204px" className="block h-auto w-27 sm:w-40 lg:w-51" />
        </Link>
        <SiteNav links={links} />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-5 mt-auto flex flex-col items-center gap-2 border-t border-line pt-5.5 pb-7.5 text-center text-micro leading-relaxed text-ink-faint sm:mx-auto sm:w-full sm:max-w-tabs">
      <nav aria-label="약관" className="flex gap-4">
        <Link href="/privacy" className="font-bold text-ink-mute underline-offset-2 hover:underline">개인정보처리방침</Link>
        <Link href="/terms" className="text-ink-mute underline-offset-2 hover:underline">이용약관</Link>
      </nav>
      <span>함께하는 즐거운 성장, 도너츠.</span>
      <span>© Donuts Poker Club. All rights reserved.</span>
    </footer>
  );
}

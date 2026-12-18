import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { AccountNav, type AccountLink, SiteNav } from "@/components/site/SiteNav";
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
  ];
  const account: AccountLink[] = member
    ? [{ href: "/my", label: "마이페이지" }]
    : user
      ? [{ href: "/join", label: "가입 마저 하기", primary: true }]
      : [{ href: "/login", label: "로그인" }, { href: "/join", label: "가입하기", primary: true }];
  return (
    <header className="border-b border-line">
      {/* 휴대폰: 로고·계정 한 줄, 주 메뉴는 아랫줄. sm부터: 로고 | 주 메뉴 | 계정. 코드 순서(탭 순서)는 큰 화면 순서를 따른다. */}
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center gap-x-6 px-5 sm:flex-nowrap sm:px-9">
        <Link
          href="/"
          className="order-1 inline-block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
        >
          <Image src={logo} alt="DONUTS 홈" priority sizes="204px" className="block h-auto w-27 sm:w-40 lg:w-51" />
        </Link>
        <div className="order-3 w-full sm:order-2 sm:ml-auto sm:w-auto">
          <SiteNav links={links} />
        </div>
        <div className="order-2 ml-auto sm:order-3 sm:ml-0 sm:border-l sm:border-line sm:pl-4 lg:pl-6">
          <AccountNav links={account} />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-auto flex w-full max-w-page flex-col gap-2 px-5 pt-6 pb-8 text-micro leading-relaxed text-ink-faint sm:flex-row sm:items-center sm:justify-between sm:px-9"><div className="flex w-full flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
      <nav aria-label="약관" className="flex gap-4">
        <Link href="/privacy" className="font-bold text-ink-mute underline-offset-2 hover:underline">개인정보처리방침</Link>
        <Link href="/terms" className="text-ink-mute underline-offset-2 hover:underline">이용약관</Link>
      </nav>
      <span>함께하는 즐거운 성장, 도너츠.</span>
      <span>© Donuts Poker Club. All rights reserved.</span>
      </div>
    </footer>
  );
}

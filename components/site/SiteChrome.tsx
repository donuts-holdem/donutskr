import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { InstagramIcon } from "@/components/site/InstagramIcon";
import { AccountNav, type AccountLink, SiteNav } from "@/components/site/SiteNav";
import { aplEventActive } from "@/lib/applications/apl-event";
import { getMemberSession } from "@/lib/members/server";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site/links";
import logo from "@/public/donuts-logo-trimmed.png";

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
    <header className="site-bar sticky top-0 z-20">
      <div className="site-bar-inner mx-auto flex h-16 w-full max-w-page items-center gap-1 rounded-pill border border-transparent px-5 sm:h-18 sm:gap-4 sm:px-9">
        <Link
          href="/"
          className="shrink-0 rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange"
        >
          <Image src={logo} alt="DONUTS 홈" priority sizes="128px" className="block h-auto w-20 sm:w-32" />
        </Link>
        <div className="ml-auto min-w-0">
          <SiteNav links={links} />
        </div>
        <div className="shrink-0 sm:border-l sm:border-line sm:pl-4">
          <AccountNav links={account} />
        </div>
      </div>
    </header>
  );
}

const footerLink = "underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="mx-auto w-full max-w-page px-5 pt-14 pb-10 sm:px-9 sm:pt-20">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-3xl leading-tight font-bold tracking-title break-keep sm:text-4xl">함께하는 즐거운 성장,<br />도너츠.</p>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 self-start text-sm font-bold sm:self-auto ${footerLink}`}>
            <InstagramIcon />
            {INSTAGRAM_HANDLE}<span className="sr-only"> 인스타그램 (새 창)</span>
          </a>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/20 pt-6 text-micro text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="약관" className="flex gap-5">
            <Link href="/privacy" className={`font-bold text-white ${footerLink}`}>개인정보처리방침</Link>
            <Link href="/terms" className={footerLink}>이용약관</Link>
          </nav>
          <span>© Donuts Poker Club. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}

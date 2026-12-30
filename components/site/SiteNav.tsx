"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/activities");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="주 메뉴" className="flex max-w-full gap-1 overflow-x-auto">
      {links.map(link => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "min-h-11 shrink-0 items-center rounded-pill px-2 text-small font-bold whitespace-nowrap transition-colors sm:px-4 sm:text-sm",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange",
              // 좁은 화면에서는 로고가 같은 홈으로 가므로 활동 메뉴를 접어 한 줄에 맞춘다.
              link.href === "/" ? "hidden sm:inline-flex" : "inline-flex",
              active ? "bg-orange-wash text-orange-ink" : "text-ink-soft hover:bg-quiet hover:text-ink",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export type AccountLink = { href: string; label: string; primary?: boolean };

/** 계정 동작(로그인·가입하기·마이페이지). 주 메뉴와 떨어진 오른쪽 끝에 두고, 가입하기만 주황 버튼으로 강조한다. */
export function AccountNav({ links }: { links: AccountLink[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="계정" className="flex items-center gap-1">
      {links.map(link => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center rounded-pill px-2 text-small font-bold whitespace-nowrap transition-colors sm:px-3.5 sm:text-sm",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange",
              link.primary
                ? "bg-orange-ink px-3.5 text-white hover:bg-orange-deep sm:px-5"
                : active ? "text-orange-ink underline underline-offset-4" : "text-ink-mute hover:text-ink",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

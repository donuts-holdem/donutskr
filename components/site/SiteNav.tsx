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
    <nav aria-label="주 메뉴" className="-mx-2 flex max-w-full gap-1 overflow-x-auto pb-3 sm:mx-0 sm:pb-0">
      {links.map(link => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-10 shrink-0 items-center rounded-md px-2.5 text-small font-bold whitespace-nowrap transition-colors sm:px-3.5 sm:text-sm",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange",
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
    <nav aria-label="계정" className="flex items-center gap-1 sm:gap-2">
      {links.map(link => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-10 shrink-0 items-center rounded-md px-2.5 text-small font-bold whitespace-nowrap transition-colors sm:px-3.5 sm:text-sm",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange",
              link.primary
                ? "bg-orange-ink px-4 text-white hover:bg-orange-deep sm:px-5"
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

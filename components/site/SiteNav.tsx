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

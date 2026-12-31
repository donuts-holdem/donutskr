import Link from "next/link";
import { primaryButton } from "@/components/apply/primitives";
import { CardFan } from "@/components/site/CardTable";

const JOIN = { href: "/join", label: "가입하기" };

/** 보여 줄 것이 아직 없을 때. 뒤집지 않은 카드 세 장과 다음 행동(기본은 가입하기)을 보여 준다. */
export function EmptyHand({ children, action = JOIN, more }: {
  children: React.ReactNode;
  action?: { href: string; label: string };
  /** 버튼 옆에 두는 보조 링크. */
  more?: { href: string; label: string } | null;
}) {
  return (
    <div className="relative isolate overflow-hidden rounded-feature bg-orange-wash px-6 py-10 sm:px-12 sm:py-14">
      <CardFan className="absolute right-28 -bottom-24 -z-10 hidden lg:block" />
      <p className="max-w-md text-lg leading-relaxed font-bold tracking-title text-ink break-keep sm:text-xl">{children}</p>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href={action.href} className={primaryButton}>{action.label}</Link>
        {more && (
          <Link href={more.href} className="inline-flex min-h-11 items-center text-sm font-bold text-orange-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange">
            {more.label}
          </Link>
        )}
      </div>
    </div>
  );
}

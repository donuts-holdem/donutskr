import Link from "next/link";
import { CardBack } from "@/components/site/CardTable";

/** 열린 활동이 없을 때. 아직 뒤집지 않은 카드 세 장과 가입 버튼을 보여 준다. */
export function EmptyHand({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden rounded-feature bg-orange-wash px-6 py-10 sm:px-12 sm:py-14">
      <div aria-hidden="true" className="absolute right-28 -bottom-24 -z-10 hidden lg:block">
        <div className="relative w-48">
          <CardBack className="absolute bottom-0 -left-24 -rotate-12" />
          <CardBack className="absolute bottom-6 -left-4 rotate-2" />
          <CardBack className="absolute bottom-0 left-16 rotate-16" />
        </div>
      </div>
      <p className="max-w-md text-lg leading-relaxed font-bold tracking-title text-ink break-keep sm:text-xl">{children}</p>
      <Link
        href="/join"
        className="mt-7 inline-flex min-h-12 items-center rounded-pill bg-orange-ink px-7 text-sm font-bold text-white transition-colors hover:bg-orange-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
      >
        가입하기
      </Link>
    </div>
  );
}

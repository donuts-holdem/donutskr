import Link from "next/link";
import { CardFan } from "@/components/site/CardTable";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
/** 주황 바탕 위의 흰 버튼. */
export const statusButton = `inline-flex min-h-12 items-center rounded-pill bg-white px-7 text-sm font-bold text-orange-ink transition-colors hover:bg-orange-wash ${focusRing}`;

/** 404·오류 화면 본문. 무엇이 안 됐는지와 돌아갈 곳을 보여 준다. children은 홈 버튼 앞에 놓는 첫 행동. */
export function StatusView({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  const link = `inline-flex min-h-11 items-center text-sm font-bold underline-offset-4 hover:underline ${focusRing}`;
  return (
    <section className="relative isolate overflow-hidden bg-orange-ink text-white">
      <div className="mx-auto flex min-h-120 w-full max-w-page flex-col justify-center px-5 py-16 sm:px-9 md:min-h-160">
        <h1 className="max-w-xl text-4xl leading-tight font-bold tracking-title text-balance break-keep sm:text-display sm:tracking-display">{title}</h1>
        <p className="mt-5 max-w-md text-lead leading-copy break-keep sm:text-lg">{body}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          {children}
          <Link href="/" className={children ? link : statusButton}>홈으로</Link>
          <Link href="/login" className={link}>로그인</Link>
        </div>
      </div>
      <CardFan className="absolute right-1/6 -bottom-16 -z-10 hidden lg:block" />
    </section>
  );
}

export const NOT_FOUND_COPY = {
  title: "찾는 페이지가 없습니다.",
  body: "주소가 바뀌었거나, 회원이 프로필 공개를 껐거나 탈퇴한 경우입니다.",
} as const;

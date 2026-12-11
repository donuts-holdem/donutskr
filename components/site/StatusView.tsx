import Link from "next/link";

/** 404·오류 화면 본문. 무엇이 안 됐는지와 돌아갈 곳을 보여 준다. */
export function StatusView({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-page px-5 pt-16 pb-24 sm:px-9 sm:pt-24">
      <h1 className="text-step leading-snug font-bold tracking-title break-keep sm:text-about">{title}</h1>
      <p className="mt-4 max-w-lg text-lead leading-copy text-ink-soft break-keep">{body}</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        {children}
        <Link href="/" className="text-small font-bold text-ink-soft underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange">
          홈으로
        </Link>
        <Link href="/join" className="text-small font-bold text-ink-soft underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange">
          가입 · 로그인
        </Link>
      </div>
    </div>
  );
}

export const NOT_FOUND_COPY = {
  title: "찾는 페이지가 없습니다.",
  body: "주소가 바뀌었거나, 회원이 프로필 공개를 껐거나 탈퇴한 경우입니다.",
} as const;

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, Lead } from "@/components/apply/primitives";
import { SocialLoginButtons } from "@/components/members/SocialLoginButtons";
import { getMemberSession } from "@/lib/members/server";

export const metadata: Metadata = { title: "로그인", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user, member } = await getMemberSession();
  if (member) redirect("/my");
  // 로그인은 했지만 가입정보가 없으면 가입을 마저 한다.
  if (user) redirect("/join");
  const { error } = await searchParams;

  return (
    <>
      <div className="bg-orange-ink text-white">
        <div className="mx-auto w-full max-w-page px-5 pt-10 pb-10 sm:px-9 sm:pt-14 sm:pb-14">
          <h1 className="text-display leading-display font-bold tracking-display">로그인</h1>
        </div>
      </div>
      <div className="mx-auto w-full max-w-page px-5 pt-8 pb-16 sm:px-9 sm:pt-12">
        <div className="max-w-md">
          <Lead className="text-base">가입할 때 쓴 카카오 또는 구글 계정으로 로그인합니다.</Lead>
          <Card className="mt-0">
            <SocialLoginButtons next="/my" />
            {error === "login" && <p role="alert" className="text-small text-error">로그인을 마치지 못했습니다. 다시 시도해 주세요.</p>}
            <p className="text-micro! text-ink-mute!">
              카카오와 구글 계정은 서로 연결되지 않습니다. 처음 가입한 방법으로 로그인해 주세요.
              계속하면 <Link href="/terms" className="underline">이용약관</Link>과 <Link href="/privacy" className="underline">개인정보처리방침</Link>에 동의하게 됩니다.
            </p>
          </Card>
          <p className="mt-8 border-t border-line-soft pt-6 text-small text-ink-soft break-keep">
            아직 회원이 아니라면{" "}
            <Link href="/join" className="font-bold text-orange-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange">
              가입하기 →
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}

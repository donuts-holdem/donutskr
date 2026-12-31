import type { Metadata } from "next";
import Link from "next/link";
import { Card, Checkmark, FlowLayout, Lead, StepRail, StepTitle } from "@/components/apply/primitives";
import { MembershipIntro } from "@/components/apply/MembershipIntro";
import { NoticeRoomButton } from "@/components/members/NoticeRoomButton";
import { SignupForm } from "@/components/members/SignupForm";
import { SocialLoginButtons } from "@/components/members/SocialLoginButtons";
import { getMemberSession } from "@/lib/members/server";
import { pageMetadata } from "@/lib/site/seo";

export const metadata: Metadata = pageMetadata({
  title: "가입",
  description: "대학생 포커 클럽 도너츠 가입. 카카오·구글 계정으로 가입하고 가입정보를 남기면 대회·모임 소식을 받는 공지톡방 안내를 드립니다.",
  path: "/join",
});

const STEPS = ["계정 연결", "가입정보", "공지톡방"] as const;

export default async function JoinPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user, member } = await getMemberSession();
  const { error } = await searchParams;
  const step = !user ? 0 : !member ? 1 : 2;

  return (
    <FlowLayout
      title={
        <h1 className="text-display leading-display font-bold tracking-display">
          DO:NUTS 가입
        </h1>
      }
      rail={<StepRail labels={STEPS} current={step} />}
    >
      {step === 0 && (
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <Lead className="text-base">
              카카오 또는 구글 계정으로 가입합니다. 다음 단계에서 가입정보를 입력합니다.{" "}
              이미 회원이라면 <Link href="/login" className="font-bold text-orange-ink underline-offset-4 hover:underline">로그인</Link>하세요.
            </Lead>
            <Card className="mt-0">
              <SocialLoginButtons />
              {error === "login" && <p role="alert" className="text-small text-error">로그인을 마치지 못했습니다. 다시 시도해 주세요.</p>}
              <p className="text-micro! text-ink-mute!">
                계속하면 <Link href="/terms" className="underline">이용약관</Link>과 <Link href="/privacy" className="underline">개인정보처리방침</Link>에 동의하게 됩니다.
                카카오와 구글 계정은 서로 연결되지 않습니다. 나중에도 처음 가입한 방법으로 로그인해 주세요.
              </p>
            </Card>
          </div>
          <MembershipIntro />
        </div>
      )}

      {step === 1 && (
        <>
          <StepTitle>가입 정보를 적어 주세요.</StepTitle>
          <Lead>가입 안내를 위한 기본정보입니다. <span className="text-orange-ink">*</span> 필수 항목</Lead>
          <SignupForm />
        </>
      )}

      {step === 2 && member && (
        <>
          <Checkmark />
          <StepTitle>{member.name}님, 가입 신청이 완료되었습니다.</StepTitle>
          <Lead>
            아래 버튼을 눌러 도너츠 공지톡방 입장을 신청해 주세요.<br />
            운영진이 가입 신청을 확인한 뒤 입장을 승인합니다.
          </Lead>
          <NoticeRoomButton requestedAt={member.notice_room_requested_at} />
          <Card className="mt-10">
            <h3>이제 할 수 있는 것</h3>
            <p>
              <Link href="/my" className="font-bold text-orange-ink underline-offset-2 hover:underline">마이페이지</Link>에서 프로필 사진과 입상 기록을 올려 나만의 포커 프로필을 만들어 보세요.
              {member.approved_at ? " 공개를 켜면 다른 사람도 볼 수 있습니다." : " 운영진 승인 후 공개 프로필을 켤 수 있습니다."}
            </p>
          </Card>
        </>
      )}
    </FlowLayout>
  );
}

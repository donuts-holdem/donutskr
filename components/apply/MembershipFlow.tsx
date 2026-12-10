"use client";

import { useRef, useState, type SubmitEvent, type ReactNode } from "react";
import { submitMembershipApplication } from "@/app/apply/actions";
import { parseBirthDate } from "@/lib/applications/validation";
import { useDigitGroups } from "@/hooks/use-digit-groups";
import { useStepFocus } from "@/hooks/use-step-focus";
import { useStoredFlag } from "@/hooks/use-stored-flag";
import {
  Actions, BackButton, Card, Checkmark, Choice, FieldError, FieldLabel, FlowProgress,
  Hint, KakaoLink, Lead, NextButton, StepRail, StepTitle, TextButton, TextInput,
} from "@/components/apply/primitives";

const STEPS = ["도너츠 소개", "개인정보 동의", "가입정보", "완료"] as const;
const STAGES = ["도너츠 소개", "개인정보 동의", "가입정보", "가입신청 완료"] as const;
const COMPLETION_KEY = "donuts-membership-submitted-v1";
const NOTICE_ROOM = "https://invite.kakao.com/tc/mIklG8Acbj";
const PHONE_GROUPS = [3, 4, 4] as const;
const BIRTH_GROUPS = [4, 2, 2] as const;

export function MembershipFlow({ intro }: { intro: ReactNode }) {
  const [completed, markCompleted] = useStoredFlag(COMPLETION_KEY);
  const [step, setStep] = useState(0);
  const [showingIntro, setShowingIntro] = useState(false);
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const pending = useRef<{ snapshot: string; id: string } | null>(null);
  const formatPhone = useDigitGroups(PHONE_GROUPS, "-");
  const formatBirth = useDigitGroups(BIRTH_GROUPS, "/");

  // 이미 신청한 기기에서는 완료 화면을 보여 준다. 소개만 다시 볼 수 있다.
  const current = completed ? (showingIntro ? 0 : 3) : step;
  const { regionRef, markMoved } = useStepFocus(current);

  function go(next: number) {
    markMoved();
    setShowingIntro(false);
    setStep(next);
  }

  function nextFromConsent() {
    if (!consent) {
      setConsentError("개인정보 수집·이용에 동의해 주세요.");
      return;
    }
    setConsentError("");
    go(2);
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!consent) return go(1);
    const form = event.currentTarget;
    const values = Object.fromEntries(
      ["name", "school", "major", "phone", "birth"].map(key => [key, String(new FormData(form).get(key) ?? "").trim()]),
    );
    if (!parseBirthDate(values.birth, new Date())) {
      setSubmitError("생년월일을 확인해 주세요. 실제 생년월일을 YYYY/MM/DD 형식으로 입력해 주세요.");
      form.querySelector<HTMLInputElement>("#join-birth")?.focus();
      return;
    }
    const data = { ...values, consent: true };
    const snapshot = JSON.stringify(data);
    if (pending.current?.snapshot !== snapshot) pending.current = { snapshot, id: crypto.randomUUID() };

    setSubmitting(true);
    setSubmitError("");
    try {
      const result = await submitMembershipApplication({ ...data, id: pending.current.id });
      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }
      markCompleted();
      go(3);
    } catch {
      setSubmitError("접수 서버와 통신하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 제출해 주세요. 같은 신청은 중복 저장되지 않습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-page px-5 pt-8 pb-10 sm:flex sm:gap-8 sm:px-9 sm:pt-13 sm:pb-16 lg:gap-19">
      <aside className="shrink-0 sm:w-60 lg:w-85">
        <h1 className="mt-5 mb-6 text-display leading-display font-bold tracking-display sm:mt-6 sm:mb-8">
          DO:NUTS<br /><span className="text-orange">가입신청</span>
        </h1>
        <StepRail labels={STEPS} current={current} />
      </aside>

      <section className="min-w-0 flex-1" aria-label="DO:NUTS 가입신청">
        <FlowProgress stage={STAGES[current]} current={current} total={STEPS.length} />
        <div ref={regionRef} tabIndex={-1} className="outline-none">
          <div hidden={current !== 0}>
            {intro}
            <Card>
              <h3>도너츠와 함께하세요.</h3>
              <p>가입정보를 제출한 뒤 카카오톡 공지방에 입장해 주세요. 운영진이 가입신청을 확인한 후 입장을 수락합니다.</p>
            </Card>
            <Actions className="justify-center sm:justify-end">
              <NextButton type="button" onClick={() => go(completed ? 3 : 1)}>가입신청 시작하기</NextButton>
            </Actions>
          </div>

          <div hidden={current !== 1}>
            <StepTitle>개인정보 수집·이용 동의</StepTitle>
            <Lead>가입 및 활동 안내를 위해 필요한 정보를 확인해 주세요.</Lead>
            <Card>
              <h3>개인정보 수집·이용 안내</h3>
              <p>
                운영 주체: 도너츠<br />
                이용 목적: 가입신청 확인, 회원 관리 및 활동 안내<br />
                필수 항목: 이름, 학교, 전화번호, 생년월일<br />
                선택 항목: 학과<br />
                보유 기간: 도너츠 활동 종료일로부터 30일
              </p>
              <Hint>동의를 거부할 수 있으나, 필수 개인정보 수집·이용에 동의하지 않으면 가입신청이 어렵습니다. 선택 항목은 입력하지 않아도 됩니다.</Hint>
              <Choice
                type="checkbox"
                checked={consent}
                aria-describedby="join-consent-error"
                onChange={event => { setConsent(event.target.checked); if (event.target.checked) setConsentError(""); }}
              >
                개인정보 수집·이용 안내를 확인했으며 동의합니다.
              </Choice>
            </Card>
            <Actions>
              <BackButton onClick={() => go(0)}>이전</BackButton>
              <NextButton type="button" onClick={nextFromConsent}>다음 단계</NextButton>
            </Actions>
            <FieldError id="join-consent-error">{consentError}</FieldError>
          </div>

          <form hidden={current !== 2} onSubmit={submit} aria-describedby="join-submit-error">
            <StepTitle>당신을 소개해 주세요.</StepTitle>
            <Lead>가입 안내를 위한 기본정보입니다. <span className="text-orange">*</span> 필수 항목</Lead>
            <Card>
              <FieldLabel htmlFor="join-name" required>이름</FieldLabel>
              <TextInput id="join-name" name="name" autoComplete="name" placeholder="실명을 입력해 주세요" maxLength={50} required />
            </Card>
            <Card>
              <FieldLabel htmlFor="join-school" required>학교</FieldLabel>
              <TextInput id="join-school" name="school" placeholder="학교명 또는 해당 없음" maxLength={100} required />
            </Card>
            <Card>
              <FieldLabel htmlFor="join-major" optional>학과</FieldLabel>
              <TextInput id="join-major" name="major" placeholder="학과를 입력해 주세요" maxLength={100} />
            </Card>
            <Card>
              <FieldLabel htmlFor="join-phone" required>전화번호</FieldLabel>
              <TextInput
                id="join-phone" name="phone" type="tel" autoComplete="tel" inputMode="numeric" maxLength={13}
                pattern="01[016789]-[0-9]{4}-[0-9]{4}" placeholder="010-1234-5678" required onInput={formatPhone}
              />
            </Card>
            <Card>
              <FieldLabel htmlFor="join-birth" required>생년월일</FieldLabel>
              <TextInput
                id="join-birth" name="birth" inputMode="numeric" autoComplete="bday" maxLength={10}
                pattern="[0-9]{4}/[0-9]{2}/[0-9]{2}" placeholder="2001/01/01" required onInput={formatBirth}
              />
            </Card>
            <Actions>
              <BackButton onClick={() => go(1)}>← 이전</BackButton>
              <NextButton type="submit" disabled={submitting} aria-busy={submitting}>
                {submitting ? "접수 중… 잠시만 기다려 주세요" : "가입신청 제출하기"}
              </NextButton>
            </Actions>
            <FieldError id="join-submit-error">{submitError}</FieldError>
          </form>

          <div hidden={current !== 3}>
            <Checkmark />
            <StepTitle>도너츠에서 만나요.</StepTitle>
            <Lead className="mb-2">도너츠 가입신청이 접수되었습니다.</Lead>
            <Lead>
              운영진이 가입신청을 확인한 후 공지방 입장을 수락합니다. <br className="sm:hidden" />
              아래 버튼을 눌러 공지방에 입장해 주세요.
            </Lead>
            <KakaoLink href={NOTICE_ROOM}>도너츠 공지방 입장</KakaoLink>
            <p className="mt-6 text-xs text-ink-mute">*같은 기기·브라우저로 다시 방문하면 이 화면이 표시됩니다.</p>
            <TextButton onClick={() => { markMoved(); setShowingIntro(true); setStep(0); }}>처음으로 돌아가기</TextButton>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useRef, useState, type SubmitEvent, type ReactNode } from "react";
import { submitAplApplication } from "@/app/apply/actions";
import type { AplScheduleView } from "@/lib/applications/apl-schedule";
import { useDigitGroups } from "@/hooks/use-digit-groups";
import { useStepFocus } from "@/hooks/use-step-focus";
import { useStoredFlag } from "@/hooks/use-stored-flag";
import { cn } from "@/lib/utils";
import {
  Actions, BackButton, Card, Checkmark, Choice, FieldError, FieldLabel, FlowLayout, FlowProgress,
  Hint, KakaoLink, Lead, NextButton, StepRail, StepTitle, TextButton, TextInput, inputClass,
} from "@/components/apply/primitives";

const STEPS = ["소개", "상세 안내", "확인·동의", "기본정보", "참가신청", "완료"] as const;
const STAGES = ["이벤트 소개", "상세 안내", "확인·동의", "기본정보", "참가신청", "제출 완료"] as const;
const COMPLETION_KEY = "donuts-apl-team-submitted-v2";
const INQUIRY = "https://open.kakao.com/o/sNxlZ4ze";
const PHONE_GROUPS = [3, 4, 4] as const;
const DONE = 5;

type ApplicationType = "complete" | "matching";

export function AplFlow({ overview, story, details, qualified, schedule }: {
  overview: ReactNode;
  story: ReactNode;
  details: ReactNode;
  qualified: ReactNode;
  schedule: AplScheduleView;
}) {
  const [completed, markCompleted] = useStoredFlag(COMPLETION_KEY);
  // null: 아직 이동하지 않음. 신청한 기기라면 완료 화면부터 보여 준다.
  const [step, setStep] = useState<number | null>(null);
  // 정상 흐름(다음 버튼·확인 통과)으로 도달한 가장 먼 단계. 단계 목록은 여기까지만 이동을 허용한다.
  const [reached, setReached] = useState(0);
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState("");
  const [type, setType] = useState<ApplicationType>("complete");
  const [matchingSize, setMatchingSize] = useState(1);
  const [slots, setSlots] = useState<ReadonlySet<string>>(new Set());
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const basicForm = useRef<HTMLFormElement>(null);
  const pending = useRef<{ snapshot: string; id: string } | null>(null);
  const formatPhone = useDigitGroups(PHONE_GROUPS, "-");

  const current = step ?? (completed ? DONE : 0);
  const { regionRef, markMoved } = useStepFocus(current);
  const memberCount = type === "complete" ? 4 : matchingSize;

  function go(next: number) {
    markMoved();
    setStep(next);
    setReached(previous => Math.max(previous, next));
  }

  /** 단계 목록으로 갈 수 있는 단계: 이미 도달했고, 그 단계에 필요한 입력 조건(동의)이 아직 유지되는 곳. */
  function canJump(index: number) {
    if (index === DONE) return completed;
    if (index > reached) return false;
    return index < 3 || consent;
  }

  function nextFromConsent() {
    if (!consent) {
      setConsentError("개인정보 수집·이용에 동의해 주세요.");
      return;
    }
    setConsentError("");
    go(3);
  }

  function toggleSlot(value: string, checked: boolean) {
    setSlots(previous => {
      const next = new Set(previous);
      if (checked) next.add(value);
      else next.delete(value);
      return next;
    });
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!consent) return go(2);
    const form = basicForm.current;
    if (!form?.checkValidity()) {
      go(3);
      requestAnimationFrame(() => form?.reportValidity());
      return;
    }
    if (slots.size === 0) {
      setSubmitError("참여 가능한 날짜와 시간대를 하나 이상 선택해 주세요.");
      return;
    }
    const values = new FormData(form);
    const data = {
      program: "apl-intercollegiate",
      consent: true,
      type,
      school: String(values.get("school") ?? "").trim(),
      phone: String(values.get("phone") ?? "").trim(),
      members: values.getAll("member").map(member => String(member).trim()),
      slots: [...slots],
    };
    const snapshot = JSON.stringify(data);
    if (pending.current?.snapshot !== snapshot) pending.current = { snapshot, id: crypto.randomUUID() };

    setSubmitting(true);
    setSubmitError("");
    try {
      const result = await submitAplApplication({ ...data, id: pending.current.id });
      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }
      markCompleted();
      go(DONE);
    } catch {
      setSubmitError("접수를 확인하지 못했습니다. 잠시 후 다시 제출해 주세요. 같은 신청은 중복 저장되지 않습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FlowLayout
      label="DO:NUTS × APL INTERCOLLEGIATE 참가신청"
      title={
        <h1 className="text-step leading-tight font-bold tracking-title break-words sm:text-display sm:leading-display sm:tracking-display">
          DO:NUTS <span className="text-ink">× APL</span><br />INTERCOLLEGIATE
        </h1>
      }
      rail={
        <StepRail
          labels={STEPS}
          current={current}
          mobile="hidden"
          onSelect={go}
          canSelect={canJump}
        />
      }
    >
      <div className="sm:hidden">
        <FlowProgress stage={STAGES[current]} current={current} total={STEPS.length} />
      </div>
      <div ref={regionRef} tabIndex={-1} className="outline-none">
        <div hidden={current !== 0}>
          {overview}
          <Actions className="justify-end">
            <NextButton type="button" onClick={() => go(1)}>상세 안내 보기 →</NextButton>
          </Actions>
          {story}
        </div>

        <div hidden={current !== 1}>
          <StepTitle>상세 안내</StepTitle>
          {details}
          <Actions>
            <BackButton onClick={() => go(0)}>← 이전</BackButton>
            <NextButton type="button" onClick={() => go(2)}>신청 시작하기 →</NextButton>
          </Actions>
        </div>

        <div hidden={current !== 2}>
          <StepTitle>시작 전, 확인해 주세요.</StepTitle>
          <Lead>참가 신청과 예선 운영에 필요한 내용을 안내드립니다.</Lead>
          {qualified}
          <Card>
            <h3>개인정보 수집·이용 안내</h3>
            <p>
              수집 주체: 도너츠<br />
              이용 목적: 참가 신청자 확인, 같은 학교 참가자 간 팀 구성 지원, 학교별 예선 일정 조율 및 대회 참가 안내<br />
              필수 항목: 신청 유형, 현재 팀 인원 수, 대학교, 팀원 이름, 팀장 전화번호, 예선 참여 가능 날짜·시간대<br />
              보유·이용 기간: 2026년 12월 27일까지
            </p>
            <Hint>개인정보 수집·이용에 동의하지 않을 수 있으며, 동의하지 않으면 참가 신청이 제한됩니다.</Hint>
            <Choice
              type="checkbox"
              checked={consent}
              aria-describedby="apl-consent-error"
              onChange={event => { setConsent(event.target.checked); if (event.target.checked) setConsentError(""); }}
            >
              기재할 팀원 모두에게 위 내용을 안내하고 동의를 받았으며, 개인정보 수집·이용에 동의합니다.
            </Choice>
          </Card>
          <Actions>
            <BackButton onClick={() => go(1)}>← 이전</BackButton>
            <NextButton type="button" onClick={nextFromConsent}>다음 단계 →</NextButton>
          </Actions>
          <FieldError id="apl-consent-error">{consentError}</FieldError>
        </div>

        <form ref={basicForm} hidden={current !== 3} onSubmit={event => { event.preventDefault(); go(4); }}>
          <StepTitle>참가 신청 - 기본정보</StepTitle>
          <Lead>참가 안내를 위한 기본정보입니다. <span className="text-orange-ink">*</span> 필수 항목</Lead>
          <Card>
            <fieldset>
              <legend className="mb-4 text-base font-bold">신청 유형</legend>
              <Choice type="radio" name="type" value="complete" checked={type === "complete"} onChange={() => setType("complete")}>
                4인 팀 신청
              </Choice>
              <Choice type="radio" name="type" value="matching" checked={type === "matching"} onChange={() => setType("matching")}>
                팀 매칭 신청 (미완성 팀)
              </Choice>
            </fieldset>
            {type === "matching" && (
              <div className="mt-3">
                <FieldLabel htmlFor="apl-size">현재 구성된 팀 인원 수</FieldLabel>
                <select
                  id="apl-size"
                  value={matchingSize}
                  onChange={event => setMatchingSize(Number(event.target.value))}
                  className={cn(inputClass, "rounded-md")}
                >
                  {[1, 2, 3].map(size => <option key={size} value={size}>{size}명</option>)}
                </select>
              </div>
            )}
          </Card>
          <Card>
            <FieldLabel htmlFor="apl-school" required>대학교</FieldLabel>
            <TextInput id="apl-school" name="school" required maxLength={100} placeholder="같은 학교 팀원의 대학교를 입력해 주세요" />
          </Card>
          <Card>
            <fieldset>
              <legend className="mb-4 text-base font-bold">팀원 이름 <span className="text-orange-ink">*</span></legend>
              <Hint>첫 번째 팀원이 팀장입니다. 실명을 입력해 주세요.</Hint>
              {Array.from({ length: memberCount }, (_, index) => (
                <div key={index} className="mt-4">
                  <FieldLabel htmlFor={`apl-member-${index}`}>{index === 0 ? "팀장 이름" : `팀원 ${index + 1} 이름`}</FieldLabel>
                  <TextInput id={`apl-member-${index}`} name="member" required maxLength={50} autoComplete="off" />
                </div>
              ))}
            </fieldset>
          </Card>
          <Card>
            <FieldLabel htmlFor="apl-phone" required>팀장 전화번호</FieldLabel>
            <TextInput
              id="apl-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" maxLength={13}
              pattern="01[016789]-[0-9]{4}-[0-9]{4}" placeholder="010-1234-5678" required onInput={formatPhone}
            />
          </Card>
          <Actions>
            <BackButton onClick={() => go(2)}>← 이전</BackButton>
            <NextButton type="submit">다음 단계 →</NextButton>
          </Actions>
        </form>

        <form hidden={current !== 4} onSubmit={submit} aria-describedby="apl-submit-error">
          <StepTitle>참가 신청 - 일정</StepTitle>
          <Lead>접수 가능한 일정 중 참여 가능한 날짜와 시간대를 모두 선택해 주세요.</Lead>
          <Card>
            <fieldset>
              <legend className="mb-4 text-base font-bold">참여 가능 일정 <span className="text-orange-ink">*</span></legend>
              <Hint>
                참여 가능한 일정을 여러 개 선택할 수 있습니다.<br />
                선택하신 일정에 확정적으로 참여하시는 것은 아닙니다. 개별적으로 연락드려 일정을 조율하고 안내드립니다.
              </Hint>
              {schedule.weeks.map(week => (
                <section key={week.title} className="mt-7" aria-label={week.title}>
                  <h4 className="m-0 border-b-2 border-orange pb-3 text-base font-bold text-orange-ink">{week.title}</h4>
                  {week.slots.map(slot => (
                    <SlotRow
                      key={slot.value}
                      dateLabel={slot.dateLabel}
                      time={slot.time}
                      closedLabel={slot.closedLabel}
                      checked={slots.has(slot.value)}
                      onChange={checked => toggleSlot(slot.value, checked)}
                    />
                  ))}
                </section>
              ))}
              <p aria-live="polite" className="mt-5">{slots.size}개 시간대 선택</p>
            </fieldset>
          </Card>
          {!schedule.applicationOpen && (
            <p className="text-small text-error">참가 신청 기간(2026년 11월 15일~12월 17일)이 끝났습니다.</p>
          )}
          <Actions>
            <BackButton onClick={() => go(3)}>← 이전</BackButton>
            <NextButton type="submit" disabled={submitting || !schedule.applicationOpen} aria-busy={submitting}>
              {submitting ? "제출 중…" : schedule.applicationOpen ? "신청서 제출하기" : "신청 마감"}
            </NextButton>
          </Actions>
          <FieldError id="apl-submit-error">{submitError}</FieldError>
        </form>

        <div hidden={current !== DONE}>
          <Checkmark />
          <StepTitle>신청이 접수되었습니다.</StepTitle>
          <Lead className="mb-2">DO:NUTS × APL INTERCOLLEGIATE 참가 신청이 접수되었습니다.</Lead>
          <Lead>예선 일정은 개별 연락을 통해 조율하고 안내드립니다.<br />궁금한 점은 아래 버튼으로 문의해 주세요.</Lead>
          <KakaoLink href={INQUIRY}>1:1 카카오톡 문의</KakaoLink>
          <p className="mt-6 text-xs text-ink-mute">*같은 기기·브라우저로 다시 방문하면 이 화면이 표시됩니다.</p>
          <TextButton onClick={() => go(0)}>처음으로 돌아가기</TextButton>
        </div>
      </div>
    </FlowLayout>
  );
}

function SlotRow({ dateLabel, time, closedLabel, checked, onChange }: {
  dateLabel: string;
  time: string;
  closedLabel: string | null;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const closed = closedLabel !== null;
  return (
    <div className={cn("flex flex-col gap-2 border-b border-line-soft px-2.5 py-3 sm:flex-row sm:items-center sm:gap-4", closed && "text-ink-mute")}>
      <strong className="text-sm sm:w-24 sm:shrink-0">{dateLabel}</strong>
      <label className={cn("relative block sm:flex-1", closed ? "cursor-not-allowed" : "cursor-pointer")}>
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked && !closed}
          disabled={closed}
          onChange={event => onChange(event.target.checked)}
          aria-label={`${dateLabel} ${time}${closed ? ` ${closedLabel}` : ""}`}
        />
        <span
          className={cn(
            "flex flex-wrap items-center justify-center gap-3 rounded-md border border-line px-1 py-3 text-sm transition-colors",
            "peer-checked:border-orange peer-checked:bg-orange-ink peer-checked:text-white",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange",
            !closed && "hover:border-orange",
            closed && "bg-quiet text-ink-mute",
          )}
        >
          {time}
          {closed && <small className="rounded-sm bg-closed px-2 py-0.5 text-sm font-bold">{closedLabel}</small>}
        </span>
      </label>
    </div>
  );
}

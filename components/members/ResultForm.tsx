"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { saveResult, type ActionState } from "@/app/members/actions";
import { BackButton, Card, FieldError, FieldLabel, Hint, NextButton, TextInput, inputClass } from "@/components/apply/primitives";
import type { TournamentResult } from "@/lib/members/server";
import { IMAGE_ACCEPT, UploadError, uploadImage } from "@/lib/image-upload";
import { cn } from "@/lib/utils";

function won(value: number | null | undefined) {
  return value === null || value === undefined ? "" : value.toLocaleString("ko-KR");
}

/** 숫자만 남겨 천 단위 쉼표를 붙인다. */
function formatWonInput(event: React.SyntheticEvent<HTMLInputElement>) {
  const field = event.currentTarget;
  const digits = field.value.replace(/\D/g, "").slice(0, 12);
  field.value = digits ? Number(digits).toLocaleString("ko-KR") : "";
}

export function ResultForm({ memberId, result }: { memberId: string; result?: TournamentResult }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveResult, {});
  const [evidencePath, setEvidencePath] = useState(result?.evidence_path ?? "");
  const [evidenceName, setEvidenceName] = useState(result?.evidence_path ? "올린 사진 있음" : "");
  const [uploadError, setUploadError] = useState("");
  const [uploading, startUpload] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  function onFile(file: File | undefined) {
    if (!file) return;
    setUploadError("");
    startUpload(async () => {
      try {
        const { path } = await uploadImage("evidence", memberId, file, 2000);
        setEvidencePath(path);
        setEvidenceName(file.name);
      } catch (cause) {
        setUploadError(cause instanceof UploadError ? cause.message : "사진을 올리지 못했습니다.");
      }
    });
  }

  return (
    <form action={action} aria-describedby="result-error">
      {result && <input type="hidden" name="id" value={result.id} />}
      <input type="hidden" name="evidencePath" value={evidencePath} />

      <Card>
        <h3>입상 기록 <span className="text-orange-ink">*</span></h3>
        <div className="space-y-6">
          <div>
            <FieldLabel htmlFor="result-name" required>대회명</FieldLabel>
            <TextInput id="result-name" name="tournamentName" maxLength={100} required defaultValue={result?.tournament_name} placeholder="예: APL 서울 메인 이벤트" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="result-rank" required>순위</FieldLabel>
              <TextInput id="result-rank" name="rank" inputMode="numeric" pattern="[0-9]+" maxLength={7} required defaultValue={result?.rank} placeholder="예: 3" />
            </div>
            <div>
              <FieldLabel htmlFor="result-prize" required>상금 (원)</FieldLabel>
              <TextInput id="result-prize" name="prizeKrw" inputMode="numeric" maxLength={16} required defaultValue={won(result?.prize_krw)} placeholder="예: 1,500,000" onInput={formatWonInput} />
            </div>
          </div>
          <Hint>상금은 원화로 입력해 주세요. 해외 대회는 받은 날 기준으로 환산해 적어 주세요.</Hint>
        </div>
      </Card>

      <Card>
        <h3>증빙 <span className="text-orange-ink">*</span></h3>
        <Hint>바우처 사진이나 온라인 결과 링크 중 하나는 꼭 제출해 주세요. 증빙 사진은 운영진만 봅니다.</Hint>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="min-h-11 rounded-pill border border-line px-5 text-small font-bold hover:border-orange hover:text-orange-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange disabled:cursor-wait"
          >
            {uploading ? "올리는 중…" : evidencePath ? "바우처 사진 바꾸기" : "바우처 사진 올리기"}
          </button>
          {evidenceName && <span className="text-small text-ink-mute">{evidenceName}</span>}
          {evidencePath && (
            <button type="button" onClick={() => { setEvidencePath(""); setEvidenceName(""); }} className="text-small text-ink-mute underline">사진 빼기</button>
          )}
          <input ref={fileInput} type="file" accept={IMAGE_ACCEPT} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => onFile(event.target.files?.[0])} />
        </div>
        {uploadError && <p role="alert" className="mt-2 text-xs text-error">{uploadError}</p>}
        <div className="mt-6">
          <FieldLabel htmlFor="result-url">온라인 결과 링크</FieldLabel>
          <TextInput id="result-url" name="evidenceUrl" type="url" maxLength={500} defaultValue={result?.evidence_url ?? ""} placeholder="https://" />
        </div>
      </Card>

      <Card>
        <h3>추가 정보 <span className="ml-2 text-micro font-normal text-ink-mute">선택</span></h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="result-date">대회 날짜</FieldLabel>
            <TextInput id="result-date" name="eventDate" type="date" defaultValue={result?.event_date ?? ""} />
          </div>
          <div>
            <FieldLabel htmlFor="result-buyin">바이인 (원)</FieldLabel>
            <TextInput id="result-buyin" name="buyInKrw" inputMode="numeric" maxLength={16} defaultValue={won(result?.buy_in_krw)} onInput={formatWonInput} />
          </div>
          <div>
            <FieldLabel htmlFor="result-field">참가자 수</FieldLabel>
            <TextInput id="result-field" name="fieldSize" inputMode="numeric" pattern="[0-9]+" maxLength={8} defaultValue={result?.field_size ?? ""} />
          </div>
          <div>
            <FieldLabel htmlFor="result-online">진행 방식</FieldLabel>
            <select id="result-online" name="isOnline" defaultValue={result?.is_online === true ? "online" : result?.is_online === false ? "offline" : ""} className={cn(inputClass, "h-12.5")}>
              <option value="">선택 안 함</option>
              <option value="offline">오프라인</option>
              <option value="online">온라인</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="result-venue">개최 장소</FieldLabel>
            <TextInput id="result-venue" name="venue" maxLength={100} defaultValue={result?.venue ?? ""} placeholder="예: 파라다이스시티, GGPoker" />
          </div>
        </div>
      </Card>

      {result?.status === "rejected" && (
        <p className="text-small text-ink-soft">제출하면 다시 검토를 요청합니다.</p>
      )}
      <div className="mt-6 flex justify-between gap-4">
        <BackButton onClick={() => history.back()}>← 돌아가기</BackButton>
        <NextButton type="submit" disabled={pending || uploading} aria-busy={pending}>
          {pending ? "제출 중…" : result ? "수정해서 다시 제출" : "검토 요청하기"}
        </NextButton>
      </div>
      <FieldError id="result-error">{state.error}</FieldError>
    </form>
  );
}

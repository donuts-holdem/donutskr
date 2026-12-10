"use client";

import { useActionState, useId } from "react";
import { saveActivity, type AdminResult } from "@/app/admin/actions";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ACTIVITY_KINDS, type Activity } from "@/lib/activities/types";
import { isoToKstLocal } from "@/lib/activities/validation";

export function ActivityForm({ activity }: { activity?: Activity }) {
  const [state, action, pending] = useActionState<AdminResult, FormData>(saveActivity, {});
  const bodyLabel = useId();
  return (
    <form action={action} className="space-y-8" aria-describedby="activity-error">
      {activity && <input type="hidden" name="id" value={activity.id} />}

      <div className="grid gap-6 sm:grid-cols-3">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="activity-title">제목 *</Label>
          <Input id="activity-title" name="title" required maxLength={120} defaultValue={activity?.title} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="activity-kind">종류 *</Label>
          <Select name="kind" defaultValue={activity?.kind} required>
            <SelectTrigger id="activity-kind" className="w-full"><SelectValue placeholder="선택" /></SelectTrigger>
            <SelectContent>
              {ACTIVITY_KINDS.map(kind => <SelectItem key={kind} value={kind}>{kind}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="activity-start">시작 일시 (KST) *</Label>
          <Input id="activity-start" name="startsAt" type="datetime-local" required defaultValue={isoToKstLocal(activity?.starts_at ?? null)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="activity-end">종료 일시 (KST)</Label>
          <Input id="activity-end" name="endsAt" type="datetime-local" defaultValue={isoToKstLocal(activity?.ends_at ?? null)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="activity-location">장소</Label>
          <Input id="activity-location" name="location" maxLength={120} defaultValue={activity?.location ?? ""} placeholder="예: 두랩 도너츠 사당" />
        </div>
        <div className="space-y-2 sm:col-span-3">
          <Label htmlFor="activity-summary">요약 (목록 카드에 표시)</Label>
          <Textarea id="activity-summary" name="summary" maxLength={300} rows={2} defaultValue={activity?.summary ?? ""} />
        </div>
        <div className="space-y-2 sm:col-span-3">
          <Label htmlFor="activity-kakao">카카오톡 링크 (참여 버튼)</Label>
          <Input id="activity-kakao" name="kakaoLink" type="url" maxLength={500} defaultValue={activity?.kakao_link ?? ""} placeholder="https://open.kakao.com/o/..." />
        </div>
      </div>

      <div className="space-y-2">
        <span id={bodyLabel} className="text-sm font-medium">소개 본문</span>
        <RichTextEditor name="bodyHtml" defaultValue={activity?.body_html ?? ""} labelledBy={bodyLabel} />
      </div>

      <fieldset className="space-y-4 rounded-lg border p-4">
        <legend className="px-1 text-sm font-medium">노출</legend>
        <Toggle name="published" label="사이트에 공개" hint="끄면 운영진만 볼 수 있습니다." defaultChecked={activity?.published ?? true} />
        <Toggle name="isRecruiting" label="모집 중으로 표시" hint="홈 ‘지금, 도너츠’ 목록에 날짜와 관계없이 보입니다." defaultChecked={activity?.is_recruiting ?? false} />
        <Toggle name="showInPrograms" label="추천 프로그램에 표시" hint="/programs 목록에 나옵니다." defaultChecked={activity?.show_in_programs ?? false} />
      </fieldset>

      <fieldset className="grid gap-6 rounded-lg border p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">제휴 프로그램 (선택)</legend>
        <div className="space-y-2">
          <Label htmlFor="activity-partner">제휴사 이름</Label>
          <Input id="activity-partner" name="partnerName" maxLength={80} defaultValue={activity?.partner_name ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="activity-benefit">제휴 혜택</Label>
          <Input id="activity-benefit" name="partnerBenefit" maxLength={200} defaultValue={activity?.partner_benefit ?? ""} placeholder="예: 도너츠 회원 바이인 10% 할인" />
        </div>
      </fieldset>

      <div className="flex items-center justify-end gap-3">
        <p id="activity-error" role="alert" className="text-sm text-destructive">{state.error}</p>
        <Button type="submit" disabled={pending}>{pending ? "저장 중…" : activity ? "저장" : "만들기"}</Button>
      </div>
    </form>
  );
}

function Toggle({ name, label, hint, defaultChecked }: { name: string; label: string; hint: string; defaultChecked: boolean }) {
  const id = `toggle-${name}`;
  return (
    <div className="flex items-start gap-3">
      <Checkbox id={id} name={name} defaultChecked={defaultChecked} className="mt-0.5" />
      <div>
        <Label htmlFor={id}>{label}</Label>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}

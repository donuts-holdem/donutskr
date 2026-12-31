"use client";

import { useId, useState } from "react";
import { FieldLabel, TextInput } from "@/components/apply/primitives";
import { useDigitGroups } from "@/hooks/use-digit-groups";
import { ENROLLMENT_STATUSES } from "@/lib/members/validation";
import { UNIVERSITIES } from "@/lib/members/universities";

const PHONE_GROUPS = [3, 4, 4] as const;
const BIRTH_GROUPS = [4, 2, 2] as const;

export type MemberDefaults = {
  name?: string;
  school?: string;
  enrollment_status?: string;
  phone?: string;
  birth_date?: string; // YYYY-MM-DD
};

/** 가입·정보 수정이 함께 쓰는 입력 칸. 학교는 목록에서 검색해 고르고, 없으면 직접 입력한다. */
export function MemberInfoFields({ defaults = {} }: { defaults?: MemberDefaults }) {
  const listId = useId();
  const initialCustom = Boolean(defaults.school && !UNIVERSITIES.includes(defaults.school));
  const [custom, setCustom] = useState(initialCustom);
  const formatPhone = useDigitGroups(PHONE_GROUPS, "-");
  const formatBirth = useDigitGroups(BIRTH_GROUPS, "/");

  function checkSchool(event: React.SyntheticEvent<HTMLInputElement>) {
    const field = event.currentTarget;
    field.setCustomValidity(!custom && field.value && !UNIVERSITIES.includes(field.value.trim())
      ? "목록에서 학교를 골라 주세요. 목록에 없으면 ‘목록에 없어요’를 선택해 주세요."
      : "");
  }

  return (
    <div className="space-y-7">
      <div>
        <FieldLabel htmlFor="member-name" required>이름</FieldLabel>
        <TextInput id="member-name" name="name" autoComplete="name" placeholder="실명을 입력해 주세요" maxLength={50} required defaultValue={defaults.name} />
      </div>
      <div>
        <FieldLabel htmlFor="member-school" required>대학(소속)</FieldLabel>
        <TextInput
          id="member-school"
          name="school"
          list={custom ? undefined : listId}
          placeholder={custom ? "소속을 직접 입력해 주세요" : "학교 이름으로 검색해 주세요"}
          maxLength={100}
          autoComplete="off"
          required
          defaultValue={defaults.school}
          onInput={checkSchool}
          onBlur={checkSchool}
        />
        {!custom && (
          <datalist id={listId}>
            {UNIVERSITIES.map(name => <option key={name} value={name} />)}
          </datalist>
        )}
        <label className="mt-2 flex cursor-pointer items-center gap-2 text-small text-ink-mute">
          <input type="checkbox" className="size-4 accent-orange" checked={custom} onChange={event => setCustom(event.target.checked)} />
          목록에 없어요 (직접 입력)
        </label>
      </div>
      <fieldset>
        <legend className="mb-4 text-sm font-bold">재학 여부 <span className="text-orange-ink">*</span></legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ENROLLMENT_STATUSES.map(status => (
            <label key={status} className="relative block cursor-pointer">
              <input type="radio" name="enrollmentStatus" value={status} required defaultChecked={defaults.enrollment_status === status} className="peer sr-only" />
              <span className="block rounded-control border border-line px-2 py-3 text-center text-sm transition-colors peer-checked:border-orange peer-checked:bg-orange-ink peer-checked:font-bold peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange hover:border-orange">
                {status}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <FieldLabel htmlFor="member-phone" required>전화번호</FieldLabel>
        <TextInput
          id="member-phone" name="phone" type="tel" autoComplete="tel" inputMode="numeric" maxLength={13}
          pattern="01[016789]-[0-9]{4}-[0-9]{4}" placeholder="010-1234-5678" required onInput={formatPhone} defaultValue={defaults.phone}
        />
      </div>
      <div>
        <FieldLabel htmlFor="member-birth" required>생년월일</FieldLabel>
        <TextInput
          id="member-birth" name="birth" inputMode="numeric" autoComplete="bday" maxLength={10}
          pattern="[0-9]{4}/[0-9]{2}/[0-9]{2}" placeholder="2001/01/01" required onInput={formatBirth}
          defaultValue={defaults.birth_date?.replaceAll("-", "/")}
        />
      </div>
    </div>
  );
}

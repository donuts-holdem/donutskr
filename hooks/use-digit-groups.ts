"use client";

import { useCallback, type InputEvent } from "react";
import { caretAfterFormat, formatDigitGroups } from "@/lib/applications/digit-groups";

/** 입력하는 동안 숫자를 묶어 표시한다(예: 010-1234-5678, 2001/01/01). 커서 위치를 유지한다. */
export function useDigitGroups(groups: readonly number[], separator: string) {
  return useCallback((event: InputEvent<HTMLInputElement>) => {
    const field = event.currentTarget;
    const caret = field.selectionStart ?? field.value.length;
    const digitsBeforeCaret = field.value.slice(0, caret).replace(/\D/g, "").length;
    const formatted = formatDigitGroups(field.value, groups, separator);
    if (formatted === field.value) return;
    field.value = formatted;
    const next = caretAfterFormat(formatted, digitsBeforeCaret);
    field.setSelectionRange(next, next);
  }, [groups, separator]);
}

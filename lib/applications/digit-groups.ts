/** 숫자만 남겨 groups 길이대로 나누고 separator로 잇는다. 예: [3,4,4], "-" → 010-1234-5678 */
export function formatDigitGroups(value: string, groups: readonly number[], separator: string) {
  const digits = value.replace(/\D/g, "").slice(0, groups.reduce((a, b) => a + b, 0));
  const parts: string[] = [];
  let offset = 0;
  for (const length of groups) {
    const part = digits.slice(offset, offset + length);
    if (!part) break;
    parts.push(part);
    offset += length;
  }
  return parts.join(separator);
}

/** 포맷 전 커서 앞에 있던 숫자 개수를 유지하는 새 커서 위치. */
export function caretAfterFormat(formatted: string, digitsBeforeCaret: number) {
  let caret = 0;
  let seen = 0;
  while (caret < formatted.length && seen < digitsBeforeCaret) {
    if (/[0-9]/.test(formatted[caret])) seen++;
    caret++;
  }
  return caret;
}

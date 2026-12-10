import { describe, expect, it } from "vitest";
import { caretAfterFormat, formatDigitGroups } from "@/lib/applications/digit-groups";

describe("숫자 묶음 포맷", () => {
  it("전화번호와 생년월일을 묶는다", () => {
    expect(formatDigitGroups("01012345678", [3, 4, 4], "-")).toBe("010-1234-5678");
    expect(formatDigitGroups("010-12", [3, 4, 4], "-")).toBe("010-12");
    expect(formatDigitGroups("2001011599", [4, 2, 2], "/")).toBe("2001/01/15");
    expect(formatDigitGroups("abc", [3, 4, 4], "-")).toBe("");
  });

  it("커서 앞 숫자 개수를 유지한다", () => {
    expect(caretAfterFormat("010-1234-5678", 4)).toBe(5);
    expect(caretAfterFormat("010-1234-5678", 11)).toBe(13);
  });
});

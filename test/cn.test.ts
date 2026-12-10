import { expect, it } from "vitest";
import { cn } from "@/lib/utils";

it("사용자 정의 글자 크기 토큰을 글자색과 함께 유지한다", () => {
  expect(cn("text-small text-white")).toBe("text-small text-white");
  expect(cn("text-small", "text-micro")).toBe("text-micro");
  expect(cn("text-orange", "text-ink")).toBe("text-ink");
});

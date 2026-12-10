import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ProgramTabs } from "@/components/apply/ProgramTabs";

afterEach(() => history.replaceState(null, "", "/"));

describe("프로그램 탭", () => {
  it("기본은 APL, #join이면 가입신청을 연다", () => {
    history.replaceState(null, "", "/#join");
    render(<ProgramTabs apl={<p>APL 본문</p>} join={<p>가입 본문</p>} />);
    expect(screen.getByRole("tab", { name: "DO:NUTS 가입신청" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("가입 본문")).toBeVisible();
    expect(screen.queryByText("APL 본문")).not.toBeVisible();
  });

  it("탭을 누르거나 방향키로 바꾸면 주소 해시도 바뀐다", () => {
    render(<ProgramTabs apl={<p>APL 본문</p>} join={<p>가입 본문</p>} />);
    expect(screen.getByText("APL 본문")).toBeVisible();
    fireEvent.click(screen.getByRole("tab", { name: "DO:NUTS 가입신청" }));
    expect(location.hash).toBe("#join");
    fireEvent.keyDown(screen.getByRole("tab", { name: "DO:NUTS 가입신청" }), { code: "ArrowRight" });
    expect(location.hash).toBe("#apl");
    expect(screen.getByRole("tab", { name: "APL INTERCOLLEGIATE" })).toHaveFocus();
  });
});

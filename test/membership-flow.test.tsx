import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const submit = vi.hoisted(() => vi.fn());
vi.mock("@/app/apply/actions", () => ({ submitMembershipApplication: submit }));

import { MembershipFlow } from "@/components/apply/MembershipFlow";

beforeEach(() => {
  localStorage.clear();
  submit.mockResolvedValue({ ok: true });
});
afterEach(() => vi.clearAllMocks());

function fill(label: RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe("DO:NUTS 가입신청 흐름", () => {
  it("동의 없이 다음 단계로 가지 않는다", () => {
    render(<MembershipFlow intro={<p>소개</p>} />);
    fireEvent.click(screen.getByRole("button", { name: "가입신청 시작하기" }));
    fireEvent.click(screen.getByRole("button", { name: "다음 단계" }));
    expect(screen.getByRole("alert", { hidden: false })).toHaveTextContent("동의해 주세요");
  });

  it("정보를 제출하면 완료 화면과 공지방 링크를 보여 주고 기기에 기억한다", async () => {
    render(<MembershipFlow intro={<p>소개</p>} />);
    fireEvent.click(screen.getByRole("button", { name: "가입신청 시작하기" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /동의합니다/ }));
    fireEvent.click(screen.getByRole("button", { name: "다음 단계" }));
    fill(/이름/, "홍길동");
    fill(/학교/, "세종대학교");
    fill(/전화번호/, "010-1234-5678");
    fill(/생년월일/, "2001/01/31");
    fireEvent.click(screen.getByRole("button", { name: "가입신청 제출하기" }));

    expect(await screen.findByRole("heading", { name: "도너츠에서 만나요." })).toBeVisible();
    expect(submit).toHaveBeenCalledWith(expect.objectContaining({
      name: "홍길동", school: "세종대학교", major: "", phone: "010-1234-5678", birth: "2001/01/31", consent: true,
      id: expect.stringMatching(/^[0-9a-f-]{36}$/),
    }));
    expect(screen.getByRole("link", { name: /도너츠 공지방 입장/ })).toHaveAttribute("href", "https://invite.kakao.com/tc/mIklG8Acbj");
    expect(localStorage.getItem("donuts-membership-submitted-v1")).toBe("1");
  });

  it("잘못된 생년월일은 서버로 보내지 않는다", () => {
    render(<MembershipFlow intro={<p>소개</p>} />);
    fireEvent.click(screen.getByRole("button", { name: "가입신청 시작하기" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /동의합니다/ }));
    fireEvent.click(screen.getByRole("button", { name: "다음 단계" }));
    fill(/이름/, "홍길동");
    fill(/학교/, "세종대학교");
    fill(/전화번호/, "010-1234-5678");
    fill(/생년월일/, "2001/02/30");
    fireEvent.click(screen.getByRole("button", { name: "가입신청 제출하기" }));
    expect(screen.getByText(/생년월일을 확인해 주세요/)).toBeVisible();
    expect(submit).not.toHaveBeenCalled();
  });

  it("서버 오류를 보여 주고 같은 내용 재제출에는 같은 id를 쓴다", async () => {
    submit.mockResolvedValueOnce({ ok: false, error: "신청을 저장하지 못했습니다." });
    render(<MembershipFlow intro={<p>소개</p>} />);
    fireEvent.click(screen.getByRole("button", { name: "가입신청 시작하기" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /동의합니다/ }));
    fireEvent.click(screen.getByRole("button", { name: "다음 단계" }));
    fill(/이름/, "홍길동");
    fill(/학교/, "세종대학교");
    fill(/전화번호/, "010-1234-5678");
    fill(/생년월일/, "2001/01/31");
    fireEvent.click(screen.getByRole("button", { name: "가입신청 제출하기" }));
    expect(await screen.findByText("신청을 저장하지 못했습니다.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "가입신청 제출하기" }));
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(2));
    expect(submit.mock.calls[0][0].id).toBe(submit.mock.calls[1][0].id);
  });

  it("이미 신청한 기기에서는 완료 화면부터 보여 준다", () => {
    localStorage.setItem("donuts-membership-submitted-v1", "1");
    render(<MembershipFlow intro={<p>소개</p>} />);
    expect(screen.getByRole("heading", { name: "도너츠에서 만나요." })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "처음으로 돌아가기" }));
    expect(screen.getByText("소개")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "가입신청 시작하기" }));
    expect(screen.getByRole("heading", { name: "도너츠에서 만나요." })).toBeVisible();
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { getAplSchedule } from "@/lib/applications/apl-schedule";

const submit = vi.hoisted(() => vi.fn());
vi.mock("@/app/apply/actions", () => ({ submitAplApplication: submit }));

import { AplFlow } from "@/components/apply/AplFlow";

const schedule = getAplSchedule(new Date("2026-12-10T12:00:00+09:00"));

function renderFlow(view = schedule) {
  return render(<AplFlow overview={<p>개요</p>} details={<p>상세</p>} qualified={<p>진출 현황</p>} schedule={view} />);
}

function fillBasicInfo() {
  fireEvent.change(screen.getByLabelText(/대학교/), { target: { value: "세종대학교" } });
  ["가", "나", "다", "라"].forEach((name, index) =>
    fireEvent.change(document.getElementById(`apl-member-${index}`)!, { target: { value: name } }));
  fireEvent.change(screen.getByLabelText(/팀장 전화번호/), { target: { value: "010-1234-5678" } });
  fireEvent.click(screen.getByRole("button", { name: "다음 단계 →" }));
}

function toBasicInfo() {
  fireEvent.click(screen.getByRole("button", { name: "상세 안내 보기 →" }));
  fireEvent.click(screen.getByRole("button", { name: "신청 시작하기 →" }));
  fireEvent.click(screen.getByRole("checkbox", { name: /동의합니다/ }));
  fireEvent.click(screen.getByRole("button", { name: "다음 단계 →" }));
}

beforeEach(() => {
  localStorage.clear();
  submit.mockResolvedValue({ ok: true });
});
afterEach(() => vi.clearAllMocks());

describe("DO:NUTS × APL 참가신청 흐름", () => {
  it("단계 목록 버튼으로 바로 이동하고, 제출 전에는 완료 단계로 갈 수 없다", () => {
    renderFlow();
    const rail = within(screen.getByRole("navigation", { name: "신청 단계" }));
    expect(rail.getByRole("button", { name: /완료/ })).toBeDisabled();

    fireEvent.click(rail.getByRole("button", { name: /기본정보/ }));
    expect(screen.getByRole("heading", { name: "참가 신청 - 기본정보" })).toBeVisible();
    expect(rail.getByRole("button", { name: /기본정보/ })).toHaveAttribute("aria-current", "step");

    fireEvent.click(rail.getByRole("button", { name: /소개/ }));
    expect(screen.getByText("개요")).toBeVisible();
  });

  it("단계 목록으로 동의를 건너뛰어도 제출하면 동의 단계로 돌려보낸다", () => {
    renderFlow();
    const rail = within(screen.getByRole("navigation", { name: "신청 단계" }));
    fireEvent.click(rail.getByRole("button", { name: /참가신청/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: "12/19 (토) 13:00 - 18:00" }));
    fireEvent.click(screen.getByRole("button", { name: "신청서 제출하기" }));
    expect(screen.getByRole("heading", { name: "시작 전, 확인해 주세요." })).toBeVisible();
    expect(submit).not.toHaveBeenCalled();
  });

  it("팀 매칭을 고르면 인원 수만큼 팀원 칸을 보여 준다", () => {
    renderFlow();
    toBasicInfo();
    expect(screen.getAllByLabelText(/이름$/)).toHaveLength(4);
    fireEvent.click(screen.getByRole("radio", { name: "팀 매칭 신청 (미완성 팀)" }));
    fireEvent.change(screen.getByLabelText("현재 구성된 팀 인원 수"), { target: { value: "2" } });
    expect(screen.getAllByLabelText(/이름$/).map(input => input.id)).toEqual(["apl-member-0", "apl-member-1"]);
  });

  it("마감된 일정은 고를 수 없고, 선택한 일정으로 제출한다", async () => {
    renderFlow();
    toBasicInfo();
    fillBasicInfo();

    expect(screen.getByRole("checkbox", { name: "12/4 (금) 18:00 - 23:00 마감" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "신청서 제출하기" }));
    expect(screen.getByText("참여 가능한 날짜와 시간대를 하나 이상 선택해 주세요.")).toBeVisible();

    fireEvent.click(screen.getByRole("checkbox", { name: "12/19 (토) 13:00 - 18:00" }));
    expect(screen.getByText("1개 시간대 선택")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "신청서 제출하기" }));

    expect(await screen.findByRole("heading", { name: "신청이 접수되었습니다." })).toBeVisible();
    expect(submit).toHaveBeenCalledWith(expect.objectContaining({
      type: "complete", school: "세종대학교", phone: "010-1234-5678",
      members: ["가", "나", "다", "라"], slots: ["2026-12-19 13:00 - 18:00"], consent: true,
    }));
    expect(localStorage.getItem("donuts-apl-team-submitted-v2")).toBe("1");
  });

  it("신청 기간이 끝나면 제출 버튼을 막는다", () => {
    renderFlow(getAplSchedule(new Date("2026-12-18T09:00:00+09:00")));
    toBasicInfo();
    fillBasicInfo();
    const form = screen.getByRole("heading", { name: "참가 신청 - 일정" }).closest("form")!;
    expect(within(form).getByRole("button", { name: "신청 마감" })).toBeDisabled();
  });

  it("신청한 기기에서는 완료 화면부터 보여 주고 다시 신청할 수 있다", () => {
    localStorage.setItem("donuts-apl-team-submitted-v2", "1");
    renderFlow();
    expect(screen.getByRole("heading", { name: "신청이 접수되었습니다." })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "처음으로 돌아가기" }));
    expect(screen.getByText("개요")).toBeVisible();
  });
});

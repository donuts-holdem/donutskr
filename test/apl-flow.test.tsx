import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { getAplSchedule } from "@/lib/applications/apl-schedule";

const submit = vi.hoisted(() => vi.fn());
vi.mock("@/app/apply/actions", () => ({ submitAplApplication: submit }));
// 테스트 환경은 png를 크기 정보 없이 불러와 next/image가 그리지 못한다.
vi.mock("@/components/apply/AplContent", () => ({ AplOverview: () => <p>개요</p>, AplStory: () => <p>이야기</p> }));

import { AplClosed } from "@/components/apply/AplClosed";
import { AplFlow } from "@/components/apply/AplFlow";

const schedule = getAplSchedule(new Date("2026-12-10T12:00:00+09:00"));

function renderFlow() {
  return render(<AplFlow overview={<p>개요</p>} story={<p>이야기</p>} details={<p>상세</p>} qualified={<p>진출 현황</p>} schedule={schedule} />);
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
  it("단계 목록은 도달한 단계까지만 이동하고, 입력이 필요한 단계는 통과하기 전까지 막는다", () => {
    renderFlow();
    const rail = within(screen.getByRole("navigation", { name: "신청 단계" }));
    const railButton = (name: RegExp) => rail.getByRole("button", { name });

    // 처음에는 아직 가지 않은 단계로 건너뛸 수 없다.
    for (const name of [/상세 안내/, /확인·동의/, /기본정보/, /참가신청/, /완료/]) expect(railButton(name)).toBeDisabled();

    // 동의 단계까지 오면 앞 단계는 오갈 수 있지만, 동의 전에는 기본정보로 갈 수 없다.
    fireEvent.click(screen.getByRole("button", { name: "상세 안내 보기 →" }));
    fireEvent.click(screen.getByRole("button", { name: "신청 시작하기 →" }));
    expect(railButton(/기본정보/)).toBeDisabled();
    fireEvent.click(railButton(/소개/));
    expect(screen.getByText("개요")).toBeVisible();
    fireEvent.click(railButton(/확인·동의/));
    expect(screen.getByRole("heading", { name: "시작 전, 확인해 주세요." })).toBeVisible();

    // 동의하고 넘어가면 기본정보가 열리고, 일정 단계는 기본정보를 통과하기 전까지 막혀 있다.
    fireEvent.click(screen.getByRole("checkbox", { name: /동의합니다/ }));
    fireEvent.click(screen.getByRole("button", { name: "다음 단계 →" }));
    expect(railButton(/참가신청/)).toBeDisabled();
    fillBasicInfo();
    expect(screen.getByRole("heading", { name: "참가 신청 - 일정" })).toBeVisible();
    expect(railButton(/참가신청/)).toHaveAttribute("aria-current", "step");

    // 앞 단계로 돌아가 동의를 해제하면 기본정보·일정 단계는 다시 막힌다.
    fireEvent.click(railButton(/확인·동의/));
    fireEvent.click(screen.getByRole("checkbox", { name: /동의합니다/ }));
    expect(railButton(/기본정보/)).toBeDisabled();
    expect(railButton(/참가신청/)).toBeDisabled();
    expect(railButton(/완료/)).toBeDisabled();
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

  it("신청 기간이 끝나면 신청 단계 없이 끝났다는 사실만 보여 준다", () => {
    const { rerender } = render(<AplClosed ended={false} />);
    expect(screen.getByText(/참가 신청이 끝났습니다/)).toBeVisible();
    rerender(<AplClosed ended />);
    expect(screen.getByText("대회가 끝났습니다.")).toBeVisible();
    expect(screen.queryByRole("navigation", { name: "신청 단계" })).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("신청한 기기에서는 완료 화면부터 보여 주고 다시 신청할 수 있다", () => {
    localStorage.setItem("donuts-apl-team-submitted-v2", "1");
    renderFlow();
    expect(screen.getByRole("heading", { name: "신청이 접수되었습니다." })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "처음으로 돌아가기" }));
    expect(screen.getByText("개요")).toBeVisible();
  });
});

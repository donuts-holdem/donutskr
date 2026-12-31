import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MonthCalendar } from "@/components/activities/MonthCalendar";

const item = { id: "1", title: "겨울 스터디", starts_at: "2027-01-09T14:00:00+09:00", ends_at: null, href: "/activities/1" };

describe("월간 캘린더", () => {
  it("활동이 없는 달에도 격자를 그리고, 휴대폰 목록은 만들지 않는다", () => {
    render(<MonthCalendar month={{ year: 2027, month: 2 }} items={[item]} today="2027-01-05" />);
    const table = screen.getByRole("table", { name: "2027년 2월 활동 캘린더" });
    expect(within(table).getByText("28")).toBeInTheDocument();
    expect(screen.queryByText("겨울 스터디")).toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("활동이 있는 달에는 격자와 휴대폰 목록에 모두 보여 준다", () => {
    render(<MonthCalendar month={{ year: 2027, month: 1 }} items={[item]} today="2027-01-05" />);
    expect(screen.getAllByRole("link", { name: /겨울 스터디/ })).toHaveLength(2);
  });
});

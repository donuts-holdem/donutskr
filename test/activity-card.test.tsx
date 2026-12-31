import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActivityCard, coverUrl } from "@/components/activities/ActivityCard";

const activity = {
  title: "겨울방학 홀덤 스터디",
  kind: "프로그램" as const,
  starts_at: "2027-01-05T19:00:00+09:00",
  ends_at: null,
  location: "두랩 도너츠 사당",
  summary: null,
  is_recruiting: false,
};

describe("활동 카드", () => {
  it("사진이 없으면 한국 날짜를 크게 보여 준다", () => {
    render(<ActivityCard activity={{ ...activity, starts_at: "2027-01-05T15:30:00Z" }} href="/activities/1" />);
    expect(screen.getByText("1.6")).toBeInTheDocument();
  });

  it("사진이 있으면 날짜 면 대신 사진을 쓴다", () => {
    const { container } = render(<ActivityCard activity={activity} href="/activities/1" cover="/cover.png" />);
    expect(container.querySelector("img")).not.toBeNull();
    expect(screen.queryByText("1.5")).toBeNull();
  });

  it("모집 중이면 다른 상태보다 모집 중을 먼저 보여 준다", () => {
    render(<ActivityCard activity={{ ...activity, is_recruiting: true }} href="/activities/1" status="예정" />);
    expect(screen.getByText("모집 중")).toBeInTheDocument();
    expect(screen.queryByText("예정")).toBeNull();
  });

  it("대표 사진은 첫 사진이고, 사진이 없으면 null이다", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.supabase.co");
    expect(coverUrl([])).toBeNull();
    expect(coverUrl([{ path: "a/1.jpg" }, { path: "a/2.jpg" }])).toMatch(/activity-photos\/a\/1\.jpg$/);
    vi.unstubAllEnvs();
  });
});

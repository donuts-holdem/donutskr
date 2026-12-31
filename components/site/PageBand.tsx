import { PokerChip } from "@/components/site/PokerChip";

/** 화면 끝까지 차는 주황 머리 영역. 제목과 짧은 설명을 두고 로고의 칩을 오른쪽에 걸친다. */
export function PageBand({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden bg-orange-ink text-white">
      <PokerChip
        className="absolute -right-10 -bottom-44 -z-10 hidden size-96 text-orange-deep motion-safe:animate-chip-in sm:inline-grid"
        cutClassName="fill-orange-ink"
      />
      <div className="mx-auto w-full max-w-page px-5 py-10 sm:px-9 sm:py-14">{children}</div>
    </div>
  );
}

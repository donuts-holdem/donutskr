import { cn } from "@/lib/utils";

/* 로고 "O" 자리의 포커 칩을 그대로 옮긴 모양. 몸통은 글자색(currentColor), 홈과 가운데 원은 cutClassName의 fill을 쓴다. */

const NOTCHES = Array.from({ length: 10 }, (_, index) => {
  const center = (index * 36 * Math.PI) / 180;
  const half = (5.5 * Math.PI) / 180;
  const point = (radius: number, angle: number) =>
    `${(radius * Math.sin(angle)).toFixed(2)},${(-radius * Math.cos(angle)).toFixed(2)}`;
  return [point(36, center - half), point(48, center - half * 0.9), point(48, center + half * 0.9), point(36, center + half)].join(" ");
});

export const SPADE =
  "M0,-15 C3.5,-9 13,-4.5 13,3 C13,9 6.5,11 2,7.5 C2.5,10.5 4,13 6,15 L-6,15 C-4,13 -2.5,10.5 -2,7.5 C-6.5,11 -13,9 -13,3 C-13,-4.5 -3.5,-9 0,-15 Z";

export function PokerChip({ className, cutClassName = "fill-bg", children }: {
  className?: string;
  cutClassName?: string;
  /** 가운데에 스페이드 대신 넣을 내용(예: 단계 번호). 없으면 스페이드를 그린다. */
  children?: React.ReactNode;
}) {
  return (
    <span aria-hidden="true" className={cn("relative inline-grid shrink-0 place-items-center", className)}>
      <svg viewBox="-50 -50 100 100" className="absolute inset-0 size-full">
        <circle r="48" fill="currentColor" />
        {NOTCHES.map(points => <polygon key={points} points={points} className={cutClassName} />)}
        <circle r="31" className={cutClassName} />
        {!children && <path d={SPADE} fill="currentColor" />}
      </svg>
      {children && <span className="relative">{children}</span>}
    </span>
  );
}

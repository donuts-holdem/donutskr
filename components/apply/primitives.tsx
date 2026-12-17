import type { ComponentProps, ReactNode } from "react";
import { PokerChip } from "@/components/site/PokerChip";
import { cn } from "@/lib/utils";

/* do-nuts.kr 신청 흐름이 공유하는 표현 컴포넌트. 상태가 없어 서버·클라이언트 어디서나 쓴다. */

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange";

/* 카드와 읽을거리가 함께 쓰는 글 규칙. 설명 문단은 한 줄이 너무 길어지지 않게 폭을 제한한다. */
const copyRules = cn(
  "[&_h2]:mb-4 [&_h2]:text-base [&_h2]:font-bold [&_h2]:leading-normal [&_h3]:mb-4 [&_h3]:text-base [&_h3]:font-bold [&_h3]:leading-normal",
  "[&_p]:my-2 [&_p]:max-w-2xl [&_p]:leading-copy [&_p]:text-ink-soft [&_p]:break-keep",
);

/** 입력·버튼처럼 사용자가 행동하는 영역. 주황 테두리는 여기에만 쓴다. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "my-4 rounded-card border border-orange bg-bg px-5 py-6 text-ink-strong sm:px-7 sm:py-7",
        copyRules,
        "[&_p]:text-small",
        className,
      )}
      {...props}
    />
  );
}

/** 읽을거리. 상자 없이 위쪽 구분선으로만 나누고, 본문은 카드보다 크게 쓴다. */
export function Prose({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "mt-10 border-t border-line-soft pt-8 text-ink-strong first:mt-0 first:border-t-0 first:pt-0",
        copyRules,
        "[&_h2]:text-lg [&_p]:text-base",
        className,
      )}
      {...props}
    />
  );
}

export function StepTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-2.5 text-2xl font-bold tracking-title sm:text-step">{children}</h2>;
}

export function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mb-6 text-small leading-copy text-ink-mute break-keep", className)}>{children}</p>;
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="text-micro! text-ink-mute!">{children}</p>;
}

/**
 * 신청 흐름 화면 틀. 제목은 화면 끝까지 차는 주황 머리 영역에 두고, 그 아래에서 단계 목록이 본문 옆을 따라 내려온다.
 * 본문이 페이지 폭을 거의 다 쓰도록 단계 목록 칼럼은 좁게 둔다.
 */
export function FlowLayout({ title, rail, label, children }: {
  title: ReactNode;
  rail: ReactNode;
  label?: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="relative isolate overflow-hidden bg-orange-ink text-white">
        <PokerChip
          className="absolute -right-10 -bottom-44 -z-10 hidden size-96 text-orange-deep motion-safe:animate-chip-in sm:inline-grid"
          cutClassName="fill-orange-ink"
        />
        <div className="mx-auto w-full max-w-page px-5 pt-10 pb-10 sm:px-9 sm:pt-14 sm:pb-14">{title}</div>
      </div>
      <div className="mx-auto w-full max-w-page px-5 pt-8 pb-10 sm:px-9 sm:pt-12 sm:pb-16">
        <div className="sm:flex sm:gap-8 lg:gap-12">
          <div className="shrink-0 sm:sticky sm:top-8 sm:w-36 sm:self-start">{rail}</div>
          <section className="min-w-0 flex-1" aria-label={label}>{children}</section>
        </div>
      </div>
    </>
  );
}

/**
 * 단계 목록. 휴대폰에서는 단계가 적으면 이름까지 보이고(labels), 많으면 숨기고 진행 막대에 맡긴다(hidden).
 * onSelect를 주면 각 단계가 버튼이 되어 바로 이동한다. canSelect가 false인 단계는 비활성 버튼이다.
 */
export function StepRail({ labels, current, mobile = "labels", onSelect, canSelect }: {
  labels: readonly string[];
  current: number;
  mobile?: "labels" | "hidden";
  onSelect?: (index: number) => void;
  canSelect?: (index: number) => boolean;
}) {
  return (
    <nav aria-label="신청 단계" className={cn(mobile === "hidden" && "hidden sm:block")}>
      <ol className="my-6 flex justify-between sm:my-0 sm:block">
        {labels.map((label, index) => {
          const active = index === current;
          const content = (
            <>
              {active ? (
                <PokerChip className="size-7 text-micro font-bold text-orange-ink sm:size-8" cutClassName="fill-bg">
                  {String(index + 1).padStart(2, "0")}
                </PokerChip>
              ) : (
                <b className="grid size-7 shrink-0 place-items-center text-micro font-normal sm:size-8">
                  {String(index + 1).padStart(2, "0")}
                </b>
              )}
              <span>{label}</span>
            </>
          );
          const itemClass = cn(
            "flex items-center gap-1.5 text-micro whitespace-nowrap sm:gap-3 sm:py-3 sm:text-small",
            active ? "font-bold text-ink" : "text-ink-faint",
          );
          return (
            <li key={label}>
              {onSelect ? (
                <button
                  type="button"
                  aria-current={active ? "step" : undefined}
                  disabled={canSelect ? !canSelect(index) : false}
                  onClick={() => { if (!active) onSelect(index); }}
                  className={cn(
                    itemClass,
                    "w-full rounded-control text-left transition-colors sm:px-2",
                    "enabled:hover:bg-quiet enabled:hover:text-ink disabled:cursor-not-allowed disabled:opacity-60",
                    focusRing,
                  )}
                >
                  {content}
                </button>
              ) : (
                <span aria-current={active ? "step" : undefined} className={itemClass}>{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function FlowProgress({ stage, current, total }: { stage: string; current: number; total: number }) {
  const percent = ((current + 1) / total) * 100;
  return (
    <>
      <div className="mb-3.5 flex justify-between text-micro text-ink-mute">
        <span>{stage}</span>
        <span>{String(current + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
      </div>
      <div
        role="progressbar"
        aria-label="신청 진행률"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current + 1}
        className="mb-7 h-0.75 bg-track"
      >
        <div className="h-0.75 bg-orange-ink transition-[width] duration-300" style={{ width: `${percent}%` }} />
      </div>
    </>
  );
}

export function Actions({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mt-6 flex justify-between gap-4", className)}>{children}</div>;
}

export function NextButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      className={cn(
        "min-w-40 rounded-control bg-orange-ink px-6 py-4 text-small font-bold text-white transition-colors",
        "hover:bg-orange-deep active:bg-orange-deep disabled:cursor-default disabled:bg-line disabled:text-ink-soft",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

export function BackButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-control bg-quiet px-6 py-4 text-small font-bold text-ink-soft transition-colors hover:bg-line active:bg-line",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

export function TextButton(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn("mt-5 text-micro text-ink-mute underline underline-offset-2 hover:text-ink", focusRing)}
      {...props}
    />
  );
}

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return <div id={id} role="alert" className="mt-3 min-h-4 text-xs text-error">{children}</div>;
}

export function FieldLabel({ htmlFor, children, required, optional }: {
  htmlFor: string;
  children: ReactNode;
  required?: boolean;
  optional?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-4 block text-sm font-bold">
      {children}
      {required && <span className="text-orange-ink"> *</span>}
      {optional && <span className="ml-2 text-micro font-normal text-ink-mute">선택</span>}
    </label>
  );
}

export const inputClass = cn(
  "w-full min-w-0 rounded-control border border-field bg-bg p-3 text-ink-strong scheme-light outline-none",
  "placeholder:text-small placeholder:text-ink-faint focus:border-orange focus:ring-1 focus:ring-orange",
);

export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Choice({ children, ...props }: ComponentProps<"input"> & { children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 py-2.5 text-small leading-relaxed break-keep">
      <input className="mt-1 size-4 shrink-0 accent-orange" {...props} />
      <span>{children}</span>
    </label>
  );
}

function KakaoMark() {
  return (
    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 216 216" className="flex-none fill-kakao-ink">
      <path d="M82 70C105 47 143 54 161 76c18 21 17 47-6 66v15c0 6-6 9-11 5l-15-11h-12c13-10 20-22 20-36 0-26-23-46-55-45Z" />
      <path d="M84 77c25 0 44 17 44 39s-20 39-44 39l-11-1-12 9c-3 2-7 0-7-4v-14c-9-7-15-18-15-29 0-22 20-39 45-39Z" />
    </svg>
  );
}

export function KakaoLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl bg-kakao px-4.5 py-3 text-lead font-bold text-kakao-ink",
        "transition-transform hover:-translate-y-0.5 active:translate-y-0",
        focusRing,
      )}
    >
      <KakaoMark />
      {children}
      <span aria-hidden="true">↗</span>
      <span className="sr-only">(새 창)</span>
    </a>
  );
}

export function Checkmark() {
  return (
    <div aria-hidden="true" className="mt-2 mb-7 grid size-16 place-items-center rounded-full bg-orange-ink text-3xl">
      ✓
    </div>
  );
}

import Image, { type StaticImageData } from "next/image";
import { Suspense } from "react";
import { PokerChip, SPADE } from "@/components/site/PokerChip";
import { cn } from "@/lib/utils";
import tables from "@/public/apl-event-cartoon-01-v2.png";
import banners from "@/public/apl-event-cartoon-02-v2.png";
import poster from "@/public/apl-intercollegiate-poster.png";

/* 홈 첫 화면의 카드 테이블. 스페이드 로열 플러시(넛츠) 다섯 장 사이에 대회 그림과 활동 사진을 깐다. */

type Picture = { src: StaticImageData | string; className?: string };

/** 활동 사진이 아직 적을 때 채우는 대회 그림. 한 그림을 다른 부분으로 잘라 쓴다. */
const EVENT_ART: Picture[] = [
  { src: tables, className: "object-right" },
  { src: banners, className: "object-center" },
  { src: poster },
  { src: tables, className: "object-left" },
  { src: banners, className: "object-left" },
];

/** 활동 사진이 들어갈 수 있는 자리 수. */
export const PICTURE_SLOTS = EVENT_ART.length;

/** 왼쪽 위부터 나누는 순서. 숫자는 그림 자리, 글자는 카드 끗수, back은 뒷면. */
const LAYOUT = ["back", 0, "K", 1, 2, "A", 3, "back", "10", 4, "J", "Q"] as const;

/** 사진 주소는 promise로 받는다. 주소를 기다리는 동안에도 카드는 먼저 깔린다. */
export function CardTable({ photos, className }: { photos: Promise<readonly string[]>; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none perspective-distant", className)}>
      <ul className="grid w-max origin-center rotate-x-38 -rotate-z-18 grid-cols-4 gap-4 transform-3d sm:gap-5">
        {LAYOUT.map((slot, index) => (
          <li key={index} className={cn(index % 2 === 1 && "translate-y-10 sm:translate-y-14")}>
            <div className="motion-safe:animate-deal" style={{ animationDelay: `${index * 40}ms` }}>
              {slot === "back" ? <CardBack /> : typeof slot === "number" ? <PictureCard photos={photos} slot={slot} /> : <SpadeCard rank={slot} />}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const cardClass = "relative aspect-5/7 w-32 overflow-hidden rounded-card bg-bg shadow-card sm:w-48";

function PictureCard(props: { photos: Promise<readonly string[]>; slot: number }) {
  return (
    <div className={cn(cardClass, "p-1.5 sm:p-2")}>
      <div className="relative size-full overflow-hidden rounded-control">
        <Suspense fallback={null}>
          <CardPicture {...props} />
        </Suspense>
      </div>
    </div>
  );
}

async function CardPicture({ photos, slot }: { photos: Promise<readonly string[]>; slot: number }) {
  const photo = (await photos)[slot];
  const { src, className }: Picture = photo ? { src: photo } : EVENT_ART[slot];
  return <Image src={src} alt="" fill sizes="(min-width: 640px) 360px, 240px" className={cn("object-cover", className)} />;
}

function SpadeCard({ rank }: { rank: string }) {
  return (
    <div className={cn(cardClass, "grid place-items-center text-ink")}>
      <CardIndex rank={rank} className="top-2.5 left-3 sm:top-3 sm:left-4" />
      {rank === "A"
        ? <PokerChip className="size-20 text-orange-ink sm:size-32" />
        : <Spade className="size-14 sm:size-22" />}
      <CardIndex rank={rank} className="right-3 bottom-2.5 rotate-180 sm:right-4 sm:bottom-3" />
    </div>
  );
}

function CardIndex({ rank, className }: { rank: string; className: string }) {
  return (
    <span className={cn("absolute flex flex-col items-center text-xl leading-none font-bold tracking-title sm:text-3xl", className)}>
      {rank}
      <Spade className="mt-1 size-3.5 sm:size-5" />
    </span>
  );
}

function Spade({ className }: { className: string }) {
  return <svg viewBox="-16 -16 32 32" className={cn("fill-current", className)}><path d={SPADE} /></svg>;
}

/** 카드 뒷면: 흰 테두리 안에 주황 면과 로고의 칩. */
export function CardBack({ className }: { className?: string }) {
  return (
    <div className={cn(cardClass, "p-1.5 sm:p-2", className)}>
      <div className="grid size-full place-items-center overflow-hidden rounded-control bg-orange">
        <PokerChip className="size-3/5 text-white" cutClassName="fill-orange" />
      </div>
    </div>
  );
}

/** 뒤집지 않은 카드 세 장을 부채처럼 겹친 장식. 자리는 className으로 정한다. */
export function CardFan({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <div className="relative w-48">
        <CardBack className="absolute bottom-0 -left-24 -rotate-12" />
        <CardBack className="absolute bottom-6 -left-4 rotate-2" />
        <CardBack className="absolute bottom-0 left-16 rotate-16" />
      </div>
    </div>
  );
}

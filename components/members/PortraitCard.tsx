import Image from "next/image";
import { SPADE } from "@/components/site/PokerChip";

/** 회원 사진이 든 트럼프 카드 한 장. 사진이 없으면 이름 첫 글자를 끗수처럼 보여 준다. 폭은 부모가 정한다. */
export function PortraitCard({ name, url }: { name: string; url: string | null }) {
  return (
    <span className="relative block aspect-5/7 w-full overflow-hidden rounded-card bg-bg p-1.5 text-ink shadow-card sm:p-2">
      {url ? (
        <span className="relative block size-full overflow-hidden rounded-control bg-quiet">
          <Image src={url} alt={`${name} 프로필 사진`} fill sizes="(min-width: 640px) 224px, 33vw" className="object-cover" unoptimized={url.startsWith("blob:")} />
        </span>
      ) : (
        <span aria-hidden="true" className="grid size-full place-items-center">
          <span className="text-4xl font-bold sm:text-7xl">{name.slice(0, 1)}</span>
          <Spade className="absolute top-3 left-3 size-4 sm:top-4 sm:left-4 sm:size-6" />
          <Spade className="absolute right-3 bottom-3 size-4 rotate-180 sm:right-4 sm:bottom-4 sm:size-6" />
        </span>
      )}
    </span>
  );
}

function Spade({ className }: { className: string }) {
  return <svg viewBox="-16 -16 32 32" className={`fill-orange-ink ${className}`}><path d={SPADE} /></svg>;
}

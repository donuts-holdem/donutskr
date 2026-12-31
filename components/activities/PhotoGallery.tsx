"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ActivityPhoto } from "@/lib/activities/types";
import { cn } from "@/lib/utils";

/** 사진 격자와 전체 화면 보기(←/→, Esc). lead면 격자 대신 첫 사진 한 장을 크게 보여 준다. */
export function PhotoGallery({ photos, title, urls, lead = false }: { photos: ActivityPhoto[]; title: string; urls: Record<string, string>; lead?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open !== null && !dialog.open) dialog.showModal();
    if (open === null && dialog.open) dialog.close();
  }, [open]);

  function onKeyDown(event: React.KeyboardEvent) {
    if (open === null) return;
    if (event.code === "ArrowRight") setOpen((open + 1) % photos.length);
    if (event.code === "ArrowLeft") setOpen((open - 1 + photos.length) % photos.length);
  }

  if (photos.length === 0) return null;
  const current = open !== null ? photos[open] : null;

  return (
    <>
      <ul className={cn(!lead && "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4")}>
        {(lead ? photos.slice(0, 1) : photos).map((photo, index) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              className={cn(lead ? "rounded-feature" : "rounded-card", "block w-full overflow-hidden bg-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange")}
            >
              <Image
                src={urls[photo.id]}
                alt={`${title} 사진 ${index + 1}`}
                width={photo.width}
                height={photo.height}
                sizes={lead ? "(min-width: 1024px) 740px, 100vw" : "(min-width: 1024px) 280px, 50vw"}
                priority={lead}
                className={cn(lead ? "aspect-video" : "aspect-square transition-transform hover:scale-105", "w-full object-cover")}
              />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(null)}
        onKeyDown={onKeyDown}
        aria-label={`${title} 사진 크게 보기`}
        className="m-auto max-h-svh max-w-none bg-transparent p-0 backdrop:bg-ink/90"
      >
        {current && open !== null && (
          <figure className="flex max-h-svh w-screen flex-col items-center gap-3 p-4">
            <Image
              src={urls[current.id]}
              alt={`${title} 사진 ${open + 1}`}
              width={current.width}
              height={current.height}
              sizes="100vw"
              className="max-h-(--height-lightbox) w-auto object-contain"
            />
            <figcaption className="flex items-center gap-4 text-small text-white">
              <button type="button" onClick={() => setOpen((open - 1 + photos.length) % photos.length)} className="rounded-md px-3 py-2 hover:bg-white/10" aria-label="이전 사진">←</button>
              <span className="tabular-nums">{open + 1} / {photos.length}</span>
              <button type="button" onClick={() => setOpen((open + 1) % photos.length)} className="rounded-md px-3 py-2 hover:bg-white/10" aria-label="다음 사진">→</button>
              <button type="button" onClick={() => setOpen(null)} className="rounded-md px-3 py-2 hover:bg-white/10">닫기</button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}

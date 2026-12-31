"use client";

import { useRef, useState, useTransition } from "react";
import { setAvatar } from "@/app/members/actions";
import { PortraitCard } from "@/components/members/PortraitCard";
import { IMAGE_ACCEPT, UploadError, uploadImage } from "@/lib/image-upload";

export function AvatarUploader({ memberId, url, name }: { memberId: string; url: string | null; name: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(url);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function onFile(file: File | undefined) {
    if (!file) return;
    setError("");
    startTransition(async () => {
      try {
        const { path } = await uploadImage("avatars", memberId, file, 800);
        const result = await setAvatar(path);
        if (result.error) throw new UploadError(result.error);
        setPreview(URL.createObjectURL(file));
      } catch (cause) {
        setError(cause instanceof UploadError ? cause.message : "사진을 바꾸지 못했습니다.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={pending}
        aria-busy={pending}
        className="group relative block w-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait"
      >
        <PortraitCard name={name} url={preview} />
        <span className="absolute inset-x-2 bottom-0 translate-y-1/2 rounded-pill bg-ink py-1 text-center sm:py-2 text-micro font-bold text-white transition-colors group-hover:bg-ink-soft sm:inset-x-12">
          {pending ? "올리는 중…" : preview ? "사진 변경" : "사진 올리기"}
        </span>
      </button>
      <input ref={input} type="file" accept={IMAGE_ACCEPT} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => onFile(event.target.files?.[0])} />
      {error && <p role="alert" className="rounded-control bg-bg px-3 py-2 text-xs text-error">{error}</p>}
    </div>
  );
}

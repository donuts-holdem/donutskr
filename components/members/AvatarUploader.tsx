"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { setAvatar } from "@/app/members/actions";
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
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={pending}
        aria-busy={pending}
        className="group relative size-28 overflow-hidden rounded-full bg-quiet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange sm:size-32"
      >
        {preview ? (
          <Image src={preview} alt={`${name} 프로필 사진`} fill sizes="128px" className="object-cover" unoptimized={preview.startsWith("blob:")} />
        ) : (
          <span className="grid size-full place-items-center text-3xl font-bold text-ink-faint">{name.slice(0, 1)}</span>
        )}
        <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-1.5 text-center text-micro font-bold text-white opacity-90 group-hover:opacity-100">
          {pending ? "올리는 중…" : "사진 변경"}
        </span>
      </button>
      <input ref={input} type="file" accept={IMAGE_ACCEPT} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => onFile(event.target.files?.[0])} />
      {error && <p role="alert" className="text-xs text-error">{error}</p>}
    </div>
  );
}

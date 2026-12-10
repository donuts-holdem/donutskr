"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { addActivityPhoto, deleteActivityPhoto } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { IMAGE_ACCEPT, UploadError, uploadImage } from "@/lib/image-upload";
import type { ActivityPhoto } from "@/lib/activities/types";

const MAX = 30;

export function PhotoManager({ activityId, photos, urls }: { activityId: string; photos: ActivityPhoto[]; urls: Record<string, string> }) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const remaining = MAX - photos.length;

  function upload(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, remaining);
    if (files.length > remaining) toast.error(`사진은 ${MAX}장까지입니다. 앞의 ${remaining}장만 올립니다.`);
    startTransition(async () => {
      for (const [index, file] of list.entries()) {
        setProgress(`${index + 1} / ${list.length} 올리는 중…`);
        try {
          const { path, width, height } = await uploadImage("activity-photos", activityId, file, 2400);
          const result = await addActivityPhoto(activityId, path, width, height);
          if (result.error) throw new UploadError(result.error);
        } catch (cause) {
          toast.error(`${file.name}: ${cause instanceof UploadError ? cause.message : "올리지 못했습니다."}`);
        }
      }
      setProgress(null);
      if (input.current) input.current.value = "";
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      const result = await deleteActivityPhoto(id);
      if (result.error) toast.error(result.error);
    });
  }

  return (
    <section aria-labelledby="photos-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="photos-heading" className="text-lg font-bold">사진 <span className="text-sm font-normal text-muted-foreground">{photos.length} / {MAX}</span></h2>
        <div className="flex items-center gap-3">
          {progress && <span role="status" className="text-sm text-muted-foreground">{progress}</span>}
          <Button type="button" variant="outline" disabled={pending || remaining <= 0} onClick={() => input.current?.click()}>
            사진 추가
          </Button>
          <input ref={input} type="file" accept={IMAGE_ACCEPT} multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => upload(event.target.files)} />
        </div>
      </div>
      {photos.length === 0 ? (
        <p className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">아직 사진이 없습니다. 여러 장을 한 번에 고를 수 있습니다.</p>
      ) : (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {photos.map((photo, index) => (
            <li key={photo.id} className="group relative">
              <Image src={urls[photo.id]} alt={`사진 ${index + 1}`} width={photo.width} height={photo.height} sizes="200px" className="aspect-square w-full rounded-md object-cover" />
              <Button
                type="button"
                size="xs"
                variant="destructive"
                disabled={pending}
                onClick={() => remove(photo.id)}
                className="absolute top-1 right-1 bg-background/90"
              >
                삭제<span className="sr-only"> 사진 {index + 1}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

"use client";

import { createBrowserSupabase } from "@/lib/supabase/browser";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_ACCEPT = ACCEPTED.join(",");

export class UploadError extends Error {}

/** 긴 변이 maxSize를 넘으면 줄이고 JPEG로 다시 저장한다. 휴대폰 사진을 저장소 한도 안으로 맞춘다. */
export async function resizeImage(file: File, maxSize: number) {
  if (!ACCEPTED.includes(file.type) && !file.type.startsWith("image/")) {
    throw new UploadError("JPG, PNG, WEBP 사진만 올릴 수 있습니다.");
  }
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new UploadError("사진을 읽지 못했습니다. 다른 사진으로 시도해 주세요.");
  });
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new UploadError("이 브라우저에서는 사진을 처리할 수 없습니다.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new UploadError("사진을 처리하지 못했습니다.");
  return { blob, width, height };
}

/** <folder>/<무작위>.jpg 로 올리고 경로를 돌려준다. */
export async function uploadImage(bucket: "avatars" | "evidence" | "activity-photos", folder: string, file: File, maxSize: number) {
  const { blob, width, height } = await resizeImage(file, maxSize);
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const { error } = await createBrowserSupabase().storage.from(bucket).upload(path, blob, {
    contentType: "image/jpeg",
    upsert: false,
  });
  if (error) throw new UploadError("사진을 올리지 못했습니다. 잠시 후 다시 시도해 주세요.");
  return { path, width, height };
}

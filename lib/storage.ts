import type { SupabaseClient } from "@supabase/supabase-js";

/** 공개 버킷 객체 URL. 경로가 없으면 null. */
export function publicStorageUrl(bucket: "avatars" | "activity-photos", path: string | null) {
  if (!path) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/${bucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** 저장소 경로 규칙: <소유자 uuid>/<무작위 파일명>. */
export function isOwnedPath(path: string, owner: string) {
  return new RegExp(`^${owner}/[A-Za-z0-9._-]{1,100}$`).test(path);
}

/**
 * 저장소 파일을 지운다. 권한이 없으면 remove는 오류 없이 빈 배열을 돌려주므로 개수로 확인하고,
 * 실패는 사용자 흐름을 막지 않고 서버 로그에 남긴다(DB 행은 이미 지워진 뒤다).
 */
export async function removeStorageFiles(client: Pick<SupabaseClient, "storage">, bucket: string, paths: string[]) {
  if (paths.length === 0) return;
  const { data, error } = await client.storage.from(bucket).remove(paths);
  const removed = data?.length ?? 0;
  if (error || removed < paths.length) {
    console.error("storage remove incomplete", { bucket, requested: paths.length, removed, error: error?.message });
  }
}

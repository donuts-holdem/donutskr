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

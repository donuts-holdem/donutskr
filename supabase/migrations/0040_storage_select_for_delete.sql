-- Storage 삭제(remove)는 DELETE ... RETURNING이라 지울 객체를 SELECT로 볼 수 있어야 한다.
-- 공개 버킷의 공개 URL 읽기는 정책과 무관하므로, 지울 권한이 있는 사람에게만 SELECT를 준다.

create policy "activity photos admin read"
  on storage.objects for select to authenticated
  using (bucket_id = 'activity-photos' and public.is_admin());

create policy "avatars owner read"
  on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

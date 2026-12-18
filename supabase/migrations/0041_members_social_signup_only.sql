-- 회원 가입정보는 카카오·구글로 로그인한 계정만 넣는다.
-- 이메일 계정(운영진, 예전 시연 계정)의 남은 세션으로 회원이 만들어지는 것을 막는다.
drop policy members_self_insert on public.members;
create policy members_self_insert on public.members for insert to authenticated
  with check (
    id = auth.uid()
    and coalesce(auth.jwt() -> 'app_metadata' -> 'providers', '[]'::jsonb) ?| array['kakao', 'google']
  );

-- DO:NUTS 가입신청과 DO:NUTS × APL INTERCOLLEGIATE 참가신청 접수함.
--
-- 공개 페이지는 로그인 없이 신청한다. 서버 액션이 입력을 검증한 뒤
-- service_role로 저장하므로 anon/authenticated에는 쓰기 권한을 주지 않는다.
-- 운영진(is_admin)만 조회·삭제할 수 있다.
-- id는 브라우저가 만든 UUID다. 같은 신청을 다시 보내도 한 번만 저장된다.

create table public.membership_applications (
  id uuid primary key,
  name text not null check (char_length(name) between 1 and 50 and name = btrim(name)),
  school text not null check (char_length(school) between 1 and 100 and school = btrim(school)),
  major text check (major is null or (char_length(major) between 1 and 100 and major = btrim(major))),
  phone text not null check (phone ~ '^01[016789]-[0-9]{4}-[0-9]{4}$'),
  birth_date date not null check (birth_date >= date '1900-01-01'),
  consented_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.apl_applications (
  id uuid primary key,
  application_type text not null check (application_type in ('complete', 'matching')),
  school text not null check (char_length(school) between 1 and 100 and school = btrim(school)),
  leader_phone text not null check (leader_phone ~ '^01[016789]-[0-9]{4}-[0-9]{4}$'),
  members text[] not null check (
    (application_type = 'complete' and cardinality(members) = 4)
    or (application_type = 'matching' and cardinality(members) between 1 and 3)
  ),
  slots text[] not null check (cardinality(slots) between 1 and 20),
  consented_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index membership_applications_created_at_idx on public.membership_applications (created_at desc);
create index apl_applications_created_at_idx on public.apl_applications (created_at desc);

alter table public.membership_applications enable row level security;
alter table public.apl_applications enable row level security;

revoke all on public.membership_applications from anon, authenticated;
revoke all on public.apl_applications from anon, authenticated;
grant select, delete on public.membership_applications to authenticated;
grant select, delete on public.apl_applications to authenticated;

create policy membership_applications_admin_read on public.membership_applications
  for select to authenticated using (public.is_admin());
create policy membership_applications_admin_delete on public.membership_applications
  for delete to authenticated using (public.is_admin());
create policy apl_applications_admin_read on public.apl_applications
  for select to authenticated using (public.is_admin());
create policy apl_applications_admin_delete on public.apl_applications
  for delete to authenticated using (public.is_admin());

-- APL 참가신청 개인정보는 동의서에 적은 대로 2026-12-27(KST)까지만 보유한다.
select cron.schedule(
  'donuts-apl-applications-retention',
  '10 15 * * *',
  $$delete from public.apl_applications where now() >= timestamptz '2026-12-28 00:00:00+09'$$
);

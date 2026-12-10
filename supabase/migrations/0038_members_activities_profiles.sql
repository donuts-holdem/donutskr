-- do-nuts.kr 개편: 소셜 로그인 회원, 활동(캘린더·갤러리·진행 중 목록), 포커 프로필(입상 기록).
--
-- 권한 원칙
-- - 회원은 자기 행만 읽고 쓴다. 운영 상태(승인, 검토 결과)는 security definer 함수로만 바꾼다.
-- - 운영진은 is_admin()으로 판단한다(admin_emails).
-- - 공개 프로필은 get_public_profile()이 공개 가능한 열만 돌려준다.
-- 0036의 이메일 가입신청 접수함은 0039에서 지운다(새 앱 배포 직후).

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ───────────────────────────── 회원 ─────────────────────────────

create table public.members (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 50 and name = btrim(name)),
  school text not null check (char_length(school) between 1 and 100 and school = btrim(school)),
  enrollment_status text not null check (enrollment_status in ('재학', '휴학', '졸업', '해당 없음')),
  phone text not null check (phone ~ '^01[016789]-[0-9]{4}-[0-9]{4}$'),
  birth_date date not null check (birth_date >= date '1900-01-01'),
  avatar_path text check (avatar_path is null or avatar_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,100}$'),
  profile_public boolean not null default false,
  approved_at timestamptz,
  notice_room_requested_at timestamptz,
  consented_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index members_created_at_idx on public.members (created_at desc);
create trigger members_touch before update on public.members
  for each row execute function public.touch_updated_at();

alter table public.members enable row level security;
revoke all on public.members from anon, authenticated;
grant select, delete on public.members to authenticated;
grant insert (id, name, school, enrollment_status, phone, birth_date, consented_at) on public.members to authenticated;
grant update (name, school, enrollment_status, phone, birth_date, avatar_path, profile_public, notice_room_requested_at)
  on public.members to authenticated;

create policy members_self_read on public.members for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy members_self_insert on public.members for insert to authenticated
  with check (id = auth.uid());
create policy members_self_update on public.members for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy members_self_delete on public.members for delete to authenticated
  using (id = auth.uid());

-- 공지톡방 입장 승인 표시. 승인된 회원만 공개 프로필에 노출된다.
create function public.set_member_approval(p_member uuid, p_approved boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.members
    set approved_at = case when p_approved then coalesce(approved_at, now()) else null end
    where id = p_member;
  if not found then raise exception 'not_found'; end if;
end $$;
revoke all on function public.set_member_approval(uuid, boolean) from public, anon;
grant execute on function public.set_member_approval(uuid, boolean) to authenticated;

-- 운영진 가입 신청 시트: 로그인 수단과 마지막 로그인까지 함께 본다.
create function public.admin_member_sheet() returns table (
  id uuid, name text, school text, enrollment_status text, phone text, birth_date date,
  profile_public boolean, approved_at timestamptz, notice_room_requested_at timestamptz,
  created_at timestamptz, providers text[], last_sign_in_at timestamptz,
  approved_prize_krw bigint, pending_results integer
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
    select m.id, m.name, m.school, m.enrollment_status, m.phone, m.birth_date,
      m.profile_public, m.approved_at, m.notice_room_requested_at, m.created_at,
      coalesce(array(select distinct i.provider from auth.identities i where i.user_id = m.id order by 1), '{}'),
      u.last_sign_in_at,
      coalesce((select sum(r.prize_krw) from public.tournament_results r where r.member_id = m.id and r.status = 'approved'), 0)::bigint,
      (select count(*) from public.tournament_results r where r.member_id = m.id and r.status = 'pending')::integer
    from public.members m
    join auth.users u on u.id = m.id
    order by m.created_at desc;
end $$;
revoke all on function public.admin_member_sheet() from public, anon;
grant execute on function public.admin_member_sheet() to authenticated;

-- ───────────────────────────── 입상 기록 ─────────────────────────────

create table public.tournament_results (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members (id) on delete cascade,
  tournament_name text not null check (char_length(tournament_name) between 1 and 100 and tournament_name = btrim(tournament_name)),
  rank integer not null check (rank between 1 and 1000000),
  prize_krw bigint not null check (prize_krw between 0 and 100000000000),
  event_date date check (event_date is null or event_date >= date '1970-01-01'),
  buy_in_krw bigint check (buy_in_krw is null or buy_in_krw between 0 and 100000000000),
  field_size integer check (field_size is null or field_size between 1 and 10000000),
  venue text check (venue is null or char_length(venue) between 1 and 100),
  is_online boolean,
  evidence_path text check (evidence_path is null or evidence_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,100}$'),
  evidence_url text check (evidence_url is null or (evidence_url ~ '^https?://' and char_length(evidence_url) <= 500)),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reject_reason text check (reject_reason is null or char_length(reject_reason) between 1 and 300),
  reviewed_at timestamptz,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tournament_results_evidence check (evidence_path is not null or evidence_url is not null),
  constraint tournament_results_rejection check (status <> 'rejected' or reject_reason is not null)
);

create index tournament_results_member_idx on public.tournament_results (member_id, submitted_at desc);
create index tournament_results_pending_idx on public.tournament_results (submitted_at) where status = 'pending';
create trigger tournament_results_touch before update on public.tournament_results
  for each row execute function public.touch_updated_at();

-- 회원이 고치면 검토 결과를 지우고 다시 검토 대기로 돌린다(재신청).
create function public.resubmit_tournament_result() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if current_setting('donuts.reviewing', true) = 'on' then return new; end if;
  new.status := 'pending';
  new.reject_reason := null;
  new.reviewed_at := null;
  new.submitted_at := now();
  return new;
end $$;
create trigger tournament_results_resubmit before insert or update on public.tournament_results
  for each row execute function public.resubmit_tournament_result();

alter table public.tournament_results enable row level security;
revoke all on public.tournament_results from anon, authenticated;
grant select, delete on public.tournament_results to authenticated;
grant insert (member_id, tournament_name, rank, prize_krw, event_date, buy_in_krw, field_size, venue, is_online, evidence_path, evidence_url)
  on public.tournament_results to authenticated;
grant update (tournament_name, rank, prize_krw, event_date, buy_in_krw, field_size, venue, is_online, evidence_path, evidence_url)
  on public.tournament_results to authenticated;

create policy tournament_results_read on public.tournament_results for select to authenticated
  using (member_id = auth.uid() or public.is_admin());
create policy tournament_results_insert on public.tournament_results for insert to authenticated
  with check (member_id = auth.uid());
create policy tournament_results_update on public.tournament_results for update to authenticated
  using (member_id = auth.uid()) with check (member_id = auth.uid());
create policy tournament_results_delete on public.tournament_results for delete to authenticated
  using (member_id = auth.uid());

create function public.review_tournament_result(p_result uuid, p_approve boolean, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare reason text := nullif(btrim(coalesce(p_reason, '')), '');
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if not p_approve and reason is null then raise exception 'reason_required'; end if;
  perform set_config('donuts.reviewing', 'on', true);
  update public.tournament_results
    set status = case when p_approve then 'approved' else 'rejected' end,
        reject_reason = case when p_approve then null else reason end,
        reviewed_at = now()
    where id = p_result and status = 'pending';
  if not found then raise exception 'not_pending'; end if;
  perform set_config('donuts.reviewing', 'off', true);
end $$;
revoke all on function public.review_tournament_result(uuid, boolean, text) from public, anon;
grant execute on function public.review_tournament_result(uuid, boolean, text) to authenticated;

-- 공개 프로필: 회원이 공개를 켜고 운영진이 승인한 경우에만, 공개 가능한 정보만 돌려준다.
create function public.get_public_profile(p_member uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', m.id,
    'name', m.name,
    'school', m.school,
    'avatar_path', m.avatar_path,
    'total_prize_krw', coalesce((select sum(r.prize_krw) from public.tournament_results r where r.member_id = m.id and r.status = 'approved'), 0),
    'results', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id, 'tournament_name', r.tournament_name, 'rank', r.rank, 'prize_krw', r.prize_krw,
        'event_date', r.event_date, 'field_size', r.field_size, 'venue', r.venue, 'is_online', r.is_online
      ) order by r.event_date desc nulls last, r.submitted_at desc)
      from public.tournament_results r where r.member_id = m.id and r.status = 'approved'), '[]'::jsonb)
  )
  from public.members m
  where m.id = p_member and m.profile_public and m.approved_at is not null
$$;
revoke all on function public.get_public_profile(uuid) from public;
grant execute on function public.get_public_profile(uuid) to anon, authenticated;

-- ───────────────────────────── 활동 ─────────────────────────────

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120 and title = btrim(title)),
  kind text not null check (kind in ('대회', '모임', '프로그램')),
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text check (location is null or char_length(location) between 1 and 120),
  summary text check (summary is null or char_length(summary) between 1 and 300),
  body_html text not null default '' check (char_length(body_html) <= 100000),
  kakao_link text check (kakao_link is null or (kakao_link ~ '^https://' and char_length(kakao_link) <= 500)),
  is_recruiting boolean not null default false,
  show_in_programs boolean not null default false,
  partner_name text check (partner_name is null or char_length(partner_name) between 1 and 80),
  partner_benefit text check (partner_benefit is null or char_length(partner_benefit) between 1 and 200),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint activities_period check (ends_at is null or ends_at >= starts_at)
);

create index activities_starts_at_idx on public.activities (starts_at);
create trigger activities_touch before update on public.activities
  for each row execute function public.touch_updated_at();

create table public.activity_photos (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities (id) on delete cascade,
  path text not null unique check (path ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,100}$'),
  width integer not null check (width between 1 and 20000),
  height integer not null check (height between 1 and 20000),
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index activity_photos_activity_idx on public.activity_photos (activity_id, sort, created_at);

-- 활동 하나에 사진은 30장까지.
create function public.limit_activity_photos() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform 1 from public.activities where id = new.activity_id for update;
  if (select count(*) from public.activity_photos where activity_id = new.activity_id) >= 30 then
    raise exception 'photo_limit';
  end if;
  return new;
end $$;
create trigger activity_photos_limit before insert on public.activity_photos
  for each row execute function public.limit_activity_photos();

alter table public.activities enable row level security;
alter table public.activity_photos enable row level security;
revoke all on public.activities, public.activity_photos from anon, authenticated;
grant select on public.activities, public.activity_photos to anon, authenticated;
grant insert, update, delete on public.activities, public.activity_photos to authenticated;

create policy activities_read on public.activities for select to anon, authenticated
  using (published or public.is_admin());
create policy activities_admin_write on public.activities for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy activity_photos_read on public.activity_photos for select to anon, authenticated
  using (exists (select 1 from public.activities a where a.id = activity_id and (a.published or public.is_admin())));
create policy activity_photos_admin_write on public.activity_photos for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ───────────────────────────── 파일 저장소 ─────────────────────────────
-- 경로 규칙: <소유자 uuid 또는 활동 uuid>/<파일명>

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('activity-photos', 'activity-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('evidence', 'evidence', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "activity photos admin write" on storage.objects for insert to authenticated
  with check (bucket_id = 'activity-photos' and public.is_admin());
create policy "activity photos admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'activity-photos' and public.is_admin());

create policy "avatars owner write" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "evidence owner write" on storage.objects for insert to authenticated
  with check (bucket_id = 'evidence' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "evidence owner or admin read" on storage.objects for select to authenticated
  using (bucket_id = 'evidence' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy "evidence owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'evidence' and (storage.foldername(name))[1] = auth.uid()::text);
